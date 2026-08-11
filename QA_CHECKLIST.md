# Medication Organizer Final QA Checklist

Tester: Quoc Khanh Ho

Date: August 4, 2026

Branch: khanh-integration

## Status Labels

PASS: Feature worked as expected.

FAIL: A defect was found.

PENDING: Test has not been completed.

BLOCKED: Test depends on unfinished work or an unavailable external service.

---

# 1. Medication Records

## Create Medication

Status: DONE

Tests:

1. Create medication with valid information.
2. Confirm success message.
3. Confirm medication appears for logged in user.
4. Confirm record exists in MySQL.
5. Confirm medication is linked to logged in user.

Result: PASS

Medication creation works correctly and uses the logged in user's session ownership.

## View Medication

Status: DONE

Tests:

1. Log in as user one.
2. Confirm only user one's medications appear.
3. Log in as user two.
4. Confirm user one's medications are hidden.
5. Test GET /api/medications.
6. Confirm API only returns logged in user's medications.

Result: PASS

Medication page and GET API are filtered using the logged in user's account.

## Edit Medication

Status: DONE

Tests:

1. Open owned medication.
2. Confirm edit form is prefilled.
3. Update multiple fields.
4. Confirm updates appear on page and in MySQL.
5. Attempt to edit another user's medication.
6. Confirm unauthorized access is rejected.

Result: PASS

Medication editing works and ownership checks prevent users from editing another user's medication.

## Delete Medication

Status: DONE

Tests:

1. Create temporary medication.
2. Delete medication.
3. Confirm it disappears from the page.
4. Confirm deletion in MySQL.
5. Attempt to delete another user's medication.
6. Confirm unauthorized deletion is rejected.

Result: PASS

Medication deletion works and ownership protection is enforced.

---

# 2. Medication Form Edge Cases

## Empty Inputs

Status: PASS

Result:

Required fields prevented submission. No blank medication was created.

## Invalid Inputs

Status: DONE

Result: PASS

Invalid scheduled time and date values were rejected with a 400 validation response.

## Very Long Inputs

Status: DONE

Result: PASS

Medication names longer than 150 characters were rejected with a clear validation message.

## Special Characters

Status: DONE

Result: PASS

Medication values containing apostrophes, ampersands, quotation marks, parentheses, number signs, and other symbols displayed correctly.

## Duplicate Submissions

Status: DONE

Result: PASS

Rapidly double clicking the Add Medication button created only one medication record. The submit button is disabled while the request is processing.

---

# 3. Dose Logs

## Create Taken Record

Status: DONE

Tests:

1. Mark medication as Taken.
2. Confirm success response.
3. Confirm record appears in Dose History.
4. Confirm record exists in MySQL.
5. Confirm record belongs to logged in user.

Result: PASS

Medication "test2 edited" was marked as taken. Dose History displayed the new record with scheduled date 2026-08-11 and time taken 09:47:02. MySQL confirmed a new dose_logs record with status "taken" for the logged in user.

## Create Missed Record

Status: DONE

Tests:

1. Mark medication as Missed.
2. Confirm success response.
3. Confirm record appears in Dose History.
4. Confirm record exists in MySQL.
5. Confirm record belongs to logged in user.

Result: PASS

Medication "test2 edited" was marked as missed. Dose History displayed the new record with scheduled date 2026-08-11, time taken shown as "Not recorded", and notes "Dose missed." MySQL confirmed dose_log_id 35 with status "missed" for the logged in user.

## Display Dose History

Status: DONE

Tests:

1. Open Dose History.
2. Confirm medication names.
3. Confirm dates and statuses.
4. Confirm values match MySQL.
5. Confirm only logged in user's history appears.
6. Refresh the page.

Result: PASS

Dose History displayed the correct medication names, scheduled dates, statuses, time taken values, and notes. The displayed records matched MySQL, remained visible after refresh, and records belonging to another user were not displayed.

## Edit Dose History

Status: DONE

Tests:

1. Edit an existing dose history record.
2. Confirm form values.
3. Save changes.
4. Confirm updated values on page.
5. Confirm changes in MySQL.

Result: PASS

Existing dose history values were prefilled in the edit form. The record was updated successfully, the new values appeared in Dose History, the changes matched MySQL, and the edited values remained after refresh.

## Delete Dose History

Status: DONE

Tests:

1. Create temporary dose history record.
2. Delete the record.
3. Confirm it disappears.
4. Confirm deletion in MySQL.

