# Verification record

Verified locally on 19 November 2026 using Node.js 22.22.1 and Google Chrome.

## API and database checks

All 10 automated tests passed with npm test:

1. The login form and its script are served by the application.
2. Missing and whitespace-only fields receive HTTP 400.
3. Non-string values receive HTTP 400.
4. Invalid registration formats, including a /PS suffix, receive HTTP 400.
5. Short passwords submitted directly to the server receive HTTP 400.
6. Unknown students and incorrect passwords receive the same HTTP 401 response.
7. Correct credentials receive HTTP 200 without returning credentials or hashes.
8. Registration-number whitespace is normalized; password whitespace is preserved.
9. Malformed JSON receives an HTTP 400 JSON error.
10. A real SQLite file stores a working bcrypt hash, and repeated setup preserves it.

## Browser checks

All 10 browser checks passed:

1. Empty fields display both errors and send no login request.
2. An invalid registration format is blocked before submission.
3. A short password is blocked before submission.
4. A wrong password passes format checks but receives HTTP 401 from the server.
5. An unknown student receives the same generic HTTP 401 error.
6. Pressing Enter sends the expected JSON and displays successful authentication.
7. A connection failure displays a readable error and allows another attempt.
8. The button is disabled during a pending request and restored afterward.
9. The 375-pixel-wide mobile layout has no horizontal overflow.
10. No uncaught browser JavaScript errors occurred.

The desktop success screen and mobile layout were also visually inspected. The three-page written-answer PDF was rendered and checked for readability, page breaks and the ten-member cover list.

Tests used temporary databases and the fictional demonstration credentials. This record applies to the local assignment demonstration; it does not claim integration with the university's actual SIS or database.
