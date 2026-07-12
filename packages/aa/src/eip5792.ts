import type { Address, Hex, WalletClient } from 'viem'
import type { EIP1193Provider } from '@w3bsauce/core'

export interface WalletCall {
  to: Address
  data?: Hex
  value?: Hex
}

export interface SendCallsParams {
  version: string
  chainId: Hex
  from: Address
  calls: WalletCall[]
  atomicRequired?: boolean
}

export interface WalletCapabilities {
  [chainId: string]: {
    atomic?: { status: 'supported' | 'ready' | 'unsupported' }
    paymasterService?: { supported: boolean }
    sessionKeys?: { supported: boolean }
  }
}

/** Check if wallet supports EIP-5792 capabilities */
export async function getCapabilities(
  provider: EIP1193Provider,
  chainIds?: Hex[],
): Promise<WalletCapabilities> {
  try {
    const result = await provider.request({
      method: 'wallet_getCapabilities',
      params: chainIds ? [chainIds] : [],
    })
    return result as WalletCapabilities
  } catch {
    return {}
  }
}

/** Send batched calls via EIP-5792 */
export async function sendCalls(
  provider: EIP1193Provider,
  params: SendCallsParams,
): Promise<{ id: string }> {
  const result = await provider.request({
    method: 'wallet_sendCalls',
    params: [params],
  })
  return result as { id: string }
}

/** Get status of a batched call */
export async function getCallsStatus(
  provider: EIP1193Provider,
  batchId: string,
): Promise<{ status: number; receipts?: unknown[] }> {
  const result = await provider.request({
    method: 'wallet_getCallsStatus',
    params: [batchId],
  })
  return result as { status: number; receipts?: unknown[] }
}

/** Check if wallet supports batched calls on a chain */
export async function supportsBatchCalls(
  provider: EIP1193Provider,
  chainId: number,
): Promise<boolean> {
  const hexChainId = `0x${chainId.toString(16)}` as Hex
  const caps = await getCapabilities(provider, [hexChainId])
  const chainCaps = caps[hexChainId]
  return chainCaps?.atomic?.status === 'supported' || chainCaps?.atomic?.status === 'ready'
}

/** Send calls with graceful EOA fallback — tries wallet_sendCalls, falls back to sequential sendTransaction */
export async function sendCallsWithFallback(
  walletClient: WalletClient,
  provider: EIP1193Provider,
  calls: WalletCall[],
  options?: { atomicRequired?: boolean },
): Promise<{ mode: 'batch' | 'sequential'; id?: string; hashes?: Hex[] }> {
  const account = walletClient.account
  if (!account) throw new Error('No account')
  const chainId = walletClient.chain?.id ?? 1
  const hexChainId = `0x${chainId.toString(16)}` as Hex

  const supports = await supportsBatchCalls(provider, chainId)
  if (supports) {
    const result = await sendCalls(provider, {
      version: '1.0',
      chainId: hexChainId,
      from: account.address,
      calls,
      atomicRequired: options?.atomicRequired,
    })
    return { mode: 'batch', id: result.id }
  }

  const hashes: Hex[] = []
  for (const call of calls) {
    const hash = await walletClient.sendTransaction({
      account,
      chain: walletClient.chain,
      to: call.to,
      data: call.data,
      value: call.value ? BigInt(call.value) : undefined,
    })
    hashes.push(hash)
  }
  return { mode: 'sequential', hashes }
}

/** EIP-7702: sign authorization for smart EOA delegation */
export async function signAuthorization(
  walletClient: WalletClient,
  params: {
    contractAddress: Address
    chainId: number
    nonce?: number
  },
): Promise<unknown> {
  return walletClient.request({
    method: 'wallet_signAuthorization' as never,
    params: [{
      address: params.contractAddress,
      chainId: params.chainId,
      nonce: params.nonce,
    }] as never,
  })
}

/** Check if wallet supports EIP-7702 smart EOA */
export async function supportsSmartEoa(
  provider: EIP1193Provider,
  chainId: number,
): Promise<boolean> {
  const hexChainId = `0x${chainId.toString(16)}` as Hex
  const caps = await getCapabilities(provider, [hexChainId])
  return !!caps[hexChainId]
}
