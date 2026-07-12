// src/index.ts
import { requestAccounts } from "@w3bsauce/core";
function fromWagmiConnector(wagmiConnector) {
  return {
    id: wagmiConnector.id,
    name: wagmiConnector.name,
    icon: wagmiConnector.icon,
    getProvider: async () => await wagmiConnector.getProvider(),
    connect: async (opts) => {
      const result = await wagmiConnector.connect({ chainId: opts?.chainId });
      return {
        accounts: [...result.accounts],
        chainId: result.chainId
      };
    },
    disconnect: () => wagmiConnector.disconnect(),
    switchChain: wagmiConnector.switchChain ? async (chainId) => {
      await wagmiConnector.switchChain({ chainId });
    } : void 0,
    isAvailable: wagmiConnector.isAuthorized ? () => wagmiConnector.isAuthorized() : void 0
  };
}
function toWagmiConnector(w3bConnector) {
  let provider;
  return {
    id: w3bConnector.id,
    name: w3bConnector.name,
    icon: w3bConnector.icon,
    type: "w3bsauce",
    connect: async (parameters) => {
      const result = await w3bConnector.connect({ chainId: parameters?.chainId });
      provider = await w3bConnector.getProvider();
      return { accounts: result.accounts, chainId: result.chainId };
    },
    disconnect: async () => {
      await w3bConnector.disconnect();
      provider = void 0;
    },
    getProvider: async () => {
      if (!provider) provider = await w3bConnector.getProvider();
      return provider;
    },
    getAccounts: async () => {
      const p = provider ?? await w3bConnector.getProvider();
      const accounts = await requestAccounts(p);
      return accounts;
    },
    switchChain: w3bConnector.switchChain ? async ({ chainId }) => {
      await w3bConnector.switchChain(chainId);
      return { id: chainId };
    } : void 0
  };
}
function w3bConnectorsToWagmi(connectors) {
  return connectors.map(toWagmiConnector);
}
export {
  fromWagmiConnector,
  toWagmiConnector,
  w3bConnectorsToWagmi
};
//# sourceMappingURL=index.js.map