const mongoose = require("mongoose");
const repositorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    default: "Unknown",
  },
  status: {
    type: String,
    default: "Pending",
  },
});
module.exports = mongoose.model("Repository", repositorySchema);