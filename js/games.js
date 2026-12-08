const Games = {
    library: [],

    add(game) {
        this.library.push(game);
    },

    getAll() {
        return this.library;
    },

    filterByResult(result) {
        return this.library.filter(game => game.result === result);
    },

    filterByPlatform(platform) {
        return this.library.filter(game => game.platform === platform);
    },

    clear() {
        this.library = [];
    }
};