const express = require("express");
const parser = require("@babel/parser");
const traverse = require("@babel/traverse").default;
const path = require("node:path").posix;
const cors = require("cors");
const app = express();
const filePath = require("path");
const validation = require("./validation");
const User = require("./models/User");
const Repository = require("./models/Repository");
const Analysis = require("./models/Analysis");
const AnalysisProgress = require("./models/AnalysisProgress");
const authRoutes = require("./routes/auth");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const requireAuth = require("./requireAuth");
const githubHeaders = () =>
  process.env.GITHUB_TOKEN
    ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
    : {};

app.use(express.json());
app.use(cors());
app.use(express.static(filePath.join(__dirname, "public")));
app.use(express.static(filePath.join(__dirname, "../front-end/dist")));
app.use(
  ["/api/repositories", "/api/analysis-progress", "/api/profile"],
  requireAuth,
);

app.get("/api/repositories", async (req, res) => {
  const repos = await Repository.find(
    { ...req.owner },
    { _id: 0, __v: 0 },
  ).lean();
  res.json(repos);
});

app.get("/api/repositories/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) {
    return res.status(404).json({ error: "Repository not found" });
  }
  const repo = await Repository.findOne(
    { id, ...req.owner },
    { _id: 0, __v: 0 },
  ).lean();

  if (!repo) {
    return res.status(404).json({ error: "Repository not found" });
  }

  res.json(repo);
});

app.delete("/api/repositories/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) {
    return res.status(404).json({ error: "Repository not found." });
  }

  const deleted = await mongoose.connection.transaction(async (session) => {
    const result = await Repository.deleteOne(
      { id, ...req.owner },
      { session },
    );

    if (result.deletedCount > 0) {
      await Analysis.deleteOne(
        { "repository.id": id, ...req.owner },
        { session },
      );
    }

    return result.deletedCount;
  });

  if (!deleted) {
    return res.status(404).json({ error: "Repository not found." });
  }

  res.json({ success: true });
});

app.post("/api/repositories", validation.repository, async (req, res) => {
  const url = req.body.url;
  const name = url.replace(/\/$/, "").split("/").pop();

  const repo = await Repository.create({
    ...req.owner,
    name,
    url: url.toLowerCase(),
  });

  res.status(201).json({
    id: repo.id,
    name: repo.name,
    url: repo.url,
    language: repo.language,
    updated: repo.updated,
    status: repo.status,
  });
});

app.get("/api/analysis-progress/:id", async (req, res) => {
  const progress = await AnalysisProgress.findOne(
    {
      _id: req.params.id,
      ...req.owner,
      expiresAt: { $gt: new Date() },
    },
    { _id: 0, step: 1 },
  ).lean();

  if (!progress) return res.status(404).json({});
  res.json(progress);
});

