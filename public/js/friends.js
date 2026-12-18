const Friends = {
    list: [],

    add(username) {
        if (!username) return;

        if (this.list.includes(username)) return;

        this.list.push(username);
    },

    remove(username) {
        this.list = this.list.filter(
            friend => friend !== username
        );
    },

    getAll() {
        return this.list;
    }
};