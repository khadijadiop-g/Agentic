import express from 'express';
import cors from 'cors';
import { membres } from './store.js';
import * as service from './service.js';

export const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Connexion simulée : l'en-tête x-user-id désigne l'utilisatrice,
// le rôle est toujours lu côté serveur
app.use('/api', (req, res, next) => {
    req.user = membres.find((m) => m.id === Number(req.get('x-user-id')));
    if (!req.user) return res.status(403).json({ message: 'Utilisatrice inconnue.' });
    next();
});

app.get('/api/tableau-de-bord', (req, res) => res.json(service.tableauDeBord(req.user)));
app.get('/api/membres', (req, res) => {
    const visibles = req.user.role === 'MEMBRE' ? [req.user] : membres;
    res.json(visibles);
});
app.get('/api/cotisations', (req, res) => res.json(service.listerCotisations(req.user)));
app.get('/api/audit', (req, res) => res.json(service.lireAudit(req.user)));
app.post('/api/cotisations', (req, res) => {
    res.status(201).json(service.enregistrer(req.user, req.body));
});

app.use((err, req, res, next) => {
    const status = err.status || 500;
    res.status(status).json({ message: status === 500 ? 'Erreur serveur.' : err.message });
});