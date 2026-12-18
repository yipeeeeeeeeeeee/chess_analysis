document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("login-form");

    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!Auth.validateEmail(email)) {
            Auth.showMessage("Please enter a valid email.");
            return;
        }

        if (!Auth.validatePassword(password)) {
            Auth.showMessage("Password must be at least 8 characters.");
            return;
        }

        alert("Login successful!");

        window.location.href = "dashboard/index.html";
    });
});