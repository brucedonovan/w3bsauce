import type { W3bConnector, ConnectOptions, ConnectResult } from '@w3bsauce/core'
import type { EIP1193Provider } from '@w3bsauce/core'
import { requestAccounts } from '@w3bsauce/core'

/** Minimal wagmi Connector interface (avoids hard dep on wagmi) */
export interface WagmiConnectorLike {
  id: string
  name: string
  icon?: string
  type?: string
  connect(parameters?: { chainId?: number }): Promise<{ accounts: readonly `0x${string}`[]; chainId: number }>
  disconnect(): Promise<void>
  getProvider(): Promise<unknown>
  getAccounts?(): Promise<readonly `0x${string}`[]>
  switchChain?(parameters: { chainId: number }): Promise<{ id: number }>
  isAuthorized?(): Promise<boolean>
}

/** Wrap a wagmi Connector as a w3bsauce W3bConnector */
export function fromWagmiConnector(wagmiConnector: WagmiConnectorLike): W3bConnector {
  return {
    id: wagmiConnector.id,
    name: wagmiConnector.name,
    icon: wagmiConnector.icon,
    getProvider: async () => (await wagmiConnector.getProvider()) as EIP1193Provider,
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      const result = await wagmiConnector.connect({ chainId: opts?.chainId })
      return {
        accounts: [...result.accounts],
        chainId: result.chainId,
      }
    },
    disconnect: () => wagmiConnector.disconnect(),
    switchChain: wagmiConnector.switchChain
      ? async (chainId: number) => { await wagmiConnector.switchChain!({ chainId }) }
      : undefined,
    isAvailable: wagmiConnector.isAuthorized
      ? () => wagmiConnector.isAuthorized!()
      : undefined,
  }
}

/** Create a wagmi-compatible connector from a w3bsauce connector */
export function toWagmiConnector(w3bConnector: W3bConnector): WagmiConnectorLike {
  let provider: EIP1193Provider | undefined

  return {
    id: w3bConnector.id,
    name: w3bConnector.name,
    icon: w3bConnector.icon,
    type: 'w3bsauce',
    connect: async (parameters) => {
      const result = await w3bConnector.connect({ chainId: parameters?.chainId })
      provider = await w3bConnector.getProvider()
      return { accounts: result.accounts, chainId: result.chainId }
    },
    disconnect: async () => {
      await w3bConnector.disconnect()
      provider = undefined
    },
    getProvider: async () => {
      if (!provider) provider = await w3bConnector.getProvider()
      return provider
    },
    getAccounts: async () => {
      const p = provider ?? await w3bConnector.getProvider()
      const accounts = await requestAccounts(p)
      return accounts as `0x${string}`[]
    },
    switchChain: w3bConnector.switchChain
      ? async ({ chainId }) => {
          await w3bConnector.switchChain!(chainId)
          return { id: chainId }
        }
      : undefined,
  }
}

/** Register w3bsauce connectors with a wagmi createConfig connectors array */
export function w3bConnectorsToWagmi(connectors: W3bConnector[]): WagmiConnectorLike[] {
  return connectors.map(toWagmiConnector)
}
