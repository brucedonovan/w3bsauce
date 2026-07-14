import type { Address, Chain, PublicClient, WalletClient } from 'viem'
import type { BehaviorSubject, Observable, Subject } from 'rxjs'
import type { EIP1193Provider } from './eip1193'

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting'

export interface ConnectResult {
  accounts: Address[]
  chainId: number
}

export interface ConnectOptions {
  chainId?: number
}

/** Modern connector contract — every wallet adapter implements this */
export interface W3bConnector {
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

export interface W3bConfig {
  /** Listen to window.ethereum events even when disconnected */
  inactiveConnectionListener: boolean
  /** Show diagnostic messages in the diagnostics observable */
  showDiagnostics: boolean
  /** Default chain when no wallet is connected */
  defaultChainId: number
  /** Chains the app supports */
  chains: Chain[]
  /** Custom RPC URLs keyed by chain id */
  rpcUrls?: Record<number, string>
  /** Connector to auto-connect on load */
  defaultConnector?: W3bConnector
  /** Auto-reconnect on page load using persisted session */
  autoConnect: boolean
  /** Persist last connector id in localStorage */
  persistConnection: boolean
  /** Reload page on network change */
  reloadOnNetworkChange: boolean
  /** Storage key for persisted connection */
  storageKey: string
}

export interface W3bState {
  status: ConnectionStatus
  accounts: Address[]
  address: Address | undefined
  chainId: number | undefined
  connector: W3bConnector | undefined
  connectorId: string | undefined
  walletClient: WalletClient | undefined
  publicClient: PublicClient | undefined
  error: Error | undefined
  diagnostics: string | undefined
}

export interface W3bObservables {
  status: Observable<ConnectionStatus>
  accounts: Observable<Address[]>
  address: Observable<Address | undefined>
  chainId: Observable<number | undefined>
  connector: Observable<W3bConnector | undefined>
  connectorId: Observable<string | undefined>
  walletClient: Observable<WalletClient | undefined>
  publicClient: Observable<PublicClient | undefined>
  error: Observable<Error | undefined>
  diagnostics: Observable<string | undefined>
}

export interface W3bSubjects {
  status$: BehaviorSubject<ConnectionStatus>
  accounts$: BehaviorSubject<Address[]>
  chainId$: BehaviorSubject<number | undefined>
  connector$: BehaviorSubject<W3bConnector | undefined>
  error$: Subject<Error>
  diagnostics$: Subject<string>
  config$: BehaviorSubject<W3bConfig>
}

export type W3bListener = (state: W3bState) => void
export type Unsubscribe = () => void

export interface W3bStore {
  /** Current snapshot of all state */
  getState(): W3bState
  /** Framework-agnostic subscribe (wagmi-style) */
  subscribe(listener: W3bListener): Unsubscribe
  /** RxJS observables for reactive consumers */
  observables: W3bObservables
  /** Connect with a connector */
  connect(connector: W3bConnector, options?: ConnectOptions): Promise<ConnectResult>
  /** Disconnect active connector */
  disconnect(): Promise<void>
  /** Switch to a different chain */
  switchChain(chainId: number): Promise<void>
  /** Update runtime config */
  updateConfig(partial: Partial<W3bConfig>): void
  /** Register available connectors */
  registerConnectors(connectors: W3bConnector[]): void
  /** Get registered connectors */
  getConnectors(): W3bConnector[]
}

/** @deprecated Use W3bConnector instead */
export enum W3bConnectorId {
  metamask = 'metamask',
  walletconnect = 'walletconnect',
  injected = 'injected',
  coinbase = 'coinbase',
  safe = 'safe',
  baseAccount = 'baseAccount',
  privy = 'privy',
}

export type { EIP1193Provider } from './eip1193'
