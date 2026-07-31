# Medication Organizer Database

## Overview

This folder contains the database files for the Medication Organizer project. The database was designed to support medication tracking, dose history, pharmacy management, and user accounts.

---

# Files

### schema.sql
Creates all database tables, primary keys, foreign keys, and relationships.

### seed.sql
Populates the database with sample data for development and testing.

### medication-organizer-erd.png
Entity Relationship Diagram (ERD) illustrating the database structure and relationships.

---

# Database Tables

## users

Stores user account information.

| Column | Type | Description |
|---------|------|-------------|
| user_id | INT | Primary Key |
| user_name | VARCHAR(100) | Username |
| password_hash | VARCHAR(255) | Encrypted password |

---

## medications

Stores information about each medication.

| Column | Type | Description |
|---------|------|-------------|
| medication_id | INT | Primary Key |
| medication_name | VARCHAR(150) | Medication name |
| dosing_instructions | VARCHAR(255) | Instructions for taking the medication |
| frequency | VARCHAR(100) | How often the medication should be taken |
| scheduled_time | TIME | Scheduled medication time |
| start_date | DATE | Date medication begins |
| notes | TEXT | Additional notes |

---

## user_medications

Links users to their medications.

| Column | Type | Description |
|---------|------|-------------|
| user_id | INT | Foreign Key → users.user_id |
| medication_id | INT | Foreign Key → medications.medication_id |

Primary Key:

(user_id, medication_id)

---

## dose_logs

Stores the history of each medication dose.

| Column | Type | Description |
|---------|------|-------------|
| dose_log_id | INT | Primary Key |
| user_id | INT | Foreign Key |
| medication_id | INT | Foreign Key |
| scheduled_date | DATE | Scheduled date |
| status | ENUM | pending, taken, or missed |
| time_taken | TIME | Time medication was actually taken |
| notes | TEXT | Additional notes |

---

## pharmacies

Stores each user's preferred pharmacy.

| Column | Type | Description |
|---------|------|-------------|
| pharmacy_id | INT | Primary Key |
| user_id | INT | Foreign Key → users.user_id |
| pharmacy_name | VARCHAR(150) | Pharmacy name |
| phone | VARCHAR(30) | Pharmacy phone number |
| address | VARCHAR(255) | Pharmacy address |
| notes | TEXT | Additional notes |

---

# Relationships

```
users
   │
   ├──────────────► pharmacies
   │
   └──────────────► user_medications ◄────────────── medications
                           │
                           ▼
                      dose_logs
```

---

# Sample Data

The `seed.sql` file inserts sample data including:

- 1 sample user
- 2 medications
- 2 user-medication relationships
- 2 dose log records
- 1 pharmacy

This data allows the development team to begin testing immediately.

---

# Import Instructions

1. Open phpMyAdmin.
2. Select the assigned project database.
3. Run `schema.sql`.
4. Run `seed.sql`.
5. Verify the tables using:

```sql
SELECT * FROM users;
SELECT * FROM medications;
SELECT * FROM user_medications;
SELECT * FROM dose_logs;
SELECT * FROM pharmacies;
```

---

# Database Author

**Database Lead:** Sharmaine Joy Rains

Created for the CST 336 Medication Organizer Final Project.