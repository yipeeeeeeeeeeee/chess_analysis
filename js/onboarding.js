document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("onboarding-form");

    if (!form) return;

    form.addEventListener("submit", event => {
        event.preventDefault();

        const rating = document.getElementById("rating")?.value;
        const experience = document.getElementById("experience")?.value;

        const preferences = {
            rating,
            experience
        };

        localStorage.setItem(
            "chessPreferences",
            JSON.stringify(preferences)
        );

        alert("Setup complete!");

window.location.href = "dashboard/index.html";
    });
});