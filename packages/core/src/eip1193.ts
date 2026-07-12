import type { EIP1193Provider, ProviderConnectInfo, ProviderMessage, ProviderRpcError } from './types/eip1193'

export type EventHandlers = {
  onAccountsChanged: (accounts: string[]) => void
  onChainChanged: (chainId: number) => void
  onConnect: (info: ProviderConnectInfo) => void
  onDisconnect: (error: ProviderRpcError) => void
  onMessage: (message: ProviderMessage) => void
}

const listenerMaps = new WeakMap<EIP1193Provider, Map<string, (...args: unknown[]) => void>>()

function getListenerMap(provider: EIP1193Provider): Map<string, (...args: unknown[]) => void> {
  let map = listenerMaps.get(provider)
  if (!map) {
    map = new Map()
    listenerMaps.set(provider, map)
  }
  return map
}

export function attachProviderListeners(
  provider: EIP1193Provider,
  handlers: EventHandlers,
): () => void {
  const map = getListenerMap(provider)

  const accountsChanged = (accounts: string[]) => handlers.onAccountsChanged(accounts)
  const chainChanged = (chainId: string) => handlers.onChainChanged(parseInt(chainId, 16))
  const connect = (info: ProviderConnectInfo) => handlers.onConnect(info)
  const disconnect = (error: ProviderRpcError) => handlers.onDisconnect(error)
  const message = (msg: ProviderMessage) => handlers.onMessage(msg)

  map.set('accountsChanged', accountsChanged as (...args: unknown[]) => void)
  map.set('chainChanged', chainChanged as (...args: unknown[]) => void)
  map.set('connect', connect as (...args: unknown[]) => void)
  map.set('disconnect', disconnect as (...args: unknown[]) => void)
  map.set('message', message as (...args: unknown[]) => void)

  provider.on('accountsChanged', accountsChanged as (...args: unknown[]) => void)
  provider.on('chainChanged', chainChanged as (...args: unknown[]) => void)
  provider.on('connect', connect as (...args: unknown[]) => void)
  provider.on('disconnect', disconnect as (...args: unknown[]) => void)
  provider.on('message', message as (...args: unknown[]) => void)

  return () => {
    provider.removeListener('accountsChanged', accountsChanged as (...args: unknown[]) => void)
    provider.removeListener('chainChanged', chainChanged as (...args: unknown[]) => void)
    provider.removeListener('connect', connect as (...args: unknown[]) => void)
    provider.removeListener('disconnect', disconnect as (...args: unknown[]) => void)
    provider.removeListener('message', message as (...args: unknown[]) => void)
    map.clear()
  }
}

export async function requestAccounts(provider: EIP1193Provider): Promise<string[]> {
  const result = await provider.request({ method: 'eth_requestAccounts', params: [] })
  return result as string[]
}

export async function getChainId(provider: EIP1193Provider): Promise<number> {
  const result = await provider.request({ method: 'eth_chainId', params: [] })
  return parseInt(result as string, 16)
}

export async function switchEthereumChain(
  provider: EIP1193Provider,
  chainId: number,
): Promise<void> {
  await provider.request({
    method: 'wallet_switchEthereumChain',
    params: [{ chainId: `0x${chainId.toString(16)}` }],
  })
}

export async function addEthereumChain(
  provider: EIP1193Provider,
  chain: { chainId: number; chainName: string; rpcUrls: string[]; nativeCurrency: { name: string; symbol: string; decimals: number }; blockExplorerUrls?: string[] },
): Promise<void> {
  await provider.request({
    method: 'wallet_addEthereumChain',
    params: [{
      chainId: `0x${chain.chainId.toString(16)}`,
      chainName: chain.chainName,
      rpcUrls: chain.rpcUrls,
      nativeCurrency: chain.nativeCurrency,
      blockExplorerUrls: chain.blockExplorerUrls,
    }],
  })
}
