/* Secure reusable renderer for home and browse pet cards. */
(function () {
    'use strict';

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = String(text);
        return node;
    }

    function imageFor(pet) {
        const source = pet.thumbnail || pet.image;
        if (typeof source === 'string' && /^images\/[a-z0-9_./-]+\.(webp|avif|jpg|jpeg|png)$/i.test(source) && !source.includes('..')) return source;
        return pet.species === 'Cat' ? 'images/pets/olive.jpg' : 'images/pets/luna.webp';
    }

    function card(pet, showId) {
        const article = element('article', 'pet-card');
        const visual = element('div', 'pet-card-visual');
        const image = element('img');
        image.src = imageFor(pet);
        image.alt = 'Portrait of ' + pet.name;
        image.loading = 'lazy';
        const heart = element('span', 'pet-heart');
        heart.setAttribute('aria-hidden', 'true');
        const heartIcon = element('img');
        heartIcon.src = 'images/icons/heart.svg';
        heartIcon.alt = '';
        heart.append(heartIcon);
        visual.append(image, heart);

        const body = element('div', 'pet-card-body');
        const title = element('div', 'pet-card-title-row');
        title.append(element('h3', '', pet.name));
        const adopted = String(pet.status).toLowerCase() === 'adopted';
        title.append(element('span', 'pet-badge' + (adopted ? ' pet-badge--adopted' : ''), pet.status));
        body.append(title);
        body.append(element('p', 'pet-card-meta', pet.breed + ' · ' + pet.age + (Number(pet.age) === 1 ? ' year' : ' years')));
        if (showId) body.append(element('p', 'pet-card-id', 'Pet ID: ' + pet.id + ' · ' + pet.species));
        const link = element('a', 'text-link', 'Meet ' + pet.name + '  →');
        link.href = 'pet-details.html?id=' + encodeURIComponent(pet.id);
        body.append(link);
        article.append(visual, body);
        return article;
    }

    window.PawPetCard = Object.freeze({ card, element, imageFor });
})();
