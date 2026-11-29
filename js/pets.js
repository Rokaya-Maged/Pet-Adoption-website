/* Student 1: combined browse filters backed by PetStorage. */
(function () {
    'use strict';
    const fields = ['name', 'id', 'species', 'breed', 'age', 'status'];
    const normalize = value => String(value == null ? '' : value).trim().toLowerCase();

    function filtersFor(form) {
        const data = new FormData(form);
        return Object.fromEntries(fields.map(field => [field, normalize(data.get(field))]));
    }

    function matches(pet, filters) {
        return (!filters.id || String(pet.id).includes(filters.id)) &&
            (!filters.name || normalize(pet.name).includes(filters.name)) &&
            (!filters.species || normalize(pet.species) === filters.species) &&
            (!filters.breed || normalize(pet.breed).includes(filters.breed)) &&
            (!filters.status || normalize(pet.status) === filters.status) &&
            (filters.age === '' || (Number.isFinite(Number(filters.age)) && Number(pet.age) <= Number(filters.age)));
    }

    function render(filters) {
        const pets = PetStorage.find('pets', pet => matches(pet, filters)).sort((a, b) => b.id - a.id);
        const host = document.getElementById('pets-results');
        host.replaceChildren();
        pets.forEach(pet => host.append(PawPetCard.card(pet, true)));
        document.getElementById('results-count').textContent = pets.length + (pets.length === 1 ? ' pet' : ' pets');
        document.getElementById('pets-empty').hidden = pets.length !== 0;
    }

    function updateUrl(filters) {
        const params = new URLSearchParams();
        fields.forEach(field => { if (filters[field]) params.set(field, filters[field]); });
        history.replaceState(null, '', 'pets.html' + (params.size ? '?' + params.toString() : ''));
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (!requireRole('user')) return;
        PetStorage.initializeSamplePets();
        const form = document.getElementById('pet-search-form');
        const parameters = new URLSearchParams(location.search);
        fields.forEach(field => { if (parameters.has(field)) form.elements[field].value = parameters.get(field); });
        render(filtersFor(form));
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (!form.reportValidity()) return;
            const filters = filtersFor(form);
            updateUrl(filters);
            render(filters);
        });
        document.getElementById('clear-filters').addEventListener('click', function () {
            form.reset();
            const filters = filtersFor(form);
            updateUrl(filters);
            render(filters);
        });
    });
})();
