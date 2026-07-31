const express = require("express");
const router = express.Router();
const pool = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM medications");
    res.json(rows);
  } catch (error) {
    console.error("Medication route error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve medications",
      error: error.message
    });
  }
});

// GET one medication by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT * FROM medications WHERE medication_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Medication not found"
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Database error",
      error: error.message
    });
  }
});

// CREATE a medication
router.post("/", async (req, res) => {
  try {
    const {
      medication_name,
      dosing_instructions,
      frequency,
      scheduled_time,
      start_date,
      notes
    } = req.body;

    if (
      !medication_name ||
      !frequency ||
      !scheduled_time ||
      !start_date
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Medication name, frequency, scheduled time, and start date are required"
      });
    }

    const sql = `
      INSERT INTO medications (
        medication_name,
        dosing_instructions,
        frequency,
        scheduled_time,
        start_date,
        notes
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const values = [
      medication_name,
      dosing_instructions || null,
      frequency,
      scheduled_time,
      start_date,
      notes || null
    ];

    const [result] = await pool.query(sql, values);

    const [rows] = await pool.query(
      "SELECT * FROM medications WHERE medication_id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Medication created successfully",
      data: rows[0]
    });
  } catch (error) {
    console.error("Create medication error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create medication",
      error: error.message
    });
  }
});

// UPDATE a medication
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
      medication_name,
      dosing_instructions,
      frequency,
      scheduled_time,
      start_date,
      notes
    } = req.body;

    const sql = `
      UPDATE medications
      SET
        medication_name = ?,
        dosing_instructions = ?,
        frequency = ?,
        scheduled_time = ?,
        start_date = ?,
        notes = ?
      WHERE medication_id = ?
    `;

    const values = [
      medication_name,
      dosing_instructions,
      frequency,
      scheduled_time,
      start_date,
      notes,
      id
    ];

    const [result] = await pool.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Medication not found"
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM medications WHERE medication_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Medication updated successfully",
      data: rows[0]
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Unable to update medication",
      error: error.message
    });
  }
});

// DELETE a medication
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM medications WHERE medication_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Medication not found"
      });
    }

    res.json({
      success: true,
      message: "Medication deleted successfully"
    });
  } catch (error) {
    console.error("Delete medication error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete medication",
      error: error.message
    });
  }
});

module.exports = router;