app.post("/api/repositories/analyze", validation.analysis, async (req, res) => {
  const url = req.body.url;

  const { progressId } = req.body;

  if (progressId) {
    await AnalysisProgress.create({
      ...req.owner,
      _id: progressId,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }

  async function setStep(step) {
    if (progressId) {
      await AnalysisProgress.updateOne(
        { _id: progressId, ...req.owner },
        { $set: { step } },
      );
    }
  }

  const parts = url.split("/");
  const owner = parts[3];
  const name = parts[4];

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${name}`,
    {
      headers: githubHeaders(),
    },
  );

  const data = await response.json();

  if (!response.ok) {
    return res.status(response.status).json({ error: data.message });
  }

  const branch = encodeURIComponent(data.default_branch);

  const filesResponse = await fetch(
    `https://api.github.com/repos/${owner}/${name}/git/trees/${branch}?recursive=1`,
    { headers: githubHeaders() },
  );

  const filesData = await filesResponse.json();

  if (!filesResponse.ok) {
    return res.status(filesResponse.status).json({
      error: filesData.message,
    });
  }

  if (filesData.truncated) {
    return res.status(422).json({
      error: "This repository is too large for this first version.",
    });
  }

  const nodes = [];
  let fileCount = 0;
  let classCount = 0;

  for (const item of filesData.tree) {
    if (item.type === "blob" || item.type === "tree") {
      const parts = item.path.split("/");
      const name = parts.pop();
      const parent = parts.join("/");

      nodes.push({
        id: item.path,
        name: name,
        path: item.path,
        parent: parent,
        type: item.type === "tree" ? "Folder" : "File",
        repo: data.name,
        info: item.path,
        usedBy: [],
      });

      if (item.type === "blob") {
        fileCount++;
      }
    }
  }

  const sourceFiles = filesData.tree.filter(
    (item) =>
      item.type === "blob" &&
      (item.path.endsWith(".js") ||
        item.path.endsWith(".jsx") ||
        item.path.endsWith(".mjs") ||
        item.path.endsWith(".cjs")),
  );
  await setStep(1);
  for (const file of sourceFiles) {
    if (res.destroyed) return;
    const response = await fetch(file.url, { headers: githubHeaders() });
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.message });
    }

    const code = Buffer.from(data.content, "base64").toString("utf8");
    const node = nodes.find((node) => node.path === file.path);

    node.functions = [];
    node.classes = [];
    node.imports = [];

    try {
      const tree = parser.parse(code, {
        sourceType: "unambiguous",
        plugins: ["jsx"],
      });

      traverse(tree, {
        Class(path) {
          node.classes.push({
            name: path.node.id?.name || path.parent.id?.name || "anonymous",
            extends: path.node.superClass
              ? code.slice(path.node.superClass.start, path.node.superClass.end)
              : null,
            startLine: path.node.loc.start.line,
            endLine: path.node.loc.end.line,
          });
        },
        Function(path) {
          node.functions.push({
            name:
              path.node.id?.name ||
              path.parent.id?.name ||
              path.node.key?.name ||
              "anonymous",
            parameters: path.node.params.map((param) =>
              code.slice(param.start, param.end),
            ),
            startLine: path.node.loc.start.line,
            endLine: path.node.loc.end.line,
            code: code.slice(path.node.start, path.node.end),
          });
        },

        CallExpression(path) {
          if (
            path.node.callee.type === "Identifier" &&
            path.node.callee.name === "require" &&
            path.node.arguments[0]?.type === "StringLiteral"
          ) {
            node.imports.push(path.node.arguments[0].value);
          }
        },

        ExportNamedDeclaration(path) {
          if (path.node.source) {
            node.imports.push(path.node.source.value);
          }
        },

        ExportAllDeclaration(path) {
          node.imports.push(path.node.source.value);
        },

        ImportDeclaration(path) {
          node.imports.push(path.node.source.value);
        },
      });
    } catch {
      node.parseError = "Could not read functions in this file";
    }
  }
  await setStep(2);
  const fileNodes = nodes.filter((node) => node.type === "File");

  for (const file of fileNodes) {
    const functions = file.functions || [];

    for (let i = 0; i < functions.length; i++) {
      const fn = functions[i];

      nodes.push({
        id: file.id + "#function:" + i,
        name: fn.name,
        type: "Function",
        path: file.path,
        parent: file.id,
        repo: file.repo,
        parameters: fn.parameters,
        startLine: fn.startLine,
        endLine: fn.endLine,
        code: fn.code,
        usedBy: [],
      });
    }
    file.functions = functions.map(({ code, ...rest }) => rest);
  }
  for (const file of fileNodes) {
    const classes = file.classes || [];

    for (let i = 0; i < classes.length; i++) {
      const cls = classes[i];

      nodes.push({
        id: file.id + "#class:" + i,
        name: cls.name,
        type: "Class",
        path: file.path,
        parent: file.id,
        repo: file.repo,
        extends: cls.extends,
        startLine: cls.startLine,
        endLine: cls.endLine,
        usedBy: [],
      });
    }
  }
  const repositoryId = "repo:" + owner + "/" + name;

  nodes.push({
    id: repositoryId,
    name: data.name,
    type: "Repository",
    path: "",
    parent: null,
    repo: data.name,
    info: data.name,
    usedBy: [],
  });

  const connections = [];

  for (const node of nodes) {
    if (node.type !== "Repository") {
      connections.push({
        from: node.parent || repositoryId,
        to: node.id,
        type: "contains",
      });
    }
  }

  for (const node of nodes) {
    for (const imported of node.imports || []) {
      if (!imported.startsWith(".")) {
        continue;
      }

      const location = path.join(node.parent, imported);

      const possiblePaths = [
        location,
        location + ".js",
        location + ".jsx",
        location + "/index.js",
        location + "/index.jsx",
        location + ".mjs",
        location + ".cjs",
        location + "/index.mjs",
        location + "/index.cjs",
      ];

      const dependency = nodes.find(
        (item) => item.type === "File" && possiblePaths.includes(item.path),
      );

      if (dependency && !dependency.usedBy.includes(node.path)) {
        connections.push({
          from: node.id,
          to: dependency.id,
          type: "import",
        });

        dependency.usedBy.push(node.path);
      }
    }
  }
  await setStep(3);
  let functionCount = 0;

  for (const node of nodes) {
    classCount += (node.classes || []).length;
    functionCount += (node.functions || []).length;
  }

  if (res.destroyed) return;
  const repo = await Repository.findOneAndUpdate(
    { url: data.html_url.toLowerCase(), ...req.owner },
    {
      $set: {
        name: data.name,
        language: data.language || "Unknown",
        updated: new Date(),
        description: data.description || "",
        status: "Completed",
      },
    },
    {
      upsert: true,
      new: true,
      runValidators: true,
      projection: { _id: 0, __v: 0 },
    },
  ).lean();

  await setStep(4);

  const analysis = {
    repository: {
      ...repo,
      defaultBranch: data.default_branch,
      files: fileCount,
      functions: functionCount,
      classes: classCount,
      relationships: connections.length,
    },
    analyzedAt: new Date().toISOString(),
    nodes: nodes,
    connections: connections,
  };

  await Analysis.updateOne(
    { "repository.id": repo.id, ...req.owner },
    { $set: { ...analysis, ...req.owner } },
    { upsert: true, runValidators: true },
  );
  return res.json(analysis);
});

