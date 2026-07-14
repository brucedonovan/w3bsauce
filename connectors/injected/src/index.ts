import type { W3bConnector, ConnectOptions } from '@w3bsauce/core'
import type {
  EIP1193Provider,
  EIP6963ProviderDetail,
  EIP6963AnnounceProviderEvent,
} from '@w3bsauce/core'
import { connectAccounts, switchEthereumChain } from '@w3bsauce/core'

export interface InjectedConnectorOptions {
  /** Filter to a specific wallet rdns (e.g. 'io.metamask') */
  rdns?: string
  /** Override connector id */
  id?: string
  /** Override connector name */
  name?: string
}

/** Discover all EIP-6963 announced providers */
export function discoverEIP6963Providers(timeout = 300): Promise<EIP6963ProviderDetail[]> {
  if (typeof window === 'undefined') return Promise.resolve([])

  return new Promise((resolve) => {
    const found: EIP6963ProviderDetail[] = []

    const onAnnounce = (event: Event) => {
      const { detail } = event as EIP6963AnnounceProviderEvent
      if (detail && !found.some((d) => d.info.uuid === detail.info.uuid)) {
        found.push(detail)
      }
    }

    window.addEventListener('eip6963:announceProvider', onAnnounce)
    window.dispatchEvent(new Event('eip6963:requestProvider'))

    setTimeout(() => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce)
      resolve(found)
    }, timeout)
  })
}

/** Legacy window.ethereum, used as a fallback when no EIP-6963 wallet responds */
function getLegacyProvider(): EIP1193Provider | undefined {
  if (typeof window === 'undefined') return undefined
  return (window as unknown as { ethereum?: EIP1193Provider }).ethereum
}

/** Build a connector around an already-discovered EIP-6963 wallet */
function connectorFromDetail(detail: EIP6963ProviderDetail): W3bConnector {
  const { info, provider } = detail
  return {
    id: info.rdns,
    name: info.name,
    icon: info.icon,
    rdns: info.rdns,
    getProvider: async () => provider,
    connect: (options?: ConnectOptions) => connectAccounts(provider, options),
    disconnect: async () => {},
    switchChain: (chainId: number) => switchEthereumChain(provider, chainId),
    isAvailable: () => true,
  }
}

/**
 * Create a single injected connector. With `rdns` it targets one EIP-6963
 * wallet; without it, the first announced wallet (or legacy window.ethereum).
 */
export function injected(options?: InjectedConnectorOptions): W3bConnector {
  const { rdns, id, name } = options ?? {}
  let provider: EIP1193Provider | undefined

  const resolveProvider = async (): Promise<EIP1193Provider> => {
    if (provider) return provider
    const discovered = await discoverEIP6963Providers()
    const match = rdns ? discovered.find((d) => d.info.rdns === rdns) : discovered[0]
    provider = match?.provider ?? getLegacyProvider()
    if (!provider) throw new Error('No injected wallet found')
    return provider
  }

  return {
    id: id ?? rdns ?? 'injected',
    name: name ?? rdns ?? 'Browser Wallet',
    rdns,
    getProvider: resolveProvider,
    connect: async (options?: ConnectOptions) => connectAccounts(await resolveProvider(), options),
    disconnect: async () => { provider = undefined },
    switchChain: async (chainId: number) => switchEthereumChain(await resolveProvider(), chainId),
    isAvailable: rdns
      ? async () => {
          const discovered = await discoverEIP6963Providers()
          return discovered.some((d) => d.info.rdns === rdns) || !!getLegacyProvider()
        }
      : undefined,
  }
}

/** Discover connectors for every announced EIP-6963 wallet (falls back to legacy) */
export async function discoverInjectedConnectors(): Promise<W3bConnector[]> {
  const details = await discoverEIP6963Providers()
  if (details.length > 0) return details.map(connectorFromDetail)
  return getLegacyProvider() ? [injected()] : []
}
