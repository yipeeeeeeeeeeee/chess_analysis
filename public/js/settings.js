const Settings = {
    defaults: {
        autoAnalysis: false,
        analysisDepth: "standard",
        coachEnabled: true,
        backgroundProcessing: true
    },

    get() {
        const saved = localStorage.getItem("chessSettings");

        return saved
            ? { ...this.defaults, ...JSON.parse(saved) }
            : { ...this.defaults };
    },

    save(settings) {
        const updated = {
            ...this.get(),
            ...settings
        };

        localStorage.setItem(
            "chessSettings",
            JSON.stringify(updated)
        );

        return updated;
    }
};