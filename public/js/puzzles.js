const Puzzles = {
    collection: [],

    add(puzzle) {
        this.collection.push({
            ...puzzle,
            completed: false
        });
    },

    complete(index) {
        if (this.collection[index]) {
            this.collection[index].completed = true;
        }
    },

    getUncompleted() {
        return this.collection.filter(p => !p.completed);
    }
};