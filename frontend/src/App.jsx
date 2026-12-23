import { useEffect, useState } from 'react';
import { api } from './api.js';
import Formulaire from './Formulaire.jsx';
import Tableau from './Tableau.jsx';

const PROFILS = [
    { id: 1, label: 'Mariama Sow (TRESORIERE)', role: 'TRESORIERE' },
    { id: 2, label: 'Aminata Fall (PRESIDENTE)', role: 'PRESIDENTE' },
    { id: 3, label: 'Awa Diallo (MEMBRE)', role: 'MEMBRE' },
];

const fcfa = (n) => `${n.toLocaleString('fr-FR')} FCFA`;
const jour = (d) => new Date(d).toLocaleString('fr-FR');

export default function App() {
    const [userId, setUserId] = useState(1);
    const [data, setData] = useState(null);
    const [erreur, setErreur] = useState('');
    const { role } = PROFILS.find((p) => p.id === userId);

    async function charger() {
        try {
            const [stats, cotisations, membres, audit] = await Promise.all([
                api('/tableau-de-bord', userId),
                api('/cotisations', userId),
                api('/membres', userId),
                role === 'MEMBRE' ? [] : api('/audit', userId),
            ]);
            setData({ userId, stats, cotisations, membres, audit });
            setErreur('');
        } catch (e) {
            setErreur(e.message);
        }
    }

    useEffect(() => { charger(); }, [userId]);

    return (
        <main>
            <header>
                <h1>Caisse Sociale · Femmes Espoir</h1>
                <select value={userId} onChange={(e) => setUserId(Number(e.target.value))}>
                    {PROFILS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
            </header>

            {erreur && <p className="erreur">{erreur}</p>}

            {/* On n'affiche que les données du profil sélectionné */}
            {data?.userId === userId && (
                <>
                    <section className="kpis">
                        <div>Solde global<strong>{fcfa(data.stats.soldeGlobal)}</strong></div>
                        <div>Cotisations<strong>{data.stats.nombreCotisations}</strong></div>
                        <div>Membres actives<strong>{data.stats.membresActives}</strong></div>
                        {role === 'MEMBRE' && <div>Mon solde<strong>{fcfa(data.stats.soldePersonnel)}</strong></div>}
                    </section>

                    {role === 'TRESORIERE' && (
                        <Formulaire userId={userId} membres={data.membres} onAjout={charger} />
                    )}

                    <Tableau
                        titre={role === 'MEMBRE' ? 'Mes cotisations' : 'Historique des cotisations'}
                        colonnes={['Date', 'Membre', 'Montant', 'Reçu', 'Libellé']}
                        lignes={data.cotisations.map((c) => [jour(c.date), c.membre, fcfa(c.montant), c.referenceRecu, c.libelle])}
                    />

                    {role !== 'MEMBRE' && (
                        <Tableau
                            titre="Journal d'audit"
                            colonnes={['Date', 'Saisi par', 'Pour', 'Montant', 'Reçu']}
                            lignes={data.audit.map((a) => [jour(a.date), a.auteur, a.membre, fcfa(a.montant), a.referenceRecu])}
                        />
                    )}
                </>
            )}
        </main>
    );
}