import { expect } from "chai";
import request from "supertest";
import app from "../app.js";
import { getToken } from "./helpers/setup.mjs";

describe("Repository API", () => {
  it("adds a repository with a valid URL", async () => {
    const res = await request(app)
      .post("/api/repositories")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "https://github.com/facebook/react" });

    expect(res.status).to.equal(201);
    expect(res.body.name).to.equal("react");
    expect(res.body.url).to.equal("https://github.com/facebook/react");
  });

  it("returns the repository list", async () => {
    await request(app)
      .post("/api/repositories")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "https://github.com/test/list-repo" });

    const res = await request(app)
      .get("/api/repositories")
      .set("Authorization", "Bearer " + getToken());

    expect(res.status).to.equal(200);
    expect(res.body).to.be.an("array");
    expect(res.body.length).to.be.greaterThan(0);
  });

  it("returns repository details", async () => {
    const added = await request(app)
      .post("/api/repositories")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "https://github.com/test/details-repo" });

    const res = await request(app)
      .get("/api/repositories/" + added.body.id)
      .set("Authorization", "Bearer " + getToken());

    expect(res.status).to.equal(200);
    expect(res.body.id).to.equal(added.body.id);
    expect(res.body.name).to.equal("details-repo");
  });

  it("returns 404 for an unknown repository", async () => {
    const res = await request(app)
      .get("/api/repositories/999")
      .set("Authorization", "Bearer " + getToken());

    expect(res.status).to.equal(404);
    expect(res.body.error).to.equal("Repository not found");
  });

  it("rejects an invalid GitHub URL", async () => {
    const res = await request(app)
      .post("/api/repositories")
      .set("Authorization", "Bearer " + getToken())
      .send({ url: "invalid-url" });

    expect(res.status).to.equal(400);
    expect(res.body.error).to.equal(
      "Enter a GitHub URL like https://github.com/owner/repo.",
    );
  });
});
