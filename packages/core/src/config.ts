import { mainnet, sepolia, base, arbitrum, optimism, polygon } from 'viem/chains'
import type { Chain } from 'viem'
import type { W3bConfig } from './types'

export const defaultChains: Chain[] = [mainnet, sepolia, base, arbitrum, optimism, polygon]

export const defaultConfig: W3bConfig = {
  inactiveConnectionListener: true,
  showDiagnostics: true,
  defaultChainId: mainnet.id,
  chains: defaultChains,
  rpcUrls: {},
  defaultConnector: undefined,
  autoConnect: false,
  persistConnection: true,
  reloadOnNetworkChange: false,
  storageKey: 'w3bsauce.connection',
}

export default defaultConfig
