import { useState } from 'react';
import { api } from './api.js';

const DEMOS = ['mariama@demo.sn', 'aminata@demo.sn', 'awa@demo.sn'];

export default function Login({ onConnexion }) {
    const [identifiant, setIdentifiant] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur] = useState('');

    async function soumettre(e) {
        e.preventDefault();
        try {
            const data = await api('/auth/login', { method: 'POST', body: { identifiant, motDePasse } });
            onConnexion(data.token);
        } catch (err) {
            setErreur(err.message);
        }
    }

    return (
        <main className="connexion">
            <form onSubmit={soumettre}>
                <h2>Caisse Sociale · Connexion</h2>
                <input placeholder="Email ou téléphone" value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} />
                <input type="password" placeholder="Mot de passe" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
                <button>Se connecter</button>
                {erreur && <p className="erreur">{erreur}</p>}
                <p>Mode démo cours :</p>
                {DEMOS.map((d) => (
                    <button type="button" key={d} onClick={() => { setIdentifiant(d); setMotDePasse('Demo2026!'); }}>
                        {d.split('@')[0]}
                    </button>
                ))}
            </form>
        </main>
    );
}