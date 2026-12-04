const mongoose = require("mongoose");
const analysisSchema = new mongoose.Schema({
  repository: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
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
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
});
module.exports = mongoose.model("Analysis", analysisSchema);
