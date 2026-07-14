import type { W3bConnector, ConnectOptions, ConnectResult } from '@w3bsauce/core'
import type { EIP1193Provider } from '@w3bsauce/core'
import { getChainId } from '@w3bsauce/core'
import type { Opts } from '@safe-global/safe-apps-sdk'
import type { Address } from 'viem'
import { getAddress } from 'viem'

export interface SafeOptions extends Opts {
  /** Timeout in ms for Safe SDK getInfo (default: 10) */
  getInfoTimeout?: number
}

function isSafeAppContext(): boolean {
  return typeof window !== 'undefined' && window.parent !== window
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error('Safe getInfo timed out')), timeoutMs)
    }),
  ])
}

export function safe(options: SafeOptions = {}): W3bConnector {
  let provider: EIP1193Provider | undefined

  const getProvider = async (): Promise<EIP1193Provider> => {
    if (provider) return provider
    if (!isSafeAppContext()) {
      throw new Error('Safe connector is only available inside a Safe App iframe')
    }

    const { default: SDK } = await import('@safe-global/safe-apps-sdk')
    const sdk = new SDK(options)
    const safeInfo = await withTimeout(sdk.safe.getInfo(), options.getInfoTimeout ?? 10)

    const providerModule = await import('@safe-global/safe-apps-provider')
    const SafeAppProvider =
      providerModule.SafeAppProvider ??
      (providerModule as { default?: { SafeAppProvider?: new (...args: unknown[]) => unknown } })
        .default?.SafeAppProvider

    if (!SafeAppProvider) {
      throw new Error('Could not load SafeAppProvider from @safe-global/safe-apps-provider')
    }

    provider = new SafeAppProvider(safeInfo, sdk) as unknown as EIP1193Provider
    return provider
  }

  return {
    id: 'safe',
    name: 'Safe',
    icon: 'https://safe-transaction-assets.gnosis-safe.io/safe_logo.png',
    getProvider,
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      const activeProvider = await getProvider()
      const accounts = (
        (await activeProvider.request({ method: 'eth_accounts', params: [] })) as string[]
      ).map((account) => getAddress(account))
      const chainId = opts?.chainId ?? (await getChainId(activeProvider))
      return { accounts: accounts as Address[], chainId }
    },
    disconnect: async () => {
      provider = undefined
    },
    isAvailable: () => isSafeAppContext(),
  }
}

export default safe
