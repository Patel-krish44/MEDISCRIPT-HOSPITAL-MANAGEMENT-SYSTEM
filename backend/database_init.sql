-- ============================================================
-- MEDISCRIPT DATABASE INITIALIZATION SCRIPT
-- Complete database schema for Hospital Management System
-- ============================================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS mediscript_db;
USE mediscript_db;

-- ============================================================
-- TABLE: users
-- Stores all user accounts (Patient, Doctor, Receptionist, Pharmacist, Admin)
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

-- ============================================================
-- TABLE: user_profile
-- Stores common profile information for all users
-- ============================================================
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

-- ============================================================
-- TABLE: doctor_details
-- Stores doctor-specific information
-- ============================================================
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

-- ============================================================
-- TABLE: patient_details
-- Stores patient-specific medical information
-- ============================================================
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

-- ============================================================
-- TABLE: appointments
-- Stores all appointment bookings
-- ============================================================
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

-- ============================================================
-- TABLE: prescriptions
-- Stores doctor prescriptions for patients
-- ============================================================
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

-- ============================================================
-- TABLE: pharmacy_bills
-- Stores pharmacy billing information
-- ============================================================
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

-- ============================================================
-- TABLE: reports
-- Stores medical reports uploaded by patients
-- ============================================================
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

-- ============================================================
-- TABLE: patient_queue
-- Tracks patient check-in status for today's appointments
-- ============================================================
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
-- SAMPLE DATA FOR TESTING
-- ============================================================

-- Insert sample users (passwords are hashed for 'password123')
-- Note: In production, use bcrypt to hash passwords
INSERT INTO users (name, email, password, role) VALUES
('Dr. Sarah Johnson', 'sarah.doctor@mediscript.com', '$2b$10$YourHashedPasswordHere', 'Doctor'),
('John Patient', 'john.patient@mediscript.com', '$2b$10$YourHashedPasswordHere', 'Patient'),
('Emily Receptionist', 'emily.receptionist@mediscript.com', '$2b$10$YourHashedPasswordHere', 'Receptionist'),
('Mike Pharmacist', 'mike.pharmacist@mediscript.com', '$2b$10$YourHashedPasswordHere', 'Pharmacist')
ON DUPLICATE KEY UPDATE id=id;

-- ============================================================
-- VERIFICATION QUERIES
-- ============================================================
SELECT 'Database initialization complete!' as status;
SELECT 'Tables created:' as info;
SHOW TABLES;

SELECT 'Sample users:' as info;
SELECT id, name, email, role FROM users;

SELECT '✅ MediScript Database is ready!' as final_status;
