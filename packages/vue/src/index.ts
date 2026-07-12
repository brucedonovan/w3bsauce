import { inject, provide, type InjectionKey, type Ref, ref, onUnmounted, computed } from 'vue'
import type { W3bStore, W3bState, W3bConnector, W3bConfig, ConnectOptions } from '@w3bsauce/core'
import { createW3bStore, w3bStore } from '@w3bsauce/core'

export const W3bStoreKey: InjectionKey<W3bStore> = Symbol('w3bsauce')

export function provideW3b(options?: { store?: W3bStore; config?: Partial<W3bConfig>; connectors?: W3bConnector[] }) {
  const store = options?.store ?? (options?.config ? createW3bStore(options.config) : w3bStore)
  if (options?.config) store.updateConfig(options.config)
  if (options?.connectors) store.registerConnectors(options.connectors)
  provide(W3bStoreKey, store)
  return store
}

export function useW3bStore(): W3bStore {
  const store = inject(W3bStoreKey)
  if (!store) throw new Error('useW3bStore must be used after provideW3b')
  return store
}

export function useW3bState(): Ref<W3bState> {
  const store = useW3bStore()
  const state = ref<W3bState>(store.getState())
  const unsub = store.subscribe((s) => { state.value = s })
  onUnmounted(unsub)
  return state
}

export function useAccount() {
  const state = useW3bState()
  return computed(() => ({
    address: state.value.address,
    accounts: state.value.accounts,
    isConnected: state.value.status === 'connected',
    isConnecting: state.value.status === 'connecting',
    status: state.value.status,
    connector: state.value.connector,
  }))
}

export function useChainId() {
  const state = useW3bState()
  return computed(() => state.value.chainId)
}

export function useConnect() {
  const store = useW3bStore()
  const isPending = ref(false)
  const error = ref<Error | undefined>()

  const connect = async (connector: W3bConnector, options?: ConnectOptions) => {
    isPending.value = true
    error.value = undefined
    try {
      return await store.connect(connector, options)
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err))
      throw err
    } finally {
      isPending.value = false
    }
  }

  return { connect, isPending, error }
}

export function useDisconnect() {
  const store = useW3bStore()
  const isPending = ref(false)

  const disconnect = async () => {
    isPending.value = true
    try {
      await store.disconnect()
    } finally {
      isPending.value = false
    }
  }

  return { disconnect, isPending }
}

export function useSwitchChain() {
  const store = useW3bStore()
  const isPending = ref(false)

  const switchChain = async (chainId: number) => {
    isPending.value = true
    try {
      await store.switchChain(chainId)
    } finally {
      isPending.value = false
    }
  }

  return { switchChain, isPending }
}
