import express from 'express';
import cors from 'cors';
import * as cotisations from './service.js';
import * as membres from './membres.js';
import { connecter, deconnecter, exigerConnexion, exigerBureau } from './auth.js';

export const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.post('/api/auth/login', (req, res) => res.json(connecter(req.body)));

app.use('/api', exigerConnexion); // tout ce qui suit demande un jeton (401)

app.get('/api/auth/me', (req, res) => res.json(membres.profil(req.user)));
app.post('/api/auth/logout', (req, res) => {
    deconnecter(req.jti);
    res.status(204).end();
});

app.get('/api/tableau-de-bord', (req, res) => res.json(cotisations.tableauDeBord(req.user)));
app.get(['/api/cotisations', '/api/epargnes'], (req, res) => res.json(cotisations.listerCotisations(req.user)));
app.post(['/api/cotisations', '/api/epargnes'], (req, res) => {
    res.status(201).json(cotisations.enregistrer(req.user, req.body));
});
app.get('/api/audit', (req, res) => res.json(cotisations.lireAudit(req.user)));

// RM-07 : aucune suppression physique
app.delete(['/api/membres', '/api/membres/:id'], (req, res) => {
    res.set('Allow', 'GET, POST, PATCH').status(405).json({ message: 'Suppression interdite : désactivez la membre.' });
});
app.get('/api/membres', exigerBureau, (req, res) => res.json(membres.listerMembres()));
app.post('/api/membres', exigerBureau, (req, res) => res.status(201).json(membres.creerMembre(req.body)));
app.patch('/api/membres/:id/statut', exigerBureau, (req, res) => {
    res.json(membres.changerStatut(req.user, req.params.id, req.body?.active));
});

app.use((err, req, res, next) => {
    const status = err.status || 500;
    res.status(status).json({ message: status === 500 ? 'Erreur serveur.' : err.message });
});