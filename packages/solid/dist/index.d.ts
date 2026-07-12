import * as _w3bsauce_core from '@w3bsauce/core';
import { W3bStore, W3bConfig, W3bConnector, ConnectOptions, W3bState } from '@w3bsauce/core';
import { JSX, Accessor } from 'solid-js';

interface W3bProviderProps {
    store?: W3bStore;
    config?: Partial<W3bConfig>;
    connectors?: W3bConnector[];
}
declare function W3bProvider(props: W3bProviderProps & {
    children: unknown;
}): JSX.Element;
declare function useW3bStore(): W3bStore;
declare function useW3bState(): Accessor<W3bState>;
declare function useAccount(): () => {
    address: `0x${string}` | undefined;
    accounts: `0x${string}`[];
    isConnected: boolean;
    isConnecting: boolean;
    status: _w3bsauce_core.ConnectionStatus;
    connector: W3bConnector | undefined;
};
declare function useChainId(): Accessor<number | undefined>;
declare function useConnect(): {
    connect: (connector: W3bConnector, options?: ConnectOptions) => Promise<_w3bsauce_core.ConnectResult>;
    isPending: Accessor<boolean>;
    error: Accessor<Error | undefined>;
};
declare function useDisconnect(): {
    disconnect: () => Promise<void>;
    isPending: Accessor<boolean>;
};
declare function useSwitchChain(): {
    switchChain: (chainId: number) => Promise<void>;
    isPending: Accessor<boolean>;
};

export { W3bProvider, type W3bProviderProps, useAccount, useChainId, useConnect, useDisconnect, useSwitchChain, useW3bState, useW3bStore };
