import { type Chain } from "viem";
export type EntryPointVersion = "0.6" | "0.7";
export type AccountKind = "kernel" | "safe" | "light";
export type AAConfig = {
    chain: Chain;
    entryPoint: EntryPointVersion;
    bundlerUrl: string;
    accountKind: AccountKind;
    paymaster?: any;
};
export type AAClient = {
    address(): Promise<`0x${string}`>;
    sendUserOperation(input: {
        calls: {
            to: `0x${string}`;
            value?: bigint;
            data?: `0x${string}`;
        }[];
    }): Promise<`0x${string}`>;
    waitForReceipt(hash: `0x${string}`): Promise<any>;
    estimate(input: {
        calls: {
            to: `0x${string}`;
            data?: `0x${string}`;
            value?: bigint;
        }[];
    }): Promise<any>;
    on(event: "op:sent" | "op:included" | "op:failed", cb: (p: any) => void): () => void;
    chainId: number;
};
export type OwnerLike = {
    address: `0x${string}`;
    sign?: (args: {
        hash: `0x${string}`;
    }) => Promise<`0x${string}`>;
    signMessage?: (args: {
        message: {
            raw: Uint8Array;
        };
    } | {
        message: string;
    }) => Promise<`0x${string}`>;
};
export declare function createAAClient(config: AAConfig, owner: OwnerLike): Promise<AAClient>;
