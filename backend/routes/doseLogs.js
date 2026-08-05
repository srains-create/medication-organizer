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
        WHERE dl.user_id = ?
        ORDER BY dl.scheduled_date DESC,
         dl.dose_log_id DESC
    `, [req.session.user_id]);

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
            AND dl.user_id = ?
      `,
      [id, req.session.user_id]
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
    medication_id,
    scheduled_date,
    status,
    time_taken,
    notes
    } = req.body;

    const userId = req.session.user_id;

    if (!medication_id || !scheduled_date || !status) {
    return res.status(400).json({
        success: false,
        message:
        "Medication ID, scheduled date, and status are required"
    });
    }

    const allowedStatuses = ["pending", "taken", "missed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be pending, taken, or missed"
      });
    }

    const [ownership] = await pool.query(
        `
            SELECT medication_id
            FROM user_medications
            WHERE user_id = ?
            AND medication_id = ?
        `,
        [userId, medication_id]
        );

        if (ownership.length === 0) {
        return res.status(404).json({
            success: false,
            message: "Medication not found."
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
        userId,
        medication_id,
        scheduled_date,
        status,
        time_taken || null,
        notes || null,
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
        WHERE dl.user_id = ?
        ORDER BY dl.scheduled_date DESC,
         dl.dose_log_id DESC
      `,
      [req.session.user_id]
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

// UPDATE a dose log
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.user_id;

    const {
      medication_id,
      scheduled_date,
      status,
      time_taken,
      notes
    } = req.body;

    if (!medication_id || !scheduled_date || !status) {
      return res.status(400).json({
        success: false,
        message:
          "Medication ID, scheduled date, and status are required"
      });
    }

    const [ownership] = await pool.query(
    `
        SELECT medication_id
        FROM user_medications
        WHERE user_id = ?
        AND medication_id = ?
    `,
    [userId, medication_id]
    );

    if (ownership.length === 0) {
    return res.status(404).json({
        success: false,
        message: "Medication not found."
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
        UPDATE dose_logs
        SET
          user_id = ?,
          medication_id = ?,
          scheduled_date = ?,
          status = ?,
          time_taken = ?,
          notes = ?
        WHERE dose_log_id = ?
            AND user_id = ?
      `,
      [
        userId,
        medication_id,
        scheduled_date,
        status,
        time_taken || null,
        notes || null,
        id,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Dose log not found"
      });
    }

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
            AND dl.user_id = ?
      `,
      [id, userId]
    );

    res.json({
      success: true,
      message: "Dose log updated successfully",
      data: rows[0]
    });
  } catch (error) {
    console.error("Update dose log error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update dose log",
      error: error.message
    });
  }
});

// DELETE a dose log
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM dose_logs WHERE dose_log_id = ?  AND user_id = ?",
      [id, req.session.user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Dose log not found"
      });
    }

    res.json({
      success: true,
      message: "Dose log deleted successfully"
    });
  } catch (error) {
    console.error("Delete dose log error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete dose log",
      error: error.message
    });
  }
});

module.exports = router;