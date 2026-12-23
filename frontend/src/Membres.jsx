import { useState } from 'react';
import { api } from './api.js';

const VIDE = { nom: '', identifiant: '', role: 'MEMBRE', motDePasse: '' };

export default function Membres({ token, moi, membres, onChange }) {
    const [form, setForm] = useState(VIDE);
    const [message, setMessage] = useState(null);
    const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function executer(chemin, method, body, succes) {
        try {
            await api(chemin, { token, method, body });
            setMessage({ type: 'succes', texte: succes });
            await onChange();
            return true;
        } catch (err) {
            setMessage({ type: 'erreur', texte: err.message });
            return false;
        }
    }

    async function creer(e) {
        e.preventDefault();
        if (await executer('/membres', 'POST', form, 'Membre créée.')) setForm(VIDE);
    }

    return (
        <>
            <form onSubmit={creer} noValidate>
                <h2>Nouvelle membre</h2>
                <input name="nom" placeholder="Nom complet" value={form.nom} onChange={changer} />
                <input name="identifiant" placeholder="Email ou téléphone" value={form.identifiant} onChange={changer} />
                <select name="role" value={form.role} onChange={changer}>
                    <option>MEMBRE</option>
                    <option>TRESORIERE</option>
                    <option>PRESIDENTE</option>
                </select>
                <input name="motDePasse" type="password" placeholder="Mot de passe initial" value={form.motDePasse} onChange={changer} />
                <button>Créer</button>
                {message && <p className={message.type}>{message.texte}</p>}
            </form>

            <section className="tableau">
                <h2>Membres</h2>
                <table>
                    <thead>
                        <tr><th>Nom</th><th>Identifiant</th><th>Rôle</th><th>Statut</th><th></th></tr>
                    </thead>
                    <tbody>
                        {membres.map((m) => (
                            <tr key={m.id}>
                                <td>{m.nom}</td>
                                <td>{m.identifiant}</td>
                                <td>{m.role}</td>
                                <td>{m.active ? 'Active' : 'Inactive'}</td>
                                <td>
                                    {m.id !== moi.id && (
                                        <button onClick={() => executer(`/membres/${m.id}/statut`, 'PATCH', { active: !m.active }, 'Statut modifié.')}>
                                            {m.active ? 'Désactiver' : 'Activer'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
        </>
    );
}