# W3b Sauce

**A lightweight, viem-native web3 connector toolkit for the 2026 ecosystem.**

Connect wallets, manage chain state, authenticate with SIWE, and ship account-abstraction features — with a framework-agnostic reactive core and thin adapters for React, Vue, and Solid.

```bash
yarn add @w3bsauce/core @w3bsauce/react @w3bsauce/metamask
```

---

## Why W3b Sauce?

Most wallet libraries lock you into one framework and one reactive model. W3b Sauce is built differently:

| | W3b Sauce | Typical alternatives |
|---|---|---|
| **Core** | Framework-agnostic store — use anywhere | React-only context |
| **Ethereum lib** | viem-native (TypeScript-first) | ethers v5 legacy or mixed |
| **Reactivity** | `subscribe()`/`getState()` **and** RxJS observables | One pattern only |
| **Multi-wallet** | EIP-6963 discovery — every installed wallet | `window.ethereum` race |
| **Account abstraction** | EIP-5792 batch calls with EOA fallback, ERC-4337, EIP-7702 | Often missing or bolted on |
| **Auth** | SIWE via `viem/siwe` with session persistence | Separate library |
| **Migration** | Bidirectional wagmi connector adapter | All-or-nothing rewrite |

**Install only what you need.** Core, connectors, and feature packages (`siwe`, `aa`, `embedded`) are separate — no UI kit bloat, no forced dependencies.

---

## Architecture

```mermaid
flowchart TB
  subgraph apps [Your App]
    React[React hooks]
    Vue[Vue composables]
    Solid[Solid signals]
    Vanilla[Vanilla JS]
  end

  subgraph core ["@w3bsauce/core"]
    Store[W3bStore]
    Obs[RxJS Observables]
    Sub[subscribe / getState]
  end

  subgraph connectors [Connectors]
    Injected[EIP-6963 Injected]
    MM[MetaMask]
    WC[WalletConnect v2]
    CB[Coinbase Wallet]
    Safe[Safe Apps]
    BA[Base Account]
    Privy[Privy]
    Emb[Embedded / Passkey]
  end

  subgraph features [Feature Packages]
    SIWE[SIWE auth]
    AA[EIP-5792 / ERC-4337]
    Wagmi[wagmi interop]
  end

  React --> Store
  Vue --> Store
  Solid --> Store
  Vanilla --> Store
  Store --> Obs
  Store --> Sub
  Store --> connectors
  Store --> features
```

Every framework adapter is a thin wrapper over the same `W3bStore`. Wallet logic lives in connectors; auth and AA live in optional packages.

---

## Quick Start

### React

```tsx
// app/providers.tsx
import { W3bProvider } from '@w3bsauce/react'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <W3bProvider config={{ persistConnection: true }}>
      {children}
    </W3bProvider>
  )
}
```

```tsx
// components/WalletButton.tsx
import { useAccount, useConnect, useDisconnect } from '@w3bsauce/react'
import { discoverInjectedConnectors } from '@w3bsauce/injected'
import { metaMask } from '@w3bsauce/metamask'
import { useEffect, useState } from 'react'

export function WalletButton() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()
  const [wallets, setWallets] = useState([])

  useEffect(() => {
    discoverInjectedConnectors().then(setWallets)
  }, [])

  if (isConnected) {
    return (
      <div>
        <p>{address}</p>
        <button onClick={() => disconnect()}>Disconnect</button>
      </div>
    )
  }

  return (
    <div>
      {wallets.map((w) => (
        <button key={w.id} onClick={() => connect(w)}>{w.name}</button>
      ))}
      <button onClick={() => connect(metaMask())}>MetaMask</button>
    </div>
  )
}
```

### Vanilla JavaScript

No framework required — subscribe to state changes directly:

```ts
import { w3bStore } from '@w3bsauce/core'
import { metaMask } from '@w3bsauce/metamask'

w3bStore.subscribe((state) => {
  console.log(state.status, state.address, state.chainId)
})

await w3bStore.connect(metaMask())
```

