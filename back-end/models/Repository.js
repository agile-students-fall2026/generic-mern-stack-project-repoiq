const mongoose = require("mongoose");
const repositorySchema = new mongoose.Schema({
  id: {
    type: Number,
    default: Date.now,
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
  updated: {
    type: String,
    default: "Just now",
  },
  status: {
    type: String,
    default: "Pending",
  },
});
module.exports = mongoose.model("Repository", repositorySchema);