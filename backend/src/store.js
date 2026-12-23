// Données en mémoire (remplaçables plus tard par PostgreSQL)
import { hacher } from './mot-de-passe.js';

const demo = (id, nom, identifiant, role) => ({
    id, nom, identifiant, role, active: true,
    passwordHash: hacher(process.env.DEMO_PASSWORD),
});

export const membres = [
    demo(1, 'Mariama Sow', 'mariama@demo.sn', 'TRESORIERE'),
    demo(2, 'Aminata Fall', 'aminata@demo.sn', 'PRESIDENTE'),
    demo(3, 'Awa Diallo', 'awa@demo.sn', 'MEMBRE'),
    demo(4, 'Fatou Ndiaye', 'fatou@demo.sn', 'MEMBRE'),
];

export const cotisations = [];
export const audit = [];