const ChessAccounts = {
    accounts: [],

    addAccount(platform, username) {
        if (!platform || !username) return;

        this.accounts.push({
            platform,
            username,
            connected: false
        });

        this.displayAccounts();
    },

    displayAccounts() {
        const container = document.getElementById("account-list");

        if (!container) return;

        container.innerHTML = "";

        this.accounts.forEach(account => {
            const item = document.createElement("p");

            item.textContent =
                `${account.platform}: ${account.username} (Not connected yet)`;

            container.appendChild(item);
        });
    }
};