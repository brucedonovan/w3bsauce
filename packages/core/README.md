# @w3bsauce/core

Framework-agnostic reactive web3 core powered by **viem** and **RxJS**.

This is the heart of W3b Sauce — a `W3bStore` that manages wallet connections, chain state, and viem clients. Framework packages (`@w3bsauce/react`, `vue`, `solid`) are thin wrappers over this store.

## Install

```bash
yarn add @w3bsauce/core viem
```

## Quick Start

```ts
import { createW3bStore } from '@w3bsauce/core'
import { mainnet, base } from 'viem/chains'
import { metaMask } from '@w3bsauce/metamask'

const store = createW3bStore({
  chains: [mainnet, base],
  persistConnection: true,
})

// Subscribe to state changes (works in any framework)
store.subscribe((state) => {
  console.log(state.status, state.address, state.chainId)
})

await store.connect(metaMask())
await store.switchChain(base.id)
await store.disconnect()
```

A default singleton is also exported:

```ts
import { w3bStore } from '@w3bsauce/core'
```

## Reactive API

W3b Sauce offers two consumption patterns — use whichever fits your stack.

### Snapshots (`subscribe` / `getState`)

wagmi-style API that works everywhere:

```ts
const state = store.getState()
// { status, accounts, address, chainId, connector, walletClient, publicClient, ... }

const unsub = store.subscribe((state) => {
  if (state.status === 'connected') {
    console.log(state.address, state.chainId)
  }
})
```

### RxJS Observables

Fine-grained streams for reactive pipelines:

```ts
store.observables.address.subscribe(console.log)
store.observables.chainId.subscribe(console.log)
store.observables.walletClient.subscribe((client) => {
  if (client) client.sendTransaction({ /* ... */ })
})
store.observables.error.subscribe(console.error)
store.observables.diagnostics.subscribe(console.log)  // when showDiagnostics: true
```

Available observables: `status`, `accounts`, `address`, `chainId`, `connector`, `connectorId`, `walletClient`, `publicClient`, `error`, `diagnostics`.

## Store Methods

| Method | Description |
|--------|-------------|
| `connect(connector, options?)` | Connect via a `W3bConnector` |
| `disconnect()` | Disconnect active wallet |
| `switchChain(chainId)` | Switch network (handles EIP-3085 add-chain on 4902) |
| `updateConfig(partial)` | Update runtime config |
| `registerConnectors(connectors)` | Register available connectors |
| `getConnectors()` | Get registered connectors |
| `getState()` | Current state snapshot |
| `subscribe(listener)` | Subscribe to state changes |

## Configuration

```ts
interface W3bConfig {
  chains: Chain[]                    // Supported chains (viem Chain objects)
  defaultChainId: number
  rpcUrls?: Record<number, string>   // Custom RPC overrides
  persistConnection: boolean         // Save last connector to localStorage
  autoConnect: boolean               // Reconnect on page load
  defaultConnector?: W3bConnector    // Connector for auto-connect
  showDiagnostics: boolean           // Emit debug messages
  reloadOnNetworkChange: boolean     // window.location.reload() on chain change
  inactiveConnectionListener: boolean
  storageKey: string                 // localStorage key for persistence
}
```

Default chains: mainnet, sepolia, base, arbitrum, optimism, polygon.

## Connector Interface

Every wallet adapter implements `W3bConnector`:

```ts
interface W3bConnector {
  id: string
  name: string
  icon?: string
  rdns?: string
  getProvider(): Promise<EIP1193Provider>
  connect(options?: ConnectOptions): Promise<ConnectResult>
  disconnect(): Promise<void>
  switchChain?(chainId: number): Promise<void>
  isAvailable?(): boolean | Promise<boolean>
}
```

## EIP-1193 Helpers

Low-level provider utilities exported for connector authors:

```ts
import {
  attachProviderListeners,
  connectAccounts,
  switchEthereumChain,
  addEthereumChain,
  requestAccounts,
  getChainId,
} from '@w3bsauce/core'
```

## Chain Registry

```ts
import { registerChains, getChain, getChains, createChainPublicClient } from '@w3bsauce/core'

registerChains([mainnet, base])
const chain = getChain(8453)
const client = createChainPublicClient(8453, 'https://...')
```

## Multiple Stores

Create isolated stores for testing or multi-wallet UIs:

```ts
const storeA = createW3bStore({ storageKey: 'wallet-a' })
const storeB = createW3bStore({ storageKey: 'wallet-b' })
```
