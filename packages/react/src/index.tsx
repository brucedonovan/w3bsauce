'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react'
import type { Observable } from 'rxjs'
import type {
  W3bStore,
  W3bState,
  W3bConnector,
  W3bConfig,
  ConnectOptions,
} from '@w3bsauce/core'
import { createW3bStore, w3bStore } from '@w3bsauce/core'
import type { WalletClient, PublicClient } from 'viem'

interface W3bContextValue {
  store: W3bStore
  state: W3bState
}

const W3bContext = createContext<W3bContextValue | null>(null)

export interface W3bProviderProps {
  children: ReactNode
  store?: W3bStore
  config?: Partial<W3bConfig>
  connectors?: W3bConnector[]
}

export function W3bProvider({ children, store: externalStore, config, connectors }: W3bProviderProps) {
  const store = useMemo(() => {
    const s = externalStore ?? (config ? createW3bStore(config) : w3bStore)
    if (config) s.updateConfig(config)
    if (connectors) s.registerConnectors(connectors)
    return s
  }, [externalStore, config, connectors])

  const [state, setState] = useState<W3bState>(() => store.getState())

  useEffect(() => {
    return store.subscribe(setState)
  }, [store])

  const value = useMemo(() => ({ store, state }), [store, state])

  return <W3bContext.Provider value={value}>{children}</W3bContext.Provider>
}

function useW3bContext(): W3bContextValue {
  const ctx = useContext(W3bContext)
  if (!ctx) throw new Error('useW3b must be used within a W3bProvider')
  return ctx
}

/** Subscribe to an RxJS observable — returns latest value */
export function useObservable<T>(observable: Observable<T>, initial?: T): T | undefined {
  const [value, setValue] = useState<T | undefined>(initial)
  useEffect(() => {
    const sub = observable.subscribe({ next: setValue })
    return () => sub.unsubscribe()
  }, [observable])
  return value
}

export function useW3b() {
  const { store, state } = useW3bContext()
  return { store, state, ...state }
}

export function useAccount() {
  const { state } = useW3bContext()
  return {
    address: state.address,
    accounts: state.accounts,
    isConnected: state.status === 'connected',
    isConnecting: state.status === 'connecting',
    isDisconnected: state.status === 'disconnected',
    status: state.status,
    connector: state.connector,
  }
}

export function useChainId() {
  const { state } = useW3bContext()
  return state.chainId
}

export function useConnectors() {
  const { store } = useW3bContext()
  const [connectors, setConnectors] = useState<W3bConnector[]>(() => store.getConnectors())
  useEffect(() => {
    setConnectors(store.getConnectors())
  }, [store])
  return connectors
}

export function useConnect() {
  const { store } = useW3bContext()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | undefined>()

  const connect = useCallback(async (connector: W3bConnector, options?: ConnectOptions) => {
    setIsPending(true)
    setError(undefined)
    try {
      return await store.connect(connector, options)
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)))
      throw err
    } finally {
      setIsPending(false)
    }
  }, [store])

  return { connect, isPending, error }
}

export function useDisconnect() {
  const { store } = useW3bContext()
  const [isPending, setIsPending] = useState(false)

  const disconnect = useCallback(async () => {
    setIsPending(true)
    try {
      await store.disconnect()
    } finally {
      setIsPending(false)
    }
  }, [store])

  return { disconnect, isPending }
}

export function useSwitchChain() {
  const { store } = useW3bContext()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | undefined>()

  const switchChain = useCallback(async (chainId: number) => {
    setIsPending(true)
    setError(undefined)
    try {
      await store.switchChain(chainId)
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)))
      throw err
    } finally {
      setIsPending(false)
    }
  }, [store])

  return { switchChain, isPending, error }
}

export function useWalletClient(): WalletClient | undefined {
  const { store } = useW3bContext()
  return useObservable(store.observables.walletClient)
}

export function usePublicClient(): PublicClient | undefined {
  const { store } = useW3bContext()
  return useObservable(store.observables.publicClient)
}

export { W3bContext }
