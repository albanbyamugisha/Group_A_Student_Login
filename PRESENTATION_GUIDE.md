# Group A - Demonstration and individual preparation

## Before presenting

Run npm install once, then npm start. Open http://localhost:3000. Check the demonstration account before the session. Internet access is not needed after the packages are installed. Keep the source files available so you can explain the comments and code.

## Demonstration order

1. Submit both fields empty. Show the two field errors and explain that no login request is sent.
2. Enter 2024/BSE/01 and student123. Show the registration-format error.
3. Enter 2024/BSE/001 and abc123. Show the eight-character rule.
4. Enter 2024/BSE/001 and wrongpass. The browser accepts the format, but the server returns 401.
5. Enter 2024/BSE/999 and student123. Show the same 401 message for an unknown student.
6. Enter 2024/BSE/001 and student123. Show validation success and Login successful.
7. Send an invalid request directly to the API to prove the server repeats validation. For example, use the command below. The server returns 400 even though browser JavaScript did not run.

```sh
curl -i -X POST http://localhost:3000/api/student/login -H "Content-Type: application/json" -d '{}'
```

The curl example works in Bash. On Windows, use an API client or curl.exe with JSON quoting suitable for your shell.

## Points every member should explain

| Topic | Explanation |
| --- | --- |
| getElementById() and .value | Find an input and read what the student entered. |
| event.preventDefault() | Stop the browser's default form submission while we validate. |
| The regular expression | ^ starts the value; [0-9]{4} is four year digits; /BSE/ is fixed text; [0-9]{3} is three digits; $ ends the value. |
| valid and return | Remember whether checks passed and stop before fetch if they failed. |
| fetch and JSON.stringify() | Send the checked values to the server as a JSON request. |
| express.json() and req.body | Parse incoming JSON so the route can read both fields. |
| typeof checks | Reject objects, arrays and numbers where text is required. |
| Student.findOne() | Retrieve the matching database record using a parameterized SQL query. |
| async and await | Wait for the password comparison and model operation before using their results. |
| bcrypt.hash() | Create a salted hash when preparing the demonstration account. |
| bcrypt.compare() | Verify the submitted password against the stored hash; do not decrypt it. |
| 400 / 401 / 200 | Invalid request / failed credentials / successful authentication. |
| Browser success versus login success | Valid input may still contain an incorrect password or unknown registration number. |
| Server validation | A caller can bypass the form, so the server must check again. |

## Assignment boundaries

The full group numbers include /PS. The assignment explicitly requires the shorter YYYY/BSE/NNN login format, so demonstrate using the fictional account. No student's real password is needed.

The assignment requires a login response rather than a complete SIS. This demonstration does not open academic records or establish a persistent authenticated session.

All ten members should understand the full flow because the sheet specifies individual assessment. Members may share presentation sections, but each should be ready to answer questions about either side of validation.
