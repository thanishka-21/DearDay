
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/database");
const authRoutes = require("./routes/auth");
const journalRoutes = require("./routes/journal");

const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://dear-day-two.vercel.app",
    ],
  })
);

app.use(express.json());

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/journal", journalRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "DearDay API is running!",
  });
});

// MySQL connection test
app.get("/api/health", async (req, res) => {
  let connection;

  try {
    connection = await db.getConnection();
    await connection.ping();

    res.json({
      success: true,
      message: "DearDay connected to MySQL!",
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  } finally {
    if (connection) connection.release();
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`DearDay backend running on port ${PORT}`);
});
