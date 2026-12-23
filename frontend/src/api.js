export async function api(chemin, { token, method = 'GET', body } = {}) {
    const reponse = await fetch(`http://localhost:3001/api${chemin}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
    });
    if (reponse.status === 204) return null;
    const data = await reponse.json();
    if (!reponse.ok) {
        throw Object.assign(new Error(`${reponse.status} : ${data.message}`), { status: reponse.status });
    }
    return data;
}