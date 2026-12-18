document.addEventListener("DOMContentLoaded", () => {
    const importButton = document.getElementById("import-games");
    const loadMoreButton = document.getElementById("load-more-games");
    const clearButton = document.getElementById("clear-games");
    const usernameInput = document.getElementById("chess-username");
    const status = document.getElementById("import-status");
    const gameHistory = document.getElementById("game-history");
    const platformSelect = document.getElementById("game-platform");
    const resultFilter = document.getElementById("result-filter");
    const platformFilter = document.getElementById("platform-filter");
    const openingFilter = document.getElementById("opening-filter");

    if (!importButton || !usernameInput || !gameHistory || !status) return;

    const PAGE_SIZE = 20;
    let importedGames = [];
    let currentUsername = "";
    let currentPlatform = "lichess";
    let nextUntil = 0;
    let hasMore = true;
    let isLoading = false;

    function storageKey(platform, username, suffix) {
        return `chessHistory:${platform}:${username.toLowerCase()}:${suffix}`;
    }

    function loadAccountGames(platform, username) {
        const key = storageKey(platform, username, "games");
        try {
            importedGames = JSON.parse(localStorage.getItem(key) || "[]");
            if (!Array.isArray(importedGames)) importedGames = [];
        } catch {
            importedGames = [];
        }
        nextUntil = Number(localStorage.getItem(storageKey(platform, username, "nextUntil")) || 0);
        hasMore = localStorage.getItem(storageKey(platform, username, "hasMore")) !== "false";
        currentPlatform = platform;
        currentUsername = username;
    }

    function saveAccountGames() {
        if (!currentUsername) return;
        localStorage.setItem(storageKey(currentPlatform, currentUsername, "games"), JSON.stringify(importedGames));
        localStorage.setItem(storageKey(currentPlatform, currentUsername, "nextUntil"), String(nextUntil));
        localStorage.setItem(storageKey(currentPlatform, currentUsername, "hasMore"), String(hasMore));
    }

    function getVisibleGames() {
        const result = resultFilter?.value || "all";
        const platform = platformFilter?.value || "all";
        const opening = (openingFilter?.value || "").trim().toLowerCase();

        return importedGames.filter(game => {
            const resultMatches = result === "all" || game.result.toLowerCase() === result;
            const platformMatches = platform === "all" || game.platform.toLowerCase() === platform;
            const openingMatches = !opening || game.opening.toLowerCase().includes(opening);
            return resultMatches && platformMatches && openingMatches;
        }).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    function renderGames() {
        gameHistory.replaceChildren();
        const visibleGames = getVisibleGames();

        if (!visibleGames.length) {
            const empty = document.createElement("p");
            empty.textContent = importedGames.length
                ? "No games match those filters."
                : "No games imported for this account yet.";
            gameHistory.appendChild(empty);
        }

        visibleGames.forEach(game => {
            const card = document.createElement("article");
            card.className = "game-card";

            const title = document.createElement("h3");
            title.textContent = `${game.white} vs ${game.black}`;

            const details = document.createElement("p");
            details.textContent = `${game.result} · ${game.opening} · ${game.speed} · ${game.platform}`;

            const date = document.createElement("p");
            date.textContent = game.date || "Date unavailable";

            const link = document.createElement("a");
            link.href = game.url || `https://lichess.org/${encodeURIComponent(game.id)}`;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.textContent = `View on ${game.platform}`;

            card.append(title, details, date, link);
            gameHistory.appendChild(card);
        });

        if (loadMoreButton) {
            loadMoreButton.disabled = isLoading || !hasMore || currentPlatform !== "lichess";
            loadMoreButton.textContent = hasMore ? "Load More Games" : "No More Games";
        }
        importButton.disabled = isLoading;
        if (clearButton) clearButton.disabled = isLoading || importedGames.length === 0;
    }

    async function fetchGames(loadMore = false) {
        const username = usernameInput.value.trim();
        const platform = (platformSelect?.value || "lichess").toLowerCase();

        if (!username) {
            status.textContent = "Enter your chess username first.";
            usernameInput.focus();
            return;
        }

        if (platform !== "lichess") {
            status.textContent = "Chess.com importing isn't connected yet. Choose Lichess for now.";
            return;
        }

        if (isLoading) return;

        if (username.toLowerCase() !== currentUsername.toLowerCase() || platform !== currentPlatform) {
            loadAccountGames(platform, username);
            renderGames();
        }

        if (loadMore && !hasMore) return;

        isLoading = true;
        status.textContent = loadMore ? "Loading older games..." : "Importing your games...";
        renderGames();

        try {
            let url = `https://lichess.org/api/games/user/${encodeURIComponent(username)}?max=${PAGE_SIZE}&opening=true&moves=true&sort=dateDesc`;
            if (loadMore && nextUntil) url += `&until=${nextUntil}`;

            const response = await fetch(url, {
                headers: { Accept: "application/x-ndjson" }
            });

            if (response.status === 429) {
                throw new Error("Lichess rate limit reached. Please wait a minute before trying again.");
            }
            if (response.status === 404) throw new Error("Lichess username not found.");
            if (!response.ok) throw new Error(`Lichess returned an error (${response.status}).`);

            const responseText = await response.text();
            const games = responseText.split("\n").filter(line => line.trim()).map(line => JSON.parse(line));

            if (!games.length) {
                hasMore = false;
                saveAccountGames();
                status.textContent = "You've imported all available games.";
                return;
            }

            const formattedGames = games.map(game => {
                const white = game.players?.white || {};
                const black = game.players?.black || {};
                const whiteName = white.user?.name || white.name || "Unknown";
                const blackName = black.user?.name || black.name || "Unknown";
                const isWhite = whiteName.toLowerCase() === username.toLowerCase();
                const playerColor = isWhite ? "white" : "black";
                const result = !game.winner ? "Draw" : game.winner === playerColor ? "Win" : "Loss";

                return {
                    id: game.id,
                    platform: "Lichess",
                    white: whiteName,
                    black: blackName,
                    result,
                    createdAt: game.createdAt || 0,
                    date: game.createdAt ? new Date(game.createdAt).toLocaleDateString() : "Date unavailable",
                    opening: game.opening?.name || "Unknown opening",
                    speed: game.speed || "Unknown",
                    moves: game.moves || "",
                    pgn: game.pgn || "",
                    url: `https://lichess.org/${encodeURIComponent(game.id)}`
                };
            });

            const existingIds = new Set(importedGames.map(game => game.id));
            let addedCount = 0;
            for (const game of formattedGames) {
                if (!existingIds.has(game.id)) {
                    importedGames.push(game);
                    existingIds.add(game.id);
                    addedCount++;
                }
            }

            const oldestGame = Math.min(...games.map(game => game.createdAt || Infinity));
            if (Number.isFinite(oldestGame)) nextUntil = oldestGame - 1;
            hasMore = games.length === PAGE_SIZE;

            saveAccountGames();
            status.textContent = `Loaded ${addedCount} new games. ${importedGames.length} total saved for ${username}.`;
        } catch (error) {
            console.error("Game import error:", error);
            status.textContent = error.message || "Something went wrong while importing games.";
        } finally {
            isLoading = false;
            renderGames();
        }
    }

    function clearImportedGames() {
        if (!currentUsername) {
            status.textContent = "Import games for an account before clearing them.";
            return;
        }
        const confirmed = window.confirm(`Clear imported games for ${currentUsername} on ${currentPlatform}?`);
        if (!confirmed) return;

        localStorage.removeItem(storageKey(currentPlatform, currentUsername, "games"));
        localStorage.removeItem(storageKey(currentPlatform, currentUsername, "nextUntil"));
        localStorage.removeItem(storageKey(currentPlatform, currentUsername, "hasMore"));
        importedGames = [];
        nextUntil = 0;
        hasMore = true;
        status.textContent = "Imported games cleared for this account.";
        renderGames();
    }

    importButton.addEventListener("click", () => fetchGames(false));
    loadMoreButton?.addEventListener("click", () => fetchGames(true));
    clearButton?.addEventListener("click", clearImportedGames);
    resultFilter?.addEventListener("change", renderGames);
    platformFilter?.addEventListener("change", renderGames);
    openingFilter?.addEventListener("input", renderGames);

    platformSelect?.addEventListener("change", () => {
        const username = usernameInput.value.trim();
        if (username) {
            loadAccountGames(platformSelect.value.toLowerCase(), username);
            renderGames();
            status.textContent = platformSelect.value === "lichess"
                ? `Showing saved Lichess games for ${username}.`
                : "Chess.com importing isn't connected yet.";
        }
    });

    renderGames();
});