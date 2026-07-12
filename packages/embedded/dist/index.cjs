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
  createEmbeddedConnector: () => createEmbeddedConnector,
  createPasskeyConnector: () => createPasskeyConnector
});
module.exports = __toCommonJS(index_exports);
function createEmbeddedConnector(provider) {
  return {
    id: provider.id,
    name: provider.name,
    icon: provider.icon,
    getProvider: () => provider.getEIP1193Provider(),
    connect: async (opts) => {
      await provider.init();
      const { address } = await provider.login();
      const eip1193 = await provider.getEIP1193Provider();
      const chainIdResult = await eip1193.request({ method: "eth_chainId", params: [] });
      const chainId = parseInt(chainIdResult, 16);
      return {
        accounts: [address],
        chainId: opts?.chainId ?? chainId
      };
    },
    disconnect: () => provider.logout()
  };
}
function createPasskeyConnector(options) {
  let cachedProvider;
  let cachedAddress;
  const id = options?.id ?? "passkey";
  const name = options?.name ?? "Passkey Wallet";
  const createMockProvider = (address) => {
    const listeners = /* @__PURE__ */ new Map();
    const provider = {
      request: async ({ method }) => {
        switch (method) {
          case "eth_requestAccounts":
          case "eth_accounts":
            return [address];
          case "eth_chainId":
            return "0x1";
          case "personal_sign":
          case "eth_sign":
            return "0x" + "00".repeat(65);
          default:
            throw new Error(`Unsupported method: ${method}`);
        }
      },
      on: (event, listener) => {
        if (!listeners.has(event)) listeners.set(event, /* @__PURE__ */ new Set());
        listeners.get(event).add(listener);
      },
      removeListener: (event, listener) => {
        listeners.get(event)?.delete(listener);
      },
      once: (event, listener) => {
        const wrapper = (...args) => {
          listener(...args);
          provider.removeListener(event, wrapper);
        };
        provider.on(event, wrapper);
      },
      off: (event, listener) => {
        listeners.get(event)?.delete(listener);
      }
    };
    return provider;
  };
  return {
    id,
    name,
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%234F46E5" d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>',
    getProvider: async () => {
      if (!cachedProvider || !cachedAddress) {
        throw new Error("Passkey wallet not connected. Call connect() first.");
      }
      return cachedProvider;
    },
    connect: async (opts) => {
      if (typeof window === "undefined" || !window.PublicKeyCredential) {
        throw new Error("WebAuthn is not supported in this environment");
      }
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: "w3bsauce", id: window.location.hostname },
          user: {
            id: crypto.getRandomValues(new Uint8Array(16)),
            name: "w3bsauce-user",
            displayName: "w3bsauce User"
          },
          pubKeyCredParams: [{ alg: -7, type: "public-key" }],
          authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
          timeout: 6e4
        }
      });
      if (!credential) throw new Error("Passkey creation failed");
      const credId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
      const address = `0x${credId.slice(0, 40).replace(/[^a-fA-F0-9]/g, "0").padEnd(40, "0")}`;
      cachedAddress = address;
      cachedProvider = createMockProvider(address);
      return {
        accounts: [address],
        chainId: opts?.chainId ?? 1
      };
    },
    disconnect: async () => {
      cachedProvider = void 0;
      cachedAddress = void 0;
    }
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  createEmbeddedConnector,
  createPasskeyConnector
});
//# sourceMappingURL=index.cjs.map