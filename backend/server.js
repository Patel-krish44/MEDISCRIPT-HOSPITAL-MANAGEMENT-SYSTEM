const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./db");

const multer = require("multer");
const path = require("path");
const fs = require("fs");

/* ============================================================
   WHATSAPP CLIENT (whatsapp-web.js)
   - On first run: scan the QR code in the terminal with your phone
   - After scanning once, session is saved automatically
============================================================ */
const { Client, LocalAuth, MessageMedia } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const PDFDocument = require("pdfkit");

let waClientReady = false;

const waClient = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  },
});

waClient.on("qr", (qr) => {
  console.log(
    "\n\n============================================================",
  );
  console.log("📱  SCAN THIS QR CODE WITH WHATSAPP TO SEND BILL NOTIFICATIONS");
  console.log("============================================================\n");
  qrcode.generate(qr, { small: true });
  console.log("\n(Open WhatsApp → Linked Devices → Link a Device)\n");
});

waClient.on("ready", () => {
  waClientReady = true;
  console.log(
    "\n✅ WhatsApp client is READY. Bills will be sent automatically.\n",
  );
});

waClient.on("auth_failure", () => {
  console.log(
    "❌ WhatsApp auth failed. Delete the .wwebjs_auth folder and restart.",
  );
});

waClient.on("disconnected", () => {
  waClientReady = false;
  console.log("⚠️  WhatsApp client disconnected.");
});

waClient.initialize().catch((err) => {
  console.log("⚠️  WhatsApp init error (non-fatal):", err.message);
});

/* ============================================================
   PDF BILL GENERATOR (pdfkit)
   Generates a professional pharmacy bill PDF in memory
============================================================ */
const generateBillPDF = ({
  billId,
  patientName,
  pharmacistName,
  items,
  totalAmount,
  paymentMethod,
  date,
}) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: "A4" });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // ---- Header ----
    doc.rect(0, 0, doc.page.width, 90).fill("#7c3aed");
    doc
      .fillColor("white")
      .fontSize(26)
      .font("Helvetica-Bold")
      .text("MediScript", 50, 22, { align: "center" });
    doc
      .fontSize(11)
      .font("Helvetica")
      .text("Hospital Management System — Pharmacy Bill", 50, 54, {
        align: "center",
      });

    doc.fillColor("#1e293b").moveDown(2);

    // ---- Bill Info ----
    doc.fontSize(11).font("Helvetica");
    const infoY = 110;
    doc.text(`Bill ID   : #${billId}`, 50, infoY);
    doc.text(`Date      : ${date}`, 50, infoY + 18);
    doc.text(`Patient   : ${patientName}`, 50, infoY + 36);
    doc.text(`Pharmacist: ${pharmacistName}`, 50, infoY + 54);
    doc.text(`Payment   : ${paymentMethod}`, 50, infoY + 72);

    // ---- Divider ----
    doc
      .moveTo(50, infoY + 100)
      .lineTo(545, infoY + 100)
      .strokeColor("#7c3aed")
      .lineWidth(2)
      .stroke();

    // ---- Table Header ----
    const tableTop = infoY + 115;
    doc.rect(50, tableTop, 495, 24).fill("#7c3aed");
    doc.fillColor("white").fontSize(10).font("Helvetica-Bold");
    doc.text("Medicine", 58, tableTop + 7);
    doc.text("Packets", 270, tableTop + 7, { width: 70, align: "center" });
    doc.text("Price/Packet", 340, tableTop + 7, {
      width: 100,
      align: "center",
    });
    doc.text("Total", 450, tableTop + 7, { width: 90, align: "right" });

    // ---- Table Rows ----
    let rowY = tableTop + 24;
    doc.fillColor("#1e293b").font("Helvetica").fontSize(10);

    (items || []).forEach((item, i) => {
      const bg = i % 2 === 0 ? "#f8fafc" : "#ffffff";
      doc.rect(50, rowY, 495, 22).fill(bg);
      doc.fillColor("#1e293b");
      doc.text(item.name || "-", 58, rowY + 6, { width: 205 });
      doc.text(String(item.requiredPackets || 0), 270, rowY + 6, {
        width: 70,
        align: "center",
      });
      doc.text(
        "Rs." + parseFloat(item.pricePerPacket || 0).toFixed(2),
        340,
        rowY + 6,
        { width: 100, align: "center" },
      );
      doc.text("Rs." + parseFloat(item.total || 0).toFixed(2), 450, rowY + 6, {
        width: 90,
        align: "right",
      });
      rowY += 22;
    });

    // ---- Divider ----
    doc
      .moveTo(50, rowY + 8)
      .lineTo(545, rowY + 8)
      .strokeColor("#e2e8f0")
      .lineWidth(1)
      .stroke();

    // ---- Grand Total ----
    doc.rect(350, rowY + 18, 195, 34).fill("#dcfce7");
    doc.fillColor("#166534").fontSize(13).font("Helvetica-Bold");
    doc.text("GRAND TOTAL:", 358, rowY + 28);
    doc.text("Rs." + parseFloat(totalAmount).toFixed(2), 450, rowY + 28, {
      width: 90,
      align: "right",
    });

    // ---- Footer ----
    doc.fillColor("#6b7280").fontSize(9).font("Helvetica");
    doc.text(
      "Thank you for choosing MediScript. For queries, contact the pharmacy.",
      50,
      rowY + 70,
      { align: "center" },
    );
    doc.text(
      "This is a computer-generated bill and does not require a signature.",
      50,
      rowY + 84,
      { align: "center" },
    );

    doc.end();
  });
};

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

/* ============================================================
   AUTO REJECT EXPIRED APPOINTMENTS (Helper)
   - Rejects appointments that are > 2 hours past their time
   - Only affects 'Confirmed' or 'Pending' statuses
============================================================ */
const autoRejectAppointments = (callback) => {
  console.log("🔄 Auto-reject check running at:", new Date().toISOString());

  // First, let's see what appointments we're checking
  const checkSql = `
        SELECT 
            appointment_id, 
            appointment_date, 
            appointment_time, 
            status,
            CONCAT(appointment_date, ' ', appointment_time) as full_datetime,
            DATE_ADD(CONCAT(appointment_date, ' ', appointment_time), INTERVAL 2 HOUR) as expiry_time,
            NOW() as current_time
        FROM appointments
        WHERE status IN ('Confirmed', 'Pending')
        LIMIT 5
    `;

  db.query(checkSql, (err, checkResults) => {
    if (!err && checkResults.length > 0) {
      console.log("📋 Sample appointments being checked:");
      checkResults.forEach((apt) => {
        console.log(
          `   ID: ${apt.appointment_id}, DateTime: ${apt.full_datetime}, Expiry: ${apt.expiry_time}, Now: ${apt.current_time}`,
        );
      });
    }
  });

  // Now do the actual update
  const sql = `
        UPDATE appointments
        SET status = 'Rejected', rejection_reason = 'Auto-rejected: Session not started on time'
        WHERE 
            status IN ('Confirmed', 'Pending') AND
            DATE_ADD(CONCAT(appointment_date, ' ', appointment_time), INTERVAL 2 HOUR) < NOW()
    `;

  db.query(sql, (err, result) => {
    if (err) {
      console.log("❌ Auto-reject error:", err);
    } else {
      console.log(
        "✅ Auto-reject completed. Rows affected:",
        result.affectedRows,
      );
      console.log("   Changed rows:", result.changedRows);
    }
    // Execute callback regardless of success to ensure API response flow continues
    if (callback) callback();
  });
};

/* ============================================================
   ENSURE uploads FOLDER EXISTS
============================================================ */
const uploadDir = "./uploads";

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

/* ============================================================
   MULTER STORAGE CONFIG
============================================================ */
const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, "USER_" + Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

/* Serve uploaded images */
/* Serve uploaded images */
app.use("/uploads", express.static("uploads"));

// --- MIGRATION ON STARTUP ---
const migrationQueries = [
  "ALTER TABLE appointments ADD COLUMN proposed_date DATE DEFAULT NULL",
  "ALTER TABLE appointments ADD COLUMN proposed_time VARCHAR(20) DEFAULT NULL",
  "ALTER TABLE appointments ADD COLUMN reschedule_initiator VARCHAR(50) DEFAULT NULL",
  "ALTER TABLE appointments ADD COLUMN rejection_reason TEXT DEFAULT NULL",
  "ALTER TABLE patient_details ADD COLUMN insurance_company VARCHAR(255) DEFAULT NULL",
  "ALTER TABLE patient_details ADD COLUMN insurance_amount DECIMAL(10,2) DEFAULT NULL",
  // Fix status column size to accommodate longer status values
  "ALTER TABLE appointments MODIFY COLUMN status VARCHAR(50) DEFAULT 'Pending'",
  // Reminder tracking columns (added for WhatsApp appointment reminders)
  "ALTER TABLE appointments ADD COLUMN reminder_1day_sent TINYINT(1) NOT NULL DEFAULT 0",
  "ALTER TABLE appointments ADD COLUMN reminder_1hour_sent TINYINT(1) NOT NULL DEFAULT 0",
];

// Run migrations using existing db connection
migrationQueries.forEach((q) => {
  db.query(q, (err) => {
    // Ignore errors (like duplicate column)
    if (err && err.code !== "ER_DUP_FIELDNAME") {
      // console.log("Migration warning:", err.message);
    }
  });
});

// Ensure 'Admin' role exists in users.role ENUM and seed a default Admin if none exists
const ensureAdminRoleAndSeed = () => {
  db.query(
    "ALTER TABLE users MODIFY COLUMN role ENUM('Patient', 'Doctor', 'Receptionist', 'Pharmacist', 'Admin') NOT NULL",
    (alterErr) => {
      if (alterErr) {
        console.log("Admin role migration warning:", alterErr.message);
        return;
      }
      db.query(
        "SELECT id FROM users WHERE role = 'Admin' LIMIT 1",
        async (selErr, rows) => {
          if (selErr || (rows && rows.length > 0)) return;
          try {
            const hashedPassword = await bcrypt.hash("admin123", 10);
            db.query(
              "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'Admin')",
              ["System Admin", "admin@mediscript.com", hashedPassword],
              (insErr) => {
                if (insErr) {
                  console.log("Admin seed warning:", insErr.message);
                } else {
                  console.log(
                    "✅ Default Admin seeded: admin@mediscript.com / admin123",
                  );
                }
              },
            );
          } catch (hashErr) {
            console.log("Admin seed hash error:", hashErr.message);
          }
        },
      );
    },
  );
};

