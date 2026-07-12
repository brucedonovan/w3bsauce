"use client";
import {
  clearSiweSession,
  getSiweSession,
  signInWithEthereum,
  verifySiweSession
} from "./chunk-6WI5NTY7.js";

// src/react.ts
import { useState, useCallback } from "react";
function useSiwe(config) {
  const [session, setSession] = useState(
    () => getSiweSession(config.storageKey)
  );
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState();
  const signIn = useCallback(async (walletClient) => {
    setIsPending(true);
    setError(void 0);
    try {
      const s = await signInWithEthereum(walletClient, config);
      setSession(s);
      return s;
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsPending(false);
    }
  }, [config]);
  const signOut = useCallback(() => {
    clearSiweSession(config.storageKey);
    setSession(void 0);
  }, [config.storageKey]);
  const verify = useCallback(async () => {
    if (!session) return false;
    return verifySiweSession(session, { domain: config.domain });
  }, [session, config.domain]);
  return {
    session,
    isAuthenticated: !!session,
    isPending,
    error,
    signIn,
    signOut,
    verify
  };
}
export {
  useSiwe
};
//# sourceMappingURL=react.js.map