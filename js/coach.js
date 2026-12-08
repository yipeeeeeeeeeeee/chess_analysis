const ChessCoach = {
    weaknesses: [],

    addWeakness(weakness) {
        if (!this.weaknesses.includes(weakness)) {
            this.weaknesses.push(weakness);
        }
    },

    getRecommendations() {
        const recommendations = {
            "missed forks": "Practice tactical fork puzzles.",
            "weak endgames": "Study basic endgame techniques.",
            "time management": "Practice managing your clock.",
            "hanging pieces": "Practice checking whether pieces are defended."
        };

        return this.weaknesses.map(weakness => ({
            weakness,
            recommendation:
                recommendations[weakness] ||
                "Review more games to identify this pattern."
        }));
    }
};