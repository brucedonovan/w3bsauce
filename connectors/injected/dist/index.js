// src/index.ts
import { requestAccounts, getChainId, switchEthereumChain } from "@w3bsauce/core";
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
      const accounts = await requestAccounts(provider);
      let chainId = await getChainId(provider);
      if (opts?.chainId && opts.chainId !== chainId) {
        await switchEthereumChain(provider, opts.chainId);
        chainId = opts.chainId;
      }
      return { accounts, chainId };
    },
    disconnect: async () => {
    },
    switchChain: async (chainId) => {
      await switchEthereumChain(provider, chainId);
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
        const accounts = await requestAccounts(provider);
        let chainId = await getChainId(provider);
        if (opts?.chainId && opts.chainId !== chainId) {
          await switchEthereumChain(provider, opts.chainId);
          chainId = opts.chainId;
        }
        return { accounts, chainId };
      },
      disconnect: async () => {
        cachedProvider = void 0;
      },
      switchChain: async (chainId) => {
        const provider = await resolveProvider();
        await switchEthereumChain(provider, chainId);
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
      const accounts = await requestAccounts(provider);
      let chainId = await getChainId(provider);
      if (opts?.chainId && opts.chainId !== chainId) {
        await switchEthereumChain(provider, opts.chainId);
        chainId = opts.chainId;
      }
      return { accounts, chainId };
    },
    disconnect: async () => {
      cachedProvider = void 0;
    },
    switchChain: async (chainId) => {
      const provider = await resolveProvider();
      await switchEthereumChain(provider, chainId);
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
export {
  discoverEIP6963Providers,
  discoverInjectedConnectors,
  injected
};
//# sourceMappingURL=index.js.map