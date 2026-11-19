// Group A - SWE2106: server-side validation and authentication.
const express = require("express");
const bcrypt = require("bcrypt");
const path = require("node:path");
const Student = require("./models/Student");

const app = express();

// This reads JSON data sent by the login form.
app.use(express.json({ limit: "10kb" }));

// The browser opens the form and its files from this folder.
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/student/login", async (req, res) => {
  try {
    // Read the two values sent by the student.
    const { registrationNumber, password } = req.body ?? {};

    // Check the types before using string methods on the values.
    if (
      typeof registrationNumber !== "string" ||
      typeof password !== "string" ||
      registrationNumber.trim() === "" ||
      password.trim() === ""
    ) {
      return res.status(400).json({
        message: "Registration number and password are required as text."
      });
    }

    const cleanRegistrationNumber = registrationNumber.trim();

    // The assignment requires four digits, /BSE/, and three digits.
    const registrationPattern = /^[0-9]{4}\/BSE\/[0-9]{3}$/;

    if (!registrationPattern.test(cleanRegistrationNumber)) {
      return res.status(400).json({
        message: "Registration number must use the format YYYY/BSE/NNN."
      });
    }

    // We repeat this check because browser validation can be bypassed.
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least eight characters."
      });
    }

    // Find the student using the registration number.
    const student = await Student.findOne({
      registrationNumber: cleanRegistrationNumber
    });

    if (!student) {
      return res.status(401).json({
        message: "Invalid registration number or password."
      });
    }

    // Compare the entered password with the stored hash.
    // We do not trim the password because spaces can be part of it.
    const passwordMatches = await bcrypt.compare(
      password,
      student.passwordHash
    );

    if (!passwordMatches) {
      // Use the same message as an unknown student.
      return res.status(401).json({
        message: "Invalid registration number or password."
      });
    }

    // The credentials are correct. Never send the password hash back.
    return res.status(200).json({
      message: "Login successful."
    });
  } catch (error) {
    // Give a general message if a database or server operation fails.
    return res.status(500).json({
      message: "An internal server error occurred."
    });
  }
});

// Even an incorrectly written JSON request should receive a JSON error.
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request must contain valid JSON." });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "The request is too large." });
  }
  return res.status(500).json({ message: "An internal server error occurred." });
});

async function startServer() {
  // Add the demonstration account once, then start the server.
  await Student.createDemoStudent();
  const port = process.env.PORT || 3000;
  const server = app.listen(port, () => {
    console.log(`Group A login: http://localhost:${port}`);
    console.log("Demo account: 2024/BSE/001 | Password: student123");
  });

  server.on("error", () => {
    console.error("Could not start the server. Check whether the port is in use.");
    Student.close();
    process.exitCode = 1;
  });
}

// Importing the app for tests does not start another server.
if (require.main === module) {
  startServer().catch(() => {
    console.error("Could not prepare the demonstration database.");
    Student.close();
    process.exitCode = 1;
  });
}

module.exports = app;
