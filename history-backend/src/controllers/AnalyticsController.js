const AnalyticsEvent = require("../models/AnalyticsEvent");

// Create Event
exports.createEvent = async (req, res) => {
  try {
    const { userId, eventCategory, eventType, payload } = req.body;
    
    // Simple validation
    if (!userId || !eventCategory || !eventType) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newEvent = new AnalyticsEvent({
      userId,
      eventCategory,
      eventType,
      payload
    });

    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    console.error("Error creating event:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Events (Admin or Self)
exports.getEvents = async (req, res) => {
  try {
    const { userId, category, limit = 50 } = req.query;
    
    const query = {};
    
    // Non-admins can only see their own events
    if (req.user.role !== "ROLE_ADMIN") {
      query.userId = req.user.id;
    } else if (userId) {
      query.userId = parseInt(userId);
    }

    if (category) {
      query.eventCategory = category;
    }

    const events = await AnalyticsEvent.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Get Analytics Stats (Admin Only)
exports.getStats = async (req, res) => {
  try {
    const totalEvents = await AnalyticsEvent.countDocuments();
    
    // Aggregation pipeline to count events by category
    const categoryStats = await AnalyticsEvent.aggregate([
      { $group: { _id: "$eventCategory", count: { $sum: 1 } } }
    ]);

    // Format output
    const formattedStats = {
      total: totalEvents,
      byCategory: {}
    };

    categoryStats.forEach(stat => {
      formattedStats.byCategory[stat._id] = stat.count;
    });

    res.status(200).json(formattedStats);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
