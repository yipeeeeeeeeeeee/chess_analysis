document.addEventListener("DOMContentLoaded", () => {
    const analyzeButton = document.getElementById("analyze-button");

    if (!analyzeButton) return;

    analyzeButton.addEventListener("click", () => {
        alert("Full chess analysis will be available when Stockfish is connected.");

        console.log("Analysis requested.");
    });
});