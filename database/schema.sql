-- Medication Organizer Database Schema
-- This implementation uses a normalized users/user_medications design.
-- Proposal fields such as user_name are represented through user_id
-- foreign keys, and dosage is implemented as dosing_instructions.

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    user_name VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE medications (
    medication_id INT AUTO_INCREMENT PRIMARY KEY,
    medication_name VARCHAR(150) NOT NULL,
    dosing_instructions VARCHAR(255),
    frequency VARCHAR(100) NOT NULL,
    scheduled_time TIME NOT NULL,
    start_date DATE NOT NULL,
    notes TEXT
);

CREATE TABLE user_medications (
    user_id INT NOT NULL,
    medication_id INT NOT NULL,

    PRIMARY KEY (user_id, medication_id),

    CONSTRAINT fk_user_medications_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_user_medications_medication
        FOREIGN KEY (medication_id)
        REFERENCES medications(medication_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE dose_logs (
    dose_log_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    medication_id INT NOT NULL,
    scheduled_date DATE NOT NULL,
    status ENUM('pending', 'taken', 'missed') DEFAULT 'pending',
    time_taken TIME NULL,
    notes TEXT,

    CONSTRAINT fk_dose_logs_user_medication
        FOREIGN KEY (user_id, medication_id)
        REFERENCES user_medications(user_id, medication_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

CREATE TABLE pharmacies (
    pharmacy_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    pharmacy_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    address VARCHAR(255),
    notes TEXT,

    CONSTRAINT fk_pharmacies_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);