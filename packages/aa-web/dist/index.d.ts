import type { Chain } from "viem";
export declare function initWebAA(config: {
    chain: Chain;
    entryPoint: "0.6" | "0.7";
    bundlerUrl: string;
    accountKind: "kernel" | "safe" | "light";
    paymaster?: any;
}): Promise<import("@w3bsauce/aa-core").AAClient>;
