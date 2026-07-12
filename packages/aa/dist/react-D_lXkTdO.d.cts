import * as viem from 'viem';
import { Hex, Address, WalletClient } from 'viem';
import { EIP1193Provider } from '@w3bsauce/core';

interface WalletCall {
    to: Address;
    data?: Hex;
    value?: Hex;
}
interface SendCallsParams {
    version: string;
    chainId: Hex;
    from: Address;
    calls: WalletCall[];
    atomicRequired?: boolean;
}
interface WalletCapabilities {
    [chainId: string]: {
        atomic?: {
            status: 'supported' | 'ready' | 'unsupported';
        };
        paymasterService?: {
            supported: boolean;
        };
        sessionKeys?: {
            supported: boolean;
        };
    };
}
/** Check if wallet supports EIP-5792 capabilities */
declare function getCapabilities(provider: EIP1193Provider, chainIds?: Hex[]): Promise<WalletCapabilities>;
/** Send batched calls via EIP-5792 */
declare function sendCalls(provider: EIP1193Provider, params: SendCallsParams): Promise<{
    id: string;
}>;
/** Get status of a batched call */
declare function getCallsStatus(provider: EIP1193Provider, batchId: string): Promise<{
    status: number;
    receipts?: unknown[];
}>;
/** Check if wallet supports batched calls on a chain */
declare function supportsBatchCalls(provider: EIP1193Provider, chainId: number): Promise<boolean>;
/** Send calls with graceful EOA fallback — tries wallet_sendCalls, falls back to sequential sendTransaction */
declare function sendCallsWithFallback(walletClient: WalletClient, provider: EIP1193Provider, calls: WalletCall[], options?: {
    atomicRequired?: boolean;
}): Promise<{
    mode: 'batch' | 'sequential';
    id?: string;
    hashes?: Hex[];
}>;
/** EIP-7702: sign authorization for smart EOA delegation */
declare function signAuthorization(walletClient: WalletClient, params: {
    contractAddress: Address;
    chainId: number;
    nonce?: number;
}): Promise<unknown>;
/** Check if wallet supports EIP-7702 smart EOA */
declare function supportsSmartEoa(provider: EIP1193Provider, chainId: number): Promise<boolean>;

declare function useSendCalls(provider?: EIP1193Provider): {
    sendCalls: (walletClient: WalletClient, calls: WalletCall[], options?: {
        atomicRequired?: boolean;
    }) => Promise<{
        mode: "batch" | "sequential";
        id?: string;
        hashes?: viem.Hex[];
    }>;
    isPending: boolean;
    error: Error | undefined;
    lastResult: {
        mode: "batch" | "sequential";
        id?: string;
        hashes?: `0x${string}`[];
    } | undefined;
};
declare function useCapabilities(provider?: EIP1193Provider, chainId?: number): {
    capabilities: unknown;
    supportsBatch: boolean;
    refresh: () => Promise<void>;
};

export { type SendCallsParams as S, type WalletCall as W, type WalletCapabilities as a, getCapabilities as b, sendCallsWithFallback as c, signAuthorization as d, supportsBatchCalls as e, supportsSmartEoa as f, getCallsStatus as g, useSendCalls as h, sendCalls as s, useCapabilities as u };
