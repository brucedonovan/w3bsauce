import type { W3bConnector, ConnectOptions, ConnectResult } from '@w3bsauce/core'
import type { EIP1193Provider } from '@w3bsauce/core'
import { switchEthereumChain } from '@w3bsauce/core'
import type { Address, Hex } from 'viem'
import { getAddress, numberToHex } from 'viem'

type BaseAccountPreference =
  | 'all'
  | 'smartWalletOnly'
  | 'eoaOnly'
  | {
      options?: 'all' | 'smartWalletOnly' | 'eoaOnly'
      [key: string]: unknown
    }

export interface BaseAccountOptions {
  appName?: string
  appLogoUrl?: string
  /** Chains your app supports — passed to the Base Account SDK */
  appChainIds?: number[]
  preference?: BaseAccountPreference
}

interface BaseAccountProvider extends EIP1193Provider {
  disconnect?: () => void | Promise<void>
}

export function baseAccount(options: BaseAccountOptions = {}): W3bConnector {
  let walletProvider: BaseAccountProvider | undefined

  const getProvider = async (): Promise<BaseAccountProvider> => {
    if (walletProvider) return walletProvider

    const { createBaseAccountSDK } = await import('@base-org/account')
    const preference =
      typeof options.preference === 'string'
        ? { options: options.preference }
        : {
            ...options.preference,
            options: options.preference?.options ?? 'all',
          }

    const sdk = createBaseAccountSDK({
      ...options,
      preference,
      appChainIds: options.appChainIds ?? [1],
    })

    walletProvider = sdk.getProvider() as BaseAccountProvider
    return walletProvider
  }

  return {
    id: 'baseAccount',
    name: 'Base Account',
    icon: 'https://avatars.githubusercontent.com/u/108554348?s=280&v=4',
    rdns: 'app.base.account',
    getProvider,
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      const provider = await getProvider()
      const targetChainId = opts?.chainId ?? options.appChainIds?.[0] ?? 1
      const chainIds = [
        numberToHex(targetChainId),
        ...(options.appChainIds ?? [])
          .filter((id) => id !== targetChainId)
          .map((id) => numberToHex(id)),
      ]

      const response = (await provider.request({
        method: 'wallet_connect',
        params: [
          {
            capabilities: {},
            chainIds,
          },
        ],
      })) as {
        accounts: { address: Address }[]
        chainIds: Hex[]
      }

      const orderedAccounts = (await provider.request({
        method: 'eth_accounts',
        params: [],
      })) as Address[]

      const accounts = orderedAccounts.map((account) => getAddress(account)) as Address[]
      let chainId = Number(response.chainIds[0])

      if (opts?.chainId && chainId !== opts.chainId) {
        await switchEthereumChain(provider, opts.chainId)
        chainId = opts.chainId
      }

      return { accounts, chainId }
    },
    disconnect: async () => {
      const provider = await getProvider()
      await provider.disconnect?.()
      walletProvider = undefined
    },
    switchChain: async (chainId: number) => switchEthereumChain(await getProvider(), chainId),
  }
}

export default baseAccount
