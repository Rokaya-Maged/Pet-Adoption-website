(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        if (!requireRole('shelterAdmin')) return;

        const admin = getCurrentUser();

        const form = document.querySelector('.pet-form-card');

        if (!form) return;

        // Automatically fill shelter name
        const shelterField =
            document.querySelector('[name="shelterName"]');

        if (shelterField) {
            shelterField.value = admin.shelterName || '';
            shelterField.readOnly = true;
        }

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

            // Trim text values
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

            // Verify admin account
            if (
                !admin.shelterName ||
                admin.role !== 'shelterAdmin'
            ) {
                alert(
                    'Your account does not have a shelter name. Please contact the team.'
                );

                return;
            }

            // Optional image
            const image =
                (form.elements.imageUrl?.value || '').trim();

            // Insert pet into storage
            PetStorage.insert('pets', {
                name: name,
                species: species,
                breed: breed,
                age: Number(age),

                // New pets are always Available
                status: 'Available',

                description: description,

                // Shelter from current admin
                shelterName: admin.shelterName,

                // Creator ID
                createdBy: admin.id,

                image: image || 'images/pets/pet.avif',
                thumbnail: image || 'images/pets/pet.avif',

                createdAt: new Date().toISOString()
            });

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