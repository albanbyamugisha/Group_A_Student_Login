// This model keeps the demonstration student in a small SQLite database.
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const bcrypt = require("bcrypt");

// Tests can use a separate database without changing our demonstration data.
const databasePath = process.env.STUDENT_DB_PATH ||
  path.join(__dirname, "..", "data", "students.sqlite");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });
const database = new DatabaseSync(databasePath);

// We store a password hash, not the student's original password.
database.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY,
    registrationNumber TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    passwordHash TEXT NOT NULL
  )
`);

const Student = {
  async findOne({ registrationNumber }) {
    // The question mark keeps the supplied value separate from the SQL code.
    const query = database.prepare(
      "SELECT * FROM students WHERE registrationNumber = ?"
    );
    return query.get(registrationNumber);
  },

  async createDemoStudent() {
    // This is a fictional test account, not a group member's university login.
    const registrationNumber = "2024/BSE/001";
    const existingStudent = await Student.findOne({ registrationNumber });

    if (!existingStudent) {
      // bcrypt adds a salt and hashes the demonstration password.
      const passwordHash = await bcrypt.hash("student123", 10);
      const query = database.prepare(`
        INSERT INTO students (registrationNumber, name, passwordHash)
        VALUES (?, ?, ?)
      `);
      query.run(registrationNumber, "Demo Student", passwordHash);
    }
  },

  close() {
    database.close();
  }
};

module.exports = Student;
