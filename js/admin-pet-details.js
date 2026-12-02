(function () {
    'use strict';

    function makeElement(tag, className, text) {
        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text !== undefined && text !== null) {
            node.textContent = String(text);
        }

        return node;
    }

    function normalize(value) {
        return String(value || '')
            .trim()
            .toLowerCase()
            .replace(/\s+/g, ' ');
    }

    // Get pet image
    function imageFor(pet) {
        const source = pet.image || pet.thumbnail;

        if (
            typeof source === 'string' &&
            (
                /^images\/[a-z0-9_./-]+\.(webp|avif|jpg|jpeg|png)$/i.test(source) ||
                /^https?:\/\//i.test(source)
            ) &&
            !source.includes('..')
        ) {
            return source;
        }

        return pet.species === 'Cat'
            ? 'images/pets/olive.jpg'
            : 'images/pets/pet.avif';
    }

    // Display pet information
    function renderFacts(pet) {

        const facts = [
            ['Species', pet.species],
            ['Breed', pet.breed],
            [
                'Age',
                pet.age + (Number(pet.age) === 1 ? ' year' : ' years')
            ],
            ['Status', pet.status || 'Available'],
            ['Shelter', pet.shelterName]
        ];

        // Optional additional information
        if (pet.sex) {
            facts.push(['Sex', pet.sex]);
        }

        if (pet.size) {
            facts.push(['Size', pet.size]);
        }

        if (pet.goodWith) {
            facts.push(['Good with', pet.goodWith]);
        }

        const list = makeElement(
            'dl',
            'profile-facts admin-profile-facts'
        );

        for (let i = 0; i < facts.length; i += 2) {

            const row = makeElement('div', 'fact-row');

            facts.slice(i, i + 2).forEach(function ([label, value]) {

                const fact = makeElement('div', 'fact');

                fact.append(
                    makeElement('dt', '', label),
                    makeElement(
                        'dd',
                        '',
                        value === undefined || value === ''
                            ? 'Not provided'
                            : value
                    )
                );

                row.append(fact);
            });

            list.append(row);
        }

        return list;
    }

    // Render complete pet profile
    function renderPet(pet) {

        const profile = document.getElementById(
            'admin-pet-profile'
        );

        profile.replaceChildren();

        // Pet image section
        const photo = makeElement(
            'div',
            'profile-photo admin-profile-photo'
        );

        const image = makeElement('img');

        image.src = imageFor(pet);
        image.alt = 'Photo of ' + pet.name;

        image.onerror = function () {
            image.onerror = null;
            image.src = 'images/pets/pet.avif';
        };

        // Status badge
        const adopted =
            normalize(pet.status) === 'adopted';

        const badge = makeElement(
            'span',
            'pet-badge pet-badge--white' +
                (adopted ? ' pet-badge--adopted' : ''),
            pet.status || 'Available'
        );

        photo.append(image, badge);

        // Pet information section
        const content = makeElement(
            'div',
            'profile-content admin-profile-content'
        );

        content.append(
            makeElement(
                'p',
                'eyebrow',
                'Pet ID ' + pet.id
            ),

            makeElement('h1', '', pet.name),

            makeElement(
                'p',
                'profile-lede',
                pet.tagline ||
                (
                    'Meet ' + pet.name +
                    ', a ' + (pet.species || 'pet') +
                    ' at ' + (pet.shelterName || 'our shelter') + '.'
                )
            ),

            renderFacts(pet)
        );

        // About section
        const about = makeElement(
            'section',
            'profile-about'
        );

        about.append(
            makeElement(
                'h2',
                '',
                'About ' + pet.name
            ),

            makeElement(
                'p',
                '',
                pet.description ||
                'No description has been added yet.'
            )
        );

        content.append(about);

        profile.append(photo, content);

        document.title =
            pet.name + ' | Pet Details | PawHaven';
    }

    document.addEventListener(
        'DOMContentLoaded',
        function () {

            // Only Shelter Admins can access this page
            if (!requireRole('shelterAdmin')) {
                return;
            }

            const admin = getCurrentUser();

            const main = document.getElementById(
                'main-content'
            );

            const status = document.getElementById(
                'pet-detail-status'
            );

            // Get pet ID from URL
            const idValue = new URLSearchParams(
                window.location.search
            ).get('id');

            const id = Number(idValue);

            const pet =
                idValue &&
                Number.isSafeInteger(id) &&
                id > 0
                    ? PetStorage.getById('pets', id)
                    : null;

            // Check pet ownership
            const sameShelter =
                pet &&
                normalize(pet.shelterName) ===
                normalize(admin.shelterName);

            if (!pet || !sameShelter) {

                status.textContent = pet
                    ? 'You do not have permission to view this pet because it belongs to another shelter.'
                    : 'Pet not found. Return to Manage Pets and select a pet.';

                status.hidden = false;
                main.hidden = false;

                return;
            }

            // Display pet information
            renderPet(pet);

            // Show page after authorization
            main.hidden = false;
        }
    );

})();