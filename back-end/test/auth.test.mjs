import { assert } from "chai";
import request from "supertest";
import app from "../app.js";

function signUp(email) {
  return request(app).post("/api/signup").send({
    name: "Auth User",
    email: email,
    password: "abc12345",
    securityAnswer: "Max",
  });
}

describe("Signup with the database", () => {
  it("creates an account and sends back a token", async () => {
    const res = await signUp("new-user@example.com");

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.isString(res.body.token);
    assert.equal(res.body.user.email, "new-user@example.com");
    assert.isUndefined(res.body.user.passwordHash);
  });

  it("returns 409 when the email is already registered", async () => {
    await signUp("taken@example.com");
    const res = await signUp("taken@example.com");

    assert.equal(res.status, 409);
    assert.equal(res.body.message, "Email already registered");
  });
});

describe("Login with the database", () => {
  it("logs in with the right password and sends back a token", async () => {
    await signUp("login-user@example.com");

    const res = await request(app)
      .post("/api/login")
      .send({ email: "login-user@example.com", password: "abc12345" });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.isString(res.body.token);
    assert.equal(res.body.user.email, "login-user@example.com");
  });

  it("returns 401 when the password is wrong", async () => {
    await signUp("wrong-password@example.com");

    const res = await request(app)
      .post("/api/login")
      .send({ email: "wrong-password@example.com", password: "wrong12345" });

    assert.equal(res.status, 401);
    assert.equal(res.body.message, "Invalid email or password");
  });

  it("returns 401 when the account does not exist", async () => {
    const res = await request(app)
      .post("/api/login")
      .send({ email: "nobody@example.com", password: "abc12345" });

    assert.equal(res.status, 401);
    assert.equal(res.body.message, "Invalid email or password");
  });
});

describe("Reset password with the database", () => {
  it("saves the new password so the user can log in with it", async () => {
    await signUp("reset-user@example.com");

    const reset = await request(app).post("/api/reset-password").send({
      email: "reset-user@example.com",
      securityAnswer: "max",
      newPassword: "newpass123",
    });

    assert.equal(reset.status, 200);
    assert.equal(reset.body.success, true);

    const newLogin = await request(app)
      .post("/api/login")
      .send({ email: "reset-user@example.com", password: "newpass123" });

    assert.equal(newLogin.status, 200);

    const oldLogin = await request(app)
      .post("/api/login")
      .send({ email: "reset-user@example.com", password: "abc12345" });

    assert.equal(oldLogin.status, 401);
  });

  it("returns 400 when the security answer is wrong", async () => {
    await signUp("wrong-answer@example.com");

    const res = await request(app).post("/api/reset-password").send({
      email: "wrong-answer@example.com",
      securityAnswer: "Buddy",
      newPassword: "newpass123",
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, "The email or answer is incorrect.");
  });
});
