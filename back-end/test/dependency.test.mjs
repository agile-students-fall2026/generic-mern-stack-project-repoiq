import { assert } from "chai";
import request from "supertest";
import app from "../app.js";
import { getToken } from "./helpers/setup.mjs";

const fetch = global.fetch;

function mockGitHub() {
  const data = [
    {
      name: "my-repo",
      default_branch: "main",
      html_url: "https://github.com/test/my-repo",
    },
    {
      tree: [
        { type: "blob", path: "main.js", url: "mock:main" },
        { type: "blob", path: "test.js", url: "mock:test" },
      ],
    },
    {
      content: Buffer.from(
        "export function foo() {}\nexport class Bar {}",
      ).toString("base64"),
    },
    {
      content: Buffer.from('import { foo } from "./main.js";').toString(
        "base64",
      ),
    },
  ];

  global.fetch = async () => ({
    ok: true,
    json: async () => data.shift(),
  });
}

describe("Component details", () => {
  afterEach(() => {
    global.fetch = fetch;
  });

  it("provides dependencies for component details", async () => {
    mockGitHub();

    const res = await request(app)
      .post("/api/repositories/analyze")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "https://github.com/test/my-repo" });

    assert.equal(res.status, 200);

    const main = res.body.nodes.find((node) => node.id === "main.js");
    const testFile = res.body.nodes.find((node) => node.id === "test.js");

    assert.deepEqual(testFile.imports, ["./main.js"]);
    assert.deepEqual(main.usedBy, ["test.js"]);
  });

  it("rejects an invalid repository URL", async () => {
    const res = await request(app)
      .post("/api/repositories/analyze")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "not-a-github-url" });

    assert.equal(res.status, 400);
    assert.equal(
      res.body.error,
      "Enter a GitHub URL like https://github.com/owner/repo.",
    );
  });

  it("provides functions and classes for component details", async () => {
    mockGitHub();

    const res = await request(app)
      .post("/api/repositories/analyze")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "https://github.com/test/my-repo" });

    assert.equal(res.status, 200);

    const main = res.body.nodes.find((node) => node.id === "main.js");

    assert.equal(main.functions[0].name, "foo");
    assert.equal(main.classes[0].name, "Bar");
  });
});
