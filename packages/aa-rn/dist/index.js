import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createAAClient } from "@w3bsauce/aa-core";
import { makeKeychainOwner } from "./KeychainSigner";
const Ctx = createContext(null);
export function AAProvider({ config, children }) {
    const [client, setClient] = useState(null);
    const [address, setAddress] = useState(null);
    const [ready, setReady] = useState(false);
    const [error, setError] = useState(null);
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
                if (!mounted)
                    return;
                setClient(aa);
                setAddress(await aa.address());
                setReady(true);
            }
            catch (e) {
                setError(e);
            }
        })();
        return () => { mounted = false; };
    }, [config.chain.id, config.entryPoint, config.bundlerUrl, config.accountKind]);
    const ctx = useMemo(() => ({ client, address, ready, error }), [client, address, ready, error]);
    return _jsx(Ctx.Provider, { value: ctx, children: children });
}
export function useSmartAccount() {
    const ctx = useContext(Ctx);
    if (!ctx)
        throw new Error("AAProvider missing");
    return ctx;
}
