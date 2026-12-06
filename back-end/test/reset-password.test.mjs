import { assert } from "chai";
import request from "supertest";
import app from "../app.js";

describe("POST /api/reset-password", () => {
  it("returns 400 when the email is missing", async () => {
    const res = await request(app).post("/api/reset-password").send({
      securityAnswer: "Max",
      newPassword: "newpass123",
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Email is required.");
  });

  it("returns 400 when the security answer is missing", async () => {
    const res = await request(app).post("/api/reset-password").send({
      email: "reset@example.com",
      newPassword: "newpass123",
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Security answer is required.");
  });

  it("returns 400 when the new password is too weak", async () => {
    const res = await request(app).post("/api/reset-password").send({
      email: "reset@example.com",
      securityAnswer: "Max",
      newPassword: "abc",
    });

    assert.equal(res.status, 400);
    assert.equal(
      res.body.message,
      "Password must have at least 8 characters, a letter and a number, and be no more than 72 bytes.",
    );
  });
});
