export { SiweMessage, createSiweMessage, generateSiweNonce, parseSiweMessage, verifySiweMessage } from 'viem/siwe';
import { Address, Hex, WalletClient } from 'viem';

interface SiweSession {
    address: Address;
    chainId: number;
    message: string;
    signature: Hex;
    nonce: string;
    issuedAt: string;
    expirationTime?: string;
}
interface SiweConfig {
    domain: string;
    uri: string;
    statement?: string;
    version?: '1';
    /** Custom nonce generator (defaults to viem generateSiweNonce) */
    getNonce?: () => Promise<string> | string;
    /** Server-side verification endpoint */
    verifyUrl?: string;
    /** Storage key for persisted session */
    storageKey?: string;
}
declare function createSiweMessageForSign(address: Address, chainId: number, config: SiweConfig): Promise<{
    message: string;
    nonce: string;
}>;
declare function signInWithEthereum(walletClient: WalletClient, config: SiweConfig): Promise<SiweSession>;
declare function verifySiweSession(session: SiweSession, config?: {
    domain?: string;
}): Promise<boolean>;
declare function getSiweSession(storageKey?: string): SiweSession | undefined;
declare function clearSiweSession(storageKey?: string): void;

export { type SiweConfig, type SiweSession, clearSiweSession, createSiweMessageForSign, getSiweSession, signInWithEthereum, verifySiweSession };
