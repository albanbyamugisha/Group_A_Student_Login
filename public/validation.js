// Group A - SWE2106: client-side form validation.
const form = document.getElementById("loginForm");
const registrationInput = document.getElementById("registrationNumber");
const passwordInput = document.getElementById("password");
const registrationError = document.getElementById("registrationError");
const passwordError = document.getElementById("passwordError");
const validationMessage = document.getElementById("validationMessage");
const serverMessage = document.getElementById("serverMessage");
const loginButton = document.getElementById("loginButton");

form.addEventListener("submit", async function (event) {
  // Stop normal submission so that we can check the fields first.
  event.preventDefault();

  // Avoid sending another request while the first one is still running.
  if (loginButton.disabled) return;

  // Read the registration number and preserve the password as entered.
  const registrationNumber = registrationInput.value.trim();
  const password = passwordInput.value;

  // Clear the messages from the previous attempt.
  registrationError.textContent = "";
  passwordError.textContent = "";
  validationMessage.textContent = "";
  serverMessage.textContent = "";
  serverMessage.className = "server-message";
  registrationInput.removeAttribute("aria-invalid");
  passwordInput.removeAttribute("aria-invalid");

  let valid = true;
  const registrationPattern = /^[0-9]{4}\/BSE\/[0-9]{3}$/;

  // A registration number is required and must match the assignment format.
  if (registrationNumber === "") {
    registrationError.textContent = "Please enter your registration number.";
    valid = false;
  } else if (!registrationPattern.test(registrationNumber)) {
    registrationError.textContent =
      "Use YYYY/BSE/NNN, for example 2024/BSE/001.";
    valid = false;
  }

  // A password is required and must have at least eight characters.
  if (password.trim() === "") {
    passwordError.textContent = "Please enter your password.";
    valid = false;
  } else if (password.length < 8) {
    passwordError.textContent =
      "Your password must contain at least eight characters.";
    valid = false;
  }

  if (!valid) {
    // Mark the affected fields and move focus to the first error.
    if (registrationError.textContent) {
      registrationInput.setAttribute("aria-invalid", "true");
    }
    if (passwordError.textContent) {
      passwordInput.setAttribute("aria-invalid", "true");
    }
    if (registrationError.textContent) registrationInput.focus();
    else passwordInput.focus();
    return; // Do not send invalid input to the server.
  }

  // Passing these checks does not mean the credentials are correct yet.
  validationMessage.textContent = "Validation successful. All input checks passed.";
  serverMessage.textContent = "Checking your login details...";
  loginButton.disabled = true;
  loginButton.textContent = "Checking...";

  try {
    // Send valid input to the Express endpoint as JSON.
    const response = await fetch("/api/student/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registrationNumber, password })
    });

    const result = await response.json();

    // textContent displays the message as text, rather than as HTML.
    serverMessage.textContent = result.message;
    serverMessage.classList.add(response.ok ? "success" : "failure");
  } catch (error) {
    serverMessage.textContent = "Unable to contact the server. Please try again.";
    serverMessage.classList.add("failure");
  } finally {
    // Allow the student to try again after the request finishes.
    loginButton.disabled = false;
    loginButton.textContent = "Log in";
  }
});
