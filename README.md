# Group A - Student Login

SWE2106: Internet Technology and Website Design

A group project for SWE2106. This single project demonstrates the client-side validation in Question 1 and the server-side validation and authentication in Question 2. Simple explanatory comments remain in the source files for submission.

## Tech stack

<table>
  <tr>
    <td align="center"><img src="docs/icons/nodedotjs.svg" width="36" height="36" alt=""><br>Node.js</td>
    <td align="center"><img src="docs/icons/express.svg" width="36" height="36" alt=""><br>Express</td>
    <td align="center"><img src="docs/icons/sqlite.svg" width="36" height="36" alt=""><br>SQLite</td>
    <td align="center"><img src="docs/icons/html5.svg" width="36" height="36" alt=""><br>HTML</td>
    <td align="center"><img src="docs/icons/css.svg" width="36" height="36" alt=""><br>CSS</td>
    <td align="center"><img src="docs/icons/javascript.svg" width="36" height="36" alt=""><br>JavaScript</td>
  </tr>
</table>

- Node.js 22.13 or newer, with its built-in SQLite module
- Express 5 for the server and bcrypt for password hashing
- Plain HTML, CSS and JavaScript for the login page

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

The group members are listed in GROUP_MEMBERS.md. The login validation follows the assignment's YYYY/BSE/NNN format and does not accept a /PS suffix.

## How login uses the existing student record

This assignment implements login for existing students. It does not implement account registration.

1. On first startup, the setup code creates the fictional demonstration account shown above. This prepares a record for testing; it is not caused by someone submitting the login form.
2. On the login page, type `2024/BSE/001` and `student123` yourself. The page does not display the stored student record or advertise the test credentials.
3. The browser checks the registration-number format and minimum password length before sending a request.
4. The server searches the database for that registration number and compares the entered password with the stored bcrypt hash.
5. Correct credentials return HTTP 200 and display "Login successful." An unknown student or incorrect password returns HTTP 401.

Submitting the login form never inserts a new student record. Successful and failed login attempts leave the student record count unchanged. The assignment specifically requires HTTP 401 when a student does not exist, so automatically creating that student during login would contradict the required behaviour.

For example, `2024/BSE/002` has a valid format but fails authentication in the supplied demonstration database because it has no matching student record. Listing a member in GROUP_MEMBERS.md does not create a login account for them.

The demo-account panel and assessment footer have been removed from the login page. The test account remains in the database so the group can demonstrate successful authentication. Its credentials remain documented here for the presenters. To show how the record is stored, open `data/students.sqlite` separately in a SQLite viewer; the database stores the hash, not the plain-text password.

## Files to explain

| File | Purpose |
| --- | --- |
| public/index.html | Registration-number and password fields, errors and feedback |
| public/validation.js | Read input, validate it, and submit valid JSON |
| public/style.css | Simple responsive presentation |
| server.js | Serve the form and handle POST /api/student/login |
| models/Student.js | Retrieve a student from SQLite and prepare the demo account |
| tests/login.test.js | Check the API, password hash and database persistence |
| GROUP_MEMBERS.md | Names of the group members |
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

## Testing with Postman

Import `Group_A_Login.postman_collection.json` into Postman. Start this project with `npm start` and keep the server running. The collection uses `http://localhost:3000` by default; change its `baseUrl` variable if your server uses another port.

Open the imported collection and send a request, or run all seven requests using the collection runner. Each request checks its expected HTTP status and JSON message. The collection covers success, missing password, empty fields, invalid registration format, short password, wrong password and an unknown student. No request creates a student. Browser validation must be tested separately in the browser.

If using Postman in a web browser, select the Desktop Agent to reach your localhost server, or use the Postman desktop application.

## Tests

```sh
npm test
```

Tests use a temporary database and an automatically allocated local port. They do not overwrite the demonstration account. I ran `npm test` for this README and all 10 tests passed.

## References

- Assignment sheets: client- and server-side validation, Questions 1 and 2.
- Express request parsing: https://expressjs.com/en/api/request/
- bcrypt hashing and comparison: https://www.npmjs.com/package/bcrypt
- Node.js SQLite API: https://nodejs.org/api/sqlite.html