ensureAdminRoleAndSeed();

/* ============================================================
   REGISTER USER
============================================================ */
app.post("/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (role && role !== "Patient") {
    return res.json({
      success: false,
      message:
        "Only Patients can self-register. Doctor, Receptionist, and Pharmacist accounts must be added by an Admin.",
    });
  }

  const assignedRole = "Patient";

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(sql, [name, email, hashedPassword, assignedRole], (err) => {
      if (err) {
        console.log(err);
        return res.json({
          success: false,
          message: "User already exists",
        });
      }

      res.json({
        success: true,
        message: "User registered successfully",
      });
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false });
  }
});

/* ============================================================
   LOGIN USER
============================================================ */
app.post("/login", (req, res) => {
  const { email, password, role } = req.body;

  const sql = "SELECT * FROM users WHERE email = ? AND role = ?";

  db.query(sql, [email, role], async (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    if (result.length === 0) {
      return res.json({
        success: false,
        message: "Invalid email or role",
      });
    }

    const user = result[0];

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.json({
        success: false,
        message: "Wrong password",
      });
    }

    res.json({
      success: true,
      message: "Login successful",

      user_id: user.id,
      name: user.name,
      role: user.role,
    });
  });
});

/* ============================================================
   LOAD BASIC USER DETAILS (name + email)
============================================================ */
app.post("/getUserBasic", (req, res) => {
  const { user_id } = req.body;

  const sql = "SELECT name, email FROM users WHERE id = ?";

  db.query(sql, [user_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({
      success: true,
      user: result[0],
    });
  });
});

/* ============================================================
   GET PROFILE DETAILS
============================================================ */
app.post("/getProfile", (req, res) => {
  const { user_id } = req.body;

  const sql = "SELECT * FROM user_profile WHERE user_id = ?";

  db.query(sql, [user_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    if (result.length === 0) {
      return res.json({
        success: true,
        profile: null,
      });
    }

    res.json({
      success: true,
      profile: result[0],
    });
  });
});

/* ============================================================
   SAVE / UPDATE PROFILE  (Partial Save Supported)
============================================================ */
app.post("/saveProfile", (req, res) => {
  const { user_id, dob, phone, address } = req.body;

  const sql = `
        INSERT INTO user_profile (user_id, dob, phone, address)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        dob = COALESCE(VALUES(dob), dob),
        phone = COALESCE(VALUES(phone), phone),
        address = COALESCE(VALUES(address), address)
    `;

  db.query(
    sql,
    [user_id, dob || null, phone || null, address || null],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        message: "Profile updated",
      });
    },
  );
});

/* ============================================================
   UPLOAD PROFILE IMAGE
============================================================ */
app.post("/uploadProfileImage", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.json({
      success: false,
      message: "No image uploaded",
    });
  }

  const { user_id } = req.body;
  const filePath = req.file.filename;

  const sql = `
        INSERT INTO user_profile (user_id, profile_image)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE
        profile_image = VALUES(profile_image)
    `;

  db.query(sql, [user_id, filePath], (err) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({
      success: true,
      image: filePath,
    });
  });
});

app.post("/getDoctorDetails", (req, res) => {
  const { user_id } = req.body;

  const sql = "SELECT * FROM doctor_details WHERE user_id = ?";

  db.query(sql, [user_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    if (result.length === 0) {
      return res.json({ success: true, details: null });
    }

    res.json({
      success: true,
      details: result[0],
    });
  });
});

app.post("/saveDoctorDetails", (req, res) => {
  const {
    user_id,
    qualification,
    specialization,
    experience,
    license_number,
    certificates,
    consultation_start,
    consultation_end,
    consultation_fee,
  } = req.body;

  const sql = `
        INSERT INTO doctor_details
        (user_id, qualification, specialization, experience,
         license_number, certificates, consultation_start, consultation_end, consultation_fee)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        qualification = VALUES(qualification),
        specialization = VALUES(specialization),
        experience = VALUES(experience),
        license_number = VALUES(license_number),
        certificates = VALUES(certificates),
        consultation_start = VALUES(consultation_start),
        consultation_end = VALUES(consultation_end),
        consultation_fee = VALUES(consultation_fee)
    `;

  db.query(
    sql,
    [
      user_id,
      qualification || null,
      specialization || null,
      experience || null,
      license_number || null,
      certificates || null,
      consultation_start || null,
      consultation_end || null,
      consultation_fee || null,
    ],
    (err) => {
      if (err) {
        console.log("SAVE DOCTOR ERROR:", err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        message: "Doctor details saved",
      });
    },
  );
});

app.post("/getPatientDetails", (req, res) => {
  const { user_id } = req.body;

  const sql = "SELECT * FROM patient_details WHERE user_id = ?";

  db.query(sql, [user_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    if (result.length === 0) {
      return res.json({
        success: true,
        details: null,
      });
    }

    res.json({
      success: true,
      details: result[0],
    });
  });
});

app.post("/savePatientDetails", (req, res) => {
  const {
    user_id,
    blood_group,
    medical_conditions,
    allergies,
    emergency_contact,
    insurance_company,
    insurance_amount,
  } = req.body;

  const sql = `
        INSERT INTO patient_details
        (user_id, blood_group, medical_conditions, allergies, emergency_contact, insurance_company, insurance_amount)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        blood_group = VALUES(blood_group),
        medical_conditions = VALUES(medical_conditions),
        allergies = VALUES(allergies),
        emergency_contact = VALUES(emergency_contact),
        insurance_company = VALUES(insurance_company),
        insurance_amount = VALUES(insurance_amount)
    `;

  db.query(
    sql,
    [
      user_id,
      blood_group || null,
      medical_conditions || null,
      allergies || null,
      emergency_contact || null,
      insurance_company || null,
      insurance_amount || null,
    ],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        message: "Patient details saved",
      });
    },
  );
});

app.get("/getDoctors", (req, res) => {
  const { specialization, experience } = req.query;

  let sql = `
        SELECT u.id, u.name, up.profile_image,
               d.specialization, d.experience, d.consultation_fee
        FROM users u
        JOIN doctor_details d ON u.id = d.user_id
        LEFT JOIN user_profile up ON u.id = up.user_id
        WHERE u.role = 'Doctor'
    `;

  const params = [];

  if (specialization) {
    sql += " AND d.specialization = ?";
    params.push(specialization);
  }

  if (experience) {
    sql += " AND d.experience >= ?";
    params.push(experience);
  }

  db.query(sql, params, (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({
      success: true,
      doctors: result,
    });
  });
});

app.post("/bookAppointment", (req, res) => {
  const {
    patient_id,
    doctor_id,
    appointment_date,
    appointment_time,
    patient_note,
  } = req.body;

  // 🔒 Normalize time to HH:MM (important for slot system)
  const cleanTime = appointment_time.substring(0, 5);

  const sql = `
        INSERT INTO appointments
        (patient_id, doctor_id, appointment_date, appointment_time, patient_note)
        VALUES (?, ?, ?, ?, ?)
    `;

  db.query(
    sql,
    [patient_id, doctor_id, appointment_date, cleanTime, patient_note || null],
    (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.json({
            success: false,
            message: "This time slot is already booked. Please choose another.",
          });
        }

        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        message: "Appointment booked successfully",
      });
    },
  );
});

app.post("/getMyAppointments", (req, res) => {
  autoRejectAppointments(() => {
    const { patient_id } = req.body;

    const sql = `
        SELECT 
            a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            a.status,
            a.rejection_reason,
            a.doctor_id,
            a.proposed_date,
            a.proposed_time,
            u.name AS doctor_name
        FROM appointments a
        JOIN users u ON a.doctor_id = u.id
        WHERE a.patient_id = ?
        ORDER BY a.appointment_date DESC, a.appointment_time DESC
    `;

    db.query(sql, [patient_id], (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        appointments: result,
      });
    });
  });
});

app.get("/getAllAppointments", (req, res) => {
  autoRejectAppointments(() => {
    const sql = `
            SELECT
                a.appointment_id,
                a.appointment_date,
                a.appointment_time,
                a.status,
                a.doctor_id,
                a.rejection_reason,
                p.name AS patient_name,
                d.name AS doctor_name
            FROM appointments a
            JOIN users p ON a.patient_id = p.id
            JOIN users d ON a.doctor_id = d.id
            ORDER BY a.appointment_date, a.appointment_time
        `;

    db.query(sql, (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        appointments: result,
      });
    });
  });
});

app.post("/confirmAppointment", (req, res) => {
  const { appointment_id } = req.body;

  const sql = `
        UPDATE appointments
        SET status = 'Confirmed'
        WHERE appointment_id = ?
            `;

  db.query(sql, [appointment_id], (err) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({
      success: true,
      message: "Appointment confirmed",
    });
  });
});

app.post("/rejectAppointment", (req, res) => {
  const { appointment_id, reason } = req.body;

  const sql = `
        UPDATE appointments
        SET status = 'Rejected', rejection_reason = ?
            WHERE appointment_id = ?
                `;

  db.query(
    sql,
    [reason || "Rejected by Receptionist", appointment_id],
    (err) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        message: "Appointment rejected",
      });
    },
  );
});

app.post("/getDoctorTodayAppointments", (req, res) => {
  autoRejectAppointments(() => {
    const { doctor_id, date } = req.body;
    const selectedDate = date || new Date().toISOString().split("T")[0];

    const sql = `
        SELECT
        a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            p.name AS patient_name,
            pp.profile_image AS patient_image,
                p.id AS patient_id
        FROM appointments a
        JOIN users p ON a.patient_id = p.id
        LEFT JOIN user_profile pp ON p.id = pp.user_id
        WHERE a.doctor_id = ?
            AND a.status = 'Confirmed'
          AND a.appointment_date = ?
            ORDER BY a.appointment_time
                `;

    db.query(sql, [doctor_id, selectedDate], (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      res.json({
        success: true,
        appointments: result,
      });
    });
  });
});

