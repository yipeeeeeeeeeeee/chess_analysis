document.addEventListener("DOMContentLoaded", () => {
    const importButton = document.getElementById("import-games");
    const loadMoreButton = document.getElementById("load-more-games");
    const usernameInput = document.getElementById("chess-username");
    const status = document.getElementById("import-status");
    const gameHistory = document.getElementById("game-history");
    const platformSelect = document.getElementById("game-platform");
    const resultFilter = document.getElementById("result-filter");
    const clearButton = document.getElementById("clear-games");

    if (!importButton || !usernameInput || !gameHistory || !status) return;

    let importedGames = JSON.parse(
        localStorage.getItem("lichessGames") || "[]"
    );

    let currentUsername =
    localStorage.getItem("lichessUsername") || "";

    let nextUntil = Number(
        localStorage.getItem("lichessNextUntil") || 0
    );

    let hasMore = localStorage.getItem("lichessHasMore") !== "false";

    function saveGames() {
        localStorage.setItem(
            "lichessGames",
            JSON.stringify(importedGames)
        );

        localStorage.setItem("lichessNextUntil", nextUntil);
        localStorage.setItem("lichessHasMore", hasMore);
    }

    function renderGames() {
        gameHistory.innerHTML = "";

        const filter = resultFilter?.value || "all";

        const visibleGames = importedGames.filter(game =>
            filter === "all" || game.result.toLowerCase() === filter.toLowerCase()
        );

        if (visibleGames.length === 0) {
            gameHistory.textContent = "No games to display.";
        }

        visibleGames.forEach(game => {
            const card = document.createElement("div");
            card.className = "game-card";

            const title = document.createElement("h3");
            title.textContent = `${game.white} vs ${game.black}`;

            const details = document.createElement("p");
            details.textContent =
                `${game.result} · ${game.opening} · ${game.speed}`;

            const date = document.createElement("p");
            date.textContent = game.date;

            const link = document.createElement("a");
            link.href = `https://lichess.org/${encodeURIComponent(game.id)}`;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = "View on Lichess";

            card.append(title, details, date, link);
            gameHistory.appendChild(card);
        });

        if (loadMoreButton) {
            loadMoreButton.disabled = !hasMore;
            loadMoreButton.textContent = hasMore
                ? "Load More Games"
                : "No More Games";
        }
    }

    async function fetchGames(loadMore = false) {
        const username = usernameInput.value.trim();
        if (username.toLowerCase() !== currentUsername.toLowerCase()) {
        importedGames = [];
        nextUntil = 0;
        hasMore = true;
        currentUsername = username;

        localStorage.setItem("lichessUsername", username);
        saveGames();
        renderGames();
}

        if (!username) {
            status.textContent = "Enter a Lichess username first.";
            return;
        }

        if (platformSelect && platformSelect.value !== "lichess") {
            status.textContent = "Select Lichess as the platform.";
            return;
        }

        if (loadMore && !hasMore) return;

        importButton.disabled = true;
        if (loadMoreButton) loadMoreButton.disabled = true;

        status.textContent = loadMore
            ? "Loading older games..."
            : "Importing your games...";

        try {
            let url =
                `https://lichess.org/api/games/user/${encodeURIComponent(username)}` +
                "?max=20&opening=true&moves=true&sort=dateDesc";

            if (loadMore && nextUntil) {
                url += `&until=${nextUntil}`;
            }

            const response = await fetch(url, {
                headers: {
                    Accept: "application/x-ndjson"
                }
            });

            if (!response.ok) {
                throw new Error(
                    response.status === 404
                        ? "Lichess username not found."
                        : `Lichess returned an error (${response.status}).`
                );
            }

            const responseText = await response.text();

            const games = responseText
                .split("\n")
                .filter(line => line.trim() !== "")
                .map(line => JSON.parse(line));

            if (games.length === 0) {
                hasMore = false;
                saveGames();
                renderGames();
                status.textContent = "You've imported all available games!";
                return;
            }

            const formattedGames = games.map(game => {
                const white = game.players.white;
                const black = game.players.black;

                const whiteName =
                    white.user?.name || white.name || "Unknown";

                const blackName =
                    black.user?.name || black.name || "Unknown";

                const isWhite =
                    whiteName.toLowerCase() === username.toLowerCase();

                const playerColor = isWhite ? "white" : "black";

                let result = "Unknown";

                if (!game.winner) {
                    result = "Draw";
                } else if (game.winner === playerColor) {
                    result = "Win";
                } else {
                    result = "Loss";
                }

                return {
                    id: game.id,
                    platform: "Lichess",
                    white: whiteName,
                    black: blackName,
                    result,
                    createdAt: game.createdAt,
                    date: new Date(game.createdAt).toLocaleDateString(),
                    opening: game.opening?.name || "Unknown opening",
                    speed: game.speed || "Unknown",
                    moves: game.moves || "",
                    pgn: game.pgn || ""
                };
            });

            let addedCount = 0;

            formattedGames.forEach(game => {
                const alreadyExists = importedGames.some(
                    oldGame => oldGame.id === game.id
                );

                if (!alreadyExists) {
                    importedGames.push(game);
                    addedCount++;
                }
            });

            const oldestGame = Math.min(
                ...formattedGames.map(game => game.createdAt)
            );

            nextUntil = oldestGame - 1;
            hasMore = games.length === 20;

            saveGames();
            renderGames();

            status.textContent =
                `Loaded ${addedCount} new games! You have ${importedGames.length} games saved.`;

        } catch (error) {
            console.error("Lichess import error:", error);
            status.textContent =
                error.message || "Something went wrong while importing games.";
        } finally {
            importButton.disabled = false;
            renderGames();
        }
    }

    importButton.addEventListener("click", () => fetchGames(false));

    if (loadMoreButton) {
        loadMoreButton.addEventListener("click", () => fetchGames(true));
    }

    if (resultFilter) {
        resultFilter.addEventListener("change", renderGames);
    }

    renderGames();
});