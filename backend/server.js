const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const csvRoutes = require("./src/routes/csvRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CSV Data Explorer API is running",
  });
});

// CSV routes
app.use("/api/csv", csvRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "File size must be less than 10 MB",
    });
  }

  if (err.message === "Only CSV files are allowed") {
    return res.status(400).json({
      success: false,
      message: "Only CSV files are allowed",
    });
  }

  res.status(500).json({
    success: false,
    message: "Something went wrong",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});