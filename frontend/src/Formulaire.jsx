import { useState } from 'react';
import { api } from './api.js';

const VIDE = { membre: '', montant: '', referenceRecu: '', libelle: '' };

export default function Formulaire({ userId, membres, onAjout }) {
    const [form, setForm] = useState(VIDE);
    const [message, setMessage] = useState(null);
    const [envoi, setEnvoi] = useState(false);

    const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    async function soumettre(e) {
        e.preventDefault();
        setEnvoi(true);
        try {
            await api('/cotisations', userId, { ...form, montant: Number(form.montant) });
            setMessage({ type: 'succes', texte: 'Cotisation enregistrée.' });
            setForm(VIDE);
            await onAjout();
        } catch (err) {
            setMessage({ type: 'erreur', texte: err.message });
        }
        setEnvoi(false);
    }

    return (
        <form onSubmit={soumettre} noValidate>
            <h2>Nouvelle cotisation</h2>
            <select name="membre" value={form.membre} onChange={changer}>
                <option value="">Choisir une membre</option>
                {membres.map((m) => <option key={m.id}>{m.nom}</option>)}
            </select>
            <input name="montant" type="number" placeholder="Montant (FCFA)" value={form.montant} onChange={changer} />
            <input name="referenceRecu" placeholder="Référence (REC-2026-003)" value={form.referenceRecu} onChange={changer} />
            <input name="libelle" placeholder="Libellé (facultatif)" value={form.libelle} onChange={changer} />
            <button disabled={envoi}>Enregistrer</button>
            {message && <p className={message.type}>{message.texte}</p>}
        </form>
    );
}