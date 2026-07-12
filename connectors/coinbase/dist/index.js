// src/index.ts
import { requestAccounts, getChainId, switchEthereumChain } from "@w3bsauce/core";
var coinbaseSdk;
async function loadCoinbaseSdk() {
  if (!coinbaseSdk) {
    const mod = await import("@coinbase/wallet-sdk");
    coinbaseSdk = mod.default;
  }
  return coinbaseSdk;
}
function coinbaseWallet(options) {
  let provider;
  let sdk;
  const getProvider = async () => {
    if (provider) return provider;
    const CoinbaseWalletSDK = await loadCoinbaseSdk();
    sdk = new CoinbaseWalletSDK({
      appName: options.appName,
      appLogoUrl: options.appLogoUrl
    });
    provider = sdk.makeWeb3Provider({
      options: "all"
    });
    return provider;
  };
  return {
    id: "coinbase",
    name: "Coinbase Wallet",
    icon: "https://avatars.githubusercontent.com/u/18060244?s=280&v=4",
    rdns: "com.coinbase.wallet",
    getProvider,
    connect: async (opts) => {
      const p = await getProvider();
      const accounts = await requestAccounts(p);
      let chainId = await getChainId(p);
      if (opts?.chainId && opts.chainId !== chainId) {
        await switchEthereumChain(p, opts.chainId);
        chainId = opts.chainId;
      }
      return { accounts, chainId };
    },
    disconnect: async () => {
      provider = void 0;
      sdk = void 0;
    },
    switchChain: async (chainId) => {
      const p = await getProvider();
      await switchEthereumChain(p, chainId);
    }
  };
}
var index_default = coinbaseWallet;
export {
  coinbaseWallet,
  index_default as default
};
//# sourceMappingURL=index.js.map