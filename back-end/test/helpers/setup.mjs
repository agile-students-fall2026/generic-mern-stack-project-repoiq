import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User from "../../models/User.js";

let mongo;
let token;

export const mochaHooks = {
  async beforeAll() {
    this.timeout(60000);
    process.env.JWT_SECRET = "test-secret";

    mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(mongo.getUri());

    const user = await User.create({
      name: "Test User",
      email: "tester@example.com",
      username: "tester",
      passwordHash: "not-a-real-hash",
      securityAnswerHash: "not-a-real-hash",
    });

    token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET);
  },

  async afterAll() {
    await mongoose.disconnect();
    await mongo.stop();
  },
};

export function getToken() {
  return token;
}
