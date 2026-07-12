# @w3bsauce/core

Framework-agnostic reactive web3 core powered by viem and RxJS.

## Usage

```ts
import { createW3bStore, w3bStore } from '@w3bsauce/core'

const store = createW3bStore({
  chains: [mainnet, base],
  persistConnection: true,
})

store.subscribe((state) => console.log(state))
await store.connect(connector)
```

## API

- `createW3bStore(config?)` — create an isolated store
- `w3bStore` — default singleton
- `store.connect(connector)` / `store.disconnect()` / `store.switchChain(id)`
- `store.observables` — RxJS streams
- `store.getState()` / `store.subscribe()` — framework-agnostic snapshots
