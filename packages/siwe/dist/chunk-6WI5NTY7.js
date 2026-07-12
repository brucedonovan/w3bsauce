// src/index.ts
import {
  createSiweMessage,
  generateSiweNonce,
  parseSiweMessage,
  verifySiweMessage
} from "viem/siwe";
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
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
  const nonce = config.getNonce ? await config.getNonce() : generateSiweNonce();
  const message = createSiweMessage({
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
  const client = createPublicClient({ chain: mainnet, transport: http() });
  return verifySiweMessage(client, {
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

export {
  createSiweMessage,
  generateSiweNonce,
  parseSiweMessage,
  verifySiweMessage,
  createSiweMessageForSign,
  signInWithEthereum,
  verifySiweSession,
  getSiweSession,
  clearSiweSession
};
//# sourceMappingURL=chunk-6WI5NTY7.js.map