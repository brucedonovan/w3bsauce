// src/index.tsx
import { createContext, useContext, createSignal, onCleanup } from "solid-js";
import { createW3bStore, w3bStore } from "@w3bsauce/core";
import { jsx } from "solid-js/jsx-runtime";
var W3bContext = createContext();
function W3bProvider(props) {
  const store = props.store ?? (props.config ? createW3bStore(props.config) : w3bStore);
  if (props.config) store.updateConfig(props.config);
  if (props.connectors) store.registerConnectors(props.connectors);
  return /* @__PURE__ */ jsx(W3bContext.Provider, { value: store, children: props.children });
}
function useW3bStore() {
  const store = useContext(W3bContext);
  if (!store) throw new Error("useW3bStore must be used within W3bProvider");
  return store;
}
function useW3bState() {
  const store = useW3bStore();
  const [state, setState] = createSignal(store.getState());
  const unsub = store.subscribe(setState);
  onCleanup(unsub);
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
  const [isPending, setIsPending] = createSignal(false);
  const [error, setError] = createSignal();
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
  const [isPending, setIsPending] = createSignal(false);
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
  const [isPending, setIsPending] = createSignal(false);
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
export {
  W3bProvider,
  useAccount,
  useChainId,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useW3bState,
  useW3bStore
};
//# sourceMappingURL=index.js.map