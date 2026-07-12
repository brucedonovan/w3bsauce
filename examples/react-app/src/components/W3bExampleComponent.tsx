"use client";

import React, { useEffect, useState } from "react";
import {
  W3bProvider,
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useChainId,
} from "@w3bsauce/react";
import { discoverInjectedConnectors } from "@w3bsauce/injected";
import { metaMask } from "@w3bsauce/metamask";
import { walletConnect } from "@w3bsauce/walletconnect";
import { coinbaseWallet } from "@w3bsauce/coinbase";
import type { W3bConnector } from "@w3bsauce/core";
import { mainnet, sepolia, base } from "viem/chains";
import { useSiwe } from "@w3bsauce/siwe/react";

const WC_PROJECT_ID = process.env.NEXT_PUBLIC_WC_PROJECT_ID ?? "";

function WalletDemo() {
  const { address, isConnected, isConnecting, connector } = useAccount();
  const chainId = useChainId();
  const { connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [connectors, setConnectors] = useState<W3bConnector[]>([]);

  const siwe = useSiwe({
    domain: typeof window !== "undefined" ? window.location.host : "localhost",
    uri: typeof window !== "undefined" ? window.location.origin : "http://localhost:3000",
    statement: "Sign in to w3bsauce demo",
  });

  useEffect(() => {
    discoverInjectedConnectors().then(setConnectors);
  }, []);

  const staticConnectors: W3bConnector[] = [
    metaMask(),
    ...(WC_PROJECT_ID ? [walletConnect({ projectId: WC_PROJECT_ID, chains: [1, 8453] })] : []),
    coinbaseWallet({ appName: "w3bsauce Demo" }),
  ];

  const allConnectors = [
    ...connectors.filter((c) => !staticConnectors.some((s) => s.id === c.id)),
    ...staticConnectors,
  ];

  return (
    <div className="p-6 max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">w3bsauce Demo</h1>

      {isConnected ? (
        <div className="space-y-3">
          <p className="text-sm">
            Connected: <code className="bg-gray-100 px-1 rounded">{address}</code>
          </p>
          <p className="text-sm">Wallet: {connector?.name}</p>
          <p className="text-sm">Chain: {chainId}</p>

          <div className="flex gap-2 flex-wrap">
            {[mainnet, sepolia, base].map((chain) => (
              <button
                key={chain.id}
                onClick={() => switchChain(chain.id)}
                disabled={chainId === chain.id}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-50 disabled:opacity-50"
              >
                {chain.name}
              </button>
            ))}
          </div>

          {!siwe.isAuthenticated ? (
            <button
              onClick={() => {
                // walletClient would come from useWalletClient in a full app
                console.log("SIWE: connect walletClient first");
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded"
            >
              Sign In (SIWE)
            </button>
          ) : (
            <p className="text-green-600 text-sm">Authenticated via SIWE</p>
          )}

          <button
            onClick={() => disconnect()}
            className="px-4 py-2 bg-red-500 text-white rounded"
          >
            Disconnect
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-gray-600">
            {isConnecting || isPending ? "Connecting..." : "Choose a wallet (EIP-6963 discovery):"}
          </p>
          {allConnectors.map((c) => (
            <button
              key={c.id}
              onClick={() => connect(c)}
              disabled={isPending}
              className="w-full flex items-center gap-3 px-4 py-3 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
            >
              {c.icon && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.icon} alt={c.name} className="w-6 h-6" />
              )}
              <span>{c.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function W3bExampleComponent() {
  return (
    <W3bProvider config={{ autoConnect: false, persistConnection: true }}>
      <WalletDemo />
    </W3bProvider>
  );
}

export { W3bExampleComponent as default };
