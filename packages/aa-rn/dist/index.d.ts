import React from "react";
import { type AAClient } from "@w3bsauce/aa-core";
import type { RNAAConfig } from "./types";
export declare function AAProvider({ config, children }: {
    config: RNAAConfig;
    children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export declare function useSmartAccount(): {
    client: AAClient | null;
    address: `0x${string}` | null;
    ready: boolean;
    error?: any;
};
