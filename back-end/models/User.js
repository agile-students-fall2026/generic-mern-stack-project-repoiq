const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  securityAnswerHash: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    default: "",
  },
  bio: {
    type: String,
    default: "",
  },
});
module.exports = mongoose.model("User", userSchema);