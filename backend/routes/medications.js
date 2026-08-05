const express = require("express");
const router = express.Router();
const pool = require("../config/db");

const allowedFrequencies = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "As needed"
];

function validateMedication(body) {
  const medication = {
    medication_name:
      typeof body.medication_name === "string"
        ? body.medication_name.trim()
        : "",

    dosing_instructions:
      typeof body.dosing_instructions === "string"
        ? body.dosing_instructions.trim()
        : "",

    frequency:
      typeof body.frequency === "string"
        ? body.frequency.trim()
        : "",

    scheduled_time:
      typeof body.scheduled_time === "string"
        ? body.scheduled_time.trim()
        : "",

    start_date:
      typeof body.start_date === "string"
        ? body.start_date.trim()
        : "",

    notes:
      typeof body.notes === "string"
        ? body.notes.trim()
        : ""
  };

  if (!medication.medication_name) {
    return {
      error: "Medication name cannot be empty or contain only spaces."
    };
  }

  if (medication.medication_name.length > 150) {
    return {
      error: "Medication name cannot exceed 150 characters."
    };
  }

  if (!medication.dosing_instructions) {
    return {
      error: "Dosing instructions cannot be empty or contain only spaces."
    };
  }

  if (medication.dosing_instructions.length > 255) {
    return {
      error: "Dosing instructions cannot exceed 255 characters."
    };
  }

  if (!allowedFrequencies.includes(medication.frequency)) {
    return {
      error: "Please select a valid frequency."
    };
  }

  if (
    !/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(
      medication.scheduled_time
    )
  ) {
    return {
      error: "Please enter a valid scheduled time."
    };
  }

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(medication.start_date)
  ) {
    return {
      error: "Please select a valid start date."
    };
  }

  if (medication.notes.length > 500) {
    return {
      error: "Notes cannot exceed 500 characters."
    };
  }

  return {
    medication
  };
}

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
  const validation = validateMedication(req.body);

  if (validation.error) {
    return res.status(400).json({
      success: false,
      message: validation.error
    });
  }

  const medication = validation.medication;

  const userId = req.session.user_id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please log in before adding a medication"
    });
  }

  try {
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
      medication.medication_name,
      medication.dosing_instructions,
      medication.frequency,
      medication.scheduled_time,
      medication.start_date,
      medication.notes || null
    ];

    const [result] = await pool.query(sql, values);

    const userMedicationSql = `
      INSERT INTO user_medications (
        user_id,
        medication_id
      )
      VALUES (?, ?)
    `;

    await pool.query(userMedicationSql, [
      userId,
      result.insertId
    ]);

    const [rows] = await pool.query(
      "SELECT * FROM medications WHERE medication_id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Medication added successfully.",
      data: rows[0]
    });

  } catch (error) {
    console.error("Create medication error:", error);

    res.status(500).json({
      success: false,
      message:
        "Unable to add medication right now. Please try again."
    });
  }
});

// UPDATE a medication
// 

// UPDATE a medication belonging to the logged in user
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.session.user_id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please log in before updating a medication."
    });
  }

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid medication ID."
    });
  }

  const validation = validateMedication(req.body);

  if (validation.error) {
    return res.status(400).json({
      success: false,
      message: validation.error
    });
  }

  const medication = validation.medication;

  try {
    const ownershipSql = `
      SELECT medication_id
      FROM user_medications
      WHERE user_id = ?
        AND medication_id = ?
    `;

    const [ownershipRows] = await pool.query(
      ownershipSql,
      [userId, id]
    );

    if (ownershipRows.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Medication not found or you do not have permission to update it."
      });
    }

    const updateSql = `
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
      medication.medication_name,
      medication.dosing_instructions,
      medication.frequency,
      medication.scheduled_time,
      medication.start_date,
      medication.notes || null,
      id
    ];

    await pool.query(updateSql, values);

    const [rows] = await pool.query(
      "SELECT * FROM medications WHERE medication_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Medication updated successfully.",
      data: rows[0]
    });
  } catch (error) {
    console.error("Update medication error:", error);

    res.status(500).json({
      success: false,
      message:
        "Unable to update medication right now. Please try again."
    });
  }
});

// DELETE a medication
// router.delete("/:id", async (req, res) => {
//   try {
//     const { id } = req.params;

//     const [result] = await pool.query(
//       "DELETE FROM medications WHERE medication_id = ?",
//       [id]
//     );

//     if (result.affectedRows === 0) {
//       return res.status(404).json({
//         success: false,
//         message: "Medication not found"
//       });
//     }

//     res.json({
//       success: true,
//       message: "Medication deleted successfully"
//     });
//   } catch (error) {
//     console.error("Delete medication error:", error);

//     res.status(500).json({
//       success: false,
//       message: "Unable to delete medication",
//       error: error.message
//     });
//   }
// });

// DELETE a medication belonging to the logged in user
router.delete("/:id", async (req, res) => {
  const { id } = req.params;
  const userId = req.session.user_id;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please log in before deleting a medication."
    });
  }

  if (!/^\d+$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid medication ID."
    });
  }

  try {
    const ownershipSql = `
      SELECT medication_id
      FROM user_medications
      WHERE user_id = ?
        AND medication_id = ?
    `;

    const [ownershipRows] = await pool.query(
      ownershipSql,
      [userId, id]
    );

    if (ownershipRows.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Medication not found or you do not have permission to delete it."
      });
    }

    await pool.query(
      "DELETE FROM medications WHERE medication_id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Medication deleted successfully."
    });
  } catch (error) {
    console.error("Delete medication error:", error);

    res.status(500).json({
      success: false,
      message:
        "Unable to delete medication right now. It may have connected dose history."
    });
  }
});

module.exports = router;