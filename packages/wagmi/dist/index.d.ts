import { W3bConnector } from '@w3bsauce/core';

/** Minimal wagmi Connector interface (avoids hard dep on wagmi) */
interface WagmiConnectorLike {
    id: string;
    name: string;
    icon?: string;
    type?: string;
    connect(parameters?: {
        chainId?: number;
    }): Promise<{
        accounts: readonly `0x${string}`[];
        chainId: number;
    }>;
    disconnect(): Promise<void>;
    getProvider(): Promise<unknown>;
    getAccounts?(): Promise<readonly `0x${string}`[]>;
    switchChain?(parameters: {
        chainId: number;
    }): Promise<{
        id: number;
    }>;
    isAuthorized?(): Promise<boolean>;
}
/** Wrap a wagmi Connector as a w3bsauce W3bConnector */
declare function fromWagmiConnector(wagmiConnector: WagmiConnectorLike): W3bConnector;
/** Create a wagmi-compatible connector from a w3bsauce connector */
declare function toWagmiConnector(w3bConnector: W3bConnector): WagmiConnectorLike;
/** Register w3bsauce connectors with a wagmi createConfig connectors array */
declare function w3bConnectorsToWagmi(connectors: W3bConnector[]): WagmiConnectorLike[];

export { type WagmiConnectorLike, fromWagmiConnector, toWagmiConnector, w3bConnectorsToWagmi };
