// These tests send requests directly to prove the server checks input itself.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const bcrypt = require("bcrypt");
const { DatabaseSync } = require("node:sqlite");

const testFolder = fs.mkdtempSync(path.join(os.tmpdir(), "group-a-login-"));
process.env.STUDENT_DB_PATH = path.join(testFolder, "students.sqlite");

const app = require("../server");
const Student = require("../models/Student");
let server;
let baseUrl;

before(async () => {
  await Student.createDemoStudent();
  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  Student.close();
  fs.rmSync(testFolder, { recursive: true, force: true });
});

async function login(body) {
  const response = await fetch(`${baseUrl}/api/student/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  return { status: response.status, body: await response.json() };
}

test("the form and script are served from the same application", async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /id="loginForm"/);
  const script = await fetch(`${baseUrl}/validation.js`);
  assert.equal(script.status, 200);
});

test("missing fields and whitespace-only fields return 400", async () => {
  for (const body of [
    {},
    { registrationNumber: "2024/BSE/001" },
    { password: "student123" },
    { registrationNumber: "   ", password: "student123" },
    { registrationNumber: "2024/BSE/001", password: "        " }
  ]) {
    assert.equal((await login(body)).status, 400);
  }
});

test("non-string inputs return 400 instead of causing server errors", async () => {
  for (const body of [
    { registrationNumber: 2024, password: "student123" },
    { registrationNumber: { $ne: null }, password: "student123" },
    { registrationNumber: "2024/BSE/001", password: ["student123"] },
    { registrationNumber: null, password: null },
    null,
    []
  ]) {
    assert.equal((await login(body)).status, 400);
  }
});

test("incorrect formats and a /PS suffix return 400", async () => {
  for (const registrationNumber of [
    "2024/BSE/01", "2024/BIT/001", "24/BSE/001", "2024/BSE/001/PS",
    "2024/BSE/001x", "' OR 1=1 --"
  ]) {
    assert.equal((await login({ registrationNumber, password: "student123" })).status, 400);
  }
});

test("a short password returns 400 when sent directly to the server", async () => {
  assert.equal((await login({ registrationNumber: "2024/BSE/001", password: "abc123" })).status, 400);
});

test("unknown student and incorrect password both return the same 401 response", async () => {
  const unknown = await login({ registrationNumber: "2024/BSE/999", password: "student123" });
  const wrong = await login({ registrationNumber: "2024/BSE/001", password: "wrongpass" });
  assert.equal(unknown.status, 401);
  assert.deepEqual(unknown, wrong);
});

test("correct credentials return 200 without leaking credentials", async () => {
  const result = await login({ registrationNumber: "2024/BSE/001", password: "student123" });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { message: "Login successful." });
});

test("registration whitespace is normalized but password whitespace is preserved", async () => {
  assert.equal((await login({ registrationNumber: " 2024/BSE/001 ", password: "student123" })).status, 200);
  assert.equal((await login({ registrationNumber: "2024/BSE/001", password: " student123 " })).status, 401);
});

test("malformed JSON returns a readable 400 JSON error", async () => {
  const response = await fetch(`${baseUrl}/api/student/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{broken"
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: "The request must contain valid JSON." });
});

test("the database persists a bcrypt hash and seeding does not overwrite it", async () => {
  const student = await Student.findOne({ registrationNumber: "2024/BSE/001" });
  assert.notEqual(student.passwordHash, "student123");
  assert.equal(await bcrypt.compare("student123", student.passwordHash), true);
  assert.equal(await bcrypt.compare("wrongpass", student.passwordHash), false);
  await Student.createDemoStudent();
  const repeated = await Student.findOne({ registrationNumber: "2024/BSE/001" });
  assert.equal(repeated.passwordHash, student.passwordHash);

  // A second connection confirms the record was saved in a real database file.
  const savedDatabase = new DatabaseSync(process.env.STUDENT_DB_PATH);
  const saved = savedDatabase.prepare("SELECT passwordHash FROM students WHERE registrationNumber = ?").get("2024/BSE/001");
  assert.equal(saved.passwordHash, student.passwordHash);
  savedDatabase.close();
});
