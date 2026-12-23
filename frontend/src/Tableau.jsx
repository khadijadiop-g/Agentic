export default function Tableau({ titre, colonnes, lignes }) {
    return (
        <section className="tableau">
            <h2>{titre}</h2>
            <table>
                <thead>
                    <tr>{colonnes.map((c) => <th key={c}>{c}</th>)}</tr>
                </thead>
                <tbody>
                    {lignes.map((ligne, i) => (
                        <tr key={i}>{ligne.map((valeur, j) => <td key={j}>{valeur}</td>)}</tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}