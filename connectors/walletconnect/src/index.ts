import type { W3bConnector, ConnectOptions, ConnectResult } from '@w3bsauce/core'
import type { EIP1193Provider } from '@w3bsauce/core'
import { getChainId } from '@w3bsauce/core'

export interface WalletConnectOptions {
  projectId: string
  chains?: number[]
  showQrModal?: boolean
  metadata?: {
    name: string
    description: string
    url: string
    icons: string[]
  }
}

let EthereumProvider: typeof import('@walletconnect/ethereum-provider').default | undefined

async function loadProvider() {
  if (!EthereumProvider) {
    const mod = await import('@walletconnect/ethereum-provider')
    EthereumProvider = mod.default
  }
  return EthereumProvider
}

export function walletConnect(options: WalletConnectOptions): W3bConnector {
  if (!options.projectId) {
    throw new Error('WalletConnect projectId is required. Get one at https://cloud.reown.com')
  }

  let wcProvider: Awaited<ReturnType<typeof import('@walletconnect/ethereum-provider').default.init>> | undefined

  const getWcProvider = async () => {
    if (wcProvider) return wcProvider
    const Provider = await loadProvider()
    wcProvider = await Provider.init({
      projectId: options.projectId,
      optionalChains: (options.chains ?? [1]) as [number, ...number[]],
      showQrModal: options.showQrModal ?? true,
      metadata: options.metadata ?? {
        name: 'w3bsauce dApp',
        description: 'Powered by w3bsauce',
        url: typeof window !== 'undefined' ? window.location.origin : 'https://w3bsauce.dev',
        icons: ['https://w3bsauce.dev/icon.png'],
      },
    })
    return wcProvider
  }

  return {
    id: 'walletconnect',
    name: 'WalletConnect',
    icon: 'https://walletconnect.com/walletconnect-logo.svg',
    getProvider: async () => (await getWcProvider()) as unknown as EIP1193Provider,
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      const provider = await getWcProvider()
      await provider.enable()
      const accounts = provider.accounts as `0x${string}`[]
      const chainId = opts?.chainId ?? (await getChainId(provider as unknown as EIP1193Provider))
      return { accounts, chainId }
    },
    disconnect: async () => {
      if (wcProvider) {
        await wcProvider.disconnect()
        wcProvider = undefined
      }
    },
    switchChain: async (chainId: number) => {
      const provider = await getWcProvider()
      await provider.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      })
    },
  }
}

export default walletConnect
