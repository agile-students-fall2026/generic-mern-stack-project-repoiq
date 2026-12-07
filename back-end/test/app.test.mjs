import { assert } from "chai";
import request from "supertest";
import app from "../app.js";
import { getToken } from "./helpers/setup.mjs";

const fetch = global.fetch;

afterEach(() => {
  global.fetch = fetch;
});

it("counts repository files", async () => {
  const data = [
    {
      name: "foobar",
      default_branch: "main",
      html_url: "https://github.com/test/test",
    },
    { tree: [{ type: "blob", path: "app.js", url: "mock:app" }] },
    {
      content: Buffer.from("function foo() {}").toString("base64"),
    },
  ];

  global.fetch = async () => ({
    ok: true,
    json: async () => data.shift(),
  });

  const res = await request(app)
    .post("/api/repositories/analyze")
    .set("Authorization", "Bearer " + getToken())
    .send({ url: "https://github.com/test/test" });

  assert.equal(res.status, 200);
  assert.equal(res.body.repository.files, 1);
}).timeout(6000);
