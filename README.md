
# W3b Sauce

**W3b Sauce** is a lightweight, reactive, framework-agnostic web3 connector toolkit built for the 2026 ecosystem. Connect wallets, manage chain state, authenticate with SIWE, and leverage account abstraction — all with a viem-native core and RxJS reactivity.

## Features

- **EIP-6963 multi-wallet discovery** — detect every installed browser wallet, not just `window.ethereum`
- **WalletConnect v2 / Reown** — mobile and desktop wallet support via project ID
- **viem-native** — modern TypeScript-first Ethereum library (replaces ethers v5)
- **Framework-agnostic reactive core** — RxJS observables + wagmi-style `subscribe()`/`getState()` API
- **React, Vue, Solid adapters** — hooks, composables, and signals
- **SIWE authentication** — Sign-In with Ethereum via `viem/siwe`
- **Account abstraction** — EIP-5792 batched calls, ERC-4337 user ops, EIP-7702 smart EOAs
- **Embedded wallets** — passkey/WebAuthn reference + adapter slot for Privy/Web3Auth
- **wagmi interop** — bidirectional connector adapter for incremental migration

## Packages

| Package | Description |
|---------|-------------|
| `@w3bsauce/core` | viem-native reactive store, chain registry, EIP-1193 helpers |
| `@w3bsauce/react` | React hooks: `useAccount`, `useConnect`, `useSwitchChain`, etc. |
| `@w3bsauce/vue` | Vue composables |
| `@w3bsauce/solid` | SolidJS primitives |
| `@w3bsauce/siwe` | SIWE message creation, signing, verification |
| `@w3bsauce/aa` | EIP-5792, ERC-4337, EIP-7702 helpers |
| `@w3bsauce/embedded` | Embedded/social wallet connectors |
| `@w3bsauce/wagmi` | wagmi ↔ w3bsauce connector interop |

## Connectors

| Connector | Description |
|-----------|-------------|
| `@w3bsauce/injected` | EIP-6963 multi-wallet discovery |
| `@w3bsauce/metamask` | MetaMask preset (via EIP-6963 rdns) |
| `@w3bsauce/walletconnect` | WalletConnect v2 |
| `@w3bsauce/coinbase` | Coinbase Wallet SDK |

## Quick Start

```bash
yarn install
yarn build
```

### React

```tsx
import { W3bProvider, useAccount, useConnect } from '@w3bsauce/react'
import { metaMask } from '@w3bsauce/metamask'
import { discoverInjectedConnectors } from '@w3bsauce/injected'

function App() {
  return (
    <W3bProvider config={{ persistConnection: true }}>
      <WalletButton />
    </W3bProvider>
  )
}

function WalletButton() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()

  if (isConnected) return <p>{address}</p>
  return <button onClick={() => connect(metaMask())}>Connect</button>
}
```

### Vanilla JS

```ts
import { w3bStore } from '@w3bsauce/core'
import { metaMask } from '@w3bsauce/metamask'

w3bStore.subscribe((state) => {
  console.log(state.address, state.chainId)
})

await w3bStore.connect(metaMask())
```

### SIWE

```ts
import { signInWithEthereum } from '@w3bsauce/siwe'

const session = await signInWithEthereum(walletClient, {
  domain: 'myapp.com',
  uri: 'https://myapp.com',
  statement: 'Sign in to MyApp',
})
```

### Account Abstraction (EIP-5792)

```ts
import { sendCallsWithFallback } from '@w3bsauce/aa'

const result = await sendCallsWithFallback(walletClient, provider, [
  { to: '0x...', data: '0x...' },
  { to: '0x...', data: '0x...' },
])
// Falls back to sequential txs if wallet doesn't support batching
```

## Examples

- `examples/react-app` — Next.js + EIP-6963 wallet picker + chain switching + SIWE + EIP-5792 batch demo
- `examples/simple-web` — Vanilla JavaScript
- `examples/svelte-app` — SvelteKit integration

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_WC_PROJECT_ID` | WalletConnect/Reown project ID (get one at [cloud.reown.com](https://cloud.reown.com)) |

## Development

```bash
yarn build          # Build all packages
yarn dev            # Watch mode
yarn test           # Run vitest
```

## License

MIT
