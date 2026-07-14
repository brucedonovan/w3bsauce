// src/index.ts
import { connectAccounts, switchEthereumChain } from "@w3bsauce/core";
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
    connect: (options) => connectAccounts(provider, options),
    disconnect: async () => {
    },
    switchChain: (chainId) => switchEthereumChain(provider, chainId),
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
    connect: async (options2) => connectAccounts(await resolveProvider(), options2),
    disconnect: async () => {
      provider = void 0;
    },
    switchChain: async (chainId) => switchEthereumChain(await resolveProvider(), chainId),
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
export {
  discoverEIP6963Providers,
  discoverInjectedConnectors,
  injected
};
//# sourceMappingURL=index.js.map