export { S as SendCallsParams, W as WalletCall, a as WalletCapabilities, g as getCallsStatus, b as getCapabilities, s as sendCalls, c as sendCallsWithFallback, d as signAuthorization, e as supportsBatchCalls, f as supportsSmartEoa, u as useCapabilities, h as useSendCalls } from './react-D_lXkTdO.cjs';
import { Address, Hex } from 'viem';
import '@w3bsauce/core';

interface SmartAccountConfig {
    /** EntryPoint address (v0.7) */
    entryPoint?: Address;
    /** Bundler RPC URL */
    bundlerUrl?: string;
    /** Paymaster RPC URL */
    paymasterUrl?: string;
}
interface UserOperation {
    sender: Address;
    nonce: bigint;
    initCode: Hex;
    callData: Hex;
    callGasLimit: bigint;
    verificationGasLimit: bigint;
    preVerificationGas: bigint;
    maxFeePerGas: bigint;
    maxPriorityFeePerGas: bigint;
    paymasterAndData: Hex;
    signature: Hex;
}
/** Create a simple smart account sender address placeholder.
 *  For production, use permissionless.js to create a full smart account. */
declare function createSmartAccountAddress(ownerAddress: Address, salt?: bigint): Address;
/** Send a user operation via bundler RPC (ERC-4337) */
declare function sendUserOperation(bundlerUrl: string, userOp: Partial<UserOperation>, entryPoint: Address): Promise<Hex>;
/** Get user operation receipt from bundler */
declare function getUserOperationReceipt(bundlerUrl: string, userOpHash: Hex): Promise<unknown>;
/** Estimate gas for a user operation */
declare function estimateUserOperationGas(bundlerUrl: string, userOp: Partial<UserOperation>, entryPoint: Address): Promise<Partial<UserOperation>>;
/** Sponsored transaction via paymaster (gasless) */
declare function getPaymasterData(paymasterUrl: string, userOp: Partial<UserOperation>, entryPoint: Address, chainId: number): Promise<{
    paymasterAndData: Hex;
    callGasLimit: bigint;
    verificationGasLimit: bigint;
    preVerificationGas: bigint;
}>;

export { type SmartAccountConfig, type UserOperation, createSmartAccountAddress, estimateUserOperationGas, getPaymasterData, getUserOperationReceipt, sendUserOperation };
