import { membres } from './store.js';
import { hacher } from './mot-de-passe.js';
import { ErreurMetier } from './erreur.js';

const ROLES = ['MEMBRE', 'TRESORIERE', 'PRESIDENTE'];
const texte = (v) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '');

// Jamais de passwordHash dans une réponse
export const profil = ({ passwordHash, ...reste }) => reste;

export const listerMembres = () => membres.map(profil);

export function creerMembre(body = {}) {
    const nom = texte(body.nom);
    const identifiant = texte(body.identifiant).toLowerCase();
    const { role, motDePasse } = body;

    if (!nom || !identifiant || !ROLES.includes(role)) {
        throw new ErreurMetier(400, 'Nom, identifiant et rôle valides obligatoires.');
    }
    if (typeof motDePasse !== 'string' || motDePasse.length < 8) {
        throw new ErreurMetier(400, 'Mot de passe : 8 caractères minimum.');
    }
    if (membres.some((m) => m.nom.toLowerCase() === nom.toLowerCase() || m.identifiant === identifiant)) {
        throw new ErreurMetier(409, 'Ce nom ou cet identifiant existe déjà.');
    }

    const membre = { id: membres.length + 1, nom, identifiant, role, active: true, passwordHash: hacher(motDePasse) };
    membres.push(membre);
    return profil(membre);
}

export function changerStatut(auteur, id, active) {
    const membre = membres.find((m) => m.id === Number(id));
    if (!membre) throw new ErreurMetier(404, 'Membre introuvable.');
    if (typeof active !== 'boolean') throw new ErreurMetier(400, 'active doit valoir true ou false.');
    if (membre.id === auteur.id && !active) {
        throw new ErreurMetier(400, 'Impossible de désactiver son propre compte.');
    }
    membre.active = active;
    return profil(membre);
}