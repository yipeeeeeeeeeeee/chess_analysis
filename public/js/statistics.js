const Statistics = {
    calculate(games) {
        const total = games.length;

        if (total === 0) {
            return {
                total: 0,
                wins: 0,
                losses: 0,
                draws: 0,
                winRate: 0
            };
        }

        const wins = games.filter(g => g.result === "win").length;
        const losses = games.filter(g => g.result === "loss").length;
        const draws = games.filter(g => g.result === "draw").length;

        return {
            total,
            wins,
            losses,
            draws,
            winRate: (wins / total) * 100
        };
    }
};