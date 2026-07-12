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
var src_exports = {};
__export(src_exports, {
  clearSiweSession: () => clearSiweSession,
  createSiweMessage: () => import_siwe.createSiweMessage,
  createSiweMessageForSign: () => createSiweMessageForSign,
  generateSiweNonce: () => import_siwe.generateSiweNonce,
  getSiweSession: () => getSiweSession,
  parseSiweMessage: () => import_siwe.parseSiweMessage,
  signInWithEthereum: () => signInWithEthereum,
  verifySiweMessage: () => import_siwe.verifySiweMessage,
  verifySiweSession: () => verifySiweSession
});
module.exports = __toCommonJS(src_exports);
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
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  clearSiweSession,
  createSiweMessage,
  createSiweMessageForSign,
  generateSiweNonce,
  getSiweSession,
  parseSiweMessage,
  signInWithEthereum,
  verifySiweMessage,
  verifySiweSession
});
//# sourceMappingURL=index.cjs.map