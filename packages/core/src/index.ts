export { createW3bStore, w3bStore, w3bObservables, w3bFunctions } from './store'
export { defaultConfig, defaultChains } from './config'
export {
  registerChains,
  getChain,
  getChains,
  createChainPublicClient,
} from './chains'
export {
  attachProviderListeners,
  requestAccounts,
  getChainId,
  switchEthereumChain,
  addEthereumChain,
  connectAccounts,
} from './eip1193'
export type {
  W3bConnector,
  W3bConfig,
  W3bState,
  W3bStore,
  W3bObservables,
  W3bSubjects,
  W3bListener,
  ConnectOptions,
  ConnectResult,
  ConnectionStatus,
  W3bConnectorId,
} from './types'
export type {
  EIP1193Provider,
  EIP6963ProviderInfo,
  EIP6963ProviderDetail,
  EIP6963AnnounceProviderEvent,
  ProviderRpcError,
} from './types/eip1193'
