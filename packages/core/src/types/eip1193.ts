export interface RequestArguments {
  readonly method: string
  readonly params?: readonly unknown[] | object
}

export interface ProviderConnectInfo {
  readonly chainId: string
}

export interface ProviderRpcError extends Error {
  message: string
  code: number
  data?: unknown
}

export interface ProviderMessage {
  readonly type: string
  readonly data: unknown
}

export interface ProviderInfo {
  chainId: string
}

export type ProviderChainId = string
export type ProviderAccounts = string[]

export interface SimpleEventEmitter {
  on(event: string, listener: (...args: unknown[]) => void): void
  once(event: string, listener: (...args: unknown[]) => void): void
  removeListener(event: string, listener: (...args: unknown[]) => void): void
  off(event: string, listener: (...args: unknown[]) => void): void
}

export interface EIP1193Provider extends SimpleEventEmitter {
  on(event: 'connect', listener: (info: ProviderInfo) => void): void
  on(event: 'disconnect', listener: (error: ProviderRpcError) => void): void
  on(event: 'message', listener: (message: ProviderMessage) => void): void
  on(event: 'chainChanged', listener: (chainId: ProviderChainId) => void): void
  on(event: 'accountsChanged', listener: (accounts: ProviderAccounts) => void): void
  request(args: RequestArguments): Promise<unknown>
}

/** EIP-6963 provider info */
export interface EIP6963ProviderInfo {
  uuid: string
  name: string
  icon: string
  rdns: string
}

export interface EIP6963ProviderDetail {
  info: EIP6963ProviderInfo
  provider: EIP1193Provider
}

export interface EIP6963AnnounceProviderEvent extends CustomEvent {
  type: 'eip6963:announceProvider'
  detail: EIP6963ProviderDetail
}

export interface EIP6963RequestProviderEvent extends Event {
  type: 'eip6963:requestProvider'
}
