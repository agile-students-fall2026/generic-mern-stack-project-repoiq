import { assert } from "chai";
import request from "supertest";
import app from "../app.js";

describe("POST /api/login", () => {
  it("returns 400 when the password is missing", async () => {
    const res = await request(app)
      .post("/api/login")
      .send({ email: "test@example.com" });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Password is required.");
  });

  it("returns 400 when the email is not valid", async () => {
    const res = await request(app)
      .post("/api/login")
      .send({ email: "test", password: "abc12345" });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Enter a valid email address.");
  });

  it("checks the email on /api/auth/login too", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "test", password: "abc12345" });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Enter a valid email address.");
  });
});

describe("POST /api/signup", () => {
  it("returns 400 when the name is missing", async () => {
    const res = await request(app).post("/api/signup").send({
      email: "test@example.com",
      password: "abc12345",
      securityAnswer: "Max",
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Name is required.");
  });

  it("returns 400 when the password is too weak", async () => {
    const res = await request(app).post("/api/signup").send({
      name: "Test User",
      email: "test@example.com",
      password: "abc",
      securityAnswer: "Max",
    });

    assert.equal(res.status, 400);
    assert.equal(
      res.body.message,
      "Password must have at least 8 characters, a letter and a number, and be no more than 72 bytes.",
    );
  });

  it("returns 400 when the security answer is missing", async () => {
    const res = await request(app).post("/api/signup").send({
      name: "Test User",
      email: "test@example.com",
      password: "abc12345",
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "Security answer is required.");
  });
});
