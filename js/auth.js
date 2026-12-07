const Auth = {
    validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    },

    validatePassword(password) {
        return password.length >= 8;
    },

    showMessage(message) {
        alert(message);
    }
};