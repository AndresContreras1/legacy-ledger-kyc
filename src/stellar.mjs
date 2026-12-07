// Everything that touches the Stellar network lives here.
import { Horizon } from '@stellar/stellar-sdk';
import { NETWORK } from './config.mjs';

export const horizon = new Horizon.Server(NETWORK.horizonUrl);

export const accountUrl = (id) => `${NETWORK.explorer}/account/${id}`;
export const txUrl = (hash) => `${NETWORK.explorer}/tx/${hash}`;

/** Funds a testnet account; an account that already exists is not an error. */
export async function friendbot(publicKey) {
  const res = await fetch(`${NETWORK.friendbotUrl}?addr=${encodeURIComponent(publicKey)}`);
  if (res.ok) return;
  const body = await res.text();
  if (!body.includes('createAccountAlreadyExist')) {
    throw new Error(`Friendbot ${res.status}: ${body.slice(0, 200)}`);
  }
}

export async function xlmBalance(publicKey) {
  const account = await horizon.loadAccount(publicKey);
  return account.balances.find((b) => b.asset_type === 'native')?.balance ?? '0';
}
