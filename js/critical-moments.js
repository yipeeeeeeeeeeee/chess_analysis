const CriticalMoments = {
    find(evaluations) {
        const moments = [];

        for (let i = 1; i < evaluations.length; i++) {
            const change = Math.abs(
                evaluations[i] - evaluations[i - 1]
            );

            if (change >= 2) {
                moments.push({
                    move: i,
                    evaluationChange: change
                });
            }
        }

        return moments;
    }
};