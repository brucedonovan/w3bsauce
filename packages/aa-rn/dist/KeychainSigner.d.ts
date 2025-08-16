export declare function loadOrCreatePrivateKey(service?: string): Promise<`0x${string}`>;
export declare function makeKeychainOwner(service?: string): Promise<{
    address: `0x${string}`;
    signMessage: (args: any) => Promise<`0x${string}`>;
}>;
