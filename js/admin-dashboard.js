(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        if (!requireRole('shelterAdmin')) return;

        const admin = getCurrentUser();

        const normalize = value =>
            String(value || '')
                .trim()
                .toLowerCase()
                .replace(/\s+/g, ' ');

        const shelterPets = PetStorage.find(
            'pets',
            pet => normalize(pet.shelterName) === normalize(admin.shelterName)
        );

        const shelterPetIds = new Set(
            shelterPets.map(pet => Number(pet.id))
        );

        const apps = PetStorage.find(
            'applications',
            app => shelterPetIds.has(Number(app.petId))
        );

        const pending = apps.filter(
            app => String(app.status || '').toLowerCase() === 'pending'
        );

        const adopted = shelterPets.filter(
            pet => String(pet.status || '').toLowerCase() === 'adopted'
        );

        const available = shelterPets.filter(
            pet => String(pet.status || '').toLowerCase() === 'available'
        );

        // Dashboard statistics
        const statValues = document.querySelectorAll('.stat-card h2');

        if (statValues[0]) statValues[0].textContent = available.length;
        if (statValues[1]) statValues[1].textContent = pending.length;
        if (statValues[2]) statValues[2].textContent = adopted.length;
        if (statValues[3]) statValues[3].textContent = shelterPets.length;

        // Admin greeting
        const greeting = document.querySelector('.dashboard-header h1');

        if (greeting) {
            greeting.textContent =
                'Welcome, ' + (admin.fullName || admin.username);
        }

        // Current date
        const date = document.querySelector('.dashboard-date');

        if (date) {
            date.textContent = new Date().toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }

        // Pending applications
        const list = document.querySelector('.applications-list');

        if (list) {
            list.replaceChildren();

            if (!pending.length) {
                const empty = document.createElement('p');

                empty.className = 'dashboard-empty';
                empty.textContent = 'No applications are awaiting review.';

                list.append(empty);
            } else {
                pending.slice(0, 4).forEach(app => {
                    const pet = PetStorage.getById('pets', app.petId);
                    const applicant = PetStorage.getById('users', app.userId);

                    const item = document.createElement('div');
                    item.className = 'application-item';

                    const avatar = document.createElement('div');
                    avatar.className = 'applicant-avatar';

                    avatar.textContent =
                        (applicant?.username || '?')
                            .charAt(0)
                            .toUpperCase();

                    const info = document.createElement('div');
                    info.className = 'application-info';

                    const name = document.createElement('h5');
                    name.textContent = pet
                        ? pet.name
                        : 'Pet application';

                    const details = document.createElement('p');

                    details.textContent =
                        (applicant?.username || 'Applicant') +
                        ' · ' +
                        (app.applyDate || 'Date not provided');

                    info.append(name, details);

                    const badge = document.createElement('span');
                    badge.className = 'application-status pending';
                    badge.textContent = 'Pending';

                    item.append(avatar, info, badge);

                    list.append(item);
                });
            }
        }

        // Show page after authorization
        const main = document.querySelector('main');

        if (main) {
            main.hidden = false;
        }
    });
})();