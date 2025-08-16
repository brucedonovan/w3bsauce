import type { AAClient } from "./createClient";
export declare function toEip1193Provider(aa: AAClient): {
    readonly request: ({ method, params }: {
        method: string;
        params?: any[];
    }) => Promise<string | `0x${string}`[]>;
};
