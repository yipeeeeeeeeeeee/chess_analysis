document.addEventListener("DOMContentLoaded", () => {
    console.log("Chess Analytics homepage loaded.");

    const featureButtons = document.querySelectorAll("[data-scroll]");

    featureButtons.forEach(button => {
        button.addEventListener("click", () => {
            const target = document.querySelector(button.dataset.scroll);

            if (target) {
                target.scrollIntoView({ behavior: "smooth" });
            }
        });
    });
});