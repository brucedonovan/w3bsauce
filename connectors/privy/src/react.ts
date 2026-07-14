import type { EIP1193Provider } from '@w3bsauce/core'
import type { PrivyAdapter, PrivyWalletLike } from './index'

export interface PrivyReactState {
  ready: boolean
  authenticated: boolean
  login: () => Promise<void>
  logout: () => Promise<void>
}

export interface PrivyReactWallet {
  address: string
  walletClientType?: string
  getEthereumProvider: () => Promise<EIP1193Provider>
  switchChain?: (chainId: number) => Promise<void>
}

export interface CreatePrivyAdapterOptions {
  /** Prefer the Privy embedded wallet when multiple wallets are linked (default: true) */
  preferEmbedded?: boolean
}

/**
 * Bridge Privy React hook values (`usePrivy`, `useWallets`) into a framework-agnostic adapter.
 *
 * @example
 * ```tsx
 * const privyState = usePrivy()
 * const { wallets } = useWallets()
 * const connector = useMemo(
 *   () => privy(createPrivyAdapter(privyState, wallets)),
 *   [privyState, wallets],
 * )
 * ```
 */
export function createPrivyAdapter(
  privyState: PrivyReactState,
  wallets: PrivyReactWallet[],
  options: CreatePrivyAdapterOptions = {},
): PrivyAdapter {
  const { preferEmbedded = true } = options

  const selectWallet = (): PrivyReactWallet | undefined => {
    if (wallets.length === 0) return undefined
    if (preferEmbedded) {
      const embedded = wallets.find((wallet) => wallet.walletClientType === 'privy')
      if (embedded) return embedded
    }
    return wallets[0]
  }

  const toWalletLike = (wallet: PrivyReactWallet): PrivyWalletLike => ({
    address: wallet.address,
    getEthereumProvider: () => wallet.getEthereumProvider(),
    switchChain: wallet.switchChain,
  })

  return {
    login: () => privyState.login(),
    logout: () => privyState.logout(),
    ready: () => privyState.ready,
    authenticated: () => privyState.authenticated,
    getWallet: async () => {
      const wallet = selectWallet()
      return wallet ? toWalletLike(wallet) : undefined
    },
  }
}
