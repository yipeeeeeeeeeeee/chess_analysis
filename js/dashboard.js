document.addEventListener("DOMContentLoaded", () => {
    const stats = {
        gamesPlayed: 0,
        gamesAnalyzed: 0,
        averageAccuracy: 0,
        connectedAccounts: 0
    };

    function updateDashboard(data) {
        const elements = {
            "games-played": data.gamesPlayed,
            "games-analyzed": data.gamesAnalyzed,
            "average-accuracy": `${data.averageAccuracy}%`,
            "connected-accounts": data.connectedAccounts
        };

        for (const [id, value] of Object.entries(elements)) {
            const element = document.getElementById(id);

            if (element) {
                element.textContent = value;
            }
        }
    }

    updateDashboard(stats);
});