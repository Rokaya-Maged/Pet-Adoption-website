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

        // Get ID from URL
        const params = new URLSearchParams(
            window.location.search
        );

        const petId = Number(params.get('id'));

        const pet =
            Number.isSafeInteger(petId) && petId > 0
                ? PetStorage.getById('pets', petId)
                : null;

        // Verify pet exists and belongs to this shelter
        if (
            !pet ||
            normalize(pet.shelterName) !==
                normalize(admin.shelterName)
        ) {
            alert(
                'Pet not found or you do not have permission to edit it.'
            );

            window.location.href = 'admin-pets.html';

            return;
        }

        const form = document.querySelector('.pet-form-card');

        if (!form) return;

        // Load existing data
        form.elements.petName.value = pet.name || '';

        form.elements.species.value = pet.species || '';

        form.elements.breed.value = pet.breed || '';

        form.elements.age.value = pet.age ?? '';

        form.elements.description.value =
            pet.description || '';

        // Shelter name is readonly
        if (form.elements.shelterName) {
            form.elements.shelterName.value =
                pet.shelterName || admin.shelterName || '';

            form.elements.shelterName.readOnly = true;
        }

        // Load image if it's a custom URL
        if (form.elements.imageUrl) {
            form.elements.imageUrl.value =
                (
                    pet.image &&
                    !pet.image.startsWith('images/')
                )
                    ? pet.image
                    : '';
        }

        // Submit form
        form.addEventListener('submit', function (event) {
            event.preventDefault();

            const name =
                form.elements.petName.value.trim();

            const species =
                form.elements.species.value;

            const breed =
                form.elements.breed.value.trim();

            const age =
                form.elements.age.value;

            const description =
                form.elements.description.value.trim();

            // Trim text
            form.elements.petName.value = name;

            form.elements.breed.value = breed;

            form.elements.description.value = description;

            // HTML validation
            if (!form.reportValidity()) return;

            // Species validation
            if (
                !['Dog', 'Cat', 'Rabbit', 'Bird', 'Other']
                    .includes(species)
            ) {
                form.elements.species.setCustomValidity(
                    'Choose a valid species.'
                );

                form.reportValidity();

                form.elements.species.setCustomValidity('');

                return;
            }

            // Breed validation
            if (!/^[A-Za-z\s-]+$/.test(breed)) {
                form.elements.breed.setCustomValidity(
                    'Breed can contain letters, spaces and hyphens only.'
                );

                form.reportValidity();

                form.elements.breed.setCustomValidity('');

                return;
            }

            const image =
                (form.elements.imageUrl?.value || '').trim();

            // Updated values
            const changes = {
                name: name,
                species: species,
                breed: breed,
                age: Number(age),
                description: description,

                // Shelter cannot be changed
                shelterName: pet.shelterName,

                updatedAt: new Date().toISOString()
            };

            // Update image if provided
            if (image) {
                changes.image = image;
                changes.thumbnail = image;
            }

            // Update storage
            const updated = PetStorage.update(
                'pets',
                pet.id,
                changes
            );

            if (!updated) {
                alert('Could not save the pet changes.');
                return;
            }

            // Redirect
            window.location.href = 'admin-pets.html';
        });

        // Show page after authorization
        const main = document.querySelector('main');

        if (main) {
            main.hidden = false;
        }
    });
})();