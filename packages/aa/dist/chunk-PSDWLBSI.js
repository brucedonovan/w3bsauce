// src/react.ts
import { useState, useCallback } from "react";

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

// src/react.ts
function useSendCalls(provider) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState();
  const [lastResult, setLastResult] = useState();
  const sendCalls2 = useCallback(async (walletClient, calls, options) => {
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
  const [capabilities, setCapabilities] = useState();
  const [supportsBatch, setSupportsBatch] = useState(false);
  const refresh = useCallback(async () => {
    if (!provider || !chainId) return;
    const caps = await getCapabilities(provider);
    setCapabilities(caps);
    setSupportsBatch(await supportsBatchCalls(provider, chainId));
  }, [provider, chainId]);
  return { capabilities, supportsBatch, refresh };
}

export {
  getCapabilities,
  sendCalls,
  getCallsStatus,
  supportsBatchCalls,
  sendCallsWithFallback,
  signAuthorization,
  supportsSmartEoa,
  useSendCalls,
  useCapabilities
};
//# sourceMappingURL=chunk-PSDWLBSI.js.map