const CURRENT_USER_KEY = "petAdoption_currentUser";

function getCurrentUser() { //get the currently logged-in user
    try {
        const user = JSON.parse(sessionStorage.getItem(CURRENT_USER_KEY));
        if (user && user.id && (user.role === "user" || user.role === "shelterAdmin")) {
            return user;
        }
        return null;}
    catch (error) {
        return null;
    }
}

function isLoggedIn() { //check if a user is logged in
    return getCurrentUser() !== null;
}
//redirect according to user role
function redirectLoggedInUser() {
    const user = getCurrentUser();
    if (!user) return false;
    if (user.role === "user") {
        window.location.href = "pets.html";
    }
    else if (user.role === "shelterAdmin") {
        window.location.href = "admin-pets.html";
    }
    return true;
}
//prevent logged-in users from opening guest pages
function requireGuest() {
    if (isLoggedIn()) {
        redirectLoggedInUser();
        return false;
    }
    return true;
}

function requireLogin() { //require the user to be logged in
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return false;
    }
    return true;
}

//check the user's role before accessing a page
function requireRole(allowedRole) {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = "login.html";
        return false;
    }
    if (user.role !== allowedRole) {
        window.location.href = "access-denied.html";
        return false;
    }
    return true;
}
//log out the current user
function logout() {
    sessionStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = "login.html";
}

// Compatibility API for application pages that were written against an object.
// It delegates to the team's existing session and guard functions.
window.PawHavenAuth = Object.freeze({
    getCurrentUser: getCurrentUser,
    isLoggedIn: isLoggedIn,
    requireLogin: function () {
        return requireLogin() ? getCurrentUser() : null;
    },
    requireRole: function (role) {
        return requireRole(role) ? getCurrentUser() : null;
    },
    logout: logout
});
