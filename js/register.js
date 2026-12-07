document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("register-form");

    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        if (!username || !email || !password || !confirmPassword) {
            alert("Please fill in every field.");
            return;
        }

        if (!Auth.validateEmail(email)) {
            alert("Please enter a valid email.");
            return;
        }

        if (!Auth.validatePassword(password)) {
            alert("Password must be at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            alert("Your passwords do not match.");
            return;
        }

        alert("Registration successful! Welcome!");

        window.location.href = "onboarding.html";
    });
});