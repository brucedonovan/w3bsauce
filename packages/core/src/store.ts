import {
  BehaviorSubject,
  Subject,
  combineLatest,
  map,
  shareReplay,
  skipWhile,
  distinctUntilChanged,
} from 'rxjs'
import {
  createWalletClient,
  custom,
  type Address,
} from 'viem'

import { defaultConfig } from './config'
import { createChainPublicClient, registerChains } from './chains'
import {
  attachProviderListeners,
  switchEthereumChain,
  addEthereumChain,
} from './eip1193'
import type {
  W3bConfig,
  W3bConnector,
  W3bState,
  W3bStore,
  W3bObservables,
  W3bSubjects,
  W3bListener,
  ConnectOptions,
  ConnectResult,
  ConnectionStatus,
} from './types'
import type { EIP1193Provider } from './types/eip1193'

interface PersistedConnection {
  connectorId: string
}

function loadPersistedConnection(key: string): PersistedConnection | undefined {
  if (typeof localStorage === 'undefined') return undefined
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as PersistedConnection) : undefined
  } catch {
    return undefined
  }
}

function savePersistedConnection(key: string, connectorId: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(key, JSON.stringify({ connectorId }))
}

function clearPersistedConnection(key: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(key)
}

export function createW3bStore(initialConfig?: Partial<W3bConfig>): W3bStore {
  const config$ = new BehaviorSubject<W3bConfig>({ ...defaultConfig, ...initialConfig })

  if (initialConfig?.chains) {
    registerChains(initialConfig.chains)
  } else {
    registerChains(defaultConfig.chains)
  }

  const status$ = new BehaviorSubject<ConnectionStatus>('disconnected')
  const accounts$ = new BehaviorSubject<Address[]>([])
  const chainId$ = new BehaviorSubject<number | undefined>(undefined)
  const connector$ = new BehaviorSubject<W3bConnector | undefined>(undefined)
  const error$ = new Subject<Error>()
  const diagnostics$ = new Subject<string>()

  let registeredConnectors: W3bConnector[] = []
  let detachListeners: (() => void) | undefined
  let activeProvider: EIP1193Provider | undefined
  const listeners = new Set<W3bListener>()

  const address = accounts$.pipe(
    map((accs) => (accs.length > 0 ? accs[0] : undefined)),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  )

  const connectorId = connector$.pipe(
    map((c) => c?.id),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  )

  const walletClient = combineLatest([accounts$, chainId$]).pipe(
    map(([accs, cid]) => {
      if (!accs.length || !cid || !activeProvider) return undefined
      const chain = config$.value.chains.find((c) => c.id === cid)
      if (!chain) return undefined
      return createWalletClient({
        account: accs[0],
        chain,
        transport: custom(activeProvider),
      })
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  )

  const publicClient = combineLatest([chainId$, config$]).pipe(
    map(([cid, cfg]) => {
      if (!cid) return undefined
      return createChainPublicClient(cid, cfg.rpcUrls?.[cid])
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  )

  const diagnostics = combineLatest([diagnostics$, config$]).pipe(
    skipWhile(([, cfg]) => !cfg.showDiagnostics),
    map(([msg]) => msg),
    shareReplay({ bufferSize: 1, refCount: true }),
  )

  const observables: W3bObservables = {
    status: status$.pipe(shareReplay({ bufferSize: 1, refCount: true })),
    accounts: accounts$.pipe(shareReplay({ bufferSize: 1, refCount: true })),
    address,
    chainId: chainId$.pipe(shareReplay({ bufferSize: 1, refCount: true })),
    connector: connector$.pipe(shareReplay({ bufferSize: 1, refCount: true })),
    connectorId,
    walletClient,
    publicClient,
    error: error$.pipe(shareReplay({ bufferSize: 1, refCount: true })),
    diagnostics,
  }

  const subjects: W3bSubjects = {
    status$,
    accounts$,
    chainId$,
    connector$,
    error$,
    diagnostics$,
    config$,
  }

  let cachedState: W3bState = buildState()

  function buildState(): W3bState {
    return {
      status: status$.value,
      accounts: accounts$.value,
      address: accounts$.value[0],
      chainId: chainId$.value,
      connector: connector$.value,
      connectorId: connector$.value?.id,
      walletClient: undefined,
      publicClient: chainId$.value
        ? createChainPublicClient(chainId$.value, config$.value.rpcUrls?.[chainId$.value])
        : undefined,
      error: undefined,
      diagnostics: undefined,
    }
  }

  function notify(): void {
    cachedState = buildState()
    for (const listener of listeners) {
      listener(cachedState)
    }
  }

  status$.subscribe(() => notify())
  accounts$.subscribe(() => notify())
  chainId$.subscribe(() => notify())
  connector$.subscribe(() => notify())

  function log(msg: string): void {
    diagnostics$.next(msg)
  }

  function setupProviderListeners(provider: EIP1193Provider): void {
    detachListeners?.()
    detachListeners = attachProviderListeners(provider, {
      onAccountsChanged: (accs) => {
        accounts$.next(accs as Address[])
        if (accs.length === 0) {
          status$.next('disconnected')
          connector$.next(undefined)
        }
        log(`Account changed: ${accs.join(', ')}`)
      },
      onChainChanged: (cid) => {
        chainId$.next(cid)
        log(`Network changed: ${cid}`)
        if (config$.value.reloadOnNetworkChange && typeof window !== 'undefined') {
          window.location.reload()
        }
      },
      onConnect: (info) => log(`Connected: chain ${info.chainId}`),
      onDisconnect: (err) => {
        log(`Disconnected: ${err.message}`)
        status$.next('disconnected')
        connector$.next(undefined)
        accounts$.next([])
      },
      onMessage: (msg) => log(`Message: ${msg.type}`),
    })
  }

  async function connect(connector: W3bConnector, options?: ConnectOptions): Promise<ConnectResult> {
    status$.next('connecting')
    connector$.next(connector)
    log(`Connecting via ${connector.name}...`)

    try {
      const result = await connector.connect(options)
      const provider = await connector.getProvider()
      activeProvider = provider
      setupProviderListeners(provider)

      accounts$.next(result.accounts)
      chainId$.next(result.chainId)
      status$.next('connected')

      if (config$.value.persistConnection) {
        savePersistedConnection(config$.value.storageKey, connector.id)
      }

      log(`Connected: ${result.accounts[0]} on chain ${result.chainId}`)
      return result
    } catch (err) {
      status$.next('disconnected')
      connector$.next(undefined)
      const error = err instanceof Error ? err : new Error(String(err))
      error$.next(error)
      throw error
    }
  }

  async function disconnect(): Promise<void> {
    const conn = connector$.value
    if (conn) {
      await conn.disconnect()
    }
    detachListeners?.()
    activeProvider = undefined
    accounts$.next([])
    chainId$.next(undefined)
    connector$.next(undefined)
    status$.next('disconnected')
    clearPersistedConnection(config$.value.storageKey)
    log('Disconnected')
  }

  async function switchChain(targetChainId: number): Promise<void> {
    const conn = connector$.value
    if (!conn) throw new Error('No active connector')

    if (conn.switchChain) {
      await conn.switchChain(targetChainId)
    } else if (activeProvider) {
      const chain = config$.value.chains.find((c) => c.id === targetChainId)
      try {
        await switchEthereumChain(activeProvider, targetChainId)
      } catch (err: unknown) {
        const e = err as { code?: number }
        if (e.code === 4902 && chain) {
          await addEthereumChain(activeProvider, {
            chainId: chain.id,
            chainName: chain.name,
            rpcUrls: [chain.rpcUrls.default.http[0] as string],
            nativeCurrency: chain.nativeCurrency,
            blockExplorerUrls: chain.blockExplorers
              ? [chain.blockExplorers.default.url]
              : undefined,
          })
        } else {
          throw err
        }
      }
    }

    chainId$.next(targetChainId)
    log(`Switched to chain ${targetChainId}`)
  }

  function updateConfig(partial: Partial<W3bConfig>): void {
    const next = { ...config$.value, ...partial }
    if (partial.chains) registerChains(partial.chains)
    config$.next(next)
  }

  function registerConnectors(connectors: W3bConnector[]): void {
    registeredConnectors = connectors
  }

  function getConnectors(): W3bConnector[] {
    return registeredConnectors
  }

  function getState(): W3bState {
    return cachedState
  }

  function subscribe(listener: W3bListener) {
    listeners.add(listener)
    listener(getState())
    return () => listeners.delete(listener)
  }

  // Auto-connect on init
  const cfg = config$.value
  if (cfg.autoConnect && cfg.defaultConnector) {
    connect(cfg.defaultConnector).catch(() => undefined)
  } else if (cfg.autoConnect && cfg.persistConnection) {
    const persisted = loadPersistedConnection(cfg.storageKey)
    if (persisted) {
      status$.next('reconnecting')
    }
  }

  const store: W3bStore = {
    getState,
    subscribe,
    observables,
    connect,
    disconnect,
    switchChain,
    updateConfig,
    registerConnectors,
    getConnectors,
  }

  // Expose subjects for advanced use / backward compat
  Object.assign(store, { subjects, _subjects: subjects })

  return store
}

/** Default singleton store */
export const w3bStore = createW3bStore()

/** Internal subjects from default store (backward compat) */
export const _w3bSubjects = (w3bStore as W3bStore & { subjects: W3bSubjects }).subjects

/** Backward-compatible exports */
export const w3bObservables = w3bStore.observables
export const w3bFunctions = {
  connect: w3bStore.connect.bind(w3bStore),
  disconnect: w3bStore.disconnect.bind(w3bStore),
  switchChain: w3bStore.switchChain.bind(w3bStore),
  updateConfig: w3bStore.updateConfig.bind(w3bStore),
  registerConnectors: w3bStore.registerConnectors.bind(w3bStore),
  /** @deprecated use connect() */
  activate: w3bStore.connect.bind(w3bStore),
}
