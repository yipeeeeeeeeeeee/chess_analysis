const PlayerDNA = {
    skills: {
        tacticalAwareness: 0,
        openingFamiliarity: 0,
        positionalUnderstanding: 0,
        endgameTechnique: 0,
        timeManagement: 0,
        defensiveAbility: 0
    },

    update(skill, score) {
        if (!(skill in this.skills)) return;

        this.skills[skill] = Math.max(
            0,
            Math.min(100, score)
        );
    },

    getProfile() {
        return this.skills;
    }
};