"use strict";
"use client";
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

// src/react.ts
var react_exports = {};
__export(react_exports, {
  useSiwe: () => useSiwe
});
module.exports = __toCommonJS(react_exports);
var import_react = require("react");

// src/index.ts
var import_siwe = require("viem/siwe");
var import_viem = require("viem");
var import_chains = require("viem/chains");
var DEFAULT_STORAGE_KEY = "w3bsauce.siwe.session";
function loadSession(key) {
  if (typeof localStorage === "undefined") return void 0;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : void 0;
  } catch {
    return void 0;
  }
}
function saveSession(key, session) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(key, JSON.stringify(session));
}
function clearSession(key) {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(key);
}
async function createSiweMessageForSign(address, chainId, config) {
  const nonce = config.getNonce ? await config.getNonce() : (0, import_siwe.generateSiweNonce)();
  const message = (0, import_siwe.createSiweMessage)({
    address,
    chainId,
    domain: config.domain,
    nonce,
    uri: config.uri,
    version: config.version ?? "1",
    statement: config.statement
  });
  return { message, nonce };
}
async function signInWithEthereum(walletClient, config) {
  const account = walletClient.account;
  if (!account) throw new Error("No account on wallet client");
  const chainId = walletClient.chain?.id ?? 1;
  const { message, nonce } = await createSiweMessageForSign(account.address, chainId, config);
  const signature = await walletClient.signMessage({
    account,
    message
  });
  const session = {
    address: account.address,
    chainId,
    message,
    signature,
    nonce,
    issuedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  if (config.verifyUrl) {
    const res = await fetch(config.verifyUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, signature })
    });
    if (!res.ok) throw new Error("SIWE verification failed");
  }
  const key = config.storageKey ?? DEFAULT_STORAGE_KEY;
  saveSession(key, session);
  return session;
}
async function verifySiweSession(session, config) {
  const client = (0, import_viem.createPublicClient)({ chain: import_chains.mainnet, transport: (0, import_viem.http)() });
  return (0, import_siwe.verifySiweMessage)(client, {
    address: session.address,
    message: session.message,
    signature: session.signature,
    domain: config?.domain,
    nonce: session.nonce,
    time: /* @__PURE__ */ new Date()
  });
}
function getSiweSession(storageKey = DEFAULT_STORAGE_KEY) {
  return loadSession(storageKey);
}
function clearSiweSession(storageKey = DEFAULT_STORAGE_KEY) {
  clearSession(storageKey);
}

// src/react.ts
function useSiwe(config) {
  const [session, setSession] = (0, import_react.useState)(
    () => getSiweSession(config.storageKey)
  );
  const [isPending, setIsPending] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)();
  const signIn = (0, import_react.useCallback)(async (walletClient) => {
    setIsPending(true);
    setError(void 0);
    try {
      const s = await signInWithEthereum(walletClient, config);
      setSession(s);
      return s;
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsPending(false);
    }
  }, [config]);
  const signOut = (0, import_react.useCallback)(() => {
    clearSiweSession(config.storageKey);
    setSession(void 0);
  }, [config.storageKey]);
  const verify = (0, import_react.useCallback)(async () => {
    if (!session) return false;
    return verifySiweSession(session, { domain: config.domain });
  }, [session, config.domain]);
  return {
    session,
    isAuthenticated: !!session,
    isPending,
    error,
    signIn,
    signOut,
    verify
  };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useSiwe
});
//# sourceMappingURL=react.cjs.map