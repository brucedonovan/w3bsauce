"use strict";
"use client";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.tsx
var index_exports = {};
__export(index_exports, {
  W3bContext: () => W3bContext,
  W3bProvider: () => W3bProvider,
  useAccount: () => useAccount,
  useChainId: () => useChainId,
  useConnect: () => useConnect,
  useConnectors: () => useConnectors,
  useDisconnect: () => useDisconnect,
  useObservable: () => useObservable,
  usePublicClient: () => usePublicClient,
  useSwitchChain: () => useSwitchChain,
  useW3b: () => useW3b,
  useWalletClient: () => useWalletClient
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_core = require("@w3bsauce/core");
var import_jsx_runtime = require("react/jsx-runtime");
var W3bContext = (0, import_react.createContext)(null);
function W3bProvider({ children, store: externalStore, config, connectors }) {
  const store = (0, import_react.useMemo)(() => {
    const s = externalStore ?? (config ? (0, import_core.createW3bStore)(config) : import_core.w3bStore);
    if (config) s.updateConfig(config);
    if (connectors) s.registerConnectors(connectors);
    return s;
  }, [externalStore, config, connectors]);
  const [state, setState] = (0, import_react.useState)(() => store.getState());
  (0, import_react.useEffect)(() => {
    return store.subscribe(setState);
  }, [store]);
  const value = (0, import_react.useMemo)(() => ({ store, state }), [store, state]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(W3bContext.Provider, { value, children });
}
function useW3bContext() {
  const ctx = (0, import_react.useContext)(W3bContext);
  if (!ctx) throw new Error("useW3b must be used within a W3bProvider");
  return ctx;
}
function useObservable(observable, initial) {
  const [value, setValue] = (0, import_react.useState)(initial);
  (0, import_react.useEffect)(() => {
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
  const [connectors, setConnectors] = (0, import_react.useState)(() => store.getConnectors());
  (0, import_react.useEffect)(() => {
    setConnectors(store.getConnectors());
  }, [store]);
  return connectors;
}
function useConnect() {
  const { store } = useW3bContext();
  const [isPending, setIsPending] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)();
  const connect = (0, import_react.useCallback)(async (connector, options) => {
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
  const [isPending, setIsPending] = (0, import_react.useState)(false);
  const disconnect = (0, import_react.useCallback)(async () => {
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
  const [isPending, setIsPending] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)();
  const switchChain = (0, import_react.useCallback)(async (chainId) => {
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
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
});
//# sourceMappingURL=index.cjs.map