app.post("/getBookedSlots", (req, res) => {
  const { doctor_id, appointment_date } = req.body;

  const sql = `
        SELECT appointment_time 
        FROM appointments
        WHERE doctor_id = ?
            AND DATE(appointment_date) = DATE(?)
          AND status IN('Pending', 'Confirmed')
            `;

  db.query(sql, [doctor_id, appointment_date], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    const bookedSlots = result.map((r) => r.appointment_time.substring(0, 5));

    res.json({
      success: true,
      bookedSlots,
    });
  });
});

app.post("/requestReschedule", (req, res) => {
  const { appointment_id, note } = req.body;

  const sql = `
        UPDATE appointments
        SET status = 'RescheduleRequested',
            reschedule_note = ?
                WHERE appointment_id = ?
                    `;

  db.query(sql, [note || null, appointment_id], (err) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({
      success: true,
      message: "Reschedule request sent to patient",
    });
  });
});

app.post("/getRescheduleAppointments", (req, res) => {
  const { patient_id } = req.body;

  const sql = `
        SELECT appointment_id, appointment_date, appointment_time, reschedule_note
        FROM appointments
        WHERE patient_id = ?
            AND status = 'RescheduleRequested'
                `;

  db.query(sql, [patient_id], (err, result) => {
    if (err) return res.json({ success: false });

    res.json({
      success: true,
      appointments: result,
    });
  });
});

app.post("/rescheduleAppointment", (req, res) => {
  const { appointment_id, new_date, new_time } = req.body;

  const cleanTime = new_time.substring(0, 5);

  const sql = `
        UPDATE appointments
        SET appointment_date = ?,
            appointment_time = ?,
            status = 'Pending',
            reschedule_note = NULL
        WHERE appointment_id = ?
            `;

  db.query(sql, [new_date, cleanTime, appointment_id], (err) => {
    if (err) return res.json({ success: false });

    res.json({
      success: true,
      message: "Appointment rescheduled",
    });
  });
});

/* ============================================================
   GET DOCTOR CONSULTATION TIME (FINAL)
============================================================ */
app.post("/getDoctorConsultationTime", (req, res) => {
  console.log("API HIT: getDoctorConsultationTime");
  console.log("BODY:", req.body);

  const { doctor_id } = req.body;

  const sql = `
        SELECT consultation_start, consultation_end
        FROM doctor_details
        WHERE user_id = ?
            `;

  db.query(sql, [doctor_id], (err, result) => {
    console.log("DB RESULT:", result);

    if (err) {
      console.log("DB ERROR:", err);
      return res.json({ success: false });
    }

    if (
      result.length === 0 ||
      !result[0].consultation_start ||
      !result[0].consultation_end
    ) {
      return res.json({
        success: false,
        message: "Doctor consultation time not set",
      });
    }

    res.json({
      success: true,
      consultation_start: result[0].consultation_start,
      consultation_end: result[0].consultation_end,
    });
  });
});

app.get("/getPendingAppointments", (req, res) => {
  const sql = `
        SELECT
        a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            a.status,
            p.name AS patient_name,
                d.name AS doctor_name,
                    d.id AS doctor_id
        FROM appointments a
        JOIN users p ON a.patient_id = p.id
        JOIN users d ON a.doctor_id = d.id
        WHERE a.status = 'Pending'
        ORDER BY a.appointment_date, a.appointment_time
            `;

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({ success: true, appointments: result });
  });
});

app.post("/rescheduleAppointment", (req, res) => {
  const { appointment_id, appointment_date, appointment_time } = req.body;

  const sql = `
        UPDATE appointments
        SET
        appointment_date = ?,
            appointment_time = ?,
            status = 'Rescheduled'
        WHERE appointment_id = ?
            `;

  db.query(sql, [appointment_date, appointment_time, appointment_id], (err) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }

    res.json({
      success: true,
      message: "Appointment rescheduled successfully",
    });
  });
});

/* ============================================================
   PRESCRIPTION
============================================================ */
// Ensure prescriptions table exists
const createPrescriptionsTable = `
CREATE TABLE IF NOT EXISTS prescriptions(
                id INT AUTO_INCREMENT PRIMARY KEY,
                appointment_id INT,
                patient_id INT,
                doctor_id INT,
                diagnosis TEXT,
                prescription TEXT,
                structured_prescription LONGTEXT,
                notes TEXT,
                required_tests TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`;

db.query(createPrescriptionsTable, (err) => {
  if (err) console.log("Error creating prescriptions table:", err);
  else {
    // Migration: Check if required_tests column exists
    db.query(
      "SHOW COLUMNS FROM prescriptions LIKE 'required_tests'",
      (err, res) => {
        if (!err && res.length === 0) {
          db.query(
            "ALTER TABLE prescriptions ADD COLUMN required_tests TEXT",
            (err) => {
              if (err) console.log("Error adding required_tests column:", err);
              else console.log("Added required_tests column to prescriptions");
            },
          );
        }
      },
    );
    // Migration: Check if structured_prescription column exists
    db.query(
      "SHOW COLUMNS FROM prescriptions LIKE 'structured_prescription'",
      (err, res) => {
        if (!err && res.length === 0) {
          db.query(
            "ALTER TABLE prescriptions ADD COLUMN structured_prescription LONGTEXT",
            (err) => {
              if (err)
                console.log(
                  "Error adding structured_prescription column:",
                  err,
                );
              else
                console.log(
                  "Added structured_prescription column to prescriptions",
                );
            },
          );
        }
      },
    );
    console.log("Prescriptions table ready");
  }
});

// Ensure pharmacy_bills table exists
const createPharmacyBillsTable = `
CREATE TABLE IF NOT EXISTS pharmacy_bills(
                id INT AUTO_INCREMENT PRIMARY KEY,
                prescription_id INT,
                patient_id INT,
                pharmacist_id INT,
                items_json LONGTEXT,
                total_amount DECIMAL(10, 2),
                payment_method VARCHAR(50),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`;

db.query(createPharmacyBillsTable, (err) => {
  if (err) console.log("Error creating pharmacy_bills table:", err);
  else console.log("Pharmacy bills table ready");
});

// Create Reports Table
const createReportsTable = `
CREATE TABLE IF NOT EXISTS reports(
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT,
                doctor_id INT,
                appointment_id INT,
                report_name VARCHAR(255),
                report_file VARCHAR(255),
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )`;

db.query(createReportsTable, (err) => {
  if (err) console.log("Error creating reports table:", err);
  else console.log("Reports table ready");
});

app.post("/savePrescription", (req, res) => {
  const {
    appointment_id,
    patient_id,
    doctor_id,
    diagnosis,
    prescription,
    notes,
    required_tests,
    structured_prescription,
  } = req.body;

  const sqlInsert = `
        INSERT INTO prescriptions(appointment_id, patient_id, doctor_id, diagnosis, prescription, notes, required_tests, structured_prescription)
        VALUES(?, ?, ?, ?, ?, ?, ?, ?)
            `;

  const sqlUpdateRate = `
        UPDATE appointments SET status = 'Completed' WHERE appointment_id = ?
            `;

  db.beginTransaction((err) => {
    if (err) {
      console.log(err);
      return res.json({ success: false, message: "Transaction error" });
    }

    db.query(
      sqlInsert,
      [
        appointment_id,
        patient_id,
        doctor_id,
        diagnosis,
        prescription,
        notes,
        required_tests,
        structured_prescription,
      ],
      (err, result) => {
        if (err) {
          return db.rollback(() => {
            console.log(err);
            res.json({ success: false, message: "Error saving prescription" });
          });
        }

        db.query(sqlUpdateRate, [appointment_id], (err, result) => {
          if (err) {
            return db.rollback(() => {
              console.log(err);
              res.json({
                success: false,
                message: "Error updating appointment status",
              });
            });
          }

          db.commit((err) => {
            if (err) {
              return db.rollback(() => {
                console.log(err);
                res.json({ success: false, message: "Commit error" });
              });
            }
            res.json({ success: true, message: "Session completed" });
          });
        });
      },
    );
  });
});

/* API ENDPOINTS */

app.post("/getPatientPrescriptions", (req, res) => {
  const { user_id } = req.body;
  const sql = `
        SELECT p.*, d.name as doctor_name, a.appointment_date, a.appointment_time
        FROM prescriptions p
        JOIN users d ON p.doctor_id = d.id
        JOIN appointments a ON p.appointment_id = a.appointment_id
        WHERE p.patient_id = ?
            ORDER BY p.created_at DESC
                `;
  db.query(sql, [user_id], (err, result) => {
    if (err)
      return res.json({
        success: false,
        message: "Error fetching prescriptions",
      });
    res.json({ success: true, prescriptions: result });
  });
});

app.post("/getPatientReports", (req, res) => {
  const { user_id } = req.body;
  const sql = `
        SELECT r.*, d.name as doctor_name, a.appointment_date
        FROM reports r
        LEFT JOIN users d ON r.doctor_id = d.id
        LEFT JOIN appointments a ON r.appointment_id = a.appointment_id
        WHERE r.patient_id = ?
            ORDER BY r.uploaded_at DESC
                `;
  db.query(sql, [user_id], (err, result) => {
    if (err)
      return res.json({ success: false, message: "Error fetching reports" });
    res.json({ success: true, reports: result });
  });
});

app.get("/getAllPrescriptions", (req, res) => {
  const sql = `
        SELECT p.*, 
               u.name as patient_name, 
               u.email as patient_email, 
               d.name as doctor_name,
               a.appointment_date,
               a.appointment_time
        FROM prescriptions p
        JOIN users u ON p.patient_id = u.id
        JOIN users d ON p.doctor_id = d.id
        JOIN appointments a ON p.appointment_id = a.appointment_id
        LEFT JOIN pharmacy_bills b ON p.id = b.prescription_id
        WHERE b.id IS NULL
        ORDER BY p.created_at DESC
    `;
  db.query(sql, (err, result) => {
    if (err)
      return res.json({
        success: false,
        message: "Error fetching all prescriptions",
      });
    res.json({ success: true, prescriptions: result });
  });
});

