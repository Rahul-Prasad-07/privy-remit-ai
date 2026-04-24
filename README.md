# PrivyRemit AI

PrivyRemit AI is a production-oriented privacy payment stack on Solana using Umbra.
It provides a reusable plugin (`@privy-remit/privy-agent-plugin`) plus a web app and CLI runner.

## What it does

- Confidential transfers on Solana via Umbra.
- Claimable payment links.
- Recurring private payment schedules.
- Private balance retrieval for the configured signer wallet.
- Viewing-key export for compliance and tax workflows.

## Monorepo structure

```text
privy-remit-ai/
├── apps/
│   ├── web/
│   └── agent/
├── packages/
│   └── privy-agent-plugin/
├── .env.example
├── package.json
└── turbo.json
```

## Required environment

Copy `.env.example` to `.env` and set at minimum:

- `UMBRA_PRIVATE_KEY_JSON` - signer private key bytes JSON array.
- `UMBRA_SENDER_WALLET` - signer wallet address used by APIs.
- `NEXT_PUBLIC_SENDER_WALLET` - wallet displayed by web dashboard/tax pages.

Recommended network config:

- `SOLANA_NETWORK=devnet` or `mainnet-beta`
- `SOLANA_RPC_URL`
- `SOLANA_RPC_WS_URL`
- `UMBRA_INDEXER_URL`
- `UMBRA_RELAYER_URL`

## Run

```bash
cd /Users/kyto/4/hack
npm install
cp .env.example .env

npm run dev -w apps/web
```

CLI usage:

```bash
npm run dev -w apps/agent -- "Show private balance for <wallet_address>"
```

## Validate

```bash
npm run test
npm run typecheck
npm run build
```

## Umbra references

- Devnet program: `DSuKkyqGVGgo4QtPABfxKJKygUDACbUhirnuv63mEpAJ`
- Mainnet program: `UMBRAD2ishebJTcgCLkTkNUx1v3GyoAgpTRPeWoLykh`
- Devnet indexer: `https://utxo-indexer.api-devnet.umbraprivacy.com`
- Mainnet indexer: `https://utxo-indexer.api.umbraprivacy.com`
- Devnet relayer: `https://relayer.api-devnet.umbraprivacy.com`
- Mainnet relayer: `https://relayer.api.umbraprivacy.com`
