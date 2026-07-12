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
  useCapabilities: () => useCapabilities,
  useSendCalls: () => useSendCalls
});
module.exports = __toCommonJS(react_exports);
var import_react = require("react");

// src/eip5792.ts
async function getCapabilities(provider, chainIds) {
  try {
    const result = await provider.request({
      method: "wallet_getCapabilities",
      params: chainIds ? [chainIds] : []
    });
    return result;
  } catch {
    return {};
  }
}
async function sendCalls(provider, params) {
  const result = await provider.request({
    method: "wallet_sendCalls",
    params: [params]
  });
  return result;
}
async function supportsBatchCalls(provider, chainId) {
  const hexChainId = `0x${chainId.toString(16)}`;
  const caps = await getCapabilities(provider, [hexChainId]);
  const chainCaps = caps[hexChainId];
  return chainCaps?.atomic?.status === "supported" || chainCaps?.atomic?.status === "ready";
}
async function sendCallsWithFallback(walletClient, provider, calls, options) {
  const account = walletClient.account;
  if (!account) throw new Error("No account");
  const chainId = walletClient.chain?.id ?? 1;
  const hexChainId = `0x${chainId.toString(16)}`;
  const supports = await supportsBatchCalls(provider, chainId);
  if (supports) {
    const result = await sendCalls(provider, {
      version: "1.0",
      chainId: hexChainId,
      from: account.address,
      calls,
      atomicRequired: options?.atomicRequired
    });
    return { mode: "batch", id: result.id };
  }
  const hashes = [];
  for (const call of calls) {
    const hash = await walletClient.sendTransaction({
      account,
      chain: walletClient.chain,
      to: call.to,
      data: call.data,
      value: call.value ? BigInt(call.value) : void 0
    });
    hashes.push(hash);
  }
  return { mode: "sequential", hashes };
}

// src/react.ts
function useSendCalls(provider) {
  const [isPending, setIsPending] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)();
  const [lastResult, setLastResult] = (0, import_react.useState)();
  const sendCalls2 = (0, import_react.useCallback)(async (walletClient, calls, options) => {
    if (!provider) throw new Error("Provider required for sendCalls");
    setIsPending(true);
    setError(void 0);
    try {
      const result = await sendCallsWithFallback(walletClient, provider, calls, options);
      setLastResult(result);
      return result;
    } catch (err) {
      const e = err instanceof Error ? err : new Error(String(err));
      setError(e);
      throw e;
    } finally {
      setIsPending(false);
    }
  }, [provider]);
  return { sendCalls: sendCalls2, isPending, error, lastResult };
}
function useCapabilities(provider, chainId) {
  const [capabilities, setCapabilities] = (0, import_react.useState)();
  const [supportsBatch, setSupportsBatch] = (0, import_react.useState)(false);
  const refresh = (0, import_react.useCallback)(async () => {
    if (!provider || !chainId) return;
    const caps = await getCapabilities(provider);
    setCapabilities(caps);
    setSupportsBatch(await supportsBatchCalls(provider, chainId));
  }, [provider, chainId]);
  return { capabilities, supportsBatch, refresh };
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  useCapabilities,
  useSendCalls
});
//# sourceMappingURL=react.cjs.map