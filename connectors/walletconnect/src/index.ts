import WalletConnectProvider from "@walletconnect/web3-provider";
import { W3bConnectorId, W3bConnector } from "@w3bsauce/core/bin/types";
import { EIP1193Provider } from "@w3bsauce/core/bin/types/eip1193";

import { _w3bSubjects } from "@w3bsauce/core";

const connectorId: W3bConnectorId = W3bConnectorId.walletconnect;

// Create WalletConnect Provider only in the browser
const walletConnectProvider = typeof window !== 'undefined' ? new WalletConnectProvider({
  infuraId: "2af222f674024a0f84b5f0aad0da72a2",
  bridge: 'https://bridge.walletconnect.org',
  qrcode: true,
}) : (undefined as unknown as WalletConnectProvider);

const activate: () => Promise<any> = walletConnectProvider?.enable?.bind(walletConnectProvider) as any;
const disconnect: () => Promise<any> = walletConnectProvider?.disconnect?.bind(walletConnectProvider) as any;

const provider: W3bConnector = {
  provider: walletConnectProvider as unknown as EIP1193Provider,
  connectorId,
  providerFunctionMap: new Map([
    ["activate", activate],
    ["disconnect", disconnect],
  ]),
};

export default provider as W3bConnector;
