document.addEventListener("DOMContentLoaded", function () {

    const nav = document.querySelector(".site-header .guest-nav");   //get the navigation element
    if (!nav) return;

    const user = getCurrentUser();

    // Get current page name
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    nav.innerHTML = "";

    nav.setAttribute("aria-label", "Main navigation");   //update navigation label

    //create navigation links
    function createLink(text, href, className = "") {
        const link = document.createElement("a");
        link.textContent = text;
        link.href = href;
        if (className) { link.className = className;}

        if (currentPage === href) {
            link.setAttribute("aria-current", "page");
        }

        nav.appendChild(link);
        return link;
    }

    //سhow navigation for guests
    if (!user) {
        createLink("Home", "index.html");
        createLink("Login", "login.html");
        createLink("Sign Up", "signup.html", "signup-link");
    }

    //سhow navigation for users
    else if (user.role === "user") {
        const greeting = document.createElement("span");
        greeting.className = "nav-user-name";
        greeting.textContent = "Hello, " + user.fullName;
        nav.appendChild(greeting);

        createLink("Home", "index.html");
        createLink("Browse Pets", "pets.html");
        createLink("My Applications", "my-applications.html");

        const logoutLink = createLink("Logout", "login.html", "signup-link");
        logoutLink.addEventListener("click", function (event) {
            event.preventDefault();
            logout();
        });

    }

    //show navigation for shelter administrators
    else if (user.role === "shelterAdmin") {
        const greeting = document.createElement("span");
        greeting.className = "nav-user-name";
        greeting.textContent = "Hello, " + user.fullName;
        nav.appendChild(greeting);

        createLink("Dashboard", "admin-dashboard.html");
        createLink("Manage Pets", "admin-pets.html");
        createLink("Manage Applications", "manage-applications.html");

        const logoutLink = createLink("Logout", "login.html", "signup-link");
        logoutLink.addEventListener("click", function (event) {
            event.preventDefault();
            logout();
        });
    }
});
