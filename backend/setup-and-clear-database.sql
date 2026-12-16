-- ============================================================
-- COMPLETE DATABASE SETUP - VERIFY, CREATE, AND CLEAR
-- Run this script to ensure all tables exist and then clear data
-- ============================================================

USE mediscript_db;

-- Disable safe update mode to allow DELETE operations
SET SQL_SAFE_UPDATES = 0;

-- ============================================================
-- STEP 1: CREATE ALL REQUIRED TABLES (if they don't exist)
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Patient', 'Doctor', 'Receptionist', 'Pharmacist', 'Admin') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);

CREATE TABLE IF NOT EXISTS user_profile (
    user_id INT PRIMARY KEY,
    dob DATE,
    phone VARCHAR(20),
    address TEXT,
    profile_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS doctor_details (
    user_id INT PRIMARY KEY,
    qualification VARCHAR(255),
    specialization VARCHAR(255),
    experience INT,
    license_number VARCHAR(100),
    certificates TEXT,
    consultation_start TIME,
    consultation_end TIME,
    consultation_fee DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_specialization (specialization)
);

CREATE TABLE IF NOT EXISTS patient_details (
    user_id INT PRIMARY KEY,
    blood_group VARCHAR(10),
    medical_conditions TEXT,
    allergies TEXT,
    emergency_contact VARCHAR(20),
    insurance_company VARCHAR(255),
    insurance_amount DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time VARCHAR(20) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    patient_note TEXT,
    rejection_reason TEXT,
    proposed_date DATE,
    proposed_time VARCHAR(20),
    reschedule_initiator VARCHAR(50),
    reschedule_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_slot (doctor_id, appointment_date, appointment_time),
    INDEX idx_patient (patient_id),
    INDEX idx_doctor (doctor_id),
    INDEX idx_date (appointment_date),
    INDEX idx_status (status)
);

CREATE TABLE IF NOT EXISTS prescriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    diagnosis TEXT,
    prescription TEXT,
    structured_prescription LONGTEXT,
    notes TEXT,
    required_tests TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_doctor (doctor_id),
    INDEX idx_appointment (appointment_id)
);

CREATE TABLE IF NOT EXISTS pharmacy_bills (
    id INT AUTO_INCREMENT PRIMARY KEY,
    prescription_id INT,
    patient_id INT NOT NULL,
    pharmacist_id INT NOT NULL,
    items_json LONGTEXT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (prescription_id) REFERENCES prescriptions(id) ON DELETE SET NULL,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (pharmacist_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_patient (patient_id),
    INDEX idx_pharmacist (pharmacist_id),
    INDEX idx_created (created_at)
);

CREATE TABLE IF NOT EXISTS reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT,
    appointment_id INT,
    report_name VARCHAR(255) NOT NULL,
    report_file VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE SET NULL,
    INDEX idx_patient (patient_id),
    INDEX idx_uploaded (uploaded_at)
);

CREATE TABLE IF NOT EXISTS patient_queue (
    id INT AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT NOT NULL,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    check_in_time TIMESTAMP NULL,
    check_out_time TIMESTAMP NULL,
    queue_position INT,
    status ENUM('Waiting', 'In Session', 'Completed') DEFAULT 'Waiting',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE CASCADE,
    FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_date (created_at),
    INDEX idx_status (status)
);

SELECT '✅ Step 1: All tables verified/created!' as status;

-- ============================================================
-- STEP 2: CLEAR ALL DATA FROM TABLES
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;

DELETE FROM patient_queue WHERE 1=1;
DELETE FROM reports WHERE 1=1;
DELETE FROM pharmacy_bills WHERE 1=1;
DELETE FROM prescriptions WHERE 1=1;
DELETE FROM appointments WHERE 1=1;
DELETE FROM patient_details WHERE 1=1;
DELETE FROM doctor_details WHERE 1=1;
DELETE FROM user_profile WHERE 1=1;
DELETE FROM users WHERE 1=1;

SET FOREIGN_KEY_CHECKS = 1;

-- Re-enable safe update mode
SET SQL_SAFE_UPDATES = 1;

SELECT '✅ Step 2: All data cleared!' as status;

-- ============================================================
-- STEP 3: VERIFICATION
-- ============================================================

-- Show all tables
SHOW TABLES;

-- Show row counts (should all be 0)
SELECT 'users' as table_name, COUNT(*) as row_count FROM users
UNION ALL
SELECT 'user_profile', COUNT(*) FROM user_profile
UNION ALL
SELECT 'doctor_details', COUNT(*) FROM doctor_details
UNION ALL
SELECT 'patient_details', COUNT(*) FROM patient_details
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL
SELECT 'prescriptions', COUNT(*) FROM prescriptions
UNION ALL
SELECT 'pharmacy_bills', COUNT(*) FROM pharmacy_bills
UNION ALL
SELECT 'reports', COUNT(*) FROM reports
UNION ALL
SELECT 'patient_queue', COUNT(*) FROM patient_queue;

SELECT '✅✅✅ Database is ready! All tables exist and all data is cleared!' as final_status;
