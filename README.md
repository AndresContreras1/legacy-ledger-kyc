# Legacy Ledger KYC/KYB

**¿Cómo sabe una fundación quién le dona, y cómo sabe quien dona que la fundación es real?** Este servicio verifica la identidad de quien dona (KYC) y de la fundación que recibe (KYB) con los estándares de Stellar: SEP-10 para iniciar sesión con una cuenta Stellar y SEP-12 para enviar y consultar la información de verificación. El resultado queda atestado en Stellar sin publicar datos personales.

Proyecto para el bounty **KYC/KYB** del hackathon Legacy Ledger (Truway × Comunidad JaveBlockchain, Stellar).

## Estado

| Pieza | Estado |
|---|---|
| Cuenta verificadora en testnet y llaves del servidor | ✅ |
| `stellar.toml` (SEP-1) con `WEB_AUTH_ENDPOINT`, `KYC_SERVER` y `SIGNING_KEY` | ✅ |
| SEP-10: autenticación con una cuenta Stellar | En curso |
| SEP-12: KYC del donante y KYB de la fundación | Pendiente |
| Revisión, atestación en Stellar y verificación pública | Pendiente |

## Probarlo

Necesitas Node.js 20 o superior.

```bash
git clone https://github.com/AndresContreras1/legacy-ledger-kyc
cd legacy-ledger-kyc
npm install
npm run setup     # crea y fondea la cuenta verificadora en testnet
npm start         # http://localhost:3100
npm test
```

- `http://localhost:3100/.well-known/stellar.toml`: descubrimiento de endpoints (SEP-1).
- `http://localhost:3100/api/info`: red, dominio y cuenta verificadora.

`npm run setup` guarda en `data/state.json` la llave de la cuenta verificadora, el secreto de los JWT y la llave de cifrado de los datos personales. Esa carpeta no se sube al repo.

Variables opcionales: `PORT` (3100), `PUBLIC_URL`, `ORG_NAME`, `HORIZON_URL`.

## Estructura

```
src/
  server.mjs   API HTTP (sin framework)
  toml.mjs     stellar.toml (SEP-1)
  stellar.mjs  red Stellar: Friendbot y Horizon
  config.mjs   red, rutas y estado
scripts/
  setup.mjs    cuenta verificadora y llaves del servidor
test/          pruebas unitarias (node:test)
```

## Licencia

Apache-2.0
