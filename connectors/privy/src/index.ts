import type { W3bConnector, ConnectOptions, ConnectResult, EIP1193Provider } from '@w3bsauce/core'
import { connectAccounts, switchEthereumChain } from '@w3bsauce/core'

export interface PrivyWalletLike {
  address: string
  getEthereumProvider(): Promise<EIP1193Provider>
  switchChain?(chainId: number): Promise<void>
}

/** Minimal Privy client surface — implement with React hooks or @privy-io/js-sdk-core */
export interface PrivyAdapter {
  login(): Promise<void>
  logout(): Promise<void>
  ready(): boolean | Promise<boolean>
  authenticated(): boolean | Promise<boolean>
  getWallet(): Promise<PrivyWalletLike | undefined>
}

export interface PrivyConnectorOptions {
  /** Prefer the Privy embedded wallet when multiple wallets are linked (default: true) */
  preferEmbedded?: boolean
}

export function privy(adapter: PrivyAdapter): W3bConnector {
  let cachedProvider: EIP1193Provider | undefined

  const resolveWallet = () => adapter.getWallet()

  return {
    id: 'privy',
    name: 'Privy',
    icon: 'https://privy.io/favicon.ico',
    getProvider: async () => {
      if (cachedProvider) return cachedProvider
      const wallet = await resolveWallet()
      if (!wallet) {
        throw new Error('No Privy wallet available. Call connect() first.')
      }
      cachedProvider = await wallet.getEthereumProvider()
      return cachedProvider
    },
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      const ready = await adapter.ready()
      if (!ready) throw new Error('Privy is not ready yet')

      const authenticated = await adapter.authenticated()
      if (!authenticated) await adapter.login()

      const wallet = await resolveWallet()
      if (!wallet) {
        throw new Error('No wallet found after Privy login')
      }

      const provider = await wallet.getEthereumProvider()
      cachedProvider = provider

      if (wallet.switchChain && opts?.chainId) {
        await wallet.switchChain(opts.chainId)
      }

      return connectAccounts(provider, opts)
    },
    disconnect: async () => {
      cachedProvider = undefined
      await adapter.logout()
    },
    switchChain: async (chainId: number) => {
      const wallet = await resolveWallet()
      if (wallet?.switchChain) {
        await wallet.switchChain(chainId)
        return
      }
      const provider = cachedProvider ?? (wallet ? await wallet.getEthereumProvider() : undefined)
      if (!provider) throw new Error('No Privy provider available')
      await switchEthereumChain(provider, chainId)
    },
    isAvailable: () => true,
  }
}

export default privy
