const mongoose = require("mongoose");
const analysisSchema = new mongoose.Schema({
  repository: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Repository",
    required: true,
  },
  files: {
    type: Number,
    default: 0,
  },
  functions: {
    type: Number,
    default: 0,
  },
  classes: {
    type: Number,
    default: 0,
  },
  relationships: {
    type: Number,
    default: 0,
  },
  nodes: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },
  connections: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },
  analyzedAt: {
    type: Date,
    default: Date.now,
  },
});
module.exports = mongoose.model("Analysis", analysisSchema);