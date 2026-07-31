const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET all pharmacies
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM pharmacies");

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Get pharmacies error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve pharmacies",
      error: error.message
    });
  }
});

// GET one pharmacy
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT * FROM pharmacies WHERE pharmacy_id = ?",
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Pharmacy not found"
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error("Get pharmacy error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve pharmacy",
      error: error.message
    });
  }
});

// CREATE a pharmacy
router.post("/", async (req, res) => {
  try {
    const {
      user_id,
      pharmacy_name,
      phone,
      address,
      notes
    } = req.body;

    if (!user_id || !pharmacy_name) {
      return res.status(400).json({
        success: false,
        message: "User ID and pharmacy name are required"
      });
    }

    const sql = `
      INSERT INTO pharmacies (
        user_id,
        pharmacy_name,
        phone,
        address,
        notes
      )
      VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
      user_id,
      pharmacy_name,
      phone || null,
      address || null,
      notes || null
    ];

    const [result] = await pool.query(sql, values);

    const [rows] = await pool.query(
      "SELECT * FROM pharmacies WHERE pharmacy_id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Pharmacy created successfully",
      data: rows[0]
    });
  } catch (error) {
    console.error("Create pharmacy error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create pharmacy",
      error: error.message
    });
  }
});

// UPDATE a pharmacy
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const {
      user_id,
      pharmacy_name,
      phone,
      address,
      notes
    } = req.body;

    const sql = `
      UPDATE pharmacies
      SET
        user_id = ?,
        pharmacy_name = ?,
        phone = ?,
        address = ?,
        notes = ?
      WHERE pharmacy_id = ?
    `;

    const values = [
      user_id,
      pharmacy_name,
      phone,
      address,
      notes,
      id
    ];

    const [result] = await pool.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Pharmacy not found"
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM pharmacies WHERE pharmacy_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Pharmacy updated successfully",
      data: rows[0]
    });
  } catch (error) {
    console.error("Update pharmacy error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update pharmacy",
      error: error.message
    });
  }
});

// DELETE a pharmacy
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM pharmacies WHERE pharmacy_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Pharmacy not found"
      });
    }

    res.json({
      success: true,
      message: "Pharmacy deleted successfully"
    });
  } catch (error) {
    console.error("Delete pharmacy error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete pharmacy",
      error: error.message
    });
  }
});

module.exports = router;