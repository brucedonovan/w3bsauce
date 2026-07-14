import { EIP6963ProviderDetail, W3bConnector } from '@w3bsauce/core';

interface InjectedConnectorOptions {
    /** Filter to a specific wallet rdns (e.g. 'io.metamask') */
    rdns?: string;
    /** Override connector id */
    id?: string;
    /** Override connector name */
    name?: string;
}
/** Discover all EIP-6963 announced providers */
declare function discoverEIP6963Providers(timeout?: number): Promise<EIP6963ProviderDetail[]>;
/**
 * Create a single injected connector. With `rdns` it targets one EIP-6963
 * wallet; without it, the first announced wallet (or legacy window.ethereum).
 */
declare function injected(options?: InjectedConnectorOptions): W3bConnector;
/** Discover connectors for every announced EIP-6963 wallet (falls back to legacy) */
declare function discoverInjectedConnectors(): Promise<W3bConnector[]>;

export { type InjectedConnectorOptions, discoverEIP6963Providers, discoverInjectedConnectors, injected };
