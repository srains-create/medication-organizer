router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM medications");

    res.json({
      success: true,
      count: rows.length,
      data: rows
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