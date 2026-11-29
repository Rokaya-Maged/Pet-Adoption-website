/* Student 1: load one pet from ?id=<numeric-id> and enforce apply eligibility. */
(function () {
    'use strict';

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = String(text);
        return node;
    }

    function imageFor(pet) {
        const source = pet.image;
        if (typeof source === 'string' && /^images\/[a-z0-9_./-]+\.(webp|avif|jpg|jpeg|png)$/i.test(source) && !source.includes('..')) return source;
        return pet.species === 'Cat' ? 'images/pets/olive.jpg' : 'images/pets/luna.webp';
    }

    function eligibility(user, pet) {
        const currentPet = PetStorage.getById('pets', pet.id);
        if (!currentPet) return { allowed: false, message: 'This pet is no longer listed.' };
        if (currentPet.status !== 'Available') return { allowed: false, message: 'Already adopted' };
        const existing = PetStorage.find('applications', application =>
            Number(application.userId) === Number(user.id) && Number(application.petId) === Number(pet.id));
        return existing.length
            ? { allowed: false, message: 'Your application is ' + (existing[0].status || 'Pending') }
            : { allowed: true, message: '' };
    }

    function factsFor(pet) {
        const facts = [
            ['Species', pet.species], ['Breed', pet.breed],
            ['Age', pet.age + (Number(pet.age) === 1 ? ' year' : ' years')], ['Status', pet.status],
            ['Shelter', pet.shelterName || 'Not specified']
        ];
        if (pet.sex) facts.push(['Sex', pet.sex]);
        if (pet.size) facts.push(['Size', pet.size]);
        if (pet.goodWith) facts.push(['Good with', pet.goodWith]);

        const list = element('dl', 'profile-facts');
        for (let index = 0; index < facts.length; index += 2) {
            const row = element('div', 'fact-row');
            facts.slice(index, index + 2).forEach(function ([label, value]) {
                const fact = element('div', 'fact');
                fact.append(element('dt', '', label), element('dd', '', value));
                row.append(fact);
            });
            list.append(row);
        }
        return list;
    }

    function render(pet, user) {
        const profile = document.getElementById('pet-profile');
        profile.replaceChildren();
        const photo = element('div', 'profile-photo');
        const picture = element('img');
        picture.src = imageFor(pet);
        picture.alt = 'Portrait of ' + pet.name;
        const adopted = pet.status === 'Adopted';
        photo.append(picture, element('span', 'pet-badge pet-badge--white' + (adopted ? ' pet-badge--adopted' : ''), pet.status));

        const content = element('div', 'profile-content');
        content.append(
            element('p', 'eyebrow', 'Pet ID ' + pet.id),
            element('h1', '', pet.name),
            element('p', 'profile-lede', pet.tagline || ('Meet ' + pet.name + ', who is looking for a loving home.')),
            factsFor(pet)
        );
        const about = element('div', 'profile-about');
        about.append(element('h2', '', 'About ' + pet.name), element('p', '', pet.description || 'No description has been added yet.'));
        content.append(about);
        if (pet.healthNote) {
            const health = element('div', 'health-banner');
            const icon = element('img');
            icon.src = 'images/icons/check.svg';
            icon.alt = '';
            const text = element('div');
            text.append(element('strong', '', 'Health checked and ready'), element('span', '', pet.healthNote));
            health.append(icon, text);
            content.append(health);
        }

        const action = element('div', 'profile-action');
        const check = eligibility(user, pet);
        if (!check.allowed) {
            const disabled = element('span', 'btn btn-disabled', check.message);
            disabled.setAttribute('aria-disabled', 'true');
            action.append(disabled);
        } else {
            const apply = element('a', 'btn btn-primary', 'Apply to adopt ' + pet.name + '  →');
            apply.href = 'apply-adoption.html?petId=' + encodeURIComponent(pet.id);
            apply.addEventListener('click', function (event) {
                const latest = eligibility(user, pet);
                if (!latest.allowed) {
                    event.preventDefault();
                    render(PetStorage.getById('pets', pet.id) || pet, user);
                    const status = document.getElementById('pet-detail-status');
                    status.textContent = latest.message;
                    status.hidden = false;
                }
            });
            action.append(apply);
        }
        content.append(action);
        profile.append(photo, content);
        document.title = pet.name + ' | PawHaven';
    }

    document.addEventListener('DOMContentLoaded', function () {
        const user = getCurrentUser();
        if (!requireRole('user')) return;
        PetStorage.initializeSamplePets();
        const idValue = new URLSearchParams(location.search).get('id');
        const id = Number(idValue);
        const pet = idValue && Number.isSafeInteger(id) && id > 0 ? PetStorage.getById('pets', id) : null;
        if (!pet) {
            const status = document.getElementById('pet-detail-status');
            status.textContent = 'Pet not found. Please return to Browse Pets to select one.';
            status.hidden = false;
            return;
        }
        render(pet, user);
    });
})();
