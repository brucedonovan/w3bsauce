// src/index.ts
import { inject, provide, ref, onUnmounted, computed } from "vue";
import { createW3bStore, w3bStore } from "@w3bsauce/core";
var W3bStoreKey = /* @__PURE__ */ Symbol("w3bsauce");
function provideW3b(options) {
  const store = options?.store ?? (options?.config ? createW3bStore(options.config) : w3bStore);
  if (options?.config) store.updateConfig(options.config);
  if (options?.connectors) store.registerConnectors(options.connectors);
  provide(W3bStoreKey, store);
  return store;
}
function useW3bStore() {
  const store = inject(W3bStoreKey);
  if (!store) throw new Error("useW3bStore must be used after provideW3b");
  return store;
}
function useW3bState() {
  const store = useW3bStore();
  const state = ref(store.getState());
  const unsub = store.subscribe((s) => {
    state.value = s;
  });
  onUnmounted(unsub);
  return state;
}
function useAccount() {
  const state = useW3bState();
  return computed(() => ({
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
  return computed(() => state.value.chainId);
}
function useConnect() {
  const store = useW3bStore();
  const isPending = ref(false);
  const error = ref();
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
  const isPending = ref(false);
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
  const isPending = ref(false);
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
export {
  W3bStoreKey,
  provideW3b,
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useW3bState,
  useW3bStore
};
//# sourceMappingURL=index.js.map