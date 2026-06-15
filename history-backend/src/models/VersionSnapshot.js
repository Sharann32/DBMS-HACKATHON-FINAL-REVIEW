const mongoose = require("mongoose");

const versionSnapshotSchema = new mongoose.Schema({
  userId: { type: Number, required: true, index: true },
  version: { type: Number, required: true },
  snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
  createdAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model("VersionSnapshot", versionSnapshotSchema);