Result: PASS

A temporary dose history record was deleted successfully. The record disappeared from Dose History, remained deleted after refresh, and MySQL confirmed that the deleted dose_logs record no longer existed.

---

# 4. Pharmacies

## View Pharmacies

Status: DONE

Tests:

1. Open Pharmacies page.
2. Confirm records display.
3. Confirm displayed values match MySQL.
4. Confirm only logged in user's records appear.
5. Test GET /api/pharmacies.

Result: PASS

## Add Pharmacy

Status: DONE

Tests:

1. Enter valid pharmacy information.
2. Submit form.
3. Confirm success message.
4. Confirm pharmacy appears.
5. Confirm record exists in MySQL.

Result: PASS


## Edit Pharmacy

Status: DONE

Tests:

1. Edit an existing pharmacy.
2. Confirm current values.
3. Update multiple fields.
4. Confirm changes on page.
5. Confirm changes in MySQL.

Result: PASS

The existing pharmacy form was prefilled correctly. The pharmacy name, phone number, address, and notes were updated successfully. The new values appeared on the Pharmacies page, remained after refresh, and matched the values stored in MySQL.

## Delete Pharmacy

Status: DONE

Tests:

1. Create temporary pharmacy.
2. Delete it.
3. Confirm it disappears.
4. Confirm deletion in MySQL.

Result: PASS

The temporary pharmacy was deleted successfully. It disappeared from the Pharmacies page, remained deleted after refresh, and MySQL confirmed that the pharmacy record no longer existed.

## Pharmacy Ownership

Status: DONE

Result: PASS

GET pharmacy API routes were tested with different users. A user cannot retrieve another user's pharmacy.

---

# 5. Navigation

## Navigation Links

Status: DONE

Tests:

1. Medications.
2. Pharmacies.
3. Dose History.
4. Login.
5. Signup.
6. Logout.
7. Add Medication.
8. Edit Medication.
9. OpenFDA search controls.

Result: PASS

All available navigation links opened the expected pages. Login, signup, and logout navigation worked correctly. No unresolved navigation errors were found in the browser console or server terminal.

## Direct Page Refresh

Status: DONE

Tests: 

1. Refresh Medications.
2. Refresh Add Medication.
3. Refresh Edit Medication.
4. Refresh Pharmacies.
5. Refresh Dose History.
6. Confirm session behavior remains correct.

Result: PASS

All tested application pages loaded correctly after a direct browser refresh. Existing form data loaded where expected, the authenticated session remained active, and no unresolved browser or server errors occurred.

## Invalid URLs

Status: DONE

Tests:

1. Open invalid application URL.
2. Open invalid medication ID.
3. Open invalid pharmacy ID.
4. Open invalid dose history ID.
5. Confirm server remains running.

Result: PASS

Invalid URLs and invalid record IDs returned appropriate not found responses without crashing the application. The server remained available after each test.

## Static Assets

Status: DONE

Tests:

1. Confirm styles.css loads.
2. Confirm scripts.js loads.
3. Confirm images load.
4. Check Network tab for 404 asset errors.

Result: PASS

Static CSS, JavaScript, images, and icons loaded correctly across the tested pages. No unresolved 404 asset errors were found.

---

# 6. Authentication and Session Security

## Protected Pages

Status: DONE

Tests:

1. Log out.
2. Attempt to open protected pages directly.
3. Confirm redirect to login.

Result: PASS

## Protected APIs

Status: DONE

Result: PASS

Medication, pharmacy, and dose log API routers are protected by authentication middleware.

## Medication API Ownership

Status: DONE

Result: PASS

Medication GET, edit, update, and delete operations are restricted to the logged in user's records.

## Pharmacy API Ownership

Status: DONE

Result: PASS

Pharmacy GET operations are restricted to the logged in user's records.

---

# 7. External APIs

## OpenFDA API

Status: DONE

Tests:

1. Search for medication.
2. Confirm request succeeds.
3. Confirm returned medication information displays.
4. Test invalid search.
5. Confirm API failure does not crash page.
6. Check browser console.

Result: PASS

OpenFDA successfully (ibuprofen) returned medication information for a valid search. Empty input displayed a validation message, an invalid medication search displayed a clear no results message, and the page remained usable without unresolved browser errors.

## Quotable API

Status: BLOCKED

Tests:

1. Confirm client side fetch executes.
2. Confirm loading message.
3. Confirm quote and author when API is available.
4. Confirm fallback when API fails.
5. Confirm failure does not crash page.

