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
  createSmartAccountAddress: () => createSmartAccountAddress,
  estimateUserOperationGas: () => estimateUserOperationGas,
  getCallsStatus: () => getCallsStatus,
  getCapabilities: () => getCapabilities,
  getPaymasterData: () => getPaymasterData,
  getUserOperationReceipt: () => getUserOperationReceipt,
  sendCalls: () => sendCalls,
  sendCallsWithFallback: () => sendCallsWithFallback,
  sendUserOperation: () => sendUserOperation,
  signAuthorization: () => signAuthorization,
  supportsBatchCalls: () => supportsBatchCalls,
  supportsSmartEoa: () => supportsSmartEoa,
  useCapabilities: () => useCapabilities,
  useSendCalls: () => useSendCalls
});
module.exports = __toCommonJS(src_exports);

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
async function getCallsStatus(provider, batchId) {
  const result = await provider.request({
    method: "wallet_getCallsStatus",
    params: [batchId]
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
async function signAuthorization(walletClient, params) {
  return walletClient.request({
    method: "wallet_signAuthorization",
    params: [{
      address: params.contractAddress,
      chainId: params.chainId,
      nonce: params.nonce
    }]
  });
}
async function supportsSmartEoa(provider, chainId) {
  const hexChainId = `0x${chainId.toString(16)}`;
  const caps = await getCapabilities(provider, [hexChainId]);
  return !!caps[hexChainId];
}

// src/erc4337.ts
function createSmartAccountAddress(ownerAddress, salt = 0n) {
  const hash = `${ownerAddress}${salt}`;
  return `0x${hash.slice(2, 42).padEnd(40, "0")}`;
}
async function sendUserOperation(bundlerUrl, userOp, entryPoint) {
  const response = await fetch(bundlerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_sendUserOperation",
      params: [userOp, entryPoint]
    })
  });
  const json = await response.json();
  if (json.error) throw new Error(json.error.message);
  return json.result;
}
async function getUserOperationReceipt(bundlerUrl, userOpHash) {
  const response = await fetch(bundlerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_getUserOperationReceipt",
      params: [userOpHash]
    })
  });
  const json = await response.json();
  return json.result;
}
async function estimateUserOperationGas(bundlerUrl, userOp, entryPoint) {
  const response = await fetch(bundlerUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_estimateUserOperationGas",
      params: [userOp, entryPoint]
    })
  });
  const json = await response.json();
  if (json.error) throw new Error(json.error.message);
  return json.result;
}
async function getPaymasterData(paymasterUrl, userOp, entryPoint, chainId) {
  const response = await fetch(paymasterUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "pm_sponsorUserOperation",
      params: [userOp, entryPoint, { type: "paymaster", chainId: `0x${chainId.toString(16)}` }]
    })
  });
  const json = await response.json();
  if (json.error) throw new Error(json.error.message);
  const r = json.result;
  return {
    paymasterAndData: r.paymasterAndData,
    callGasLimit: BigInt(r.callGasLimit),
    verificationGasLimit: BigInt(r.verificationGasLimit),
    preVerificationGas: BigInt(r.preVerificationGas)
  };
}

// src/react.ts
var import_react = require("react");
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
  createSmartAccountAddress,
  estimateUserOperationGas,
  getCallsStatus,
  getCapabilities,
  getPaymasterData,
  getUserOperationReceipt,
  sendCalls,
  sendCallsWithFallback,
  sendUserOperation,
  signAuthorization,
  supportsBatchCalls,
  supportsSmartEoa,
  useCapabilities,
  useSendCalls
});
//# sourceMappingURL=index.cjs.map