app.post("/uploadReport", upload.single("report"), (req, res) => {
  if (!req.file)
    return res.json({ success: false, message: "No file uploaded" });

  const { patient_id, doctor_id, appointment_id, report_name } = req.body;
  const filename = req.file.filename;

  const sql = `
        INSERT INTO reports(patient_id, doctor_id, appointment_id, report_name, report_file)
        VALUES(?, ?, ?, ?, ?)
            `;
  db.query(
    sql,
    [
      patient_id,
      doctor_id || null,
      appointment_id || null,
      report_name,
      filename,
    ],
    (err) => {
      if (err) return res.json({ success: false, message: "Database error" });
      res.json({
        success: true,
        message: "Report uploaded successfully",
        file: filename,
      });
    },
  );
});

app.post("/getPatientHistory", (req, res) => {
  const { patient_id } = req.body;

  const sqlPrescriptions = `
        SELECT p.*, d.name as doctor_name, a.appointment_date 
        FROM prescriptions p
        JOIN users d ON p.doctor_id = d.id
        JOIN appointments a ON p.appointment_id = a.appointment_id
        WHERE p.patient_id = ?
            ORDER BY p.created_at DESC
                `;

  const sqlReports = `
        SELECT r.*, a.appointment_date
        FROM reports r
        LEFT JOIN appointments a ON r.appointment_id = a.appointment_id
        WHERE r.patient_id = ?
            ORDER BY r.uploaded_at DESC
                `;

  db.query(sqlPrescriptions, [patient_id], (err, prescriptions) => {
    if (err) return res.json({ success: false, message: "Error" });

    db.query(sqlReports, [patient_id], (err, reports) => {
      if (err) return res.json({ success: false, message: "Error" });
      res.json({ success: true, prescriptions, reports });
    });
  });
});

/* ============================================================
   RESCHEDULE NEGOTIATION API
============================================================ */

// Propose a new time (can be initiated by Patient or Receptionist)
app.post("/proposeReschedule", (req, res) => {
  const { appointment_id, date, time, role } = req.body;

  console.log("📝 Propose Reschedule Request:", {
    appointment_id,
    date,
    time,
    role,
  });

  // Determine status based on who is initiating
  const isStaff = role === "Receptionist" || role === "Admin";
  const newStatus = isStaff
    ? "Reschedule_Pending_Patient"
    : "Reschedule_Pending_Receptionist";

  const sql = `
        UPDATE appointments 
        SET proposed_date = ?, proposed_time = ?, reschedule_initiator = ?, status = ?
            WHERE appointment_id = ?
                `;

  db.query(
    sql,
    [date, time, role, newStatus, appointment_id],
    (err, result) => {
      if (err) {
        console.log("❌ Error proposing reschedule:", err);
        return res.json({
          success: false,
          message: "Error proposing reschedule: " + err.message,
        });
      }
      console.log(
        "✅ Reschedule proposal successful. Rows affected:",
        result.affectedRows,
      );
      res.json({ success: true, message: "Proposal sent" });
    },
  );
});

// Accept a proposal
app.post("/acceptReschedule", (req, res) => {
  const { appointment_id, role } = req.body;

  const fetchSql =
    "SELECT proposed_date, proposed_time, reschedule_initiator FROM appointments WHERE appointment_id = ?";

  db.query(fetchSql, [appointment_id], (err, result) => {
    if (err || result.length === 0)
      return res.json({ success: false, message: "Appointment not found" });

    const { proposed_date, proposed_time } = result[0];

    if (!proposed_date || !proposed_time) {
      return res.json({
        success: false,
        message: "No active proposal to accept",
      });
    }

    let updateSql = "";
    let params = [];

    if (role === "Receptionist" || role === "Admin") {
      // Receptionist accepting -> Finalize
      updateSql = `
                UPDATE appointments 
                SET appointment_date = ?, appointment_time = ?, status = 'Confirmed',
            proposed_date = NULL, proposed_time = NULL, reschedule_initiator = NULL
                WHERE appointment_id = ?
            `;
      // Use proposed_date directly - it's already in YYYY-MM-DD format
      // DO NOT use new Date() conversion as it causes timezone issues
      params = [proposed_date, proposed_time, appointment_id];
    } else if (role === "Patient") {
      // Patient accepting -> Send back to Recp for confirmation
      updateSql = `
                UPDATE appointments 
                SET status = 'Reschedule_Pending_Receptionist', reschedule_initiator = 'Patient' 
                WHERE appointment_id = ?
            `;
      params = [appointment_id];
    }

    db.query(updateSql, params, (err) => {
      if (err)
        return res.json({
          success: false,
          message: "Error updating appointment",
        });
      res.json({ success: true, message: "Proposal accepted" });
    });
  });
});

// Get Appointment Details (for Negotiation UI)
app.post("/getAppointmentDetails", (req, res) => {
  const { appointment_id } = req.body;
  const sql = "SELECT * FROM appointments WHERE appointment_id = ?";
  db.query(sql, [appointment_id], (err, result) => {
    if (err || result.length === 0) {
      return res.json({ success: false, message: "Not found" });
    }
    return res.json({ success: true, appointment: result[0] });
  });
});

app.post("/getDoctorPatients", (req, res) => {
  const { doctor_id } = req.body;

  const sql = `
        SELECT DISTINCT
        u.id, u.name, u.email,
            p.blood_group, p.allergies, p.medical_conditions, p.emergency_contact,
            p.insurance_company
        FROM users u
        JOIN appointments a ON u.id = a.patient_id
        LEFT JOIN patient_details p ON u.id = p.user_id
        WHERE a.doctor_id = ?
            ORDER BY u.name
                `;

  db.query(sql, [doctor_id], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }
    res.json({ success: true, patients: result });
  });
});

/* ============================================================
   PHARMACY BILLING
============================================================ */
app.post("/generateBill", (req, res) => {
  const {
    prescription_id,
    patient_id,
    pharmacist_id,
    items_json,
    total_amount,
    payment_method,
  } = req.body;
  const insertSql =
    "INSERT INTO pharmacy_bills (prescription_id, patient_id, pharmacist_id, items_json, total_amount, payment_method) VALUES (?, ?, ?, ?, ?, ?)";

  db.query(
    insertSql,
    [
      prescription_id,
      patient_id,
      pharmacist_id,
      JSON.stringify(items_json),
      total_amount,
      payment_method,
    ],
    (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ success: false, message: "Error generating bill" });
      }

      const billId = result.insertId;

      // Respond to frontend immediately — bill is saved
      res.json({
        success: true,
        message: "Bill generated successfully",
        bill_id: billId,
      });

      // Async: generate PDF and send on WhatsApp (non-blocking)
      const fetchSql = `
            SELECT u.name AS patient_name, up.phone,
                   ph.name AS pharmacist_name
            FROM users u
            LEFT JOIN user_profile up ON u.id = up.user_id
            JOIN users ph ON ph.id = ?
            WHERE u.id = ?
        `;
      db.query(fetchSql, [pharmacist_id, patient_id], async (err2, rows) => {
        if (err2 || !rows || rows.length === 0) {
          console.log(
            "⚠️  Could not fetch patient info for WhatsApp PDF:",
            err2?.message,
          );
          return;
        }

        const { patient_name, phone, pharmacist_name } = rows[0];

        if (!phone) {
          console.log(
            "⚠️  Patient has no phone number — skipping WhatsApp PDF.",
          );
          return;
        }

        try {
          const date = new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });

          const pdfBuffer = await generateBillPDF({
            billId,
            patientName: patient_name,
            pharmacistName: pharmacist_name,
            items: Array.isArray(items_json)
              ? items_json
              : JSON.parse(items_json),
            totalAmount: total_amount,
            paymentMethod: payment_method,
            date,
          });

          if (!waClientReady) {
            console.log(
              "⚠️  WhatsApp client not ready — PDF not sent. Scan the QR code first.",
            );
            return;
          }

          const cleanPhone = phone.replace(/\D/g, "");
          const waPhone =
            (cleanPhone.startsWith("91") ? cleanPhone : "91" + cleanPhone) +
            "@c.us";

          const media = new MessageMedia(
            "application/pdf",
            pdfBuffer.toString("base64"),
            `MediScript_Bill_${billId}.pdf`,
          );

          const caption =
            `🏥 *MediScript Pharmacy Bill*\n` +
            `Bill ID: #${billId}\n` +
            `Patient: ${patient_name}\n` +
            `Date: ${date}\n` +
            `💰 Total: Rs.${parseFloat(total_amount).toFixed(2)}\n` +
            `💳 Payment: ${payment_method}\n\n` +
            `Your bill PDF is attached above. Thank you! 🙏`;

          await waClient.sendMessage(waPhone, media, { caption });
          console.log(
            `✅ WhatsApp bill PDF sent to ${patient_name} (${phone})`,
          );
        } catch (waErr) {
          console.log(
            "⚠️  WhatsApp PDF send error (bill still saved):",
            waErr.message,
          );
        }
      });
    },
  );
});

app.get("/getAllBills", (req, res) => {
  const sql = `
        SELECT b.*, u.name as patient_name, u.email as patient_email, ph.name as pharmacist_name
        FROM pharmacy_bills b
        JOIN users u ON b.patient_id = u.id
        JOIN users ph ON b.pharmacist_id = ph.id
        ORDER BY b.created_at DESC
            `;
  db.query(sql, (err, result) => {
    if (err)
      return res.json({ success: false, message: "Error fetching bills" });
    res.json({ success: true, bills: result });
  });
});

