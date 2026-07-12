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

// src/index.ts
var index_exports = {};
__export(index_exports, {
  W3bStoreKey: () => W3bStoreKey,
  provideW3b: () => provideW3b,
  useAccount: () => useAccount,
  useChainId: () => useChainId,
  useConnect: () => useConnect,
  useDisconnect: () => useDisconnect,
  useSwitchChain: () => useSwitchChain,
  useW3bState: () => useW3bState,
  useW3bStore: () => useW3bStore
});
module.exports = __toCommonJS(index_exports);
var import_vue = require("vue");
var import_core = require("@w3bsauce/core");
var W3bStoreKey = /* @__PURE__ */ Symbol("w3bsauce");
function provideW3b(options) {
  const store = options?.store ?? (options?.config ? (0, import_core.createW3bStore)(options.config) : import_core.w3bStore);
  if (options?.config) store.updateConfig(options.config);
  if (options?.connectors) store.registerConnectors(options.connectors);
  (0, import_vue.provide)(W3bStoreKey, store);
  return store;
}
function useW3bStore() {
  const store = (0, import_vue.inject)(W3bStoreKey);
  if (!store) throw new Error("useW3bStore must be used after provideW3b");
  return store;
}
function useW3bState() {
  const store = useW3bStore();
  const state = (0, import_vue.ref)(store.getState());
  const unsub = store.subscribe((s) => {
    state.value = s;
  });
  (0, import_vue.onUnmounted)(unsub);
  return state;
}
function useAccount() {
  const state = useW3bState();
  return (0, import_vue.computed)(() => ({
    address: state.value.address,
    accounts: state.value.accounts,
    isConnected: state.value.status === "connected",
    isConnecting: state.value.status === "connecting",
    status: state.value.status,
    connector: state.value.connector
  }));
}
function useChainId() {
  const state = useW3bState();
  return (0, import_vue.computed)(() => state.value.chainId);
}
function useConnect() {
  const store = useW3bStore();
  const isPending = (0, import_vue.ref)(false);
  const error = (0, import_vue.ref)();
  const connect = async (connector, options) => {
    isPending.value = true;
    error.value = void 0;
    try {
      return await store.connect(connector, options);
    } catch (err) {
      error.value = err instanceof Error ? err : new Error(String(err));
      throw err;
    } finally {
      isPending.value = false;
    }
  };
  return { connect, isPending, error };
}
function useDisconnect() {
  const store = useW3bStore();
  const isPending = (0, import_vue.ref)(false);
  const disconnect = async () => {
    isPending.value = true;
    try {
      await store.disconnect();
    } finally {
      isPending.value = false;
    }
  };
  return { disconnect, isPending };
}
function useSwitchChain() {
  const store = useW3bStore();
  const isPending = (0, import_vue.ref)(false);
  const switchChain = async (chainId) => {
    isPending.value = true;
    try {
      await store.switchChain(chainId);
    } finally {
      isPending.value = false;
    }
  };
  return { switchChain, isPending };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  W3bStoreKey,
  provideW3b,
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useW3bState,
  useW3bStore
});
//# sourceMappingURL=index.cjs.map