/* Connects the existing adoption form to the shared Phase 2 services. */
(function () {
    'use strict';

    function setFeedback(message, isError) {
        const feedback = document.getElementById('application-feedback');
        feedback.textContent = message;
        feedback.hidden = !message;
        feedback.classList.toggle('error', Boolean(isError));
    }

    function disableForm(form) {
        Array.from(form.elements).forEach(function (control) {
            control.disabled = true;
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        const user = PawHavenAuth.requireRole('user');
        if (!user) return;

        PetStorage.initializeSamplePets();
        const idValue = new URLSearchParams(window.location.search).get('petId');
        const petId = Number(idValue);
        const pet = idValue && Number.isSafeInteger(petId) && petId > 0
            ? PetStorage.getById('pets', petId)
            : null;
        const form = document.getElementById('adoption-form');

        if (!pet) {
            setFeedback('This pet could not be found. Please return to Browse Pets and choose a pet.', true);
            disableForm(form);
            return;
        }
        if (pet.status !== 'Available') {
            setFeedback('This pet has already been adopted and cannot accept applications.', true);
            disableForm(form);
            return;
        }

        document.getElementById('application-pet-label').textContent = 'APPLICATION FOR ' + pet.name.toUpperCase() + ' · PET ' + pet.id;
        document.getElementById('application-reason-label').textContent = 'Why would ' + pet.name + ' be a good fit for your home?';
        document.title = 'Apply for ' + pet.name + ' | PawHaven';

        const storedUser = PetStorage.getById('users', user.id) || user;
        document.getElementById('applicant-name').value = storedUser.fullName || storedUser.username || '';
        document.getElementById('applicant-email').value = storedUser.email || '';
        document.getElementById('applicant-phone').value = storedUser.phone || '';

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            setFeedback('', false);
            if (!form.reportValidity()) return;

            const result = PawApplications.submit({
                userId: user.id,
                petId: pet.id,
                reason: document.getElementById('adoption-reason').value,
                housingType: document.getElementById('home-type').value
            });
            if (!result.ok) {
                setFeedback(result.message, true);
                return;
            }
            window.location.href = 'my-applications.html';
        });
    });
})();
