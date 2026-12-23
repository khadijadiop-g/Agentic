import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function hacher(motDePasse) {
    const sel = randomBytes(16).toString('hex');
    return `${sel}:${scryptSync(motDePasse, sel, 64).toString('hex')}`;
}

export function verifier(motDePasse, stocke) {
    const [sel, hash] = stocke.split(':');
    return timingSafeEqual(scryptSync(motDePasse, sel, 64), Buffer.from(hash, 'hex'));
}