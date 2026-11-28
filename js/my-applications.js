
document.addEventListener("DOMContentLoaded", function () {

    // 1. Get the HTML elements
    const tableBody = document.getElementById("applications-table-body");
    const emptyState = document.getElementById("applications-empty-state");
    const table = document.querySelector(".application-table");
    const pageContent = document.getElementById("applications-page-content");


    if (!tableBody || !emptyState || !table || !pageContent) {
        console.error("Applications page elements were not found.");
        return;
    }

    // 2. Check whether the shared files are available
    const storage = window.PawHavenStorage;
    const auth = window.PawHavenAuth;

    if (!storage || !auth) {
        console.warn("Storage or authentication is not integrated yet.");
        return;
    }

    // 3. Get the currently logged-in user
    const currentUser = auth.requireRole("user");

    if (!currentUser) {
        return;
    }
    pageContent.hidden = false;

    // 4. Get all applications
    const allApplications = storage.getAll("applications");

    // 5. Filter applications belonging to this user
    const myApplications = allApplications.filter(function (application) {
        return application.userId === currentUser.id;
    });

    // 6. Display the applications
    renderApplications(myApplications, storage, tableBody, table, emptyState);

});


// Creates and displays the application rows
function renderApplications(applications, storage, tableBody, table, emptyState) {

    // Remove any previously displayed rows
    tableBody.replaceChildren();

    // Check whether the user has applications
    if (applications.length === 0) {
        table.hidden = true;
        emptyState.hidden = false;
        return;
    }

    table.hidden = false;
    emptyState.hidden = true;

    // Create a row for every application
    applications.forEach(function (application) {

        // Find the pet connected to this application
        const pet = storage.getById("pets", application.petId);

        const row = document.createElement("tr");

        // Pet information cell
        const petCell = document.createElement("td");

        const petInfo = document.createElement("div");
        petInfo.classList.add("pet-info");

        const petImage = document.createElement("img");
        petImage.src = pet && pet.image
            ? pet.image
            : "images/pets/pet.avif";

        petImage.alt = pet
            ? pet.name + " the " + pet.species
            : "Pet image";

        const petName = document.createElement("span");
        petName.textContent = pet ? pet.name : "Pet unavailable";

        petInfo.append(petImage, petName);
        petCell.appendChild(petInfo);

        // Application ID cell
        const idCell = document.createElement("td");
        idCell.textContent = "APP-" + application.id;

        // Application date cell
        const dateCell = document.createElement("td");
        dateCell.textContent = formatApplicationDate(application.applyDate);

        // Status cell
        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");
        statusBadge.classList.add("status-badge");

        const statusClass = (application.status || "").toLowerCase();

        if (["pending", "approved", "rejected"].includes(statusClass)) {
            statusBadge.classList.add(statusClass);
        }

        statusBadge.textContent = application.status || "Unknown";

        statusCell.appendChild(statusBadge);

        // Shelter message cell
        const messageCell = document.createElement("td");

        if (application.message && application.message.trim()) {

            messageCell.textContent = application.message;

        } else if (application.status === "Pending") {

            messageCell.textContent = "No decision yet";

        } else {

            messageCell.textContent = "No message provided";

        }

        messageCell.classList.add("shelter-message");

        // View Details cell
        const detailsCell = document.createElement("td");

        const detailsLink = document.createElement("a");

        detailsLink.href =
            "application-details.html?id=" +
            encodeURIComponent(application.id);

        detailsLink.textContent = "View Details";

        detailsCell.appendChild(detailsLink);

        // Add all cells to the row
        row.append(
            petCell,
            idCell,
            dateCell,
            statusCell,
            messageCell,
            detailsCell
        );

        // Add the row to the table
        tableBody.appendChild(row);
    });
}


// Converts the stored date into a readable format
function formatApplicationDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    const date = new Date(dateValue + "T00:00:00");

    if (Number.isNaN(date.getTime())) {
        return dateValue;
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    }).format(date);
}
