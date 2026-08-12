
const express = require("express");
const cors = require("cors");
const session = require("express-session");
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

// for signup
const bcrypt = require('bcrypt');
const saltRounds = 10;

// session 
app.set('trust proxy', 1);
app.use(session({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: true
}));


// Makes session information available in every EJS page
app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});

// app.use("/api/medications", medicationRoutes);
// app.use("/api/pharmacies", pharmacyRoutes);
// app.use("/api/dose-logs", doseLogRoutes);

function isAuthenticated(req, res, next) {
  if (!req.session || !req.session.authenticated) {
    return res.redirect("/login");
  }

  next();
}

app.use("/api/medications", isAuthenticated, medicationRoutes);
app.use("/api/pharmacies", isAuthenticated, pharmacyRoutes);
app.use("/api/dose-logs", isAuthenticated, doseLogRoutes);


// Displays medications belonging to the logged in user
app.get("/", isAuthenticated, async (req, res) => {
  try {
    const [medications] = await pool.query(
      `
      SELECT
        m.*,
        DATE_FORMAT(m.start_date, '%Y-%m-%d') AS start_date
      FROM medications m
      JOIN user_medications um
        ON m.medication_id = um.medication_id
      WHERE um.user_id = ?
      ORDER BY m.scheduled_time
      `,
      [req.session.user_id]
    );

    console.log(
      "Logged-in user:",
      req.session.user_id,
      req.session.user_name
    );    

    console.log(
      "Medications returned:",
      medications.map((medication) => medication.medication_name)
    );

    res.render("medications", { medications });
  } catch (error) {
    console.error("Medication list integration error:", error);
    res.status(500).send("Unable to load medications");
  }
});

app.get("/signup", (req, res) => {
  res.render("signup");
})

app.post("/signup", async (req, res) => {
  //get info
  const { username, password, retype_password } = req.body;

  // check if username is unique
  let sql = `SELECT * FROM users WHERE user_name = ?`;
  let params = [username];
  let [rows] = await pool.query(sql, params);
  if (rows.length > 0) {
    let signup_error = "User already exists";
    res.render("signup", { signup_error });
    return;
  }

  // check if passwords match
  if (retype_password != password) {
    let signup_error = "Passwords don't match";
    res.render("signup", { signup_error });
    return;
  }

  //has password
  let password_hash = await bcrypt.hash(password, saltRounds);

  //create account
  let new_acc_sql = `INSERT INTO users
      (user_name, password_hash)
      VALUES (?, ?)`;
  let new_acc_params = [username, password_hash];
  await pool.query(new_acc_sql, new_acc_params);

  // log user in
  await log_user_in(req, res, username, password);
});

// login route (display)
app.get("/login", (req, res) => {
  res.render("login");
});

// login route (process login form)
app.post("/login", async (req, res) => {
  //get user-entered info
  const { username, password } = req.body;
  await log_user_in(req, res, username, password);
});

// helper function. called by both login and signup
async function log_user_in(req, res, username, password) {
  //get account info from database
  let find_acc_sql = `SELECT * FROM users WHERE user_name = ? LIMIT 1`;
  let find_acc_params = [username];
  let [account] = await pool.query(find_acc_sql, find_acc_params);

  // if account does not exist
  if (account.length == 0) {
    res.render("login", { login_error: "User does not exist" });
    return;
  }

  //if account exists, compare passwords
  let match = await bcrypt.compare(password, account[0].password_hash);

  if (match) {
    req.session.authenticated = true;
    //save user info to session
    req.session.user_id = account[0].user_id;
    req.session.user_name = account[0].user_name;
    res.redirect('/');
  } else {
    res.render('login', { login_error: "Incorrect password" });
  }
}

app.get("/logout", isAuthenticated, (req, res) => {
  req.session.destroy();
  res.redirect("/login");
})

