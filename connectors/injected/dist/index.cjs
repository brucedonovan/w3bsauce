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
  discoverEIP6963Providers: () => discoverEIP6963Providers,
  discoverInjectedConnectors: () => discoverInjectedConnectors,
  injected: () => injected
});
module.exports = __toCommonJS(index_exports);
var import_core = require("@w3bsauce/core");
function discoverEIP6963Providers(timeout = 300) {
  if (typeof window === "undefined") return Promise.resolve([]);
  return new Promise((resolve) => {
    const found = [];
    const onAnnounce = (event) => {
      const { detail } = event;
      if (detail && !found.some((d) => d.info.uuid === detail.info.uuid)) {
        found.push(detail);
      }
    };
    window.addEventListener("eip6963:announceProvider", onAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    setTimeout(() => {
      window.removeEventListener("eip6963:announceProvider", onAnnounce);
      resolve(found);
    }, timeout);
  });
}
function getLegacyProvider() {
  if (typeof window === "undefined") return void 0;
  return window.ethereum;
}
function connectorFromDetail(detail) {
  const { info, provider } = detail;
  return {
    id: info.rdns,
    name: info.name,
    icon: info.icon,
    rdns: info.rdns,
    getProvider: async () => provider,
    connect: (options) => (0, import_core.connectAccounts)(provider, options),
    disconnect: async () => {
    },
    switchChain: (chainId) => (0, import_core.switchEthereumChain)(provider, chainId),
    isAvailable: () => true
  };
}
function injected(options) {
  const { rdns, id, name } = options ?? {};
  let provider;
  const resolveProvider = async () => {
    if (provider) return provider;
    const discovered = await discoverEIP6963Providers();
    const match = rdns ? discovered.find((d) => d.info.rdns === rdns) : discovered[0];
    provider = match?.provider ?? getLegacyProvider();
    if (!provider) throw new Error("No injected wallet found");
    return provider;
  };
  return {
    id: id ?? rdns ?? "injected",
    name: name ?? rdns ?? "Browser Wallet",
    rdns,
    getProvider: resolveProvider,
    connect: async (options2) => (0, import_core.connectAccounts)(await resolveProvider(), options2),
    disconnect: async () => {
      provider = void 0;
    },
    switchChain: async (chainId) => (0, import_core.switchEthereumChain)(await resolveProvider(), chainId),
    isAvailable: rdns ? async () => {
      const discovered = await discoverEIP6963Providers();
      return discovered.some((d) => d.info.rdns === rdns) || !!getLegacyProvider();
    } : void 0
  };
}
async function discoverInjectedConnectors() {
  const details = await discoverEIP6963Providers();
  if (details.length > 0) return details.map(connectorFromDetail);
  return getLegacyProvider() ? [injected()] : [];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  discoverEIP6963Providers,
  discoverInjectedConnectors,
  injected
});
//# sourceMappingURL=index.cjs.map