### Vue

```ts
import { provideW3b, useAccount, useConnect } from '@w3bsauce/vue'

// In your app setup
provideW3b({ config: { persistConnection: true } })

// In a component
const account = useAccount()
const { connect } = useConnect()
```

### Solid

```tsx
import { W3bProvider, useAccount, useConnect } from '@w3bsauce/solid'

function App() {
  return (
    <W3bProvider config={{ persistConnection: true }}>
      <WalletButton />
    </W3bProvider>
  )
}
```

---

## Unique Features

### EIP-6963 Multi-Wallet Discovery

Stop fighting the `window.ethereum` injection race. W3b Sauce discovers **every** installed browser wallet via [EIP-6963](https://eips.ethereum.org/EIPS/eip-6963) and builds a connector per wallet — with icons, names, and stable `rdns` IDs.

```ts
import { discoverInjectedConnectors } from '@w3bsauce/injected'

const wallets = await discoverInjectedConnectors()
// [{ id: 'io.metamask', name: 'MetaMask', icon: '...' }, ...]
```

Falls back to legacy `window.ethereum` when no wallets announce themselves.

### Dual Reactive Model

Use whichever pattern fits your stack:

```ts
// wagmi-style snapshots (works in any framework)
store.subscribe((state) => { /* ... */ })
const snapshot = store.getState()

// RxJS streams (fine-grained, composable)
store.observables.address.subscribe(console.log)
store.observables.walletClient.subscribe((client) => { /* sign tx */ })
store.observables.error.subscribe(console.error)
```

React hooks like `useWalletClient()` are powered by the observable layer under the hood.

### Account Abstraction (EIP-5792)

Batch multiple calls in a single wallet prompt. Automatically falls back to sequential transactions when the wallet doesn't support `wallet_sendCalls`.

```ts
import { sendCallsWithFallback, getCapabilities } from '@w3bsauce/aa'

const caps = await getCapabilities(provider)
const result = await sendCallsWithFallback(walletClient, provider, [
  { to: '0x...', data: '0x...' },
  { to: '0x...', data: '0x...' },
])
// result.mode === 'batch' | 'sequential'
```

Also includes ERC-4337 user operation helpers and EIP-7702 smart-EOA detection. React hooks: `useSendCalls`, `useCapabilities`.

### Sign-In with Ethereum

Full SIWE flow built on `viem/siwe` — message creation, signing, server verification, and local session persistence.

```ts
import { signInWithEthereum } from '@w3bsauce/siwe'

const session = await signInWithEthereum(walletClient, {
  domain: 'myapp.com',
  uri: 'https://myapp.com',
  statement: 'Sign in to MyApp',
  verifyUrl: '/api/siwe/verify',  // optional server check
})
```

React hook: `useSiwe(config)` — see `examples/react-app` for a full client + API route demo.

### Embedded & Passkey Wallets

First-party Privy connector with React helpers, plus a generic adapter for Web3Auth, Magic, and others:

```ts
import { privy } from '@w3bsauce/privy'
import { createPrivyAdapter } from '@w3bsauce/privy/react'
import { usePrivy, useWallets } from '@privy-io/react-auth'

const privyState = usePrivy()
const { wallets } = useWallets()
const connector = privy(createPrivyAdapter(privyState, wallets))
await store.connect(connector)
```

For other embedded providers, use the generic wrapper:

```ts
import { createEmbeddedConnector } from '@w3bsauce/embedded'

const connector = createEmbeddedConnector(myWeb3AuthProvider)
await store.connect(connector)
```

Includes a WebAuthn/passkey reference connector for prototyping (`createPasskeyConnector`).

### wagmi Interop

Migrate incrementally — wrap existing wagmi connectors or expose w3bsauce connectors to wagmi:

```ts
import { fromWagmiConnector, toWagmiConnector } from '@w3bsauce/wagmi'

// Use a wagmi connector inside w3bsauce
const connector = fromWagmiConnector(wagmiMetaMaskConnector)
await w3bStore.connect(connector)

// Or expose w3bsauce connectors to wagmi's createConfig
const wagmiConnectors = w3bConnectorsToWagmi([metaMask(), coinbaseWallet()])
```

---

## Packages

| Package | Install when you need… |
|---------|------------------------|
| `@w3bsauce/core` | The reactive store, chain registry, EIP-1193 helpers |
| `@w3bsauce/react` | React `W3bProvider` + hooks |
| `@w3bsauce/vue` | Vue `provideW3b` + composables |
| `@w3bsauce/solid` | Solid `W3bProvider` + signals |
| `@w3bsauce/siwe` | SIWE sign-in, verification, session storage |
| `@w3bsauce/aa` | EIP-5792 batch calls, ERC-4337, EIP-7702 |
| `@w3bsauce/embedded` | Embedded/social wallet adapter + passkey reference |
| `@w3bsauce/wagmi` | Bidirectional wagmi ↔ w3bsauce connector bridge |

## Connectors

| Connector | Description |
|-----------|-------------|
| `@w3bsauce/injected` | EIP-6963 multi-wallet discovery + legacy fallback |
| `@w3bsauce/metamask` | MetaMask preset (targets `io.metamask` rdns) |
| `@w3bsauce/walletconnect` | WalletConnect v2 / Reown |
| `@w3bsauce/coinbase` | Coinbase Wallet SDK |
| `@w3bsauce/safe` | Safe Apps SDK (for dApps running inside Safe) |
| `@w3bsauce/base-account` | Base Account smart wallet SDK |
| `@w3bsauce/privy` | Privy embedded wallet (adapter + React helpers) |

All connectors implement the same `W3bConnector` interface:

```ts
interface W3bConnector {
  id: string
  name: string
  icon?: string
  getProvider(): Promise<EIP1193Provider>
  connect(options?: ConnectOptions): Promise<ConnectResult>
  disconnect(): Promise<void>
  switchChain?(chainId: number): Promise<void>
  isAvailable?(): boolean | Promise<boolean>
}
```

Write your own connector by implementing this interface — no inheritance required.

---

## Configuration

```ts
import { createW3bStore } from '@w3bsauce/core'
import { mainnet, base } from 'viem/chains'

const store = createW3bStore({
  chains: [mainnet, base],
  defaultChainId: mainnet.id,
  persistConnection: true,       // remember last wallet in localStorage
  autoConnect: false,            // reconnect on page load
  showDiagnostics: true,         // emit debug messages to observables.diagnostics
  reloadOnNetworkChange: false,    // reload page when user switches network
  rpcUrls: { [base.id]: 'https://...' },
  storageKey: 'myapp.connection',
})
```

---

## Examples

| Example | What it demonstrates |
|---------|---------------------|
| [`examples/react-app`](examples/react-app) | Next.js app — EIP-6963 wallet picker, chain switching, SIWE auth, EIP-5792 batch demo |
| [`examples/simple-web`](examples/simple-web) | Vanilla JS — subscribe to store, discover wallets, connect/disconnect |
| [`examples/svelte-app`](examples/svelte-app) | SvelteKit integration |

Run the React demo:

```bash
yarn install
yarn build
cd examples/react-app
# Set NEXT_PUBLIC_WC_PROJECT_ID in .env.local (get one at cloud.reown.com)
yarn dev
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_WC_PROJECT_ID` | WalletConnect / Reown project ID ([cloud.reown.com](https://cloud.reown.com)) |

---

## Development

```bash
yarn install        # Install all workspace dependencies
yarn build          # Build all @w3bsauce/* packages
yarn dev            # Watch mode (all packages)
yarn test           # Run vitest
```

Monorepo layout:

```
packages/       # Core + framework adapters + feature packages
connectors/     # Wallet connector implementations
examples/       # Runnable demo apps
```

---

## License

MIT