Result:

Quotable API fallback functionality works. Successful external response remains dependent on Quotable service availability.

## Motivational Quote Layout

Status: DONE 

Result: DONE

Issue 43 was fixed. The quote was moved into the shared sidebar and no longer overlaps medication cards.

---

# 8. Browser and Responsive QA

## Browser Console

Status: PENDING

Tests:

1. Open every major page.
2. Perform CRUD operations.
3. Check for unresolved red console errors.

Result:

## Server Terminal

Status: PENDING

Tests:

1. Monitor terminal during all tests.
2. Confirm no unresolved runtime errors.
3. Confirm failed requests do not crash Node.

Result:

## Responsive Layout

Status: PENDING

Tests:

1. Desktop width.
2. Tablet width.
3. Narrow mobile width.
4. Check navigation.
5. Check forms.
6. Check medication cards.
7. Check pharmacy controls.
8. Check Dose History.
9. Check sidebar quote.
10. Check login and logout.

Result:

## Refresh Behavior

Status: PENDING

Result:

## Success Messages

Status: PENDING

Result:

## Error Messages

Status: PENDING

Result:

---

# 9. Rubric Coverage

## MySQL Database

Status: PENDING

Confirm required tables, relationships, CRUD operations, and data persistence.

## Multiple Form Input Types

Status: PENDING

Confirm text inputs, select controls, date/time controls, and other required form elements.

## Web Storage

Status: PENDING

Confirm required localStorage functionality works and persists after refresh.

## Prefilled Update Form

Status: PASS

Medication edit form is prefilled with existing medication values.

## Add Records

Status: PENDING

Confirm medication, dose history, and pharmacy records can be added.

## Delete Records

Status: PENDING

Confirm medication, dose history, and pharmacy records can be deleted.

## Client Side JavaScript

Status: PENDING

Confirm required client side JavaScript behavior, DOM manipulation, validation, fetch requests, and event handling.

## Two Web APIs

Status: PENDING

Confirm OpenFDA integration and Quotable integration or documented Quotable fallback behavior.

## Professional and Responsive Design

Status: PENDING

Confirm consistent styling, readable layouts, navigation, forms, responsiveness, and no overlapping content.

---

# 10. Discovered Defects

## Defect: Duplicate Medication Submission

Status: FIXED AND RETESTED

Description:

Rapid double clicking Add Medication previously created duplicate records.

Fix:

Disabled the submit button while the medication creation request is processing.

Retest:

PASS. Only one MySQL record was created.

## Defect: Motivational Quote Overlap

GitHub Issue: #43

Status: FIXED AND RETESTED

Description:

The motivational quote used fixed positioning and overlapped medication cards.

Fix:

Moved the quote into the shared sidebar and corrected the quote author markup.

Retest:

PASS. Quote or fallback appears inside the sidebar without overlapping application content.

## Defect: Unprotected API Router Mounts

Status: FIXED AND RETESTED

Description:

Medication, pharmacy, and dose log API routers were mounted before authentication middleware.

Fix:

Removed the unprotected mounts and kept the authenticated API routes.

Retest:

PASS.

## Defect: Medication GET Ownership

Status: FIXED AND RETESTED

Description:

Medication GET API routes could retrieve records without filtering by logged in user.

Fix:

Filtered GET routes using req.session.user_id.

Retest:

PASS.

## Defect: Pharmacy GET Ownership

Status: FIXED AND RETESTED

Description:

Pharmacy GET API routes could retrieve records without filtering by logged in user.

Fix:

Filtered GET routes using req.session.user_id.

Retest:

PASS.

## Defect: Dose Log SQL Interpolation

Status: FIXED

Description:

Medication dose log lookup directly interpolated IDs into SQL.

Fix:

Changed the query to use parameterized values.

Retest:

PENDING.

---

# 11. Final Regression Test

Status: PENDING

Final steps:

1. Pull latest main.
2. Install dependencies.
3. Start application.
4. Test every major page.
5. Test medication CRUD.
6. Test dose log CRUD.
7. Test pharmacy CRUD.
8. Test login, signup, and logout.
9. Test session ownership.
10. Test navigation.
11. Test form edge cases.
12. Test OpenFDA.
13. Test Quotable fallback.
14. Test desktop and mobile layouts.
15. Check browser console.
16. Check server terminal.
17. Confirm all critical defects are fixed.
18. Confirm all required rubric features are working.

Final result:

PENDING