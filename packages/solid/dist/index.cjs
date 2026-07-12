"use strict";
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
  W3bProvider: () => W3bProvider,
  useAccount: () => useAccount,
  useChainId: () => useChainId,
  useConnect: () => useConnect,
  useDisconnect: () => useDisconnect,
  useSwitchChain: () => useSwitchChain,
  useW3bState: () => useW3bState,
  useW3bStore: () => useW3bStore
});
module.exports = __toCommonJS(index_exports);
var import_solid_js = require("solid-js");
var import_core = require("@w3bsauce/core");
var import_jsx_runtime = require("solid-js/jsx-runtime");
var W3bContext = (0, import_solid_js.createContext)();
function W3bProvider(props) {
  const store = props.store ?? (props.config ? (0, import_core.createW3bStore)(props.config) : import_core.w3bStore);
  if (props.config) store.updateConfig(props.config);
  if (props.connectors) store.registerConnectors(props.connectors);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(W3bContext.Provider, { value: store, children: props.children });
}
function useW3bStore() {
  const store = (0, import_solid_js.useContext)(W3bContext);
  if (!store) throw new Error("useW3bStore must be used within W3bProvider");
  return store;
}
function useW3bState() {
  const store = useW3bStore();
  const [state, setState] = (0, import_solid_js.createSignal)(store.getState());
  const unsub = store.subscribe(setState);
  (0, import_solid_js.onCleanup)(unsub);
  return state;
}
function useAccount() {
  const state = useW3bState();
  return () => ({
    address: state().address,
    accounts: state().accounts,
    isConnected: state().status === "connected",
    isConnecting: state().status === "connecting",
    status: state().status,
    connector: state().connector
  });
}
function useChainId() {
  const state = useW3bState();
  return () => state().chainId;
}
function useConnect() {
  const store = useW3bStore();
  const [isPending, setIsPending] = (0, import_solid_js.createSignal)(false);
  const [error, setError] = (0, import_solid_js.createSignal)();
  const connect = async (connector, options) => {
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
  };
  return { connect, isPending, error };
}
function useDisconnect() {
  const store = useW3bStore();
  const [isPending, setIsPending] = (0, import_solid_js.createSignal)(false);
  const disconnect = async () => {
    setIsPending(true);
    try {
      await store.disconnect();
    } finally {
      setIsPending(false);
    }
  };
  return { disconnect, isPending };
}
function useSwitchChain() {
  const store = useW3bStore();
  const [isPending, setIsPending] = (0, import_solid_js.createSignal)(false);
  const switchChain = async (chainId) => {
    setIsPending(true);
    try {
      await store.switchChain(chainId);
    } finally {
      setIsPending(false);
    }
  };
  return { switchChain, isPending };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  W3bProvider,
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useW3bState,
  useW3bStore
});
//# sourceMappingURL=index.cjs.map