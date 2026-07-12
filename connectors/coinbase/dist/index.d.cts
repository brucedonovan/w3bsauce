import { W3bConnector } from '@w3bsauce/core';

interface CoinbaseWalletOptions {
    appName: string;
    appLogoUrl?: string;
    appChainIds?: number[];
}
declare function coinbaseWallet(options: CoinbaseWalletOptions): W3bConnector;

export { type CoinbaseWalletOptions, coinbaseWallet, coinbaseWallet as default };
