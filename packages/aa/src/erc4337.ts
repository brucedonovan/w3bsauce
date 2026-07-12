import type { Address, Hex } from 'viem'

export interface SmartAccountConfig {
  /** EntryPoint address (v0.7) */
  entryPoint?: Address
  /** Bundler RPC URL */
  bundlerUrl?: string
  /** Paymaster RPC URL */
  paymasterUrl?: string
}

export interface UserOperation {
  sender: Address
  nonce: bigint
  initCode: Hex
  callData: Hex
  callGasLimit: bigint
  verificationGasLimit: bigint
  preVerificationGas: bigint
  maxFeePerGas: bigint
  maxPriorityFeePerGas: bigint
  paymasterAndData: Hex
  signature: Hex
}

/** Create a simple smart account sender address placeholder.
 *  For production, use permissionless.js to create a full smart account. */
export function createSmartAccountAddress(
  ownerAddress: Address,
  salt: bigint = 0n,
): Address {
  // Placeholder deterministic address — production should use factory.getAddress
  const hash = `${ownerAddress}${salt}` as Hex
  return (`0x${hash.slice(2, 42).padEnd(40, '0')}`) as Address
}

/** Send a user operation via bundler RPC (ERC-4337) */
export async function sendUserOperation(
  bundlerUrl: string,
  userOp: Partial<UserOperation>,
  entryPoint: Address,
): Promise<Hex> {
  const response = await fetch(bundlerUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_sendUserOperation',
      params: [userOp, entryPoint],
    }),
  })
  const json = await response.json() as { result?: Hex; error?: { message: string } }
  if (json.error) throw new Error(json.error.message)
  return json.result!
}

/** Get user operation receipt from bundler */
export async function getUserOperationReceipt(
  bundlerUrl: string,
  userOpHash: Hex,
): Promise<unknown> {
  const response = await fetch(bundlerUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_getUserOperationReceipt',
      params: [userOpHash],
    }),
  })
  const json = await response.json()
  return json.result
}

/** Estimate gas for a user operation */
export async function estimateUserOperationGas(
  bundlerUrl: string,
  userOp: Partial<UserOperation>,
  entryPoint: Address,
): Promise<Partial<UserOperation>> {
  const response = await fetch(bundlerUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_estimateUserOperationGas',
      params: [userOp, entryPoint],
    }),
  })
  const json = await response.json() as { result?: Partial<UserOperation>; error?: { message: string } }
  if (json.error) throw new Error(json.error.message)
  return json.result!
}

/** Sponsored transaction via paymaster (gasless) */
export async function getPaymasterData(
  paymasterUrl: string,
  userOp: Partial<UserOperation>,
  entryPoint: Address,
  chainId: number,
): Promise<{ paymasterAndData: Hex; callGasLimit: bigint; verificationGasLimit: bigint; preVerificationGas: bigint }> {
  const response = await fetch(paymasterUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'pm_sponsorUserOperation',
      params: [userOp, entryPoint, { type: 'paymaster', chainId: `0x${chainId.toString(16)}` }],
    }),
  })
  const json = await response.json() as { result?: { paymasterAndData: Hex; callGasLimit: string; verificationGasLimit: string; preVerificationGas: string }; error?: { message: string } }
  if (json.error) throw new Error(json.error.message)
  const r = json.result!
  return {
    paymasterAndData: r.paymasterAndData,
    callGasLimit: BigInt(r.callGasLimit),
    verificationGasLimit: BigInt(r.verificationGasLimit),
    preVerificationGas: BigInt(r.preVerificationGas),
  }
}
