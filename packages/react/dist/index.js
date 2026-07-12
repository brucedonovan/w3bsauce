"use client";

// src/index.tsx
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo
} from "react";
import { createW3bStore, w3bStore } from "@w3bsauce/core";
import { jsx } from "react/jsx-runtime";
var W3bContext = createContext(null);
function W3bProvider({ children, store: externalStore, config, connectors }) {
  const store = useMemo(() => {
    const s = externalStore ?? (config ? createW3bStore(config) : w3bStore);
    if (config) s.updateConfig(config);
    if (connectors) s.registerConnectors(connectors);
    return s;
  }, [externalStore, config, connectors]);
  const [state, setState] = useState(() => store.getState());
  useEffect(() => {
    return store.subscribe(setState);
  }, [store]);
  const value = useMemo(() => ({ store, state }), [store, state]);
  return /* @__PURE__ */ jsx(W3bContext.Provider, { value, children });
}
function useW3bContext() {
  const ctx = useContext(W3bContext);
  if (!ctx) throw new Error("useW3b must be used within a W3bProvider");
  return ctx;
}
function useObservable(observable, initial) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const sub = observable.subscribe({ next: setValue });
    return () => sub.unsubscribe();
  }, [observable]);
  return value;
}
function useW3b() {
  const { store, state } = useW3bContext();
  return { store, state, ...state };
}
function useAccount() {
  const { state } = useW3bContext();
  return {
    address: state.address,
    accounts: state.accounts,
    isConnected: state.status === "connected",
    isConnecting: state.status === "connecting",
    isDisconnected: state.status === "disconnected",
    status: state.status,
    connector: state.connector
  };
}
function useChainId() {
  const { state } = useW3bContext();
  return state.chainId;
}
function useConnectors() {
  const { store } = useW3bContext();
  const [connectors, setConnectors] = useState(() => store.getConnectors());
  useEffect(() => {
    setConnectors(store.getConnectors());
  }, [store]);
  return connectors;
}
function useConnect() {
  const { store } = useW3bContext();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState();
  const connect = useCallback(async (connector, options) => {
    setIsPending(true);
    setError(void 0);
    try {
      return await store.connect(connector, options);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsPending(false);
    }
  }, [store]);
  return { connect, isPending, error };
}
function useDisconnect() {
  const { store } = useW3bContext();
  const [isPending, setIsPending] = useState(false);
  const disconnect = useCallback(async () => {
    setIsPending(true);
    try {
      await store.disconnect();
    } finally {
      setIsPending(false);
    }
  }, [store]);
  return { disconnect, isPending };
}
function useSwitchChain() {
  const { store } = useW3bContext();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState();
  const switchChain = useCallback(async (chainId) => {
    setIsPending(true);
    setError(void 0);
    try {
      await store.switchChain(chainId);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
      throw err;
    } finally {
      setIsPending(false);
    }
  }, [store]);
  return { switchChain, isPending, error };
}
function useWalletClient() {
  const { store } = useW3bContext();
  return useObservable(store.observables.walletClient);
}
function usePublicClient() {
  const { store } = useW3bContext();
  return useObservable(store.observables.publicClient);
}
export {
  W3bContext,
  W3bProvider,
  useAccount,
  useChainId,
  useConnect,
  useConnectors,
  useDisconnect,
  useObservable,
  usePublicClient,
  useSwitchChain,
  useW3b,
  useWalletClient
};
//# sourceMappingURL=index.js.map