import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';

let serveur, base, tres, awa;

async function appel(methode, chemin, token, body) {
    const r = await fetch(base + chemin, {
        method: methode,
        headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
        body: body && JSON.stringify(body),
    });
    return { status: r.status, data: r.status === 204 ? null : await r.json() };
}
const login = async (identifiant) =>
    (await appel('POST', '/auth/login', null, { identifiant, motDePasse: process.env.DEMO_PASSWORD })).data.token;

const cotisation = { membre: 'Awa Diallo', montant: 10000, referenceRecu: 'CT-001', statutPresence: 'ABSENT' };

before(async () => {
    serveur = app.listen(0);
    base = `http://localhost:${serveur.address().port}/api`;
    tres = await login('mariama@demo.sn');
    awa = await login('awa@demo.sn');
});
after(() => serveur.close());

test('RM-01 : montant ou champ invalide → 400', async () => {
    for (const faux of [{ montant: 0 }, { montant: 5000001 }, { referenceRecu: ' ' }, { membre: '' }]) {
        assert.equal((await appel('POST', '/cotisations', tres, { ...cotisation, ...faux })).status, 400);
    }
});

test('RM-06 : forfait falsifié ignoré, épargne séparée', async () => {
    const solde = async () => (await appel('GET', '/tableau-de-bord', awa)).data.soldePersonnel;
    const avant = await solde();
    const r = await appel('POST', '/cotisations', tres, { ...cotisation, forfaitPresence: 0 });
    assert.equal(r.status, 201);
    assert.equal(r.data.forfaitPresence, 300);
    assert.equal(r.data.totalEncaisse, 10300);
    assert.equal(await solde(), avant + 10000);
});

test('RM-06 : présence manquante → 400', async () => {
    const r = await appel('POST', '/cotisations', tres, { ...cotisation, referenceRecu: 'X', statutPresence: undefined });
    assert.equal(r.status, 400);
});

test('RM-03 : doublon → 409', async () => {
    assert.equal((await appel('POST', '/cotisations', tres, cotisation)).status, 409);
});

test('RM-02 / RM-04 : membre isolée → 403', async () => {
    assert.equal((await appel('POST', '/cotisations', awa, cotisation)).status, 403);
    assert.equal((await appel('GET', '/audit', awa)).status, 403);
    assert.ok((await appel('GET', '/epargnes', awa)).data.every((c) => c.membre === 'Awa Diallo'));
});

test('RM-08 : 401, 403 et aucun hash exposé', async () => {
    assert.equal((await appel('GET', '/epargnes')).status, 401);
    assert.equal((await appel('GET', '/epargnes', 'faux')).status, 401);
    assert.equal((await appel('POST', '/membres', awa, {})).status, 403);
    const liste = await appel('GET', '/membres', tres);
    const moi = await appel('GET', '/auth/me', tres);
    assert.doesNotMatch(JSON.stringify([liste.data, moi.data]), /password|motDePasse/i);
});

test('RM-07 : doublon 409, DELETE 405, inactive 400', async () => {
    const nouvelle = { nom: 'awa diallo', identifiant: 'x@demo.sn', role: 'MEMBRE', motDePasse: 'Secret123' };
    assert.equal((await appel('POST', '/membres', tres, nouvelle)).status, 409);
    assert.equal((await appel('DELETE', '/membres/4', tres)).status, 405);
    assert.equal((await appel('PATCH', '/membres/4/statut', tres, { active: false })).status, 200);
    const r = await appel('POST', '/cotisations', tres, { ...cotisation, membre: 'Fatou Ndiaye', referenceRecu: 'CT-008' });
    assert.equal(r.status, 400);
});

test('RM-08 : le jeton est refusé après déconnexion', async () => {
    const token = await login('aminata@demo.sn');
    assert.equal((await appel('POST', '/auth/logout', token)).status, 204);
    assert.equal((await appel('GET', '/auth/me', token)).status, 401);
});