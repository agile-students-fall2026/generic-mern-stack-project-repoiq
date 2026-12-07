const mongoose = require("mongoose");
const repositorySchema = new mongoose.Schema({
  id: {
    type: Number,
    unique: true,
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
    type: Date,
    default: Date.now,
  },
  description: { type: String, default: "" },
  status: {
    type: String,
    default: "Pending",
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
});

repositorySchema.index({ userId: 1, url: 1 }, { unique: true });
module.exports = mongoose.model("Repository", repositorySchema);
