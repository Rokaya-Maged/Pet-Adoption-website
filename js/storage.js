/* Shared Phase 2 storage contract. All persistent application data is kept here. */
(function () {
    'use strict';

    const PREFIX = 'petAdoption_';
    const TABLES = new Set(['users', 'pets', 'applications']);

    function key(table) {
        if (!TABLES.has(table)) throw new Error('Unknown table: ' + table);
        return PREFIX + table;
    }

    function getAll(table) {
        const raw = localStorage.getItem(key(table));
        if (raw === null) return [];
        try {
            const records = JSON.parse(raw);
            return Array.isArray(records) ? records : [];
        } catch (error) {
            console.warn('Invalid stored ' + table + ' data.', error);
            return [];
        }
    }

    function save(table, records) {
        localStorage.setItem(key(table), JSON.stringify(records));
    }

    function getById(table, id) {
        const parsed = Number(id);
        if (!Number.isSafeInteger(parsed) || parsed < 1) return null;
        return getAll(table).find(record => Number(record.id) === parsed) || null;
    }

    function nextId(table) {
        const counterKey = key(table) + '_nextId';
        const records = getAll(table);
        const largest = records.reduce((max, record) => Math.max(max, Number(record.id) || 0), 0);
        const stored = Number(localStorage.getItem(counterKey));
        const id = Number.isSafeInteger(stored) && stored > largest ? stored : largest + 1;
        localStorage.setItem(counterKey, String(id + 1));
        return id;
    }

    function insert(table, record) {
        if (!record || typeof record !== 'object' || Array.isArray(record)) throw new TypeError('Expected a record object');
        const records = getAll(table);
        const created = { ...record, id: nextId(table) };
        records.push(created);
        save(table, records);
        return created;
    }

    function update(table, id, changes) {
        if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw new TypeError('Expected changes object');
        const records = getAll(table);
        const index = records.findIndex(record => Number(record.id) === Number(id));
        if (index === -1) return null;
        const { id: ignoredId, ...safeChanges } = changes;
        records[index] = { ...records[index], ...safeChanges };
        save(table, records);
        return records[index];
    }

    function remove(table, id) {
        const records = getAll(table);
        const remaining = records.filter(record => Number(record.id) !== Number(id));
        if (remaining.length === records.length) return false;
        save(table, remaining);
        return true;
    }

    function find(table, predicate) {
        if (typeof predicate !== 'function') throw new TypeError('Predicate must be a function');
        return getAll(table).filter(predicate);
    }

    function initializeSamplePets() {
        if (localStorage.getItem(key('pets')) !== null) return;
        save('pets', []);
        [
            {
                name: 'Luna', species: 'Dog', breed: 'Shepherd mix', age: 2, status: 'Available',
                description: 'Luna is a thoughtful, affectionate girl who blossoms with gentle encouragement. She loves quiet walks, soft toys, and curling up near her favorite people.',
                shelterName: 'PawHaven Shelter', createdBy: 0, image: 'images/pets/luna-detail.webp', thumbnail: 'images/pets/luna.webp',
                sex: 'Female', size: 'Medium', goodWith: 'Dogs, older kids', healthNote: 'Vaccinated, microchipped, and spayed',
                tagline: 'Gentle soul, champion cuddler, professional sunbeam finder.'
            },
            {
                name: 'Olive', species: 'Cat', breed: 'Domestic shorthair', age: 1, status: 'Available',
                description: 'Olive is a gentle, curious companion who enjoys peaceful afternoons and watching the world from a sunny window. She warms up to people who give her time and a cozy place to nap.',
                shelterName: 'PawHaven Shelter', createdBy: 0, image: 'images/pets/olive.jpg', thumbnail: 'images/pets/olive.jpg',
                sex: 'Female', size: 'Small', goodWith: 'Calm homes, adults', healthNote: 'Vaccinated, microchipped, and spayed',
                tagline: 'Curious eyes, quiet purrs, and a heart full of love.'
            },
            {
                name: 'Archie', species: 'Dog', breed: 'Labrador mix', age: 4, status: 'Adopted',
                description: 'Archie has found his forever home! He loves outdoor adventures, patient company, and treats after a good walk. His story is one more happy PawHaven adoption.',
                shelterName: 'PawHaven Shelter', createdBy: 0, image: 'images/pets/archie.jpg', thumbnail: 'images/pets/archie.jpg',
                sex: 'Male', size: 'Medium', goodWith: 'Adults, gentle dogs', healthNote: 'Vaccinated, microchipped, and neutered',
                tagline: 'Playful best friend with a soft spot for long walks.'
            }
        ].forEach(pet => insert('pets', pet));
    }

    const api = Object.freeze({ getAll, getById, insert, update, remove, find, initializeSamplePets });
    window.PetStorage = api;
    // Compatibility alias for the existing application-list/detail scripts.
    window.PawHavenStorage = api;
})();
