import type { W3bConnector, ConnectOptions } from '@w3bsauce/core'
import type { EIP1193Provider } from '@w3bsauce/core'
import { connectAccounts, switchEthereumChain } from '@w3bsauce/core'

export interface CoinbaseWalletOptions {
  appName: string
  appLogoUrl?: string
  appChainIds?: number[]
}

let coinbaseSdk: typeof import('@coinbase/wallet-sdk').default | undefined

async function loadCoinbaseSdk() {
  if (!coinbaseSdk) {
    const mod = await import('@coinbase/wallet-sdk')
    coinbaseSdk = mod.default
  }
  return coinbaseSdk
}

export function coinbaseWallet(options: CoinbaseWalletOptions): W3bConnector {
  let provider: EIP1193Provider | undefined
  let sdk: InstanceType<typeof import('@coinbase/wallet-sdk').default> | undefined

  const getProvider = async (): Promise<EIP1193Provider> => {
    if (provider) return provider
    const CoinbaseWalletSDK = await loadCoinbaseSdk()
    sdk = new CoinbaseWalletSDK({
      appName: options.appName,
      appLogoUrl: options.appLogoUrl,
    })
    provider = sdk.makeWeb3Provider({
      options: 'all',
    }) as unknown as EIP1193Provider
    return provider
  }

  return {
    id: 'coinbase',
    name: 'Coinbase Wallet',
    icon: 'https://avatars.githubusercontent.com/u/18060244?s=280&v=4',
    rdns: 'com.coinbase.wallet',
    getProvider,
    connect: async (options?: ConnectOptions) => connectAccounts(await getProvider(), options),
    disconnect: async () => {
      provider = undefined
      sdk = undefined
    },
    switchChain: async (chainId: number) => switchEthereumChain(await getProvider(), chainId),
  }
}

export default coinbaseWallet