app.post("/getPatientBills", (req, res) => {
  const { patient_id } = req.body;
  const sql = `
        SELECT b.*, ph.name as pharmacist_name
        FROM pharmacy_bills b
        JOIN users ph ON b.pharmacist_id = ph.id
        WHERE b.patient_id = ?
            ORDER BY b.created_at DESC
                `;
  db.query(sql, [patient_id], (err, result) => {
    if (err)
      return res.json({
        success: false,
        message: "Error fetching patient bills",
      });
    res.json({ success: true, bills: result });
  });
});

/* ============================================================
   RECEPTIONIST - REGISTER NEW PATIENT
============================================================ */
app.post("/registerPatientByReceptionist", async (req, res) => {
  const { name, email, password, phone, dob, address } = req.body;

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const userSql =
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'Patient')";

    db.query(userSql, [name, email, hashedPassword], (err, userResult) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.json({ success: false, message: "Email already exists" });
        }
        console.log(err);
        return res.json({ success: false, message: "Error creating user" });
      }

      const userId = userResult.insertId;

      // Insert profile if additional info provided
      if (phone || dob || address) {
        const profileSql = `
                    INSERT INTO user_profile (user_id, phone, dob, address)
                    VALUES (?, ?, ?, ?)
                `;
        db.query(
          profileSql,
          [userId, phone || null, dob || null, address || null],
          (err) => {
            if (err) console.log("Profile creation warning:", err);
          },
        );
      }

      res.json({
        success: true,
        message: "Patient registered successfully",
        patient_id: userId,
      });
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Server error" });
  }
});

/* ============================================================
   PATIENT QUEUE MANAGEMENT
============================================================ */
app.get("/getPatientQueue", (req, res) => {
  const today = new Date().toISOString().split("T")[0];

  const sql = `
        SELECT 
            a.appointment_id,
            a.appointment_time,
            a.status,
            p.name AS patient_name,
            p.id AS patient_id,
            pp.profile_image AS patient_image,
            d.name AS doctor_name,
            d.id AS doctor_id,
            dp.profile_image AS doctor_image,
            pq.check_in_time,
            pq.queue_position,
            pq.status AS queue_status
        FROM appointments a
        JOIN users p ON a.patient_id = p.id
        JOIN users d ON a.doctor_id = d.id
        LEFT JOIN user_profile pp ON p.id = pp.user_id
        LEFT JOIN user_profile dp ON d.id = dp.user_id
        LEFT JOIN patient_queue pq ON a.appointment_id = pq.appointment_id
        WHERE a.appointment_date = ? AND a.status = 'Confirmed'
        ORDER BY a.appointment_time
    `;

  db.query(sql, [today], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false, message: "Error fetching queue" });
    }
    res.json({ success: true, queue: result });
  });
});

app.post("/checkInPatient", (req, res) => {
  const { appointment_id, patient_id, doctor_id } = req.body;

  const sql = `
        INSERT INTO patient_queue (appointment_id, patient_id, doctor_id, check_in_time, status)
        VALUES (?, ?, ?, NOW(), 'Waiting')
        ON DUPLICATE KEY UPDATE check_in_time = NOW(), status = 'Waiting'
    `;

  db.query(sql, [appointment_id, patient_id, doctor_id], (err) => {
    if (err) {
      console.log(err);
      return res.json({ success: false, message: "Error checking in patient" });
    }
    res.json({ success: true, message: "Patient checked in" });
  });
});

/* ============================================================
   DASHBOARD STATISTICS
============================================================ */
app.post("/getDashboardStats", (req, res) => {
  const { user_id, role } = req.body;
  const today = new Date().toISOString().split("T")[0];

  let stats = {};

  if (role === "Patient") {
    // Get patient statistics
    const upcomingSql = `
            SELECT COUNT(*) as count FROM appointments 
            WHERE patient_id = ? AND appointment_date >= ? AND status = 'Confirmed'
        `;
    const totalVisitsSql = `
            SELECT COUNT(*) as count FROM appointments 
            WHERE patient_id = ? AND status = 'Completed'
        `;
    const prescriptionsSql = `
            SELECT COUNT(*) as count FROM prescriptions WHERE patient_id = ?
        `;

    db.query(upcomingSql, [user_id, today], (err, upcoming) => {
      if (err) return res.json({ success: false });

      db.query(totalVisitsSql, [user_id], (err, visits) => {
        if (err) return res.json({ success: false });

        db.query(prescriptionsSql, [user_id], (err, prescriptions) => {
          if (err) return res.json({ success: false });

          res.json({
            success: true,
            stats: {
              upcomingAppointments: upcoming[0].count,
              totalVisits: visits[0].count,
              totalPrescriptions: prescriptions[0].count,
            },
          });
        });
      });
    });
  } else if (role === "Doctor") {
    // Get doctor statistics
    const todaySql = `
            SELECT COUNT(*) as count FROM appointments 
            WHERE doctor_id = ? AND appointment_date = ? AND status = 'Confirmed'
        `;
    const patientsSql = `
            SELECT COUNT(DISTINCT patient_id) as count FROM appointments WHERE doctor_id = ?
        `;
    const completedSql = `
            SELECT COUNT(*) as count FROM appointments 
            WHERE doctor_id = ? AND status = 'Completed'
        `;

    db.query(todaySql, [user_id, today], (err, todayAppts) => {
      if (err) return res.json({ success: false });

      db.query(patientsSql, [user_id], (err, patients) => {
        if (err) return res.json({ success: false });

        db.query(completedSql, [user_id], (err, completed) => {
          if (err) return res.json({ success: false });

          res.json({
            success: true,
            stats: {
              todayAppointments: todayAppts[0].count,
              totalPatients: patients[0].count,
              completedSessions: completed[0].count,
            },
          });
        });
      });
    });
  } else if (role === "Receptionist") {
    // Get receptionist statistics
    const pendingSql = `SELECT COUNT(*) as count FROM appointments WHERE status = 'Pending'`;
    const todaySql = `SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ?`;
    const confirmedSql = `SELECT COUNT(*) as count FROM appointments WHERE status = 'Confirmed'`;

    db.query(pendingSql, (err, pending) => {
      if (err) return res.json({ success: false });

      db.query(todaySql, [today], (err, todayAppts) => {
        if (err) return res.json({ success: false });

        db.query(confirmedSql, (err, confirmed) => {
          if (err) return res.json({ success: false });

          res.json({
            success: true,
            stats: {
              pendingAppointments: pending[0].count,
              todayAppointments: todayAppts[0].count,
              confirmedAppointments: confirmed[0].count,
            },
          });
        });
      });
    });
  } else if (role === "Pharmacist") {
    // Get pharmacist statistics
    const prescriptionsSql = `
            SELECT COUNT(*) as count FROM prescriptions p
            LEFT JOIN pharmacy_bills pb ON p.id = pb.prescription_id
            WHERE pb.id IS NULL
        `;
    const todayBillsSql = `
            SELECT COUNT(*) as count FROM pharmacy_bills 
            WHERE DATE(created_at) = ? AND pharmacist_id = ?
        `;
    const todayRevenueSql = `
            SELECT COALESCE(SUM(total_amount), 0) as total FROM pharmacy_bills 
            WHERE DATE(created_at) = ? AND pharmacist_id = ?
        `;

    db.query(prescriptionsSql, (err, pending) => {
      if (err) return res.json({ success: false });

      db.query(todayBillsSql, [today, user_id], (err, bills) => {
        if (err) return res.json({ success: false });

        db.query(todayRevenueSql, [today, user_id], (err, revenue) => {
          if (err) return res.json({ success: false });

          res.json({
            success: true,
            stats: {
              pendingPrescriptions: pending[0].count,
              billsIssuedToday: bills[0].count,
              todayRevenue: revenue[0].total,
            },
          });
        });
      });
    });
  } else if (role === "Admin") {
    const usersSql = `
            SELECT
                COUNT(*) as totalUsers,
                SUM(CASE WHEN role = 'Patient' THEN 1 ELSE 0 END) as totalPatients,
                SUM(CASE WHEN role = 'Doctor' THEN 1 ELSE 0 END) as totalDoctors,
                SUM(CASE WHEN role = 'Receptionist' THEN 1 ELSE 0 END) as totalReceptionists,
                SUM(CASE WHEN role = 'Pharmacist' THEN 1 ELSE 0 END) as totalPharmacists,
                SUM(CASE WHEN role = 'Admin' THEN 1 ELSE 0 END) as totalAdmins
            FROM users
        `;
    const apptsSql = `
            SELECT
                COUNT(*) as totalAppointments,
                SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pendingAppointments,
                SUM(CASE WHEN appointment_date = ? THEN 1 ELSE 0 END) as todayAppointments
            FROM appointments
        `;
    const billsSql = `
            SELECT
                COUNT(*) as totalBills,
                COALESCE(SUM(total_amount), 0) as totalRevenue
            FROM pharmacy_bills
        `;
    const medsSql = `SELECT COUNT(*) as totalMedicines FROM medicines`;

    db.query(usersSql, (err, userRows) => {
      if (err) return res.json({ success: false });

      db.query(apptsSql, [today], (err, apptRows) => {
        if (err) return res.json({ success: false });

        db.query(billsSql, (err, billRows) => {
          if (err) return res.json({ success: false });

          db.query(medsSql, (err, medRows) => {
            const u = userRows[0] || {};
            const a = apptRows[0] || {};
            const b = billRows[0] || {};
            const m = !err && medRows && medRows[0] ? medRows[0] : {};

            res.json({
              success: true,
              stats: {
                totalUsers: Number(u.totalUsers || 0),
                totalPatients: Number(u.totalPatients || 0),
                totalDoctors: Number(u.totalDoctors || 0),
                totalReceptionists: Number(u.totalReceptionists || 0),
                totalPharmacists: Number(u.totalPharmacists || 0),
                totalAdmins: Number(u.totalAdmins || 0),
                totalAppointments: Number(a.totalAppointments || 0),
                pendingAppointments: Number(a.pendingAppointments || 0),
                todayAppointments: Number(a.todayAppointments || 0),
                totalBills: Number(b.totalBills || 0),
                totalRevenue: Number(b.totalRevenue || 0),
                totalMedicines: Number(m.totalMedicines || 0),
              },
            });
          });
        });
      });
    });
  } else {
    res.json({ success: false, message: "Invalid role" });
  }
});

