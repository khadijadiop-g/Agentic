import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { membres } from './store.js';
import { verifier } from './mot-de-passe.js';
import { ErreurMetier } from './erreur.js';
import { profil } from './membres.js';

const revoques = new Set(); // jetons déconnectés

export function connecter({ identifiant, motDePasse } = {}) {
    const m = membres.find((x) => x.identifiant === String(identifiant).trim().toLowerCase());
    if (!m || !m.active || typeof motDePasse !== 'string' || !verifier(motDePasse, m.passwordHash)) {
        throw new ErreurMetier(401, 'Identifiant ou mot de passe incorrect.');
    }
    const token = jwt.sign({ sub: String(m.id) }, process.env.JWT_SECRET, {
        algorithm: 'HS256', expiresIn: '1h', jwtid: randomUUID(),
    });
    return { token, utilisateur: profil(m) };
}

export function exigerConnexion(req, res, next) {
    const token = req.get('authorization')?.replace(/^Bearer /, '');
    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
        return next(new ErreurMetier(401, 'Connexion requise.'));
    }
    const user = membres.find((m) => m.id === Number(payload.sub));
    if (!user?.active || revoques.has(payload.jti)) {
        return next(new ErreurMetier(401, 'Session expirée.'));
    }
    req.user = user;
    req.jti = payload.jti;
    next();
}

export const deconnecter = (jti) => revoques.add(jti);

export const exigerBureau = (req, res, next) =>
    req.user.role === 'MEMBRE'
        ? next(new ErreurMetier(403, 'Réservé au bureau.'))
        : next();