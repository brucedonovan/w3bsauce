import { describe, it, expect } from 'vitest'
import { createW3bStore } from './store'
import { getChain } from './chains'
import { mainnet } from 'viem/chains'

describe('createW3bStore', () => {
  it('creates a store with disconnected initial state', () => {
    const store = createW3bStore()
    const state = store.getState()
    expect(state.status).toBe('disconnected')
    expect(state.accounts).toEqual([])
    expect(state.address).toBeUndefined()
  })

  it('registers connectors', () => {
    const store = createW3bStore()
    const mockConnector = {
      id: 'test',
      name: 'Test',
      getProvider: async () => ({ request: async () => null, on: () => {}, removeListener: () => {}, once: () => {}, off: () => {} }),
      connect: async () => ({ accounts: ['0x1234567890123456789012345678901234567890'], chainId: 1 }),
      disconnect: async () => {},
    }
    store.registerConnectors([mockConnector])
    expect(store.getConnectors()).toHaveLength(1)
  })

  it('notifies subscribers on state change', () => {
    const store = createW3bStore()
    let callCount = 0
    store.subscribe(() => { callCount++ })
    expect(callCount).toBe(1)
  })
})

describe('chains', () => {
  it('returns mainnet by id', () => {
    expect(getChain(mainnet.id)?.name).toBe('Ethereum')
  })
})
