const MoveComparison = {
    compare(playedMove, bestMove) {
        if (!playedMove || !bestMove) return null;

        return {
            played: playedMove,
            recommended: bestMove,
            matches: playedMove === bestMove
        };
    }
};