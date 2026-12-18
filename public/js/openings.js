const OpeningExplorer = {
    openings: [],

    addGame(opening, result) {
        this.openings.push({ opening, result });
    },

    getStatistics() {
        const statistics = {};

        this.openings.forEach(game => {
            if (!statistics[game.opening]) {
                statistics[game.opening] = {
                    games: 0,
                    wins: 0,
                    draws: 0,
                    losses: 0
                };
            }

            const opening = statistics[game.opening];

            opening.games++;

            if (game.result === "win") opening.wins++;
            if (game.result === "draw") opening.draws++;
            if (game.result === "loss") opening.losses++;
        });

        return statistics;
    }
};