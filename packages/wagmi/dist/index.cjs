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
  fromWagmiConnector: () => fromWagmiConnector,
  toWagmiConnector: () => toWagmiConnector,
  w3bConnectorsToWagmi: () => w3bConnectorsToWagmi
});
module.exports = __toCommonJS(index_exports);
var import_core = require("@w3bsauce/core");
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
      const accounts = await (0, import_core.requestAccounts)(p);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  fromWagmiConnector,
  toWagmiConnector,
  w3bConnectorsToWagmi
});
//# sourceMappingURL=index.cjs.map