/* ============================================================
   SEARCH FUNCTIONALITY
============================================================ */
app.post("/searchPatients", (req, res) => {
  const { query } = req.body;

  const sql = `
        SELECT u.id, u.name, u.email, up.profile_image, up.phone, up.dob, pd.blood_group
        FROM users u
        LEFT JOIN user_profile up ON u.id = up.user_id
        LEFT JOIN patient_details pd ON u.id = pd.user_id
        WHERE u.role = 'Patient' AND (
            u.name LIKE ? OR 
            u.email LIKE ? OR 
            up.phone LIKE ?
        )
        LIMIT 20
    `;

  const searchTerm = `%${query}%`;
  db.query(sql, [searchTerm, searchTerm, searchTerm], (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false, message: "Search error" });
    }
    res.json({ success: true, patients: result });
  });
});

app.get("/searchDoctors", (req, res) => {
  const { query, specialization } = req.query;

  let sql = `
        SELECT u.id, u.name, u.email, d.specialization, d.experience, d.consultation_fee
        FROM users u
        JOIN doctor_details d ON u.id = d.user_id
        WHERE u.role = 'Doctor'
    `;

  const params = [];

  if (query) {
    sql += " AND u.name LIKE ?";
    params.push(`%${query}%`);
  }

  if (specialization) {
    sql += " AND d.specialization = ?";
    params.push(specialization);
  }

  sql += " LIMIT 20";

  db.query(sql, params, (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false, message: "Search error" });
    }
    res.json({ success: true, doctors: result });
  });
});

/* ============================================================
   GET ALL SPECIALIZATIONS
============================================================ */
app.get("/getSpecializations", (req, res) => {
  const sql =
    "SELECT DISTINCT specialization FROM doctor_details WHERE specialization IS NOT NULL ORDER BY specialization";

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);
      return res.json({ success: false });
    }
    res.json({
      success: true,
      specializations: result.map((r) => r.specialization),
    });
  });
});

/* ============================================================
   CHANGE PASSWORD
============================================================ */
app.post("/changePassword", async (req, res) => {
  const { user_id, current_password, new_password } = req.body;

  try {
    // Get current password from database
    const getUserSql = "SELECT password FROM users WHERE id = ?";

    db.query(getUserSql, [user_id], async (err, result) => {
      if (err) {
        console.log(err);
        return res.json({ success: false, message: "Error fetching user" });
      }

      if (result.length === 0) {
        return res.json({ success: false, message: "User not found" });
      }

      const user = result[0];

      // Verify current password
      const isMatch = await bcrypt.compare(current_password, user.password);

      if (!isMatch) {
        return res.json({
          success: false,
          message: "Current password is incorrect",
        });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(new_password, 10);

      // Update password in database
      const updateSql = "UPDATE users SET password = ? WHERE id = ?";

      db.query(updateSql, [hashedPassword, user_id], (err) => {
        if (err) {
          console.log(err);
          return res.json({
            success: false,
            message: "Error updating password",
          });
        }

        res.json({ success: true, message: "Password changed successfully" });
      });
    });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Server error" });
  }
});

/* ============================================================
   MEDICINES CATALOGUE
============================================================ */

// Auto-create medicines table if it doesn't exist
db.query(
  `
    CREATE TABLE IF NOT EXISTS medicines (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        price_per_packet DECIMAL(10,2) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
`,
  (err) => {
    if (err) console.log("Medicines table warning:", err.message);
  },
);

// GET all medicines (used by autocomplete + billing lookup)
app.get("/getMedicines", (req, res) => {
  const sql =
    "SELECT id, name, price_per_packet FROM medicines ORDER BY name ASC";
  db.query(sql, (err, result) => {
    if (err)
      return res.json({ success: false, message: "Error fetching medicines" });
    res.json({ success: true, medicines: result });
  });
});

// GET medicines whose name starts with query (for autocomplete suggestions)
app.get("/searchMedicines", (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json({ success: true, medicines: [] });
  const sql =
    "SELECT id, name, price_per_packet FROM medicines WHERE name LIKE ? ORDER BY name ASC LIMIT 10";
  db.query(sql, [`${q}%`], (err, result) => {
    if (err)
      return res.json({ success: false, message: "Error searching medicines" });
    res.json({ success: true, medicines: result });
  });
});

// POST add or update a medicine (upsert by name)
app.post("/addMedicine", (req, res) => {
  const { name, price_per_packet } = req.body;
  if (!name || !name.trim())
    return res.json({ success: false, message: "Medicine name is required" });
  const price = parseFloat(price_per_packet) || 0;
  const sql = `
        INSERT INTO medicines (name, price_per_packet)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE price_per_packet = VALUES(price_per_packet)
    `;
  db.query(sql, [name.trim(), price], (err) => {
    if (err)
      return res.json({ success: false, message: "Error saving medicine" });
    res.json({ success: true, message: "Medicine saved successfully" });
  });
});

// DELETE a medicine by id
app.delete("/deleteMedicine/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM medicines WHERE id = ?", [id], (err) => {
    if (err)
      return res.json({ success: false, message: "Error deleting medicine" });
    res.json({ success: true, message: "Medicine deleted" });
  });
});

/* ============================================================
   BILLING ANALYSIS REPORT
============================================================ */
app.post("/getBillingAnalysis", (req, res) => {
  const { start_date, end_date } = req.body;

  let dateFilter = "";
  let params = [];

  if (start_date && end_date) {
    dateFilter = "WHERE DATE(b.created_at) BETWEEN ? AND ?";
    params = [start_date, end_date];
  } else if (start_date) {
    dateFilter = "WHERE DATE(b.created_at) >= ?";
    params = [start_date];
  } else if (end_date) {
    dateFilter = "WHERE DATE(b.created_at) <= ?";
    params = [end_date];
  }

  // 1. Summary + payment method breakdown
  const summarySql = `
        SELECT
            COUNT(*) as total_bills,
            COALESCE(SUM(b.total_amount), 0) as total_revenue,
            COALESCE(AVG(b.total_amount), 0) as avg_bill,
            b.payment_method,
            COUNT(*) as method_count,
            COALESCE(SUM(b.total_amount), 0) as method_revenue
        FROM pharmacy_bills b
        ${dateFilter}
        GROUP BY b.payment_method
    `;

  // 2. Daily trend
  const dailySql = `
        SELECT
            DATE(b.created_at) as day,
            COUNT(*) as bill_count,
            COALESCE(SUM(b.total_amount), 0) as daily_revenue
        FROM pharmacy_bills b
        ${dateFilter}
        GROUP BY DATE(b.created_at)
        ORDER BY day ASC
    `;

  // 3. All items_json for medicine aggregation
  const itemsSql = `SELECT items_json, total_amount FROM pharmacy_bills b ${dateFilter}`;

  db.query(summarySql, params, (err, summaryRows) => {
    if (err) {
      console.log("Analysis summary error:", err);
      return res.json({ success: false, message: "Error fetching summary" });
    }

    db.query(dailySql, params, (err, dailyRows) => {
      if (err) {
        console.log("Analysis daily error:", err);
        return res.json({
          success: false,
          message: "Error fetching daily trend",
        });
      }

      db.query(itemsSql, params, (err, itemRows) => {
        if (err) {
          console.log("Analysis items error:", err);
          return res.json({ success: false, message: "Error fetching items" });
        }

        // Aggregate medicine stats from items_json
        const medicineMap = {};
        itemRows.forEach((row) => {
          let items = [];
          try {
            items = JSON.parse(row.items_json || "[]");
          } catch (e) {}
          items.forEach((item) => {
            const name = (item.name || "Unknown").trim();
            // items_json is saved from IssueMedicines.jsx → fields are:
            // pricePerPacket, requiredPackets, total (pre-computed line total)
            const qty = parseInt(
              item.requiredPackets || item.qty || item.quantity || 1,
            );
            const price = parseFloat(
              item.pricePerPacket || item.price || item.price_per_packet || 0,
            );
            // Use pre-computed total if available, otherwise recompute
            const itemRevenue = parseFloat(item.total || 0) || price * qty;
            if (!medicineMap[name]) {
              medicineMap[name] = {
                name,
                totalQty: 0,
                totalRevenue: 0,
                timesDispensed: 0,
              };
            }
            medicineMap[name].totalQty += qty;
            medicineMap[name].totalRevenue += itemRevenue;
            medicineMap[name].timesDispensed += 1;
          });
        });

        const topMedicines = Object.values(medicineMap)
          .sort((a, b) => b.timesDispensed - a.timesDispensed)
          .slice(0, 10)
          .map((m) => ({
            ...m,
            totalRevenue: parseFloat(m.totalRevenue.toFixed(2)),
          }));

        // Build summary totals
        let totalBills = 0,
          totalRevenue = 0,
          avgBill = 0;
        const paymentBreakdown = [];
        summaryRows.forEach((row) => {
          totalBills += parseInt(row.method_count);
          totalRevenue += parseFloat(row.method_revenue);
          paymentBreakdown.push({
            method: row.payment_method || "Unknown",
            count: parseInt(row.method_count),
            revenue: parseFloat(parseFloat(row.method_revenue).toFixed(2)),
          });
        });
        avgBill = totalBills > 0 ? totalRevenue / totalBills : 0;

        res.json({
          success: true,
          summary: {
            totalBills,
            totalRevenue: parseFloat(totalRevenue.toFixed(2)),
            avgBill: parseFloat(avgBill.toFixed(2)),
          },
          paymentBreakdown,
          topMedicines,
          dailyTrend: dailyRows.map((d) => ({
            day: d.day,
            bill_count: parseInt(d.bill_count),
            daily_revenue: parseFloat(parseFloat(d.daily_revenue).toFixed(2)),
          })),
        });
      });
    });
  });
});

/* ============================================================
   WHATSAPP APPOINTMENT REMINDERS
   - Runs every 5 minutes
   - Sends a reminder 1 day before and 1 hour before appointment
   - Uses reminder_1day_sent / reminder_1hour_sent flags to prevent duplicates
   - Completely isolated: only reads appointments + user_profile, never touches
     any other existing feature or endpoint
============================================================ */

