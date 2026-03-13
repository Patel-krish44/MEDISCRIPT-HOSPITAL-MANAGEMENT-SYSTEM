// Test script to manually trigger auto-reject
// Run this with: node test-auto-reject-manual.js

const db = require("./db");

console.log("🧪 Testing auto-reject logic manually...\n");

// First, let's see what appointments we have
const checkSql = `
    SELECT 
        appointment_id, 
        appointment_date, 
        appointment_time, 
        status,
        CONCAT(appointment_date, ' ', appointment_time) as full_datetime,
        DATE_ADD(CONCAT(appointment_date, ' ', appointment_time), INTERVAL 2 HOUR) as expiry_time,
        NOW() as current_time,
        CASE 
            WHEN DATE_ADD(CONCAT(appointment_date, ' ', appointment_time), INTERVAL 2 HOUR) < NOW()
            THEN 'YES - SHOULD REJECT'
            ELSE 'NO - STILL VALID'
        END as should_reject
    FROM appointments
    WHERE status IN ('Confirmed', 'Pending')
    ORDER BY appointment_date, appointment_time
`;

db.query(checkSql, (err, results) => {
    if (err) {
        console.log("❌ Error:", err);
        process.exit(1);
    }

    console.log("📋 All Confirmed/Pending Appointments:\n");
    console.table(results);

    const toReject = results.filter(r => r.should_reject === 'YES - SHOULD REJECT');
    console.log(`\n🎯 Found ${toReject.length} appointments that should be auto-rejected\n`);

    if (toReject.length === 0) {
        console.log("✅ No appointments to reject. All are within valid time window.");
        process.exit(0);
    }

    // Now run the actual update
    const updateSql = `
        UPDATE appointments
        SET status = 'Rejected', rejection_reason = 'Auto-rejected: Session not started on time'
        WHERE 
            status IN ('Confirmed', 'Pending') AND
            DATE_ADD(CONCAT(appointment_date, ' ', appointment_time), INTERVAL 2 HOUR) < NOW()
    `;

    console.log("🔄 Running auto-reject UPDATE query...\n");

    db.query(updateSql, (err, result) => {
        if (err) {
            console.log("❌ Update error:", err);
            process.exit(1);
        }

        console.log("✅ Auto-reject completed!");
        console.log(`   Rows affected: ${result.affectedRows}`);
        console.log(`   Changed rows: ${result.changedRows}`);

        process.exit(0);
    });
});
