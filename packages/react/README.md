# @w3bsauce/react

React provider and hooks for W3b Sauce. A thin adapter over `@w3bsauce/core` — all wallet logic lives in the core store.

## Install

```bash
yarn add @w3bsauce/react @w3bsauce/core viem
```

You'll also need at least one connector:

```bash
yarn add @w3bsauce/metamask @w3bsauce/injected
```

## Setup

Wrap your app once, near the root:

```tsx
'use client'

import { W3bProvider } from '@w3bsauce/react'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <W3bProvider config={{ persistConnection: true }}>
      {children}
    </W3bProvider>
  )
}
```

### With custom store or connectors

```tsx
import { createW3bStore } from '@w3bsauce/core'
import { metaMask } from '@w3bsauce/metamask'
import { coinbaseWallet } from '@w3bsauce/coinbase'

const store = createW3bStore({ chains: [mainnet, base] })

<W3bProvider store={store} connectors={[metaMask(), coinbaseWallet({ appName: 'MyApp' })]}>
  {children}
</W3bProvider>
```

## Hooks

### Connection

| Hook | Returns |
|------|---------|
| `useAccount()` | `{ address, accounts, isConnected, isConnecting, isDisconnected, status, connector }` |
| `useConnect()` | `{ connect, isPending, error }` |
| `useDisconnect()` | `{ disconnect, isPending }` |
| `useConnectors()` | Registered `W3bConnector[]` |

```tsx
import { useAccount, useConnect } from '@w3bsauce/react'
import { metaMask } from '@w3bsauce/metamask'

function ConnectButton() {
  const { address, isConnected } = useAccount()
  const { connect, isPending } = useConnect()

  if (isConnected) return <p>{address}</p>
  return (
    <button onClick={() => connect(metaMask())} disabled={isPending}>
      {isPending ? 'Connecting...' : 'Connect'}
    </button>
  )
}
```

### Chain

| Hook | Returns |
|------|---------|
| `useChainId()` | Current chain ID (`number \| undefined`) |
| `useSwitchChain()` | `{ switchChain, isPending, error }` |

```tsx
import { useChainId, useSwitchChain } from '@w3bsauce/react'
import { base } from 'viem/chains'

function ChainSwitcher() {
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()

  return (
    <button
      onClick={() => switchChain(base.id)}
      disabled={chainId === base.id}
    >
      Switch to Base
    </button>
  )
}
```

### viem Clients

| Hook | Returns |
|------|---------|
| `useWalletClient()` | `WalletClient \| undefined` (reactive, from connected wallet) |
| `usePublicClient()` | `PublicClient \| undefined` (reactive, for current chain) |

These are powered by RxJS observables — they update automatically when the wallet or chain changes.

```tsx
import { useWalletClient } from '@w3bsauce/react'

function SignButton() {
  const walletClient = useWalletClient()

  async function handleSign() {
    if (!walletClient?.account) return
    await walletClient.signMessage({ account: walletClient.account, message: 'Hello' })
  }

  return <button onClick={handleSign} disabled={!walletClient}>Sign</button>
}
```

### Store Access

| Hook | Returns |
|------|---------|
| `useW3b()` | `{ store, state, ...state }` — full store + current snapshot |
| `useObservable(observable, initial?)` | Subscribe to any RxJS observable |

```tsx
import { useW3b, useObservable } from '@w3bsauce/react'

function Diagnostics() {
  const { store } = useW3b()
  const diagnostics = useObservable(store.observables.diagnostics)
  return diagnostics ? <pre>{diagnostics}</pre> : null
}
```

## EIP-6963 Wallet Picker

Discover all installed wallets and let the user choose:

```tsx
import { useEffect, useState } from 'react'
import { useConnect } from '@w3bsauce/react'
import { discoverInjectedConnectors } from '@w3bsauce/injected'
import type { W3bConnector } from '@w3bsauce/core'

function WalletPicker() {
  const { connect } = useConnect()
  const [wallets, setWallets] = useState<W3bConnector[]>([])

  useEffect(() => {
    discoverInjectedConnectors().then(setWallets)
  }, [])

  return (
    <div>
      {wallets.map((w) => (
        <button key={w.id} onClick={() => connect(w)}>
          {w.icon && <img src={w.icon} alt={w.name} width={24} />}
          {w.name}
        </button>
      ))}
    </div>
  )
}
```

## Related Packages

- `@w3bsauce/siwe/react` — `useSiwe()` for Sign-In with Ethereum
- `@w3bsauce/aa/react` — `useSendCalls()`, `useCapabilities()` for EIP-5792

See [`examples/react-app`](../../examples/react-app) for a complete demo with SIWE and account abstraction.
