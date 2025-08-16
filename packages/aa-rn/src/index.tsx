import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createAAClient, type AAClient } from "@w3bsauce/aa-core";
import { makeKeychainOwner } from "./KeychainSigner";
import type { RNAAConfig } from "./types";

const Ctx = createContext<null | { client: AAClient | null; address: `0x${string}` | null; ready: boolean; error?: any }>(null);

export function AAProvider({ config, children }: { config: RNAAConfig; children: React.ReactNode }) {
  const [client, setClient] = useState<AAClient | null>(null);
  const [address, setAddress] = useState<`0x${string}` | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const owner = await makeKeychainOwner(config.keyService);
        const aa = await createAAClient({
          chain: config.chain,
          entryPoint: config.entryPoint,
          bundlerUrl: config.bundlerUrl,
          accountKind: config.accountKind,
          paymaster: config.paymaster,
        }, owner);
        if (!mounted) return;
        setClient(aa);
        setAddress(await aa.address());
        setReady(true);
      } catch (e) {
        setError(e);
      }
    })();
    return () => { mounted = false; };
  }, [config.chain.id, config.entryPoint, config.bundlerUrl, config.accountKind]);

  const ctx = useMemo(() => ({ client, address, ready, error }), [client, address, ready, error]);
  return <Ctx.Provider value={ctx}>{children}</Ctx.Provider>;
}

export function useSmartAccount() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("AAProvider missing");
  return ctx;
}
