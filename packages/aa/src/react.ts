'use client'

import { useState, useCallback } from 'react'
import type { WalletClient } from 'viem'
import type { EIP1193Provider } from '@w3bsauce/core'
import {
  sendCallsWithFallback,
  getCapabilities,
  supportsBatchCalls,
  type WalletCall,
} from './eip5792'

export function useSendCalls(provider?: EIP1193Provider) {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | undefined>()
  const [lastResult, setLastResult] = useState<{ mode: 'batch' | 'sequential'; id?: string; hashes?: `0x${string}`[] } | undefined>()

  const sendCalls = useCallback(async (
    walletClient: WalletClient,
    calls: WalletCall[],
    options?: { atomicRequired?: boolean },
  ) => {
    if (!provider) throw new Error('Provider required for sendCalls')
    setIsPending(true)
    setError(undefined)
    try {
      const result = await sendCallsWithFallback(walletClient, provider, calls, options)
      setLastResult(result)
      return result
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err))
      setError(e)
      throw e
    } finally {
      setIsPending(false)
    }
  }, [provider])

  return { sendCalls, isPending, error, lastResult }
}

export function useCapabilities(provider?: EIP1193Provider, chainId?: number) {
  const [capabilities, setCapabilities] = useState<unknown>()
  const [supportsBatch, setSupportsBatch] = useState(false)

  const refresh = useCallback(async () => {
    if (!provider || !chainId) return
    const caps = await getCapabilities(provider)
    setCapabilities(caps)
    setSupportsBatch(await supportsBatchCalls(provider, chainId))
  }, [provider, chainId])

  return { capabilities, supportsBatch, refresh }
}
