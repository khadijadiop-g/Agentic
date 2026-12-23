import { useEffect, useState } from 'react';
import { api } from './api.js';
import Login from './Login.jsx';
import Formulaire from './Formulaire.jsx';
import Membres from './Membres.jsx';
import Tableau from './Tableau.jsx';

const fcfa = (n) => `${n.toLocaleString('fr-FR')} FCFA`;
const jour = (d) => new Date(d).toLocaleString('fr-FR');

export default function App() {
    const [token, setToken] = useState(() => sessionStorage.getItem('token'));

    function connexion(nouveau) {
        sessionStorage.setItem('token', nouveau);
        setToken(nouveau);
    }
    function quitter() {
        sessionStorage.removeItem('token');
        setToken(null);
    }

    return token
        ? <Accueil token={token} onQuitter={quitter} />
        : <Login onConnexion={connexion} />;
}

function Accueil({ token, onQuitter }) {
    const [data, setData] = useState(null);
    const [onglet, setOnglet] = useState('caisse');
    const [erreur, setErreur] = useState('');

    async function charger() {
        try {
            const get = (chemin) => api(chemin, { token });
            const moi = await get('/auth/me');
            const bureau = moi.role !== 'MEMBRE';
            const [stats, cotisations, membres, audit] = await Promise.all([
                get('/tableau-de-bord'),
                get('/cotisations'),
                bureau ? get('/membres') : [],
                bureau ? get('/audit') : [],
            ]);
            setData({ moi, bureau, stats, cotisations, membres, audit });
            setErreur('');
        } catch (e) {
            if (e.status === 401) onQuitter();
            else setErreur(e.message);
        }
    }

    useEffect(() => { charger(); }, []);

    async function deconnexion() {
        await api('/auth/logout', { token, method: 'POST' }).catch(() => { });
        onQuitter();
    }

    if (!data) return <main>{erreur || 'Chargement…'}</main>;
    const { moi, bureau, stats } = data;

    return (
        <main>
            <header>
                <h1>Caisse Sociale · Femmes Espoir</h1>
                <div>{moi.nom} ({moi.role}) <button onClick={deconnexion}>Déconnexion</button></div>
            </header>

            {bureau && (
                <nav>
                    <button onClick={() => setOnglet('caisse')}>Caisse</button>
                    <button onClick={() => setOnglet('membres')}>Membres</button>
                </nav>
            )}
            {erreur && <p className="erreur">{erreur}</p>}

            {onglet === 'membres' ? (
                <Membres token={token} moi={moi} membres={data.membres} onChange={charger} />
            ) : (
                <>
                    <section className="kpis">
                        <div>Solde global<strong>{fcfa(stats.soldeGlobal)}</strong></div>
                        <div>Cotisations<strong>{stats.nombreCotisations}</strong></div>
                        <div>Membres actives<strong>{stats.membresActives}</strong></div>
                        {bureau
                            ? <div>Cumul forfaits<strong>{fcfa(stats.cumulForfaits)}</strong></div>
                            : <div>Mon solde<strong>{fcfa(stats.soldePersonnel)}</strong></div>}
                    </section>

                    {moi.role === 'TRESORIERE' && (
                        <Formulaire token={token} membres={data.membres} onAjout={charger} />
                    )}

                    <Tableau
                        titre={bureau ? 'Historique des cotisations' : 'Mes cotisations'}
                        colonnes={['Date', 'Membre', 'Épargne', 'Présence', 'Forfait', 'Total', 'Reçu', 'Libellé']}
                        lignes={data.cotisations.map((c) => [jour(c.date), c.membre, fcfa(c.montant), c.statutPresence, fcfa(c.forfaitPresence), fcfa(c.totalEncaisse), c.referenceRecu, c.libelle])}
                    />

                    {bureau && (
                        <Tableau
                            titre="Journal d'audit"
                            colonnes={['Date', 'Saisi par', 'Pour', 'Épargne', 'Présence', 'Forfait', 'Total', 'Reçu']}
                            lignes={data.audit.map((a) => [jour(a.date), a.auteur, a.membre, fcfa(a.montant), a.statutPresence, fcfa(a.forfaitPresence), fcfa(a.totalEncaisse), a.referenceRecu])}
                        />
                    )}
                </>
            )}
        </main>
    );
}