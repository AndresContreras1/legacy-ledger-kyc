// One-time testnet setup: the verifier account that signs SEP-10 challenges and
// writes attestations, plus the server's JWT and encryption keys.
import { randomBytes } from 'node:crypto';
import { Keypair } from '@stellar/stellar-sdk';
import { loadState, saveState, STATE_FILE } from '../src/config.mjs';
import { accountUrl, friendbot, xlmBalance } from '../src/stellar.mjs';

const force = process.argv.includes('--force');
const existing = loadState();
if (existing && !force) {
  console.log(`Ya existe ${STATE_FILE}. Cuenta verificadora: ${existing.verifier.publicKey}`);
  console.log('Usa --force para crear una nueva.');
  process.exit(0);
}

const verifier = Keypair.random();

console.log('1/2 Fondeando la cuenta verificadora con Friendbot…');
await friendbot(verifier.publicKey());

console.log('2/2 Generando las llaves del servidor…');
saveState({
  network: 'testnet',
  createdAt: new Date().toISOString(),
  verifier: { publicKey: verifier.publicKey(), secret: verifier.secret() },
  // HS256 secret for SEP-10 JWTs and AES-256-GCM key for personal data at rest.
  jwtSecret: randomBytes(32).toString('hex'),
  vaultKey: randomBytes(32).toString('hex'),
});

console.log('Listo.');
console.log(`  Cuenta verificadora: ${accountUrl(verifier.publicKey())} (${await xlmBalance(verifier.publicKey())} XLM)`);
console.log(`  Estado guardado en ${STATE_FILE} (contiene llaves de testnet, no se sube al repo).`);
