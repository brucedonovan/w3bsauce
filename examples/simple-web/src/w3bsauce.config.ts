import type { W3bConfig } from "@w3bsauce/core";
import { mainnet, sepolia, base } from "viem/chains";

const settings: Partial<W3bConfig> = {
  autoConnect: false,
  persistConnection: true,
  defaultChainId: mainnet.id,
  chains: [mainnet, sepolia, base],
  showDiagnostics: true,
  reloadOnNetworkChange: false,
};

export default settings;
