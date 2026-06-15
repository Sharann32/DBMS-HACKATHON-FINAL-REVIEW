const mongoose = require("mongoose");

const analyticsEventSchema = new mongoose.Schema({
  userId: {
    type: Number,
    required: true,
    index: true
  },
  eventCategory: {
    type: String,
    required: true,
    enum: ["activity_log", "configuration_history", "security_event"],
    index: true
  },
  eventType: {
    type: String,
    required: true
  },
  payload: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Create compound index for fast filtering by user and category
analyticsEventSchema.index({ userId: 1, eventCategory: 1, timestamp: -1 });

module.exports = mongoose.model("AnalyticsEvent", analyticsEventSchema);
