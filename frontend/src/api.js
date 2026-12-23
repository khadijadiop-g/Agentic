export async function api(chemin, userId, body) {
    const reponse = await fetch(`http://localhost:3001/api${chemin}`, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-user-id': userId, 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
    });
    const data = await reponse.json();
    if (!reponse.ok) throw new Error(`${reponse.status} : ${data.message}`);
    return data;
}