import type { W3bConnector, ConnectOptions, ConnectResult } from '@w3bsauce/core'
import type {
  EIP1193Provider,
  EIP6963ProviderDetail,
  EIP6963AnnounceProviderEvent,
} from '@w3bsauce/core'
import { requestAccounts, getChainId, switchEthereumChain } from '@w3bsauce/core'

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
  return new Promise((resolve) => {
    const providers: EIP6963ProviderDetail[] = []

    const handler = (event: Event) => {
      const detail = (event as EIP6963AnnounceProviderEvent).detail
      if (detail && !providers.some((p) => p.info.uuid === detail.info.uuid)) {
        providers.push(detail)
      }
    }

    if (typeof window === 'undefined') {
      resolve([])
      return
    }

    window.addEventListener('eip6963:announceProvider', handler)
    window.dispatchEvent(new Event('eip6963:requestProvider'))

    setTimeout(() => {
      window.removeEventListener('eip6963:announceProvider', handler)
      resolve(providers)
    }, timeout)
  })
}

/** Get legacy window.ethereum as fallback */
function getLegacyProvider(): EIP1193Provider | undefined {
  if (typeof window === 'undefined') return undefined
  const win = window as unknown as { ethereum?: EIP1193Provider }
  return win.ethereum
}

function createConnectorFromDetail(
  detail: EIP6963ProviderDetail,
  options?: InjectedConnectorOptions,
): W3bConnector {
  const { info, provider } = detail

  return {
    id: options?.id ?? info.rdns,
    name: options?.name ?? info.name,
    icon: info.icon,
    rdns: info.rdns,
    getProvider: async () => provider,
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      const accounts = (await requestAccounts(provider)) as `0x${string}`[]
      let chainId = await getChainId(provider)
      if (opts?.chainId && opts.chainId !== chainId) {
        await switchEthereumChain(provider, opts.chainId)
        chainId = opts.chainId
      }
      return { accounts, chainId }
    },
    disconnect: async () => {},
    switchChain: async (chainId: number) => {
      await switchEthereumChain(provider, chainId)
    },
    isAvailable: () => true,
  }
}

/** Create a single injected connector for a specific EIP-6963 wallet */
export function injected(options?: InjectedConnectorOptions): W3bConnector {
  let cachedDetail: EIP6963ProviderDetail | undefined
  let cachedProvider: EIP1193Provider | undefined

  const resolveProvider = async (): Promise<EIP1193Provider> => {
    if (cachedProvider) return cachedProvider

    const discovered = await discoverEIP6963Providers()
    if (options?.rdns) {
      cachedDetail = discovered.find((d) => d.info.rdns === options.rdns)
    } else {
      cachedDetail = discovered[0]
    }

    if (cachedDetail) {
      cachedProvider = cachedDetail.provider
      return cachedProvider
    }

    const legacy = getLegacyProvider()
    if (legacy) {
      cachedProvider = legacy
      return legacy
    }

    throw new Error('No injected wallet found')
  }

  if (options?.rdns) {
    return {
      id: options.id ?? options.rdns,
      name: options.name ?? options.rdns,
      rdns: options.rdns,
      getProvider: resolveProvider,
      connect: async (opts?: ConnectOptions) => {
        const provider = await resolveProvider()
        const accounts = (await requestAccounts(provider)) as `0x${string}`[]
        let chainId = await getChainId(provider)
        if (opts?.chainId && opts.chainId !== chainId) {
          await switchEthereumChain(provider, opts.chainId)
          chainId = opts.chainId
        }
        return { accounts, chainId }
      },
      disconnect: async () => { cachedProvider = undefined },
      switchChain: async (chainId: number) => {
        const provider = await resolveProvider()
        await switchEthereumChain(provider, chainId)
      },
      isAvailable: async () => {
        const discovered = await discoverEIP6963Providers()
        return discovered.some((d) => d.info.rdns === options.rdns) || !!getLegacyProvider()
      },
    }
  }

  return {
    id: options?.id ?? 'injected',
    name: options?.name ?? 'Browser Wallet',
    getProvider: resolveProvider,
    connect: async (opts?: ConnectOptions) => {
      const provider = await resolveProvider()
      const accounts = (await requestAccounts(provider)) as `0x${string}`[]
      let chainId = await getChainId(provider)
      if (opts?.chainId && opts.chainId !== chainId) {
        await switchEthereumChain(provider, opts.chainId)
        chainId = opts.chainId
      }
      return { accounts, chainId }
    },
    disconnect: async () => { cachedProvider = undefined },
    switchChain: async (chainId: number) => {
      const provider = await resolveProvider()
      await switchEthereumChain(provider, chainId)
    },
  }
}

/** Discover and return connectors for all announced EIP-6963 wallets */
export async function discoverInjectedConnectors(): Promise<W3bConnector[]> {
  const details = await discoverEIP6963Providers()
  if (details.length > 0) {
    return details.map((d) => createConnectorFromDetail(d))
  }

  const legacy = getLegacyProvider()
  if (legacy) {
    return [injected({ id: 'injected', name: 'Browser Wallet' })]
  }

  return []
}
