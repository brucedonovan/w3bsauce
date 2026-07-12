import * as vue from 'vue';
import { InjectionKey, Ref } from 'vue';
import * as _w3bsauce_core from '@w3bsauce/core';
import { W3bStore, W3bConfig, W3bConnector, ConnectOptions, W3bState } from '@w3bsauce/core';

declare const W3bStoreKey: InjectionKey<W3bStore>;
declare function provideW3b(options?: {
    store?: W3bStore;
    config?: Partial<W3bConfig>;
    connectors?: W3bConnector[];
}): W3bStore;
declare function useW3bStore(): W3bStore;
declare function useW3bState(): Ref<W3bState>;
declare function useAccount(): vue.ComputedRef<{
    address: `0x${string}` | undefined;
    accounts: `0x${string}`[];
    isConnected: boolean;
    isConnecting: boolean;
    status: _w3bsauce_core.ConnectionStatus;
    connector: W3bConnector | undefined;
}>;
declare function useChainId(): vue.ComputedRef<number | undefined>;
declare function useConnect(): {
    connect: (connector: W3bConnector, options?: ConnectOptions) => Promise<_w3bsauce_core.ConnectResult>;
    isPending: Ref<boolean, boolean>;
    error: Ref<Error | undefined, Error | undefined>;
};
declare function useDisconnect(): {
    disconnect: () => Promise<void>;
    isPending: Ref<boolean, boolean>;
};
declare function useSwitchChain(): {
    switchChain: (chainId: number) => Promise<void>;
    isPending: Ref<boolean, boolean>;
};

export { W3bStoreKey, provideW3b, useAccount, useChainId, useConnect, useDisconnect, useSwitchChain, useW3bState, useW3bStore };
