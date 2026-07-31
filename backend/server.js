const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const medicationRoutes = require("./routes/medications");
const pharmacyRoutes = require("./routes/pharmacies");
const doseLogRoutes = require("./routes/doseLogs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use("/api/medications", medicationRoutes);
app.use("/api/pharmacies", pharmacyRoutes);
app.use("/api/dose-logs", doseLogRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "Medication Organizer API is running"
  });
});

app.get("/api/database-test", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS connected");

    res.json({
      success: true,
      message: "Database connection successful",
      result: rows
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});