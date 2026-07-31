INSERT INTO users (
    user_name,
    password_hash
)
VALUES (
    'test_user',
    'temporary_test_hash'
);

INSERT INTO medications (
    medication_name,
    dosing_instructions,
    frequency,
    scheduled_time,
    start_date,
    notes
)
VALUES
(
    'Amoxicillin',
    'Take one capsule with food',
    'Twice daily',
    '08:00:00',
    '2026-07-30',
    'Complete the full course'
),
(
    'Vitamin D',
    'Take one tablet in the morning',
    'Once daily',
    '09:00:00',
    '2026-07-30',
    'Take with breakfast'
);

INSERT INTO user_medications (
    user_id,
    medication_id
)
VALUES
(1, 1),
(1, 2);

INSERT INTO dose_logs (
    user_id,
    medication_id,
    scheduled_date,
    status,
    time_taken,
    notes
)
VALUES
(
    1,
    1,
    '2026-07-30',
    'taken',
    '08:05:00',
    'Taken with breakfast'
),
(
    1,
    1,
    '2026-07-30',
    'pending',
    NULL,
    'Evening dose'
);

INSERT INTO pharmacies (
    user_id,
    pharmacy_name,
    phone,
    address,
    notes
)
VALUES
(
    1,
    'Preferred Pharmacy',
    '408-555-0100',
    '123 Main Street, San Jose, CA',
    'Open until 9 PM'
);