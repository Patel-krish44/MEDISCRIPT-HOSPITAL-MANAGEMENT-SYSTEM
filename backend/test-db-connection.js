// Simple connection test
const db = require("./db");

console.log("Testing database connection...");

db.query("SELECT NOW() as current_time", (err, result) => {
    if (err) {
        console.log("Connection FAILED:", err.message);
        process.exit(1);
    }

    console.log("Connection SUCCESS!");
    console.log("Current MySQL time:", result[0].current_time);

    // Now test the appointments table
    db.query("SELECT COUNT(*) as count FROM appointments WHERE status IN ('Confirmed', 'Pending')", (err, result) => {
        if (err) {
            console.log("Query FAILED:", err.message);
            process.exit(1);
        }

        console.log("Confirmed/Pending appointments:", result[0].count);
        process.exit(0);
    });
});
