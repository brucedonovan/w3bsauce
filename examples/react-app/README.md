# w3bsauce React Demo

A Next.js app demonstrating W3b Sauce features end-to-end.

## What this demo shows

- **EIP-6963 wallet discovery** — lists every installed browser wallet with icons
- **Static connectors** — MetaMask, WalletConnect, Coinbase Wallet, Base Account, Safe (when in Safe App)
- **Chain switching** — mainnet, sepolia, base
- **SIWE authentication** — sign-in flow with server verification at `/api/siwe/verify`
- **EIP-5792 batch calls** — `wallet_sendCalls` with sequential fallback

## Run locally

```bash
# From repo root
yarn install
yarn build

# Start the demo
cd examples/react-app
cp .env.example .env.local   # if present, or create .env.local
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_WC_PROJECT_ID` | For WalletConnect | Get a project ID at [cloud.reown.com](https://cloud.reown.com) |

Without a WalletConnect project ID, MetaMask, EIP-6963 discovered wallets, and Coinbase Wallet still work.

## Key files

| File | Purpose |
|------|---------|
| `src/app/providers.tsx` | `<W3bProvider>` setup |
| `src/app/page.tsx` | Wallet picker, chain switcher, SIWE + AA panels |
| `src/app/api/siwe/verify/route.ts` | Server-side SIWE signature verification |
