-- ============================================================
-- VIEW ALL DATA FROM ALL TABLES
-- This script shows data from all tables in the database
-- Run this to check what data exists in your database
-- ============================================================

USE mediscript_db;

-- ============================================================
-- TABLE 1: USERS (All user accounts)
-- ============================================================
SELECT '========== USERS TABLE ==========' as '';
SELECT 
    id,
    name,
    email,
    role,
    created_at
FROM users
ORDER BY id;

SELECT CONCAT('Total Users: ', COUNT(*)) as summary FROM users;
SELECT CONCAT('Patients: ', COUNT(*)) as '' FROM users WHERE role = 'Patient';
SELECT CONCAT('Doctors: ', COUNT(*)) as '' FROM users WHERE role = 'Doctor';
SELECT CONCAT('Receptionists: ', COUNT(*)) as '' FROM users WHERE role = 'Receptionist';
SELECT CONCAT('Pharmacists: ', COUNT(*)) as '' FROM users WHERE role = 'Pharmacist';

-- ============================================================
-- TABLE 2: USER PROFILE (Profile information)
-- ============================================================
SELECT '========== USER PROFILE TABLE ==========' as '';
SELECT 
    up.user_id,
    u.name,
    u.email,
    up.dob,
    up.phone,
    up.address,
    up.profile_image,
    up.updated_at
FROM user_profile up
JOIN users u ON up.user_id = u.id
ORDER BY up.user_id;

SELECT CONCAT('Total Profiles: ', COUNT(*)) as summary FROM user_profile;

-- ============================================================
-- TABLE 3: DOCTOR DETAILS (Doctor-specific information)
-- ============================================================
SELECT '========== DOCTOR DETAILS TABLE ==========' as '';
SELECT 
    dd.user_id,
    u.name as doctor_name,
    dd.qualification,
    dd.specialization,
    dd.experience,
    dd.license_number,
    dd.consultation_start,
    dd.consultation_end,
    dd.consultation_fee,
    dd.updated_at
FROM doctor_details dd
JOIN users u ON dd.user_id = u.id
ORDER BY dd.user_id;

SELECT CONCAT('Total Doctors: ', COUNT(*)) as summary FROM doctor_details;

-- ============================================================
-- TABLE 4: PATIENT DETAILS (Patient-specific information)
-- ============================================================
SELECT '========== PATIENT DETAILS TABLE ==========' as '';
SELECT 
    pd.user_id,
    u.name as patient_name,
    pd.blood_group,
    pd.medical_conditions,
    pd.allergies,
    pd.emergency_contact,
    pd.insurance_company,
    pd.insurance_amount,
    pd.updated_at
FROM patient_details pd
JOIN users u ON pd.user_id = u.id
ORDER BY pd.user_id;

SELECT CONCAT('Total Patients: ', COUNT(*)) as summary FROM patient_details;

-- ============================================================
-- TABLE 5: APPOINTMENTS (All appointments)
-- ============================================================
SELECT '========== APPOINTMENTS TABLE ==========' as '';
SELECT 
    a.appointment_id,
    p.name as patient_name,
    d.name as doctor_name,
    a.appointment_date,
    a.appointment_time,
    a.status,
    a.patient_note,
    a.rejection_reason,
    a.proposed_date,
    a.proposed_time,
    a.reschedule_initiator,
    a.created_at
FROM appointments a
JOIN users p ON a.patient_id = p.id
JOIN users d ON a.doctor_id = d.id
ORDER BY a.appointment_date DESC, a.appointment_time DESC;

SELECT CONCAT('Total Appointments: ', COUNT(*)) as summary FROM appointments;
SELECT CONCAT('Pending: ', COUNT(*)) as '' FROM appointments WHERE status = 'Pending';
SELECT CONCAT('Confirmed: ', COUNT(*)) as '' FROM appointments WHERE status = 'Confirmed';
SELECT CONCAT('Completed: ', COUNT(*)) as '' FROM appointments WHERE status = 'Completed';
SELECT CONCAT('Rejected: ', COUNT(*)) as '' FROM appointments WHERE status = 'Rejected';

-- ============================================================
-- TABLE 6: PRESCRIPTIONS (All prescriptions)
-- ============================================================
SELECT '========== PRESCRIPTIONS TABLE ==========' as '';
SELECT 
    pr.id,
    pr.appointment_id,
    p.name as patient_name,
    d.name as doctor_name,
    pr.diagnosis,
    pr.prescription,
    pr.notes,
    pr.required_tests,
    pr.created_at
FROM prescriptions pr
JOIN users p ON pr.patient_id = p.id
JOIN users d ON pr.doctor_id = d.id
ORDER BY pr.created_at DESC;

SELECT CONCAT('Total Prescriptions: ', COUNT(*)) as summary FROM prescriptions;

-- ============================================================
-- TABLE 7: PHARMACY BILLS (All pharmacy bills)
-- ============================================================
SELECT '========== PHARMACY BILLS TABLE ==========' as '';
SELECT 
    pb.id,
    pb.prescription_id,
    p.name as patient_name,
    ph.name as pharmacist_name,
    pb.total_amount,
    pb.payment_method,
    pb.created_at
FROM pharmacy_bills pb
JOIN users p ON pb.patient_id = p.id
JOIN users ph ON pb.pharmacist_id = ph.id
ORDER BY pb.created_at DESC;

SELECT CONCAT('Total Bills: ', COUNT(*)) as summary FROM pharmacy_bills;
SELECT CONCAT('Total Revenue: ₹', IFNULL(SUM(total_amount), 0)) as '' FROM pharmacy_bills;

-- ============================================================
-- TABLE 8: REPORTS (Medical reports)
-- ============================================================
SELECT '========== REPORTS TABLE ==========' as '';
SELECT 
    r.id,
    p.name as patient_name,
    d.name as doctor_name,
    r.appointment_id,
    r.report_name,
    r.report_file,
    r.uploaded_at
FROM reports r
JOIN users p ON r.patient_id = p.id
LEFT JOIN users d ON r.doctor_id = d.id
ORDER BY r.uploaded_at DESC;

SELECT CONCAT('Total Reports: ', COUNT(*)) as summary FROM reports;

-- ============================================================
-- TABLE 9: PATIENT QUEUE (Check-in tracking)
-- ============================================================
SELECT '========== PATIENT QUEUE TABLE ==========' as '';
SELECT 
    pq.id,
    pq.appointment_id,
    p.name as patient_name,
    d.name as doctor_name,
    pq.check_in_time,
    pq.check_out_time,
    pq.queue_position,
    pq.status,
    pq.created_at
FROM patient_queue pq
JOIN users p ON pq.patient_id = p.id
JOIN users d ON pq.doctor_id = d.id
ORDER BY pq.created_at DESC;

SELECT CONCAT('Total Queue Entries: ', COUNT(*)) as summary FROM patient_queue;
SELECT CONCAT('Waiting: ', COUNT(*)) as '' FROM patient_queue WHERE status = 'Waiting';
SELECT CONCAT('In Session: ', COUNT(*)) as '' FROM patient_queue WHERE status = 'In Session';
SELECT CONCAT('Completed: ', COUNT(*)) as '' FROM patient_queue WHERE status = 'Completed';

-- ============================================================
-- OVERALL DATABASE SUMMARY
-- ============================================================
SELECT '========== DATABASE SUMMARY ==========' as '';

SELECT 
    'users' as table_name, 
    COUNT(*) as total_rows 
FROM users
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

SELECT '✅ All data displayed successfully!' as final_status;
