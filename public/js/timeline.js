const GameTimeline = {
    moves: [],

    loadMoves(moves) {
        this.moves = moves;
        this.display();
    },

    display() {
        const container = document.getElementById("game-timeline");

        if (!container) return;

        container.innerHTML = "";

        this.moves.forEach((move, index) => {
            const item = document.createElement("button");

            item.textContent = `${index + 1}. ${move}`;
            item.addEventListener("click", () => {
                console.log("Selected move:", move);
            });

            container.appendChild(item);
        });
    }
};