//edits dose log
app.get("/dose_history/edit/:id", isAuthenticated, async (req, res) => {
  try {
    const doseLogId = req.params.id;

    const [rows] = await pool.query(
      `
        SELECT
          dl.dose_log_id,
          dl.medication_id,
          m.medication_name,
          DATE_FORMAT(dl.scheduled_date, '%Y-%m-%d') AS scheduled_date,
          dl.status,
          dl.time_taken,
          dl.notes
        FROM dose_logs dl
        JOIN medications m
          ON dl.medication_id = m.medication_id
        WHERE dl.dose_log_id = ?
          AND dl.user_id = ?
      `,
      [doseLogId, req.session.user_id]
    );

    if (rows.length === 0) {
      return res.status(404).send("Dose record not found.");
    }

    res.render("editDose", {
      doseLog: rows[0]
    });

  } catch (error) {
    console.error("Edit dose page error:", error);
    res.status(500).send("Unable to load dose record.");
  }
});

// dose log route
app.get("/dose_history", isAuthenticated, async (req, res) => {
  try {
    const [doseLogs] = await pool.query(
      `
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
        WHERE dl.user_id = ?
        ORDER BY dl.scheduled_date DESC
      `,
      [req.session.user_id]
    );

    res.render("dose_history", { doseLogs });
  } catch (error) {
    console.error("Dose log integration error:", error);

    res.status(500).send("Unable to load dose history" + error);
  }
});

// preferred pharmacies route
app.get("/pharmacies", isAuthenticated, async (req, res) => {
  try {
    const [pharmacies] = await pool.query(
      `
        SELECT *
        FROM pharmacies
        WHERE user_id = ?
        ORDER BY pharmacy_name
      `,
      [req.session.user_id]
    );

    res.render("pharmacies", { pharmacies });
  } catch (error) {
    console.error("Pharmacy integration error:", error);

    res.status(500).send("Unable to load pharmacies" + error);
  }
});


app.get("/api/database-test", isAuthenticated, async (req, res) => {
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

// app.get('/api/med-dose-logs/:medicationId', isAuthenticated, async (req,res) => {
//   const medicationId = req.params.medicationId;
//   const userId = req.session.user_id;
//   const[medDoseLogs] = await pool.query( 
//     `SELECT * 
//     FROM dose_logs 
//     WHERE user_id = ${userId} AND medication_id = ${medicationId}`
//   )
//   res.send(medDoseLogs);
// })

app.get("/api/med-dose-logs/:medicationId", isAuthenticated, async (req, res) => {
  try {
    const userId = req.session.user_id;
    const medicationId = req.params.medicationId;

    const sql = `SELECT * FROM dose_logs
                WHERE user_id = ?
                  AND medication_id = ?
                ORDER BY scheduled_date DESC`;

    const [rows] = await pool.query(sql, [
      userId,
      medicationId
    ]);

    res.json({
      success: true,
      data: rows
    });

  } catch (error) {
    console.error("Medication dose log error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve dose logs"
    });
  }
});

app.get("/medication/new", isAuthenticated, (req, res) => {
  res.render("newMedication");
});

app.get("/medication/edit", isAuthenticated, async (req, res) => {
  try {
    const medicationId = req.query.medicationId;
    const userId = req.session.user_id;

    if (!medicationId) {
      return res.status(400).send("Medication ID is required");
    }

    const sql = `
      SELECT
        m.medication_id,
        m.medication_name,
        m.dosing_instructions,
        m.frequency,
        m.scheduled_time,
        DATE_FORMAT(m.start_date, '%Y-%m-%d') AS start_date,
        m.notes
      FROM medications m
      JOIN user_medications um
        ON m.medication_id = um.medication_id
      WHERE m.medication_id = ?
        AND um.user_id = ?
    `;

    const [rows] = await pool.query(sql, [
      medicationId,
      req.session.user_id
    ]);

    if (rows.length === 0) {
      return res.status(404).send("Medication not found or you do not have permission to edit it");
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