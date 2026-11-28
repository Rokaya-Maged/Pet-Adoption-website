document.addEventListener("DOMContentLoaded", function () {
    //prevent logged-in users from opening the signup page
    if (!requireGuest()) return;
    const form = document.getElementById("signup-form");
    if (!form) return;
    //get form fields
    const fullNameInput = document.getElementById("full-name");
    const usernameInput = document.getElementById("username");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");

    const roleInputs = document.querySelectorAll('input[name="role"]');

    const shelterGroup = document.getElementById("shelter-group");
    const shelterInput = document.getElementById("shelter-name");

    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirm-password");

    const message = document.getElementById("signup-message");

    //storage keys
    const USERS_KEY = "petAdoption_users";
    const NEXT_ID_KEY = "petAdoption_users_nextId";

    function showMessage(text, type) {
        message.textContent = text;
        message.className = type;
    }

    function getSelectedRole() {

        const selected = document.querySelector(
            'input[name="role"]:checked'
        );
        return selected ? selected.value : "";
    }

    function handleRoleChange() {
        const isShelterAdmin = getSelectedRole() === "shelterAdmin";
        shelterGroup.hidden = !isShelterAdmin;
        shelterInput.required = isShelterAdmin;
        if (!isShelterAdmin) {
            shelterInput.value = "";
        }
    }
    roleInputs.forEach(function (input) {
        input.addEventListener("change", handleRoleChange);
    });

    //check password confirmation
    function validatePasswordMatch() {
        if (confirmPasswordInput.value === "") {
            confirmPasswordInput.setCustomValidity("");
        } else if (passwordInput.value !== confirmPasswordInput.value) {
            confirmPasswordInput.setCustomValidity("Passwords do not match.");
        } else {
            confirmPasswordInput.setCustomValidity("");
        }
    }

    passwordInput.addEventListener("input", validatePasswordMatch);
    confirmPasswordInput.addEventListener("input", validatePasswordMatch);

    //get users from Local Storage
    function getUsers() {
        try {
            const users = JSON.parse(
                localStorage.getItem(USERS_KEY) || "[]"
            );
            return Array.isArray(users) ? users : [];
        } catch (error) {
            showMessage("Unable to read stored accounts.", "error");
            return null;
        }
    }
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        message.textContent = "";
        validatePasswordMatch();
        if (!form.reportValidity()) {
            return;
        }
        const fullName = fullNameInput.value.trim();
        const username = usernameInput.value.trim();
        const email = emailInput.value.trim();
        const phone = phoneInput.value.trim();
        const role = getSelectedRole();
        const shelterName = shelterInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        //check required fields
        if (!fullName || !username || !email || !phone || !role || !password || !confirmPassword) {
            showMessage("Please fill in all required fields.", "error");
            return;
        }
        //username validation
        const usernamePattern = /^[A-Za-z0-9_]{3,20}$/;
        if (!usernamePattern.test(username)) {
            showMessage("Username must be 3-20 characters and contain only letters, numbers, and underscores.", "error");
            return;
        }
        //email validation
        if (!emailInput.validity.valid) {
            showMessage("Please enter a valid email address.", "error");
            return;
        }
        // Phone validation
        const phonePattern = /^\+?[0-9\s()-]{7,20}$/;
        if (!phonePattern.test(phone)) {
            showMessage("Please enter a valid phone number.", "error");
            return;
        }
        //password validation
        const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}$/;
        if (!passwordPattern.test(password)) {
            showMessage("Password must contain at least 8 characters, one uppercase letter, one lowercase letter, and one number.", "error");
            return;
        }

        //confirm password
        if (password !== confirmPassword) {
            showMessage("Passwords do not match.", "error");
            return;
        }
        //role validation
        if (role !== "user" && role !== "shelterAdmin") {
            showMessage("Please select a valid account type.", "error");
            return;
        }
        // shelter name validation
        if (role === "shelterAdmin") {
            if (shelterName.length < 2 || shelterName.length > 50) {
                showMessage("Shelter name must be between 2 and 50 characters.", "error");
                return;
            }
        }
        //get existing users
        const users = getUsers();
        if (users === null) return;

        //check duplicate username
        const usernameExists = users.some(user => user.username && user.username.toLowerCase() === username.toLowerCase());
        if (usernameExists) {
            showMessage("This username is already registered. Please choose another one.", "error");
            return;
        }
        //check duplicate email
        const emailExists = users.some(user => user.email && user.email.toLowerCase() === email.toLowerCase());
        if (emailExists) {
            showMessage("This email is already registered. Please use another email.", "error");
            return;
        }
        //generate unique ID
        const storedNextId = Number(localStorage.getItem(NEXT_ID_KEY)) || 1;

        const highestId = users.reduce((max, user) => Math.max(max, Number(user.id) || 0), 0);
        const newId = Math.max(storedNextId, highestId + 1);

        //create new user
        const newUser = {
            id: newId,
            fullName: fullName,
            username: username,
            email: email,
            phone: phone,
            password: password,
            role: role,
            shelterName: role === "shelterAdmin" ? shelterName : ""
        };
        //save user
        try {
            users.push(newUser);
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
            localStorage.setItem(NEXT_ID_KEY, String(newId + 1));
            alert("Account created successfully! You can now log in.");
            window.location.href = "login.html";
        } catch (error) {
            showMessage(
                "Unable to save your account. Please try again.",
                "error"
            );
        }
    });
});
