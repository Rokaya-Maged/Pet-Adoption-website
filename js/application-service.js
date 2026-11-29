/* Shared application submission rules for the existing adoption-form owner to call. */
(function () {
    'use strict';
    const HOUSING_TYPES = ['Apartment', 'House with yard', 'House without yard'];

    function submit({ userId, petId, reason, housingType }) {
        const user = PetStorage.getById('users', userId);
        if (!user || user.role !== 'user') return { ok: false, message: 'You must be signed in as a user.' };
        const pet = PetStorage.getById('pets', petId);
        if (!pet) return { ok: false, message: 'Pet not found.' };
        if (pet.status !== 'Available') return { ok: false, message: 'This pet has already been adopted.' };
        if (PetStorage.find('applications', item => Number(item.userId) === user.id && Number(item.petId) === pet.id).length) {
            return { ok: false, message: 'You have already applied for this pet.' };
        }
        const cleanReason = String(reason || '').trim();
        if (cleanReason.length < 20 || cleanReason.length > 500) {
            return { ok: false, message: 'Reason must contain 20 to 500 characters.' };
        }
        if (!HOUSING_TYPES.includes(housingType)) return { ok: false, message: 'Choose a valid housing type.' };
        return {
            ok: true,
            application: PetStorage.insert('applications', {
                userId: user.id, petId: pet.id, reason: cleanReason, housingType,
                applyDate: new Date().toISOString().slice(0, 10), status: 'Pending', message: ''
            })
        };
    }

    window.PawApplications = Object.freeze({ submit });
})();
