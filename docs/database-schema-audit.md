# Medication Organizer Database Schema Audit

## Summary

The implemented MySQL database includes the required functional tables:

- `medications`
- `dose_logs`
- `pharmacies`

The database also includes:

- `users`
- `user_medications`

These additional tables provide a normalized design for connecting users to medications.

## Field Count

The three required functional tables contain 20 fields total:

- `medications`: 7 fields
- `dose_logs`: 7 fields
- `pharmacies`: 6 fields

## Proposal-to-Implementation Differences

### Medications

The proposal lists:

- `id`
- `user_name`
- `medication_name`
- `dosage`
- `frequency`
- `scheduled_time`
- `start_date`
- `notes`

The implemented table uses:

- `medication_id`
- `medication_name`
- `dosing_instructions`
- `frequency`
- `scheduled_time`
- `start_date`
- `notes`

Differences:

- `id` is implemented as `medication_id`.
- `dosage` is implemented as `dosing_instructions`.
- User ownership is represented through `users` and `user_medications` instead of storing `user_name` directly.

### Dose Logs

The implemented table uses:

- `dose_log_id`
- `user_id`
- `medication_id`
- `scheduled_date`
- `status`
- `time_taken`
- `notes`

The composite foreign key `(user_id, medication_id)` references `user_medications(user_id, medication_id)`.

### Pharmacies

The proposal lists:

- `id`
- `user_name`
- `pharmacy_name`
- `phone`
- `address`
- `notes`

The implemented table uses:

- `pharmacy_id`
- `user_id`
- `pharmacy_name`
- `phone`
- `address`
- `notes`

Differences:

- `id` is implemented as `pharmacy_id`.
- `user_name` is normalized into `user_id`, which references `users.user_id`.

## Relationships

- `user_medications.user_id` references `users.user_id`.
- `user_medications.medication_id` references `medications.medication_id`.
- `dose_logs(user_id, medication_id)` references `user_medications(user_id, medication_id)`.
- `pharmacies.user_id` references `users.user_id`.

## Acceptance Criteria Review

- All three required tables exist.
- The required tables contain 20 fields total.
- Primary keys are configured correctly.
- Dose logs reference valid user-medication relationships.
- Backend field names match the implemented schema.
- Data types are appropriate.
- Database setup SQL is included in the repository.
- No database connection credentials are stored in the SQL files.

## ERD Requirement

The final ERD must show the implemented five-table structure:

- `users`
- `medications`
- `user_medications`
- `dose_logs`
- `pharmacies`

## Conclusion

The implemented schema satisfies the project requirements while using a normalized database design. The ERD and final report should use the implemented field names and relationships documented above.