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
  return new Promise((resolve) => {
    const providers = [];
    const handler = (event) => {
      const detail = event.detail;
      if (detail && !providers.some((p) => p.info.uuid === detail.info.uuid)) {
        providers.push(detail);
      }
    };
    if (typeof window === "undefined") {
      resolve([]);
      return;
    }
    window.addEventListener("eip6963:announceProvider", handler);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    setTimeout(() => {
      window.removeEventListener("eip6963:announceProvider", handler);
      resolve(providers);
    }, timeout);
  });
}
function getLegacyProvider() {
  if (typeof window === "undefined") return void 0;
  const win = window;
  return win.ethereum;
}
function createConnectorFromDetail(detail, options) {
  const { info, provider } = detail;
  return {
    id: options?.id ?? info.rdns,
    name: options?.name ?? info.name,
    icon: info.icon,
    rdns: info.rdns,
    getProvider: async () => provider,
    connect: async (opts) => {
      const accounts = await (0, import_core.requestAccounts)(provider);
      let chainId = await (0, import_core.getChainId)(provider);
      if (opts?.chainId && opts.chainId !== chainId) {
        await (0, import_core.switchEthereumChain)(provider, opts.chainId);
        chainId = opts.chainId;
      }
      return { accounts, chainId };
    },
    disconnect: async () => {
    },
    switchChain: async (chainId) => {
      await (0, import_core.switchEthereumChain)(provider, chainId);
    },
    isAvailable: () => true
  };
}
function injected(options) {
  let cachedDetail;
  let cachedProvider;
  const resolveProvider = async () => {
    if (cachedProvider) return cachedProvider;
    const discovered = await discoverEIP6963Providers();
    if (options?.rdns) {
      cachedDetail = discovered.find((d) => d.info.rdns === options.rdns);
    } else {
      cachedDetail = discovered[0];
    }
    if (cachedDetail) {
      cachedProvider = cachedDetail.provider;
      return cachedProvider;
    }
    const legacy = getLegacyProvider();
    if (legacy) {
      cachedProvider = legacy;
      return legacy;
    }
    throw new Error("No injected wallet found");
  };
  if (options?.rdns) {
    return {
      id: options.id ?? options.rdns,
      name: options.name ?? options.rdns,
      rdns: options.rdns,
      getProvider: resolveProvider,
      connect: async (opts) => {
        const provider = await resolveProvider();
        const accounts = await (0, import_core.requestAccounts)(provider);
        let chainId = await (0, import_core.getChainId)(provider);
        if (opts?.chainId && opts.chainId !== chainId) {
          await (0, import_core.switchEthereumChain)(provider, opts.chainId);
          chainId = opts.chainId;
        }
        return { accounts, chainId };
      },
      disconnect: async () => {
        cachedProvider = void 0;
      },
      switchChain: async (chainId) => {
        const provider = await resolveProvider();
        await (0, import_core.switchEthereumChain)(provider, chainId);
      },
      isAvailable: async () => {
        const discovered = await discoverEIP6963Providers();
        return discovered.some((d) => d.info.rdns === options.rdns) || !!getLegacyProvider();
      }
    };
  }
  return {
    id: options?.id ?? "injected",
    name: options?.name ?? "Browser Wallet",
    getProvider: resolveProvider,
    connect: async (opts) => {
      const provider = await resolveProvider();
      const accounts = await (0, import_core.requestAccounts)(provider);
      let chainId = await (0, import_core.getChainId)(provider);
      if (opts?.chainId && opts.chainId !== chainId) {
        await (0, import_core.switchEthereumChain)(provider, opts.chainId);
        chainId = opts.chainId;
      }
      return { accounts, chainId };
    },
    disconnect: async () => {
      cachedProvider = void 0;
    },
    switchChain: async (chainId) => {
      const provider = await resolveProvider();
      await (0, import_core.switchEthereumChain)(provider, chainId);
    }
  };
}
async function discoverInjectedConnectors() {
  const details = await discoverEIP6963Providers();
  if (details.length > 0) {
    return details.map((d) => createConnectorFromDetail(d));
  }
  const legacy = getLegacyProvider();
  if (legacy) {
    return [injected({ id: "injected", name: "Browser Wallet" })];
  }
  return [];
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  discoverEIP6963Providers,
  discoverInjectedConnectors,
  injected
});
//# sourceMappingURL=index.cjs.map