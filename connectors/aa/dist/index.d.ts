import { type AAConfig, type OwnerLike } from "@w3bsauce/aa-core";
export declare function createAAConnector(config: AAConfig, owner: OwnerLike): {
    readonly id: "w3bsauce-aa";
    readonly name: "W3B AA";
    readonly connect: () => Promise<{
        aa: import("@w3bsauce/aa-core").AAClient;
        provider: {
            readonly request: ({ method, params }: {
                method: string;
                params?: any[];
            }) => Promise<string | `0x${string}`[]>;
        };
        address: `0x${string}`;
    }>;
};
