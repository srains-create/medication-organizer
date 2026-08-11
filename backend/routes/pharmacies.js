const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// // GET all pharmacies
// router.get("/", async (req, res) => {
//   try {
//     const [rows] = await pool.query("SELECT * FROM pharmacies");

//     res.json({
//       success: true,
//       count: rows.length,
//       data: rows
//     });
//   } catch (error) {
//     console.error("Get pharmacies error:", error);

//     res.status(500).json({
//       success: false,
//       message: "Unable to retrieve pharmacies",
//       error: error.message
//     });
//   }
// });

// GET pharmacies belonging to the logged in user
router.get("/", async (req, res) => {
  try {
    const userId = req.session.user_id;

    const [rows] = await pool.query(
      `SELECT *
      FROM pharmacies
      WHERE user_id = ?
      ORDER BY pharmacy_name`,
      [userId]
    );

    res.json({
      success: true,
      count: rows.length,
      data: rows
    });

  } catch (error) {
    console.error("Get pharmacies error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve pharmacies"
    });
  }
});

// // GET one pharmacy
// router.get("/:id", async (req, res) => {
//   try {
//     const { id } = req.params;

//     const [rows] = await pool.query(
//       "SELECT * FROM pharmacies WHERE pharmacy_id = ?",
//       [id]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Pharmacy not found"
//       });
//     }

//     res.json({
//       success: true,
//       data: rows[0]
//     });
//   } catch (error) {
//     console.error("Get pharmacy error:", error);

//     res.status(500).json({
//       success: false,
//       message: "Unable to retrieve pharmacy",
//       error: error.message
//     });
//   }
// });

// GET one pharmacy belonging to the logged in user
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.user_id;

    const [rows] = await pool.query(
      `SELECT * FROM pharmacies
                WHERE pharmacy_id = ?
                AND user_id = ?`,
      [id, userId]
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
      message: "Unable to retrieve pharmacy"
    });
  }
});

// CREATE a pharmacy
router.post("/", async (req, res) => {
  try {
    const {
      pharmacy_name,
      phone,
      address,
      notes
    } = req.body;

    const userId = req.session.user_id;

    if (!pharmacy_name || !pharmacy_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Pharmacy name is required."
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
      userId,
      pharmacy_name.trim(),
      phone?.trim() || null,
      address?.trim() || null,
      notes?.trim() || null
    ];

    const [result] = await pool.query(sql, values);

    const [rows] = await pool.query(
      `
        SELECT *
        FROM pharmacies
        WHERE pharmacy_id = ?
          AND user_id = ?
      `,
      [result.insertId, userId]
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
      message: "Unable to create pharmacy"
    });
  }
});

// UPDATE a pharmacy
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.session.user_id;

    const {
      pharmacy_name,
      phone,
      address,
      notes
    } = req.body;

    if (!pharmacy_name || !pharmacy_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Pharmacy name is required."
      });
    }

    const sql = `
      UPDATE pharmacies
      SET
        pharmacy_name = ?,
        phone = ?,
        address = ?,
        notes = ?
      WHERE pharmacy_id = ?
        AND user_id = ?
    `;

    const values = [
      pharmacy_name.trim(),
      phone?.trim() || null,
      address?.trim() || null,
      notes?.trim() || null,
      id,
      userId
    ];

    const [result] = await pool.query(sql, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Pharmacy not found."
      });
    }

    const [rows] = await pool.query(
      `
        SELECT *
        FROM pharmacies
        WHERE pharmacy_id = ?
          AND user_id = ?
      `,
      [id, userId]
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
      message: "Unable to update pharmacy"
    });
  }
});

// DELETE a pharmacy
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
    `
        DELETE FROM pharmacies
        WHERE pharmacy_id = ?
        AND user_id = ?
    `,
    [id, req.session.user_id]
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