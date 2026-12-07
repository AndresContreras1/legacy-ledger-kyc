import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { HOME_DOMAIN, NETWORK, PORT, PUBLIC_URL, ROOT, requireState } from './config.mjs';
import { accountUrl } from './stellar.mjs';
import { stellarToml } from './toml.mjs';

const state = requireState();

const PUBLIC_DIR = join(ROOT, 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

// SEP-1, SEP-10 and SEP-12 must be callable from any wallet's origin.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS',
};

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { ...CORS, 'content-type': type, 'cache-control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

async function serveFile(res, file) {
  const path = normalize(join(PUBLIC_DIR, file));
  if (!path.startsWith(PUBLIC_DIR + sep)) return send(res, 404, { error: 'No encontrado' });
  try {
    const body = await readFile(path);
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    send(res, 404, { error: 'No encontrado' });
  }
}

const routes = [
  ['GET', /^\/\.well-known\/stellar\.toml$/, () => ({
    raw: stellarToml({ signingKey: state.verifier.publicKey }),
    type: 'text/plain; charset=utf-8',
  })],

  ['GET', /^\/api\/info$/, () => ({
    network: 'testnet',
    networkPassphrase: NETWORK.passphrase,
    homeDomain: HOME_DOMAIN,
    verifier: state.verifier.publicKey,
    verifierUrl: accountUrl(state.verifier.publicKey),
    stellarToml: `${PUBLIC_URL}/.well-known/stellar.toml`,
  })],
];

const server = createServer(async (req, res) => {
  const url = new URL(req.url, PUBLIC_URL);
  try {
    if (req.method === 'OPTIONS') return send(res, 204, '', 'text/plain');
    if (req.method === 'GET' && url.pathname.startsWith('/assets/')) {
      return await serveFile(res, url.pathname.slice(1));
    }
    for (const [method, re, handler] of routes) {
      const m = url.pathname.match(re);
      if (!m || req.method !== method) continue;
      const out = await handler(req, m, url);
      if (out?.file) return await serveFile(res, out.file);
      if (out?.raw !== undefined) return send(res, 200, out.raw, out.type);
      return send(res, 200, out);
    }
    send(res, 404, { error: 'No encontrado' });
  } catch (err) {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    send(res, status, { error: status >= 500 ? 'Error interno, intenta de nuevo' : err.message });
  }
});

server.listen(PORT, () => {
  console.log(`KYC/KYB listo en ${PUBLIC_URL}`);
  console.log(`  stellar.toml: ${PUBLIC_URL}/.well-known/stellar.toml`);
  console.log(`  Cuenta verificadora: ${accountUrl(state.verifier.publicKey)}`);
});
