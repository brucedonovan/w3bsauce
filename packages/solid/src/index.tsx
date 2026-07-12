import { createContext, useContext, createSignal, onCleanup, type Accessor, type JSX } from 'solid-js'
import type { W3bStore, W3bState, W3bConnector, W3bConfig, ConnectOptions } from '@w3bsauce/core'
import { createW3bStore, w3bStore } from '@w3bsauce/core'

const W3bContext = createContext<W3bStore>()

export interface W3bProviderProps {
  store?: W3bStore
  config?: Partial<W3bConfig>
  connectors?: W3bConnector[]
}

export function W3bProvider(props: W3bProviderProps & { children: unknown }) {
  const store = props.store ?? (props.config ? createW3bStore(props.config) : w3bStore)
  if (props.config) store.updateConfig(props.config)
  if (props.connectors) store.registerConnectors(props.connectors)
  return (
    <W3bContext.Provider value={store}>
      {props.children as JSX.Element}
    </W3bContext.Provider>
  )
}

export function useW3bStore(): W3bStore {
  const store = useContext(W3bContext)
  if (!store) throw new Error('useW3bStore must be used within W3bProvider')
  return store
}

export function useW3bState(): Accessor<W3bState> {
  const store = useW3bStore()
  const [state, setState] = createSignal<W3bState>(store.getState())
  const unsub = store.subscribe(setState)
  onCleanup(unsub)
  return state
}

export function useAccount() {
  const state = useW3bState()
  return () => ({
    address: state().address,
    accounts: state().accounts,
    isConnected: state().status === 'connected',
    isConnecting: state().status === 'connecting',
    status: state().status,
    connector: state().connector,
  })
}

export function useChainId(): Accessor<number | undefined> {
  const state = useW3bState()
  return () => state().chainId
}

export function useConnect() {
  const store = useW3bStore()
  const [isPending, setIsPending] = createSignal(false)
  const [error, setError] = createSignal<Error | undefined>()

  const connect = async (connector: W3bConnector, options?: ConnectOptions) => {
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
  }

  return { connect, isPending, error }
}

export function useDisconnect() {
  const store = useW3bStore()
  const [isPending, setIsPending] = createSignal(false)

  const disconnect = async () => {
    setIsPending(true)
    try {
      await store.disconnect()
    } finally {
      setIsPending(false)
    }
  }

  return { disconnect, isPending }
}

export function useSwitchChain() {
  const store = useW3bStore()
  const [isPending, setIsPending] = createSignal(false)

  const switchChain = async (chainId: number) => {
    setIsPending(true)
    try {
      await store.switchChain(chainId)
    } finally {
      setIsPending(false)
    }
  }

  return { switchChain, isPending }
}