/**
 * Sends a WhatsApp text reminder to a patient.
 * @param {string} phone  - Patient's raw phone number from user_profile
 * @param {string} patientName
 * @param {string} doctorName
 * @param {string} dateStr  - formatted date string
 * @param {string} timeStr  - formatted time string
 * @param {'1day'|'1hour'} reminderType
 */
const sendAppointmentReminder = async (
  phone,
  patientName,
  doctorName,
  dateStr,
  timeStr,
  reminderType,
) => {
  try {
    const cleanPhone = phone.replace(/\D/g, "");
    const waPhone =
      (cleanPhone.startsWith("91") ? cleanPhone : "91" + cleanPhone) + "@c.us";

    const timeLabel = reminderType === "1day" ? "📅 *1 Day*" : "⏰ *1 Hour*";
    const extraNote =
      reminderType === "1day"
        ? "Please plan accordingly and arrive on time."
        : "Please head to the hospital now and arrive 10 minutes early.";

    const message =
      `🏥 *MediScript — Appointment Reminder*\n\n` +
      `Dear *${patientName}*,\n\n` +
      `This is your ${timeLabel} reminder for your upcoming appointment.\n\n` +
      `👨‍⚕️ Doctor : Dr. ${doctorName}\n` +
      `📆 Date   : ${dateStr}\n` +
      `🕐 Time   : ${timeStr}\n\n` +
      `${extraNote}\n\n` +
      `_— MediScript Hospital Management System_ 🙏`;

    await waClient.sendMessage(waPhone, message);
    console.log(
      `✅ WA reminder (${reminderType}) sent to ${patientName} (${phone})`,
    );
    return true;
  } catch (err) {
    console.log(
      `⚠️  WA reminder (${reminderType}) send error for ${patientName}:`,
      err.message,
    );
    return false;
  }
};

/**
 * Checks the DB for appointments that need a 1-day or 1-hour reminder
 * and sends WhatsApp messages for each, then marks them as sent.
 * This function is intentionally self-contained and does NOT interfere
 * with any other API endpoint or feature.
 */
const checkAndSendReminders = () => {
  console.log(
    "🔔 Appointment reminder check running at:",
    new Date().toISOString(),
  );

  if (!waClientReady) {
    console.log("⚠️  WhatsApp not ready — skipping reminder check.");
    return;
  }

  /* ---- 1-DAY REMINDER ----
       Find all Confirmed/Pending appointments whose date is exactly tomorrow
       and that haven't had the 1-day reminder sent yet.
    */
  const oneDaySql = `
        SELECT
            a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            u.name  AS patient_name,
            up.phone,
            d.name  AS doctor_name
        FROM appointments a
        JOIN users u  ON a.patient_id = u.id
        LEFT JOIN user_profile up ON u.id = up.user_id
        JOIN users d  ON a.doctor_id  = d.id
        WHERE
            a.appointment_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY)
            AND a.status IN ('Confirmed', 'Pending')
            AND a.reminder_1day_sent = 0
    `;

  db.query(oneDaySql, (err, rows) => {
    if (err) {
      console.log("❌ 1-day reminder query error:", err.message);
    } else {
      rows.forEach(async (row) => {
        if (!row.phone) {
          console.log(
            `⚠️  No phone for patient ${row.patient_name} — skipping 1-day reminder.`,
          );
          // Still mark as sent so we don't spam the log every check
          db.query(
            "UPDATE appointments SET reminder_1day_sent = 1 WHERE appointment_id = ?",
            [row.appointment_id],
          );
          return;
        }

        const dateStr = new Date(row.appointment_date).toLocaleDateString(
          "en-IN",
          {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          },
        );
        const timeStr = row.appointment_time;

        const sent = await sendAppointmentReminder(
          row.phone,
          row.patient_name,
          row.doctor_name,
          dateStr,
          timeStr,
          "1day",
        );

        // Mark as sent regardless of WhatsApp result to avoid repeated attempts
        db.query(
          "UPDATE appointments SET reminder_1day_sent = 1 WHERE appointment_id = ?",
          [row.appointment_id],
          (updateErr) => {
            if (updateErr)
              console.log(
                "❌ Error marking 1-day reminder sent:",
                updateErr.message,
              );
          },
        );
      });
    }
  });

  /* ---- 1-HOUR REMINDER ----
       Find all Confirmed/Pending appointments whose datetime falls
       between NOW+45min and NOW+75min (gives a wide 30-min window so
       the scheduler – now running every 1 minute – never misses an
       appointment) and that haven't had the 1-hour reminder sent yet.
    */
  const oneHourSql = `
        SELECT
            a.appointment_id,
            a.appointment_date,
            a.appointment_time,
            u.name  AS patient_name,
            up.phone,
            d.name  AS doctor_name
        FROM appointments a
        JOIN users u  ON a.patient_id = u.id
        LEFT JOIN user_profile up ON u.id = up.user_id
        JOIN users d  ON a.doctor_id  = d.id
        WHERE
            CONCAT(a.appointment_date, ' ', a.appointment_time) BETWEEN
                DATE_ADD(NOW(), INTERVAL 30 MINUTE) AND
                DATE_ADD(NOW(), INTERVAL 75 MINUTE)
            AND a.status IN ('Confirmed', 'Pending')
            AND a.reminder_1hour_sent = 0
    `;

  db.query(oneHourSql, (err, rows) => {
    if (err) {
      console.log("❌ 1-hour reminder query error:", err.message);
    } else {
      rows.forEach(async (row) => {
        if (!row.phone) {
          console.log(
            `⚠️  No phone for patient ${row.patient_name} — skipping 1-hour reminder.`,
          );
          db.query(
            "UPDATE appointments SET reminder_1hour_sent = 1 WHERE appointment_id = ?",
            [row.appointment_id],
          );
          return;
        }

        const dateStr = new Date(row.appointment_date).toLocaleDateString(
          "en-IN",
          {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          },
        );
        const timeStr = row.appointment_time;

        const sent = await sendAppointmentReminder(
          row.phone,
          row.patient_name,
          row.doctor_name,
          dateStr,
          timeStr,
          "1hour",
        );

        db.query(
          "UPDATE appointments SET reminder_1hour_sent = 1 WHERE appointment_id = ?",
          [row.appointment_id],
          (updateErr) => {
            if (updateErr)
              console.log(
                "❌ Error marking 1-hour reminder sent:",
                updateErr.message,
              );
          },
        );
      });
    }
  });
};

// Run once 30 seconds after server start (gives WhatsApp client time to authenticate)
// Then repeat every 1 minute so no appointment reminder window is ever missed
setTimeout(() => {
  checkAndSendReminders();
  setInterval(checkAndSendReminders, 1 * 60 * 1000);
}, 30 * 1000);

/* ============================================================
   ADMIN MANAGEMENT ENDPOINTS
============================================================ */
const ALL_VALID_ROLES = [
  "Patient",
  "Doctor",
  "Receptionist",
  "Pharmacist",
  "Admin",
];

const verifyAdmin = (req, res, next) => {
  const adminId =
    req.headers["x-admin-id"] || req.query.admin_id || req.body?.admin_id;
  if (!adminId) {
    return res
      .status(403)
      .json({ success: false, message: "Admin authentication required" });
  }
  db.query(
    "SELECT id FROM users WHERE id = ? AND role = 'Admin' LIMIT 1",
    [adminId],
    (err, rows) => {
      if (err) {
        return res
          .status(500)
          .json({ success: false, message: "Failed to verify admin" });
      }
      if (!rows || rows.length === 0) {
        return res
          .status(403)
          .json({ success: false, message: "Admin access denied" });
      }
      req.adminId = Number(adminId);
      next();
    },
  );
};

// GET all users (optional ?role=...&search=...)
app.get("/admin/users", verifyAdmin, (req, res) => {
  const { role, search } = req.query;
  const conditions = [];
  const params = [];

  if (role && role !== "All") {
    conditions.push("u.role = ?");
    params.push(role);
  }
  if (search && search.trim()) {
    conditions.push("(u.name LIKE ? OR u.email LIKE ? OR up.phone LIKE ?)");
    const term = `%${search.trim()}%`;
    params.push(term, term, term);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const sql = `
        SELECT
            u.id,
            u.name,
            u.email,
            u.role,
            up.phone,
            up.dob,
            up.address,
            up.profile_image,
            dd.specialization,
            dd.qualification,
            dd.experience,
            dd.consultation_fee,
            pd.blood_group
        FROM users u
        LEFT JOIN user_profile up ON u.id = up.user_id
        LEFT JOIN doctor_details dd ON u.id = dd.user_id
        LEFT JOIN patient_details pd ON u.id = pd.user_id
        ${whereClause}
        ORDER BY u.id DESC
    `;

  db.query(sql, params, (err, rows) => {
    if (err) {
      console.log("Admin fetch users error:", err);
      return res.json({ success: false, message: "Error fetching users" });
    }
    res.json({ success: true, users: rows });
  });
});

// POST create a user (any role, including Admin)
app.post("/admin/users", verifyAdmin, async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    phone,
    specialization,
    qualification,
    consultation_fee,
  } = req.body;

  if (!name || !email || !password || !role) {
    return res.json({
      success: false,
      message: "Name, email, password, and role are required",
    });
  }
  if (!ALL_VALID_ROLES.includes(role)) {
    return res.json({ success: false, message: "Invalid role" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim(), hashedPassword, role],
      (err, result) => {
        if (err) {
          console.log("Admin create user error:", err);
          return res.json({
            success: false,
            message:
              err.code === "ER_DUP_ENTRY"
                ? "Email is already registered"
                : "Failed to create user",
          });
        }

        const newUserId = result.insertId;
        const finishResponse = () =>
          res.json({
            success: true,
            message: `${role} account created successfully`,
            user_id: newUserId,
          });

        const afterProfile = () => {
          if (
            role === "Doctor" &&
            (specialization || qualification || consultation_fee)
          ) {
            db.query(
              `INSERT INTO doctor_details (user_id, specialization, qualification, consultation_fee)
               VALUES (?, ?, ?, ?)
               ON DUPLICATE KEY UPDATE
                 specialization = VALUES(specialization),
                 qualification = VALUES(qualification),
                 consultation_fee = VALUES(consultation_fee)`,
              [
                newUserId,
                specialization || null,
                qualification || null,
                consultation_fee ? parseFloat(consultation_fee) : null,
              ],
              finishResponse,
            );
          } else {
            finishResponse();
          }
        };

        if (phone) {
          db.query(
            "INSERT INTO user_profile (user_id, phone) VALUES (?, ?) ON DUPLICATE KEY UPDATE phone = VALUES(phone)",
            [newUserId, phone.trim()],
            afterProfile,
          );
        } else {
          afterProfile();
        }
      },
    );
  } catch (error) {
    console.log("Admin create user hash error:", error);
    res.json({ success: false, message: "Failed to create user" });
  }
});