app.get("/api/repositories/:id/analysis", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id)) {
    return res.status(404).json({ error: "Analysis not found" });
  }

  const analysis = await Analysis.findOne(
    { "repository.id": id, ...req.owner },
    { _id: 0, __v: 0 },
  ).lean();

  if (!analysis) {
    return res.status(404).json({ error: "Analysis not found" });
  }

  res.json(analysis);
});

app.post("/api/reset-password", validation.resetPassword, async (req, res) => {
  const { email, securityAnswer, newPassword } = req.body;

  if (!email || !securityAnswer || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "Please fill in all fields.",
    });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  const answer = securityAnswer.trim().toLowerCase();

  if (!user || !(await bcrypt.compare(answer, user.securityAnswerHash))) {
    return res.status(400).json({
      success: false,
      message: "The email or answer is incorrect.",
    });
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  return res.json({
    success: true,
    message: "Your password has been reset. You can now log in.",
  });
});

// Mock the resend action for the Check Email page; no email is actually sent.
app.post("/api/resend-email", (req, res) => {
  const { email, purpose } = req.body;
  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Missing email",
    });
  }

  if (!["signup", "reset"].includes(purpose)) {
    return res.status(400).json({
      success: false,
      message: "Invalid email purpose. Expected 'signup' or 'reset'",
    });
  }

  res.json({
    success: true,
    message: `Simulated ${purpose === "signup" ? "verification" : "password reset"} email for ${email}. No email was sent.`,
  });
});

app.get("/api/profile", (req, res) => {
  res.json({
    ...req.user,
    image: "/images/profile.png",
  });
});

app.patch("/api/profile", async (req, res) => {
  const { name, bio } = req.body || {};

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Please enter a display name."});
  }

  if (typeof bio !== "string") {
    return res.status(400).json({ message: "Bio must be text." });
  }

  const profile = await User.findByIdAndUpdate(
    req.user._id,
    { name: name.trim(), bio: bio.trim() },
    { new: true, runValidators: true }
  ).select("name username email bio");

  if (!profile) {
    return res.status(404).json({ message: "Profile not found." });
  }

  res.json({ ...profile.toObject(), image: "/images/profile.png" });
});

app.use(["/api/auth", "/api"], authRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res
    .status(err.code === 11000 ? 409 : 500)
    .json({ error: "Something went wrong." });
});
module.exports = app;
