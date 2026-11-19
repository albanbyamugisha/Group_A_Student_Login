# Group A - Student Login

SWE2106: Internet Technology and Website Design

This single project demonstrates the client-side validation in Question 1 and the server-side validation and authentication in Question 2. Simple explanatory comments remain in the source files for submission.

## Requirements and startup

Install Node.js 22.13 or newer (Node.js 24 LTS is also suitable). SQLite is included in these Node.js versions; no separate database server is needed.

Open a terminal in this project folder and run:

```sh
npm install
npm start
```

Open http://localhost:3000 in a browser. Keep the terminal running. Press Ctrl+C to stop it. Open the page through the server rather than double-clicking index.html.

If port 3000 is occupied, stop the other server or set PORT to another available port before starting.

Node.js 22 may print an experimental SQLite warning. That is a Node.js module notice; the local demonstration still runs.

## Demonstration account

| Registration number | Password |
| --- | --- |
| 2024/BSE/001 | student123 |

The fictional account is created on first startup. Its password is hashed with bcrypt before being stored in data/students.sqlite. Restarting the server keeps the existing account. The known demonstration password appears here and in the setup code so the group can demonstrate the task; these are not real university credentials.

Actual group members and their full registration numbers are listed in GROUP_MEMBERS.md. The login validation follows the assignment's YYYY/BSE/NNN format and does not accept a /PS suffix.

## Files to explain

| File | Purpose |
| --- | --- |
| public/index.html | Registration-number and password fields, errors and feedback |
| public/validation.js | Read input, validate it, and submit valid JSON |
| public/style.css | Simple responsive presentation |
| server.js | Serve the form and handle POST /api/student/login |
| models/Student.js | Retrieve a student from SQLite and prepare the demo account |
| tests/login.test.js | Check the API, password hash and database persistence |
| GROUP_MEMBERS.md | Names and full registration numbers of all ten members |
| Group_A_Validation_Written_Answers.pdf | Final theory answers and group member list |

The assignment assumes a Student model exists but does not require a particular database engine. This project supplies that model using a local SQLite file, with Student.findOne({ registrationNumber }). The small SQLite query is synchronous; the route is asynchronous and awaits the model method and bcrypt.compare().

## API

```http
POST /api/student/login
Content-Type: application/json
```

```json
{
  "registrationNumber": "2024/BSE/001",
  "password": "student123"
}
```

| Status | Meaning |
| --- | --- |
| 400 | Missing/wrongly typed fields, invalid registration format, or password shorter than eight characters |
| 401 | Unknown student or incorrect password |
| 200 | Credentials verified successfully |
| 500 | Unexpected server/database error |

Malformed JSON also returns 400. Requests exceeding the configured body-size limit return 413. Unknown student and incorrect password use the same message. Neither the password nor its hash is returned.

The route checks credentials and returns the JSON response requested by the assignment. It does not create a persistent session, issue a token, or implement a student dashboard.

## Tests

```sh
npm test
```

Tests use a temporary database and an automatically allocated local port. They do not overwrite the demonstration account.

## References

- Assignment sheets: client- and server-side validation, Questions 1 and 2.
- Express request parsing: https://expressjs.com/en/api/request/
- bcrypt hashing and comparison: https://www.npmjs.com/package/bcrypt
- Node.js SQLite API: https://nodejs.org/api/sqlite.html