// PUT update a user's details / role / optional password reset
app.put("/admin/users/:id", verifyAdmin, async (req, res) => {
  const targetId = Number(req.params.id);
  const {
    name,
    email,
    role,
    password,
    phone,
    specialization,
    qualification,
    consultation_fee,
  } = req.body;

  if (!name || !email || !role) {
    return res.json({
      success: false,
      message: "Name, email, and role are required",
    });
  }
  if (!ALL_VALID_ROLES.includes(role)) {
    return res.json({ success: false, message: "Invalid role" });
  }
  if (targetId === req.adminId && role !== "Admin") {
    return res.json({
      success: false,
      message: "You cannot remove your own Admin role",
    });
  }

  try {
    let updateSql = "UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?";
    let params = [name.trim(), email.trim(), role, targetId];

    if (password && password.trim()) {
      const hashedPassword = await bcrypt.hash(password.trim(), 10);
      updateSql =
        "UPDATE users SET name = ?, email = ?, role = ?, password = ? WHERE id = ?";
      params = [name.trim(), email.trim(), role, hashedPassword, targetId];
    }

    db.query(updateSql, params, (err) => {
      if (err) {
        console.log("Admin update user error:", err);
        return res.json({
          success: false,
          message:
            err.code === "ER_DUP_ENTRY"
              ? "Email already in use"
              : "Failed to update user",
        });
      }

      const finishUpdate = () =>
        res.json({ success: true, message: "User updated successfully" });

      const afterProfile = () => {
        if (role === "Doctor") {
          db.query(
            `INSERT INTO doctor_details (user_id, specialization, qualification, consultation_fee)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
               specialization = COALESCE(VALUES(specialization), specialization),
               qualification = COALESCE(VALUES(qualification), qualification),
               consultation_fee = COALESCE(VALUES(consultation_fee), consultation_fee)`,
            [
              targetId,
              specialization || null,
              qualification || null,
              consultation_fee !== undefined && consultation_fee !== ""
                ? parseFloat(consultation_fee)
                : null,
            ],
            finishUpdate,
          );
        } else {
          finishUpdate();
        }
      };

      if (phone !== undefined) {
        db.query(
          "INSERT INTO user_profile (user_id, phone) VALUES (?, ?) ON DUPLICATE KEY UPDATE phone = VALUES(phone)",
          [targetId, phone ? phone.trim() : null],
          afterProfile,
        );
      } else {
        afterProfile();
      }
    });
  } catch (error) {
    console.log("Admin update user error:", error);
    res.json({ success: false, message: "Failed to update user" });
  }
});

// DELETE a user account (cleans up related child records first to satisfy NO ACTION FKs)
app.delete("/admin/users/:id", verifyAdmin, (req, res) => {
  const targetId = Number(req.params.id);
  if (targetId === req.adminId) {
    return res.json({
      success: false,
      message: "You cannot delete your own active Admin account",
    });
  }

  const cleanupSteps = [
    {
      sql: "DELETE FROM pharmacy_bills WHERE patient_id = ? OR pharmacist_id = ?",
      params: [targetId, targetId],
    },
    {
      sql: "DELETE FROM reports WHERE patient_id = ? OR doctor_id = ?",
      params: [targetId, targetId],
    },
    {
      sql: "DELETE FROM prescriptions WHERE patient_id = ? OR doctor_id = ?",
      params: [targetId, targetId],
    },
    {
      sql: "DELETE FROM patient_queue WHERE patient_id = ? OR doctor_id = ?",
      params: [targetId, targetId],
    },
    {
      sql: "DELETE FROM appointments WHERE patient_id = ? OR doctor_id = ?",
      params: [targetId, targetId],
    },
    { sql: "DELETE FROM doctor_details WHERE user_id = ?", params: [targetId] },
    { sql: "DELETE FROM patient_details WHERE user_id = ?", params: [targetId] },
    {
      sql: "DELETE FROM pharmacist_details WHERE user_id = ?",
      params: [targetId],
    },
    {
      sql: "DELETE FROM receptionist_details WHERE user_id = ?",
      params: [targetId],
    },
    { sql: "DELETE FROM user_profile WHERE user_id = ?", params: [targetId] },
  ];

  const runQuery = (sql, params) =>
    new Promise((resolve, reject) => {
      db.query(sql, params, (err, result) => {
        if (err) return reject(err);
        resolve(result);
      });
    });

  db.beginTransaction(async (txErr) => {
    if (txErr) {
      console.log("Admin delete user tx error:", txErr);
      return res.json({ success: false, message: "Failed to delete user" });
    }

    try {
      for (const step of cleanupSteps) {
        try {
          await runQuery(step.sql, step.params);
        } catch (stepErr) {
          if (stepErr.code !== "ER_NO_SUCH_TABLE") {
            throw stepErr;
          }
        }
      }

      const result = await runQuery("DELETE FROM users WHERE id = ?", [
        targetId,
      ]);
      if (result.affectedRows === 0) {
        return db.rollback(() =>
          res.json({ success: false, message: "User not found" }),
        );
      }

      db.commit((commitErr) => {
        if (commitErr) {
          console.log("Admin delete user commit error:", commitErr);
          return db.rollback(() =>
            res.json({ success: false, message: "Failed to delete user" }),
          );
        }
        res.json({ success: true, message: "User deleted successfully" });
      });
    } catch (err) {
      console.log("Admin delete user error:", err);
      db.rollback(() =>
        res.json({
          success: false,
          message: err.sqlMessage || "Failed to delete user",
        }),
      );
    }
  });
});

// GET system-wide overview & analytics for Admin
app.get("/admin/overview", verifyAdmin, (req, res) => {
  const roleBreakdownSql = `
        SELECT role, COUNT(*) as count FROM users GROUP BY role
    `;
  const appointmentStatusSql = `
        SELECT status, COUNT(*) as count FROM appointments GROUP BY status
    `;
  const doctorLoadSql = `
        SELECT
            u.id,
            u.name,
            COALESCE(dd.specialization, 'General') as specialization,
            COUNT(a.appointment_id) as total_appointments,
            SUM(CASE WHEN a.status = 'Completed' THEN 1 ELSE 0 END) as completed_appointments
        FROM users u
        LEFT JOIN doctor_details dd ON u.id = dd.user_id
        LEFT JOIN appointments a ON u.id = a.doctor_id
        WHERE u.role = 'Doctor'
        GROUP BY u.id, u.name, dd.specialization
        ORDER BY total_appointments DESC
        LIMIT 10
    `;
  const countsSql = `
        SELECT
            (SELECT COUNT(*) FROM prescriptions) as totalPrescriptions,
            (SELECT COUNT(*) FROM reports) as totalReports,
            (SELECT COUNT(*) FROM pharmacy_bills) as totalBills,
            (SELECT COALESCE(SUM(total_amount), 0) FROM pharmacy_bills) as totalRevenue,
            (SELECT COUNT(*) FROM medicines) as totalMedicines
    `;
  const recentUsersSql = `
        SELECT id, name, email, role
        FROM users
        ORDER BY id DESC
        LIMIT 8
    `;

  db.query(roleBreakdownSql, (err, roleRows) => {
    if (err) return res.json({ success: false });

    db.query(appointmentStatusSql, (err, apptRows) => {
      if (err) return res.json({ success: false });

      db.query(doctorLoadSql, (err, doctorRows) => {
        if (err) return res.json({ success: false });

        db.query(countsSql, (err, countRows) => {
          if (err) return res.json({ success: false });

          db.query(recentUsersSql, (err, recentUsers) => {
            if (err) return res.json({ success: false });

            res.json({
              success: true,
              overview: {
                usersByRole: roleRows,
                appointmentsByStatus: apptRows,
                doctorPerformance: doctorRows,
                totals: countRows[0] || {},
                recentUsers,
              },
            });
          });
        });
      });
    });
  });
});

// POST override appointment status as Admin
app.post("/admin/appointments/updateStatus", verifyAdmin, (req, res) => {
  const { appointment_id, status, rejection_reason } = req.body;
  const allowedStatuses = ["Pending", "Confirmed", "Completed", "Rejected"];

  if (!appointment_id || !allowedStatuses.includes(status)) {
    return res.json({
      success: false,
      message: "Valid appointment_id and status are required",
    });
  }

  const sql =
    status === "Rejected"
      ? "UPDATE appointments SET status = ?, rejection_reason = ? WHERE appointment_id = ?"
      : "UPDATE appointments SET status = ?, rejection_reason = NULL WHERE appointment_id = ?";
  const params =
    status === "Rejected"
      ? [status, rejection_reason || "Rejected by Admin", appointment_id]
      : [status, appointment_id];

  db.query(sql, params, (err) => {
    if (err) {
      console.log("Admin appointment update error:", err);
      return res.json({
        success: false,
        message: "Failed to update appointment status",
      });
    }
    res.json({
      success: true,
      message: `Appointment marked as ${status}`,
    });
  });
});

/* ============================================================
   START SERVER
============================================================ */
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});

app.get("/test", (req, res) => {
  res.send("SERVER OK");
});
