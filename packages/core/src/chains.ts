import { createPublicClient, http, type Chain, type PublicClient } from 'viem'
import { defaultChains } from './config'

const chainRegistry = new Map<number, Chain>(
  defaultChains.map((chain) => [chain.id, chain]),
)

/** Register custom chains at runtime */
export function registerChains(chains: Chain[]): void {
  for (const chain of chains) {
    chainRegistry.set(chain.id, chain)
  }
}

/** Get a chain by id, or undefined */
export function getChain(chainId: number): Chain | undefined {
  return chainRegistry.get(chainId)
}

/** Get all registered chains */
export function getChains(): Chain[] {
  return Array.from(chainRegistry.values())
}

/** Create a viem public client for a chain */
export function createChainPublicClient(
  chainId: number,
  rpcUrl?: string,
): PublicClient | undefined {
  const chain = getChain(chainId)
  if (!chain) return undefined

  return createPublicClient({
    chain,
    transport: http(rpcUrl ?? chain.rpcUrls.default.http[0]),
  })
}

export { defaultChains }
