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

        const sameShelter = pet =>
            normalize(pet.shelterName) ===
            normalize(admin.shelterName);

        const tbody = document.querySelector(
            '.pets-table tbody'
        );

        const search = document.querySelector(
            '[name="pet-search"]'
        );

        const status = document.querySelector(
            '[name="status"]'
        );

        const filterButton =
            document.querySelector('.filter-button');

        const footer = document.querySelector(
            '.pets-table-footer'
        );

        const countText = footer?.querySelector('p');

        const tableCard = document.querySelector(
            '.pets-table-card'
        );

        if (!tbody) return;

        // Empty state
        const empty = document.createElement('p');

        empty.className = 'admin-pets-empty';
        empty.hidden = true;

        empty.textContent =
            'No pets found for your shelter. Add your first pet to get started.';

        if (tableCard) {
            tableCard.append(empty);
        }

        // Status filter
        if (status) {
            status.innerHTML = `
                <option value="">All statuses</option>
                <option value="Available">Available</option>
                <option value="Adopted">Adopted</option>
            `;
        }

        // Format date
        const formatDate = pet =>
            pet.createdAt
                ? new Date(pet.createdAt).toLocaleDateString()
                : '—';

        // Render pets
        function render() {

            const all = PetStorage.find(
                'pets',
                sameShelter
            ).sort(
                (a, b) => Number(b.id) - Number(a.id)
            );

            const query = (search?.value || '')
                .trim()
                .toLowerCase();

            const selectedStatus =
                (status?.value || '').toLowerCase();

            const filtered = all.filter(pet => {

                const matchesSearch =
                    !query ||
                    String(pet.id).includes(query) ||
                    String(pet.name || '').toLowerCase().includes(query) ||
                    String(pet.breed || '').toLowerCase().includes(query);

                const matchesStatus =
                    !selectedStatus ||
                    String(pet.status || '').toLowerCase() === selectedStatus;

                return matchesSearch && matchesStatus;
            });

            tbody.replaceChildren();

            filtered.forEach(pet => {

                const row = document.createElement('tr');

                // Pet name and image
                const petCell = document.createElement('td');

                const profile = document.createElement('div');
                profile.className = 'pet-table-profile';

                const img = document.createElement('img');

                img.src =
                    pet.thumbnail ||
                    pet.image ||
                    'images/pets/pet.avif';

                img.alt = pet.name + ' photo';

                img.onerror = () => {
                    img.src = 'images/pets/pet.avif';
                };

                const name = document.createElement('span');
                name.textContent = pet.name;

                profile.append(img, name);
                petCell.append(profile);

                // Pet details
                const detailsCell = document.createElement('td');

                const details = document.createElement('div');
                details.className = 'pet-details';

                const breed = document.createElement('span');

                breed.textContent =
                    pet.species +
                    (pet.breed ? ' · ' + pet.breed : '');

                const age = document.createElement('small');

                age.textContent =
                    pet.age +
                    (Number(pet.age) === 1 ? ' year' : ' years') +
                    ' · ID ' + pet.id;

                details.append(breed, age);
                detailsCell.append(details);

                // Status
                const statusCell = document.createElement('td');

                const badge = document.createElement('span');

                const normalizedStatus =
                    String(pet.status || 'Available');

                badge.className =
                    'pet-status ' +
                    (
                        normalizedStatus.toLowerCase() === 'adopted'
                            ? 'adopted'
                            : 'available'
                    );

                badge.textContent =
                    normalizedStatus.charAt(0).toUpperCase() +
                    normalizedStatus.slice(1).toLowerCase();

                statusCell.append(badge);

                // Date
                const dateCell = document.createElement('td');

                dateCell.textContent = formatDate(pet);

                // Actions
                const actionsCell = document.createElement('td');

                const actions = document.createElement('div');
                actions.className = 'pet-actions';

                // VIEW: Open the full Pet Details page
                const view = document.createElement('a');

                view.href =
                    'admin-pet-details.html?id=' +
                    encodeURIComponent(pet.id);

                view.textContent = 'View';

                // EDIT
                const edit = document.createElement('a');

                edit.href =
                    'edit-pet.html?id=' +
                    encodeURIComponent(pet.id);

                edit.textContent = 'Edit';

                // DELETE
                const del = document.createElement('button');

                del.type = 'button';
                del.className = 'delete-action';
                del.textContent = 'Delete';

                del.addEventListener('click', () => {
                    deletePet(pet);
                });

                actions.append(view, edit, del);

                actionsCell.append(actions);

                row.append(
                    petCell,
                    detailsCell,
                    statusCell,
                    dateCell,
                    actionsCell
                );

                tbody.append(row);
            });

            // Empty state
            empty.hidden = filtered.length !== 0;

            // Result count
            if (countText) {
                countText.textContent =
                    'Showing ' +
                    filtered.length +
                    ' of ' +
                    all.length +
                    ' pets';
            }

            // Pagination is not implemented
            const pagination =
                footer?.querySelector('.pagination');

            if (pagination) {
                pagination.hidden = true;
            }
        }

        // Delete pet
        function deletePet(pet) {

            // Adopted pets cannot be deleted
            if (
                String(pet.status || '').toLowerCase() === 'adopted'
            ) {
                window.alert(
                    'This pet cannot be deleted because it has already been adopted.'
                );

                return;
            }

            const confirmed = window.confirm(
                'Delete ' +
                pet.name +
                '? Every application for this pet will also be deleted. This cannot be undone.'
            );

            if (!confirmed) return;

            // Delete associated applications
            PetStorage.find(
                'applications',
                app => Number(app.petId) === Number(pet.id)
            ).forEach(app => {
                PetStorage.remove('applications', app.id);
            });

            // Delete pet
            PetStorage.remove('pets', pet.id);

            render();
        }

        // Search and filters
        search?.addEventListener('input', render);

        status?.addEventListener('change', render);

        filterButton?.addEventListener('click', render);

        // Show page after authorization
        const main = document.querySelector('main');

        if (main) {
            main.hidden = false;
        }

        render();

    });

})();