export declare function loadOrCreatePk(): `0x${string}`;
export declare function makeLocalOwner(): {
    address: `0x${string}`;
    signMessage: (args: any) => Promise<`0x${string}`>;
};
