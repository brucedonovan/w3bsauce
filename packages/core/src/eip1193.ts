import type { EIP1193Provider, ProviderConnectInfo, ProviderMessage, ProviderRpcError } from './types/eip1193'

export type EventHandlers = {
  onAccountsChanged: (accounts: string[]) => void
  onChainChanged: (chainId: number) => void
  onConnect: (info: ProviderConnectInfo) => void
  onDisconnect: (error: ProviderRpcError) => void
  onMessage: (message: ProviderMessage) => void
}

/** Subscribe to the five EIP-1193 provider events. Returns a cleanup function. */
export function attachProviderListeners(
  provider: EIP1193Provider,
  handlers: EventHandlers,
): () => void {
  // Map each event name to a wrapper that adapts the raw payload to our handler.
  const wrappers: Record<string, (...args: unknown[]) => void> = {
    accountsChanged: (accounts) => handlers.onAccountsChanged(accounts as string[]),
    chainChanged: (chainId) => handlers.onChainChanged(parseInt(chainId as string, 16)),
    connect: (info) => handlers.onConnect(info as ProviderConnectInfo),
    disconnect: (error) => handlers.onDisconnect(error as ProviderRpcError),
    message: (message) => handlers.onMessage(message as ProviderMessage),
  }

  // The provider's on/removeListener overloads are keyed to literal event
  // names; bind string-accepting references so we can iterate generically.
  type Listen = (event: string, listener: (...args: unknown[]) => void) => void
  const on = provider.on.bind(provider) as Listen
  const removeListener = provider.removeListener.bind(provider) as Listen

  for (const [event, wrapper] of Object.entries(wrappers)) on(event, wrapper)

  return () => {
    for (const [event, wrapper] of Object.entries(wrappers)) removeListener(event, wrapper)
  }
}

export async function requestAccounts(provider: EIP1193Provider): Promise<string[]> {
  const accounts = await provider.request({ method: 'eth_requestAccounts', params: [] })
  return accounts as string[]
}

export async function getChainId(provider: EIP1193Provider): Promise<number> {
  const chainId = await provider.request({ method: 'eth_chainId', params: [] })
  return parseInt(chainId as string, 16)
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
  chain: {
    chainId: number
    chainName: string
    rpcUrls: string[]
    nativeCurrency: { name: string; symbol: string; decimals: number }
    blockExplorerUrls?: string[]
  },
): Promise<void> {
  await provider.request({
    method: 'wallet_addEthereumChain',
    params: [{ ...chain, chainId: `0x${chain.chainId.toString(16)}` }],
  })
}

/**
 * Shared connector flow: request accounts, then switch chain if the caller
 * asked for one that differs from the wallet's current chain.
 */
export async function connectAccounts(
  provider: EIP1193Provider,
  options?: { chainId?: number },
): Promise<{ accounts: `0x${string}`[]; chainId: number }> {
  const accounts = (await requestAccounts(provider)) as `0x${string}`[]
  let chainId = await getChainId(provider)
  if (options?.chainId && options.chainId !== chainId) {
    await switchEthereumChain(provider, options.chainId)
    chainId = options.chainId
  }
  return { accounts, chainId }
}
