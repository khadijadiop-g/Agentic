import { membres, cotisations, audit } from './store.js';

const MONTANT_MAX = 5_000_000;

export class ErreurMetier extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

export function enregistrer(auteur, { membre, montant, referenceRecu, libelle } = {}) {
    // RM-02 : seule la trésorière enregistre
    if (auteur.role !== 'TRESORIERE') {
        throw new ErreurMetier(403, 'Seule la trésorière peut enregistrer une cotisation.');
    }
    // RM-01 : validation
    if (!Number.isInteger(montant) || montant <= 0 || montant > MONTANT_MAX) {
        throw new ErreurMetier(400, 'Le montant doit être un entier entre 1 et 5 000 000 FCFA.');
    }
    if (!membres.some((m) => m.nom === membre)) {
        throw new ErreurMetier(400, 'Membre obligatoire et existante.');
    }
    const reference = typeof referenceRecu === 'string' ? referenceRecu.trim().toUpperCase() : '';
    if (!reference) {
        throw new ErreurMetier(400, 'La référence de reçu est obligatoire.');
    }
    // RM-03 : anti-doublon
    if (cotisations.some((c) => c.referenceRecu === reference)) {
        throw new ErreurMetier(409, `La référence ${reference} est déjà enregistrée.`);
    }

    const cotisation = Object.freeze({
        id: cotisations.length + 1,
        membre,
        montant,
        referenceRecu: reference,
        libelle: String(libelle ?? '').trim() || 'Épargne régulière',
        date: new Date().toISOString(),
    });
    cotisations.push(cotisation);

    // RM-05 : trace horodatée et non modifiable
    audit.push(Object.freeze({
        id: audit.length + 1,
        date: cotisation.date,
        auteur: auteur.nom,
        action: 'ENREGISTREMENT_COTISATION',
        membre,
        montant,
        referenceRecu: reference,
    }));

    return cotisation;
}

// RM-04 : une membre ne voit que ses opérations
export function listerCotisations(user) {
    return user.role === 'MEMBRE'
        ? cotisations.filter((c) => c.membre === user.nom)
        : cotisations;
}

export function lireAudit(user) {
    if (user.role === 'MEMBRE') {
        throw new ErreurMetier(403, "Accès au journal d'audit interdit.");
    }
    return audit;
}

export function tableauDeBord(user) {
    const somme = (liste) => liste.reduce((total, c) => total + c.montant, 0);
    const miennes = listerCotisations(user);
    return {
        soldeGlobal: somme(cotisations),
        nombreCotisations: miennes.length,
        membresActives: new Set(cotisations.map((c) => c.membre)).size,
        soldePersonnel: user.role === 'MEMBRE' ? somme(miennes) : null,
    };
}

// Cotisations d'exemple au démarrage
const tresoriere = membres[0];
enregistrer(tresoriere, { membre: 'Awa Diallo', montant: 10000, referenceRecu: 'REC-2026-001' });
enregistrer(tresoriere, { membre: 'Fatou Ndiaye', montant: 15000, referenceRecu: 'REC-2026-002' });