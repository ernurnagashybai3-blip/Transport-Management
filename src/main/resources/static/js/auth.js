// Общая логика авторизации
const users = JSON.parse(localStorage.getItem('tms_users')) || [];
let currentUser = JSON.parse(localStorage.getItem('tms_currentUser')) || null;

function saveUsers() {
    localStorage.setItem('tms_users', JSON.stringify(users));
}

function getCurrentUser() {
    return currentUser;
}

function setCurrentUser(user) {
    currentUser = user;
    localStorage.setItem('tms_currentUser', user ? JSON.stringify(user) : null);
}

function isLoggedIn() {
    return !!currentUser;
}

function redirectIfNotLoggedIn() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return true;
    }
    return false;
}

function redirectIfLoggedIn() {
    if (isLoggedIn()) {
        window.location.href = 'index.html';
        return true;
    }
    return false;
}

