
document.addEventListener("DOMContentLoaded", function () {

    // 1. Get the shared storage and authentication objects
    const storage = window.PawHavenStorage;
    const auth = window.PawHavenAuth;

    // 2. Check whether the required files are available
    if (!storage || !auth) {
        console.warn("Storage or authentication is not integrated yet.");
        return;
    }

    // 3. Check that the visitor is a logged-in normal user
    const currentUser = auth.requireRole("user");

    if (!currentUser) {
        return;
    }

    // 4. Get the application ID from the URL
    const urlParameters = new URLSearchParams(window.location.search);

    const idParameter = urlParameters.get("id");
    const applicationId = Number(idParameter);

    // 5. Validate the application ID
    if (
        !idParameter ||
        !Number.isSafeInteger(applicationId) ||
        applicationId <= 0
    ) {
        showApplicationError(
            "We couldn't find this application, or you don't have permission to view it."
        );
        return;
    }

    // 6. Find the selected application in storage
    const application = storage.getById("applications", applicationId);

    if (!application || application.userId !== currentUser.id) {
        showApplicationError(
            "We couldn't find this application, or you don't have permission to view it."
        );
        return;
    }

    // 7. Retrieve the related pet and applicant
    const pet = storage.getById("pets", application.petId);

    const applicant =
        storage.getById("users", application.userId) || currentUser;

    // 8. Display all application information
    renderApplicationDetails(application, pet, applicant);

});


// Displays an error instead of the application details
function showApplicationError(message) {

    const content = document.getElementById("application-details-content");

    const errorSection = document.getElementById("application-error");

    const errorMessage = document.getElementById(
        "application-error-message"
    );

    content.hidden = true;

    errorMessage.textContent = message;

    errorSection.hidden = false;
}


// Displays the application information
function renderApplicationDetails(application, pet, applicant) {

    // 1. Application ID
    document.getElementById("application-id").textContent =
        "Application APP-" + application.id;


    // 2. Pet name
    const applicationTitle = document.getElementById("application-title");

    if (pet) {
        applicationTitle.textContent = "Your application for " + pet.name;
    } else {
        applicationTitle.textContent = "Your application (pet unavailable)";
    }


    // 3. Application date
    document.getElementById("application-date").textContent =
        "Submitted " + formatDetailsDate(application.applyDate);


    // 4. Application status
    const statusElement = document.getElementById("application-status");

    const status = (application.status || "").toLowerCase();

    statusElement.textContent = application.status || "Unknown";

    statusElement.classList.remove("pending", "approved", "rejected");

    if (["pending", "approved", "rejected"].includes(status)) {
        statusElement.classList.add(status);
    }


    // 5. Applicant information
    document.getElementById("applicant-username").textContent =
        applicant.username || "Unavailable";

    document.getElementById("applicant-email").textContent =
        applicant.email || "Unavailable";

    document.getElementById("applicant-housing").textContent =
        application.housingType || "Unavailable";


    // 6. Application reason
    document.getElementById("application-reason").textContent =
        application.reason || "No reason was provided.";


    // 7. Status explanation
    const statusHeading = document.getElementById(
        "application-status-heading"
    );

    const statusDescription = document.getElementById(
        "application-status-description"
    );

    if (status === "pending") {

        statusHeading.textContent = "Your application is being reviewed";

        statusDescription.textContent =
            "Our adoption team typically responds within 3 to 5 business days.";

    } else if (status === "approved") {

        statusHeading.textContent = "Your application has been approved";

        statusDescription.textContent =
            "The shelter has approved your adoption application.";

    } else if (status === "rejected") {

        statusHeading.textContent = "Your application was not approved";

        statusDescription.textContent =
            "The shelter has reviewed your application.";

    } else {

        statusHeading.textContent = "Application status";

        statusDescription.textContent =
            "Your application has an unknown status.";

    }


    // 8. Shelter decision message
    const decisionTitle = document.getElementById("decision-title");

    const decisionMessage = document.getElementById("decision-message");

    if (application.message && application.message.trim()) {

        decisionTitle.textContent = "Shelter Message";

        decisionMessage.textContent = application.message;

    } else if (status === "pending") {

        decisionTitle.textContent = "No decision yet";

        decisionMessage.textContent =
            "Updates from the shelter will appear here.";

    } else {

        decisionTitle.textContent = "No message available";

        decisionMessage.textContent =
            "The shelter has not provided a message.";

    }


    // 9. Show the completed page
    document.getElementById("application-details-content").hidden = false;

}


// Formats the application date
function formatDetailsDate(dateValue) {

    if (!dateValue) {
        return "Date unavailable";
    }

    const dateString = String(dateValue);

    const date = new Date(
        dateString.includes("T")
            ? dateString
            : dateString + "T00:00:00"
    );

    if (Number.isNaN(date.getTime())) {
        return dateString;
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    }).format(date);

}
