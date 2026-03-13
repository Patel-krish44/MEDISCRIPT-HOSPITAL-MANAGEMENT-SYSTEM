-- ============================================================
-- FIX: Change experience column from INT to VARCHAR
-- This allows storing experience ranges like "1-2 years", "5-7 years"
-- ============================================================

USE mediscript_db;

-- Change experience column type to VARCHAR(50)
ALTER TABLE doctor_details 
MODIFY COLUMN experience VARCHAR(50);

SELECT '✅ Experience column updated to VARCHAR(50)' as status;

-- Verify the change
SHOW COLUMNS FROM doctor_details LIKE 'experience';
