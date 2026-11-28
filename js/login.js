document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("login-form");
    if (!form) return;
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const message = document.getElementById("login-message");

    const USERS_KEY = "petAdoption_users";
    const CURRENT_USER_KEY = "petAdoption_currentUser";

    //redirect logged-in users
    function redirectByRole(user) {
        if (user.role === "shelterAdmin") {
            window.location.href = "admin-pets.html";
        } else if (user.role === "user") {
            window.location.href = "pets.html";
        }
    }
    //check if a user is already logged in
    try {
        const loggedInUser = JSON.parse(sessionStorage.getItem(CURRENT_USER_KEY));
        if (
            loggedInUser && loggedInUser.id && (loggedInUser.role === "user" || loggedInUser.role === "shelterAdmin")) {
            redirectByRole(loggedInUser);
            return;
        }
    } catch (error) {
        sessionStorage.removeItem(CURRENT_USER_KEY);
    }
    function showMessage(text, type) {
        message.textContent = text;
        message.className = type;
    }

    //handle login
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        message.textContent = "";
        const username = usernameInput.value.trim().toLowerCase();
        const password = passwordInput.value;

        if (!username || !password) {
            showMessage("Please enter your username and password.", "error");
            return;
        }

        //read registered users
        let users;
        try {
            users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
            if (!Array.isArray(users)) {
                users = [];
            }
        } catch (error) {
            showMessage("Unable to complete login. Please try again.", "error");
            return;
        }
        //find user by username
        const currentUser = users.find(function (user) {
            return ((user.username || "").trim().toLowerCase() === username);
        });

        //validate username and password
        if (!currentUser || currentUser.password !== password || !currentUser.id ||
            (currentUser.role !== "user" && currentUser.role !== "shelterAdmin")) {
            showMessage("Invalid username or password.", "error");
            return;
        }

        //save logged-in user in Session Storage
        const loggedInUser = {
            id: currentUser.id,
            fullName: currentUser.fullName || currentUser.username,
            username: currentUser.username,
            email: currentUser.email,
            role: currentUser.role,
            shelterName: currentUser.shelterName || ""
        };
        try {
            sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(loggedInUser));
        } catch (error) {
            showMessage("Unable to complete login. Please try again.", "error");
            return;
        }
        //redirect according to role
        showMessage("Login successful! Redirecting...", "success");
        redirectByRole(loggedInUser);
    });
});
