if (!process.env.JWT_SECRET || !process.env.DEMO_PASSWORD) {
    console.error('JWT_SECRET et DEMO_PASSWORD sont obligatoires (fichier .env).');
    process.exit(1);
}
const { app } = await import('./app.js');

app.listen(3001, () => console.log('API sur http://localhost:3001'));