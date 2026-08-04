const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const medicationRoutes = require("./routes/medications");
const pharmacyRoutes = require("./routes/pharmacies");
const doseLogRoutes = require("./routes/doseLogs");

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.use(cors());
app.use(express.json());

app.use("/api/medications", medicationRoutes);
app.use("/api/pharmacies", pharmacyRoutes);
app.use("/api/dose-logs", doseLogRoutes);

// app.get("/", (req, res) => {
//   res.json({
//     message: "Medication Organizer API is running"
//   });
// });

// medications route (root route)
app.get("/", async (req, res) => {
  try {
    const [medications] = await pool.query(`
      SELECT *, DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date
      FROM medications
      ORDER BY scheduled_time
    `);

    res.render("medications", { medications });

  } catch (error) {
    console.error("Medication list integration error:", error);

    res.status(500).send("Unable to load medications" + error);
  }
});

// dose log route
app.get("/dose_history", async (req, res) => {
  try {
    const [doseLogs] = await pool.query(`
      SELECT
        dl.dose_log_id,
        dl.user_id,
        dl.medication_id,
        m.medication_name,
        DATE_FORMAT(dl.scheduled_date, '%Y-%m-%d') AS scheduled_date,
        dl.status,
        dl.time_taken,
        dl.notes
      FROM dose_logs dl
      JOIN medications m
        ON dl.medication_id = m.medication_id
      ORDER BY dl.scheduled_date DESC
    `);

    res.render("dose_history", { doseLogs });
  } catch (error) {
    console.error("Dose log integration error:", error);

    res.status(500).send("Unable to load dose history" + error);
  }
});

// preferred pharmacies route
app.get("/pharmacies", async (req, res) => {
  try {
    const [pharmacies] = await pool.query(`
      SELECT *
      FROM pharmacies
      ORDER BY pharmacy_name
    `);

    res.render("pharmacies", { pharmacies });
  } catch (error) {
    console.error("Pharmacy integration error:", error);

    res.status(500).send("Unable to load pharmacies" + error);
  }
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

app.get("/medication/new", (req, res) => {
  res.render("newMedication");
});

app.get("/medication/edit", async (req, res) => {
  try {
    const medicationId = req.query.medicationId;

    if (!medicationId) {
      return res.status(400).send("Medication ID is required");
    }

    const sql = `
      SELECT
        medication_id,
        medication_name,
        dosing_instructions,
        frequency,
        scheduled_time,
        DATE_FORMAT(start_date, '%Y-%m-%d') AS start_date,
        notes
      FROM medications
      WHERE medication_id = ?
    `;

    const [rows] = await pool.query(sql, [medicationId]);

    if (rows.length === 0) {
      return res.status(404).send("Medication not found");
    }

    res.render("editMedication", {
      medication: rows[0]
    });
  } catch (error) {
    console.error("Medication edit integration error:", error);
    res.status(500).send("Unable to load medication");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});