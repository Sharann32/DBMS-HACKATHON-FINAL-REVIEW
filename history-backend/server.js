require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const historyRoutes = require("./src/routes/historyRoutes");

const app = express();
const PORT = process.env.PORT || 8082;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/settings_history";

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Routes
app.use("/api/history", historyRoutes);

// Health Endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", service: "History Node.js" });
});

// Start Server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB History DB");
    app.listen(PORT, () => {
      console.log(`Node.js Analytics Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
