import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enregistrer, listerCotisations, lireAudit } from '../src/service.js';
import { membres } from '../src/store.js';

const [tresoriere, presidente, awa] = membres;
const valide = { membre: 'Awa Diallo', montant: 5000, referenceRecu: 'REC-TEST-1' };

test('400 si montant invalide', () => {
    for (const montant of [0, -1, 1.5, '100', 5000001]) {
        assert.throws(() => enregistrer(tresoriere, { ...valide, montant }), { status: 400 });
    }
});

test('403 si la présidente saisit', () => {
    assert.throws(() => enregistrer(presidente, valide), { status: 403 });
});

test('409 si la référence existe déjà', () => {
    enregistrer(tresoriere, valide);
    assert.throws(() => enregistrer(tresoriere, { ...valide, referenceRecu: ' rec-test-1 ' }), { status: 409 });
});

test('une membre est isolée', () => {
    assert.ok(listerCotisations(awa).every((c) => c.membre === awa.nom));
    assert.throws(() => lireAudit(awa), { status: 403 });
});