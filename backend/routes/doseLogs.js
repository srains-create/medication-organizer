const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET all dose logs
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        dl.dose_log_id,
        dl.user_id,
        dl.medication_id,
        m.medication_name,
        dl.scheduled_date,
        dl.status,
        dl.time_taken,
        dl.notes
      FROM dose_logs dl
      JOIN medications m
        ON dl.medication_id = m.medication_id
      ORDER BY dl.scheduled_date DESC
    `);

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Get dose logs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve dose logs",
      error: error.message
    });
  }
});

// GET one dose log by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `
        SELECT
          dl.dose_log_id,
          dl.user_id,
          dl.medication_id,
          m.medication_name,
          dl.scheduled_date,
          dl.status,
          dl.time_taken,
          dl.notes
        FROM dose_logs dl
        JOIN medications m
          ON dl.medication_id = m.medication_id
        WHERE dl.dose_log_id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Dose log not found"
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error("Get dose log error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve dose log",
      error: error.message
    });
  }
});

// CREATE a dose log
router.post("/", async (req, res) => {
  try {
    const {
      user_id,
      medication_id,
      scheduled_date,
      status,
      time_taken,
      notes
    } = req.body;

    if (!user_id || !medication_id || !scheduled_date || !status) {
      return res.status(400).json({
        success: false,
        message:
          "User ID, medication ID, scheduled date, and status are required"
      });
    }

    const allowedStatuses = ["pending", "taken", "missed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be pending, taken, or missed"
      });
    }

    const [result] = await pool.query(
      `
        INSERT INTO dose_logs (
          user_id,
          medication_id,
          scheduled_date,
          status,
          time_taken,
          notes
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        user_id,
        medication_id,
        scheduled_date,
        status,
        time_taken || null,
        notes || null
      ]
    );

    const [rows] = await pool.query(
      `
        SELECT
          dl.dose_log_id,
          dl.user_id,
          dl.medication_id,
          m.medication_name,
          dl.scheduled_date,
          dl.status,
          dl.time_taken,
          dl.notes
        FROM dose_logs dl
        JOIN medications m
          ON dl.medication_id = m.medication_id
        WHERE dl.dose_log_id = ?
      `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Dose log created successfully",
      data: rows[0]
    });
  } catch (error) {
    console.error("Create dose log error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create dose log",
      error: error.message
    });
  }
});

module.exports = router;