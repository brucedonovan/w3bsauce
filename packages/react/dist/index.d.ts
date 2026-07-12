import * as viem from 'viem';
import { PublicClient, WalletClient } from 'viem';
import * as _w3bsauce_core from '@w3bsauce/core';
import { W3bStore, W3bState, W3bConfig, W3bConnector, ConnectOptions } from '@w3bsauce/core';
import * as react from 'react';
import { ReactNode } from 'react';
import { Observable } from 'rxjs';

interface W3bContextValue {
    store: W3bStore;
    state: W3bState;
}
declare const W3bContext: react.Context<W3bContextValue | null>;
interface W3bProviderProps {
    children: ReactNode;
    store?: W3bStore;
    config?: Partial<W3bConfig>;
    connectors?: W3bConnector[];
}
declare function W3bProvider({ children, store: externalStore, config, connectors }: W3bProviderProps): react.JSX.Element;
/** Subscribe to an RxJS observable — returns latest value */
declare function useObservable<T>(observable: Observable<T>, initial?: T): T | undefined;
declare function useW3b(): {
    status: _w3bsauce_core.ConnectionStatus;
    accounts: viem.Address[];
    address: viem.Address | undefined;
    chainId: number | undefined;
    connector: W3bConnector | undefined;
    connectorId: string | undefined;
    walletClient: WalletClient | undefined;
    publicClient: PublicClient | undefined;
    error: Error | undefined;
    diagnostics: string | undefined;
    store: W3bStore;
    state: W3bState;
};
declare function useAccount(): {
    address: `0x${string}` | undefined;
    accounts: `0x${string}`[];
    isConnected: boolean;
    isConnecting: boolean;
    isDisconnected: boolean;
    status: _w3bsauce_core.ConnectionStatus;
    connector: W3bConnector | undefined;
};
declare function useChainId(): number | undefined;
declare function useConnectors(): W3bConnector[];
declare function useConnect(): {
    connect: (connector: W3bConnector, options?: ConnectOptions) => Promise<_w3bsauce_core.ConnectResult>;
    isPending: boolean;
    error: Error | undefined;
};
declare function useDisconnect(): {
    disconnect: () => Promise<void>;
    isPending: boolean;
};
declare function useSwitchChain(): {
    switchChain: (chainId: number) => Promise<void>;
    isPending: boolean;
    error: Error | undefined;
};
declare function useWalletClient(): WalletClient | undefined;
declare function usePublicClient(): PublicClient | undefined;

export { W3bContext, W3bProvider, type W3bProviderProps, useAccount, useChainId, useConnect, useConnectors, useDisconnect, useObservable, usePublicClient, useSwitchChain, useW3b, useWalletClient };
