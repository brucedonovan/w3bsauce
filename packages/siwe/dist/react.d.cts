import { WalletClient } from 'viem';
import { SiweConfig, SiweSession } from './index.cjs';
import 'viem/siwe';

declare function useSiwe(config: SiweConfig): {
    session: SiweSession | undefined;
    isAuthenticated: boolean;
    isPending: boolean;
    error: Error | undefined;
    signIn: (walletClient: WalletClient) => Promise<SiweSession>;
    signOut: () => void;
    verify: () => Promise<boolean>;
};

export { useSiwe };
