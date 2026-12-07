import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Keypair, Networks } from '@stellar/stellar-sdk';
import { stellarToml } from '../src/toml.mjs';

const signingKey = Keypair.random().publicKey();
const toml = stellarToml({ signingKey, publicUrl: 'https://kyc.example.org' });
const value = (key) => toml.match(new RegExp(`^${key}="(.*)"$`, 'm'))?.[1];

test('stellar.toml publishes the SEP-10 and SEP-12 endpoints', () => {
  assert.equal(value('WEB_AUTH_ENDPOINT'), 'https://kyc.example.org/auth');
  assert.equal(value('KYC_SERVER'), 'https://kyc.example.org/kyc');
});

test('stellar.toml names the testnet and the challenge signing key', () => {
  assert.equal(value('NETWORK_PASSPHRASE'), Networks.TESTNET);
  assert.equal(value('SIGNING_KEY'), signingKey);
});

test('stellar.toml escapes quotes in organization fields', () => {
  const t = stellarToml({ signingKey, publicUrl: 'https://x.org', org: { name: 'Fundación "Semillas"', description: 'a\\b' } });
  assert.match(t, /^ORG_NAME="Fundación \\"Semillas\\""$/m);
  assert.match(t, /^ORG_DESCRIPTION="a\\\\b"$/m);
});
