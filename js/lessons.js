const Lessons = {
    progress: {},

    completeLesson(lessonId) {
        this.progress[lessonId] = true;
    },

    isCompleted(lessonId) {
        return this.progress[lessonId] === true;
    },

    getCompletedCount() {
        return Object.values(this.progress)
            .filter(Boolean).length;
    }
};