import { useState } from 'react';
import { api } from './api.js';

const VIDE = { membre: '', montant: '', referenceRecu: '', libelle: '', statutPresence: 'PRESENT' };

export default function Formulaire({ token, membres, onAjout }) {
    const [form, setForm] = useState(VIDE);
    const [message, setMessage] = useState(null);
    const [envoi, setEnvoi] = useState(false);

    const changer = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    // Aperçu seulement : le serveur recalcule toujours le forfait
    const forfait = form.statutPresence === 'PRESENT' ? 100 : 300;

    async function soumettre(e) {
        e.preventDefault();
        setEnvoi(true);
        try {
            await api('/cotisations', { token, method: 'POST', body: { ...form, montant: Number(form.montant) } });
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
                {membres.filter((m) => m.active).map((m) => <option key={m.id}>{m.nom}</option>)}
            </select>
            <input name="montant" type="number" placeholder="Montant (FCFA)" value={form.montant} onChange={changer} />
            <input name="referenceRecu" placeholder="Référence (REC-2026-003)" value={form.referenceRecu} onChange={changer} />
            <input name="libelle" placeholder="Libellé (facultatif)" value={form.libelle} onChange={changer} />
            <select name="statutPresence" value={form.statutPresence} onChange={changer}>
                <option value="PRESENT">Présente (+100 FCFA)</option>
                <option value="ABSENT">Absente (+300 FCFA)</option>
            </select>
            <p>Total à encaisser : <strong>{(Number(form.montant) + forfait).toLocaleString('fr-FR')} FCFA</strong></p>
            <button disabled={envoi}>Enregistrer</button>
            {message && <p className={message.type}>{message.texte}</p>}
        </form>
    );
}