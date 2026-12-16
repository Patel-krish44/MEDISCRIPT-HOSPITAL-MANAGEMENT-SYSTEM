-- ============================================================
-- VERIFY AND CREATE ALL REQUIRED TABLES
-- This script ensures all tables exist before clearing data
-- ============================================================

USE mediscript_db;

-- ============================================================
-- CREATE TABLES IF THEY DON'T EXIST
-- ============================================================

-- 1. Users table (main authentication table)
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

-- 2. User profile table (common profile information)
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

-- 3. Doctor details table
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

-- 4. Patient details table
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

-- 5. Appointments table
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

-- 6. Prescriptions table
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

-- 7. Pharmacy bills table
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

-- 8. Reports table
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

-- 9. Patient queue table (for check-in tracking)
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

-- ============================================================
-- VERIFICATION - Show all tables
-- ============================================================

SELECT '✅ All required tables verified/created!' as status;

SHOW TABLES;

-- Show table structure summary
SELECT 
    TABLE_NAME as 'Table',
    TABLE_ROWS as 'Current Rows',
    ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024, 2) as 'Size (KB)'
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'mediscript_db'
ORDER BY TABLE_NAME;

SELECT '✅ Database schema is complete and ready!' as final_status;
