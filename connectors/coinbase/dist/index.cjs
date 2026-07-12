"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  coinbaseWallet: () => coinbaseWallet,
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);
var import_core = require("@w3bsauce/core");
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
      const accounts = await (0, import_core.requestAccounts)(p);
      let chainId = await (0, import_core.getChainId)(p);
      if (opts?.chainId && opts.chainId !== chainId) {
        await (0, import_core.switchEthereumChain)(p, opts.chainId);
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
      await (0, import_core.switchEthereumChain)(p, chainId);
    }
  };
}
var index_default = coinbaseWallet;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  coinbaseWallet
});
//# sourceMappingURL=index.cjs.map