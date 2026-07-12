import {
  getCallsStatus,
  getCapabilities,
  sendCalls,
  sendCallsWithFallback,
  signAuthorization,
  supportsBatchCalls,
  supportsSmartEoa,
  useCapabilities,
  useSendCalls
} from "./chunk-PSDWLBSI.js";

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
export {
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
};
//# sourceMappingURL=index.js.map