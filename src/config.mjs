import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Networks } from '@stellar/stellar-sdk';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = process.env.DATA_DIR || resolve(ROOT, 'data');
export const STATE_FILE = resolve(DATA_DIR, 'state.json');
export const DB_FILE = resolve(DATA_DIR, 'db.json');
export const PORT = Number(process.env.PORT || 3100);
export const PUBLIC_URL = (process.env.PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

/** Domain the SEP-10 challenge is issued for (host of PUBLIC_URL, port included). */
export const HOME_DOMAIN = new URL(PUBLIC_URL).host;

export const NETWORK = {
  passphrase: Networks.TESTNET,
  horizonUrl: process.env.HORIZON_URL || 'https://horizon-testnet.stellar.org',
  friendbotUrl: 'https://friendbot.stellar.org',
  explorer: 'https://stellar.expert/explorer/testnet',
};

export const ORG = {
  name: process.env.ORG_NAME || 'Legacy Ledger KYC',
  description: 'Verificación de identidad de donantes (KYC) y fundaciones (KYB) sobre Stellar.',
};

export function loadState() {
  if (!existsSync(STATE_FILE)) return null;
  return JSON.parse(readFileSync(STATE_FILE, 'utf8'));
}

// The state holds testnet secrets (verifier key, JWT and encryption keys): owner-only file.
export function saveState(state) {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + '\n', { mode: 0o600 });
}

export function requireState() {
  const s = loadState();
  if (!s) {
    console.error('Falta data/state.json. Corre primero: npm run setup');
    process.exit(1);
  }
  return s;
}
