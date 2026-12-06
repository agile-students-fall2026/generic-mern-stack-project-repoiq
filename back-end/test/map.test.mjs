import { assert } from "chai";
import request from "supertest";
import app from "../app.js";

describe("Map data", () => {
  it("returns 401 when the user is not logged in", async () => {
    const res = await request(app).get("/api/repositories/123/analysis");

    assert.equal(res.status, 401);
    assert.equal(res.body.message, "Please log in again.");
  });

  it("returns 401 when the token is not valid", async () => {
    const res = await request(app)
      .get("/api/repositories/123/analysis")
      .set("Authorization", "Bearer faketoken");

    assert.equal(res.status, 401);
    assert.equal(res.body.message, "Please log in again.");
  });
});
