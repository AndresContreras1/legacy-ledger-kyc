// SEP-1 stellar.toml: how wallets discover the SEP-10 and SEP-12 endpoints
// and the key that signs SEP-10 challenges.
import { NETWORK, ORG, PUBLIC_URL } from './config.mjs';

const str = (v) => `"${String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;

export function stellarToml({ signingKey, publicUrl = PUBLIC_URL, org = ORG }) {
  return [
    `VERSION=${str('2.7.0')}`,
    `NETWORK_PASSPHRASE=${str(NETWORK.passphrase)}`,
    `SIGNING_KEY=${str(signingKey)}`,
    `WEB_AUTH_ENDPOINT=${str(`${publicUrl}/auth`)}`,
    `KYC_SERVER=${str(`${publicUrl}/kyc`)}`,
    `ACCOUNTS=[${str(signingKey)}]`,
    '',
    '[DOCUMENTATION]',
    `ORG_NAME=${str(org.name)}`,
    `ORG_URL=${str(publicUrl)}`,
    `ORG_DESCRIPTION=${str(org.description)}`,
    '',
  ].join('\n');
}
