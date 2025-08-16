export type RNAAConfig = {
    chain: import("viem").Chain;
    entryPoint: "0.6" | "0.7";
    bundlerUrl: string;
    accountKind: "kernel" | "safe" | "light";
    paymaster?: any;
    keyService?: string;
};
