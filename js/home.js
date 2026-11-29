/* Student 1: featured pets and live home counters. */
(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        PetStorage.initializeSamplePets();
        const pets = PetStorage.getAll('pets');
        const host = document.getElementById('featured-pets');
        host.replaceChildren();
        if (pets.length) {
            pets.slice(0, 3).forEach(pet => host.append(PawPetCard.card(pet)));
        } else {
            host.append(PawPetCard.element('p', '', 'No pets have been added yet. Please check back soon.'));
        }
        document.getElementById('adoptions-count').textContent = pets.filter(pet => pet.status === 'Adopted').length;
        document.getElementById('available-count').textContent = pets.filter(pet => pet.status === 'Available').length;
    });
})();
