import { assert } from "chai";
import request from "supertest";
import app from "../app.js";
import { getToken } from "./helpers/setup.mjs";

it("returns profile details", async () => {
  const res = await request(app)
    .get("/api/profile")
    .set("Authorization", "Bearer " + getToken());

  assert.equal(res.status, 200);
  assert.equal(res.body.username, "tester");
  assert.isString(res.body.bio);
});
