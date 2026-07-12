'use client'

import { useState, useCallback } from 'react'
import type { WalletClient } from 'viem'
import {
  signInWithEthereum,
  getSiweSession,
  clearSiweSession,
  verifySiweSession,
  type SiweConfig,
  type SiweSession,
} from './index'

export function useSiwe(config: SiweConfig) {
  const [session, setSession] = useState<SiweSession | undefined>(() =>
    getSiweSession(config.storageKey),
  )
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<Error | undefined>()

  const signIn = useCallback(async (walletClient: WalletClient) => {
    setIsPending(true)
    setError(undefined)
    try {
      const s = await signInWithEthereum(walletClient, config)
      setSession(s)
      return s
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err))
      setError(e)
      throw e
    } finally {
      setIsPending(false)
    }
  }, [config])

  const signOut = useCallback(() => {
    clearSiweSession(config.storageKey)
    setSession(undefined)
  }, [config.storageKey])

  const verify = useCallback(async () => {
    if (!session) return false
    return verifySiweSession(session, { domain: config.domain })
  }, [session, config.domain])

  return {
    session,
    isAuthenticated: !!session,
    isPending,
    error,
    signIn,
    signOut,
    verify,
  }
}
