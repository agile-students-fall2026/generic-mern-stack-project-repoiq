import { assert } from "chai";
import request from "supertest";
import app from "../app.js";

describe("Profile image", () => {
  it("does not send the profile when the user is not logged in", async () => {
    const res = await request(app).get("/api/profile");

    assert.equal(res.status, 401);
    assert.equal(res.body.message, "Please log in again.");
    assert.isUndefined(res.body.image);
  });

  it("does not send the profile when the token is not valid", async () => {
    const res = await request(app)
      .get("/api/profile")
      .set("Authorization", "Bearer faketoken");

    assert.equal(res.status, 401);
    assert.isUndefined(res.body.image);
  });
});
