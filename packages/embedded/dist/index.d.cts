import { EIP1193Provider, W3bConnector } from '@w3bsauce/core';
import { Address, Hex } from 'viem';

/** Interface for third-party embedded wallet providers (Privy, Web3Auth, Magic, etc.) */
interface EmbeddedWalletProvider {
    id: string;
    name: string;
    icon?: string;
    /** Initialize the provider */
    init(): Promise<void>;
    /** Login with email/social/passkey */
    login(options?: EmbeddedLoginOptions): Promise<{
        address: Address;
    }>;
    /** Logout */
    logout(): Promise<void>;
    /** Get EIP-1193 provider after login */
    getEIP1193Provider(): Promise<EIP1193Provider>;
    /** Check if user is logged in */
    isLoggedIn(): Promise<boolean>;
}
interface EmbeddedLoginOptions {
    /** Login method */
    method?: 'email' | 'google' | 'apple' | 'passkey' | 'sms';
    /** Email for email login */
    email?: string;
    /** Phone for SMS login */
    phone?: string;
}
/** Wrap any embedded wallet provider as a W3bConnector */
declare function createEmbeddedConnector(provider: EmbeddedWalletProvider): W3bConnector;
/** WebAuthn / passkey reference implementation using viem */
interface PasskeyAccountOptions {
    id?: string;
    name?: string;
    /** Credential ID from WebAuthn registration */
    credentialId?: Hex;
    /** Public key x coordinate */
    publicKey?: Hex;
}
declare function createPasskeyConnector(options?: PasskeyAccountOptions): W3bConnector;

export { type EmbeddedLoginOptions, type EmbeddedWalletProvider, type PasskeyAccountOptions, createEmbeddedConnector, createPasskeyConnector };
