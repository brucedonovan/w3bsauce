"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useSwitchChain,
  useChainId,
  useWalletClient,
} from "@w3bsauce/react";
import { discoverInjectedConnectors } from "@w3bsauce/injected";
import { metaMask } from "@w3bsauce/metamask";
import { walletConnect } from "@w3bsauce/walletconnect";
import { coinbaseWallet } from "@w3bsauce/coinbase";
import { baseAccount } from "@w3bsauce/base-account";
import { safe } from "@w3bsauce/safe";
import type { EIP1193Provider, W3bConnector } from "@w3bsauce/core";
import { mainnet, sepolia, base } from "viem/chains";
import { useSiwe } from "@w3bsauce/siwe/react";
import type { SiweConfig } from "@w3bsauce/siwe";
import { useSendCalls, useCapabilities } from "@w3bsauce/aa/react";
import type { Address } from "viem";

const WC_PROJECT_ID = process.env.NEXT_PUBLIC_WC_PROJECT_ID ?? "";

function SiwePanel({
  walletClient,
}: {
  walletClient: NonNullable<ReturnType<typeof useWalletClient>>;
}) {
  const [siweConfig, setSiweConfig] = useState<SiweConfig>(() => ({
    domain: "localhost",
    uri: "http://localhost:3000",
    statement: "Sign in to w3bsauce demo",
    verifyUrl: "/api/siwe/verify",
  }));
  const [verified, setVerified] = useState<boolean | undefined>();
  const siwe = useSiwe(siweConfig);
  const { isAuthenticated, session, verify, signIn, signOut, isPending, error } = siwe;

  useEffect(() => {
    setSiweConfig({
      domain: window.location.host,
      uri: window.location.origin,
      statement: "Sign in to w3bsauce demo",
      verifyUrl: "/api/siwe/verify",
    });
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setVerified(undefined);
      return;
    }
    let cancelled = false;
    verify()
      .then((ok) => {
        if (!cancelled) setVerified(ok);
      })
      .catch(() => {
        if (!cancelled) setVerified(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, session, verify]);

  async function handleSignIn() {
    await signIn(walletClient);
  }

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <h2 className="font-semibold">Sign-In with Ethereum</h2>

      {!isAuthenticated ? (
        <button
          onClick={handleSignIn}
          disabled={isPending}
          className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
        >
          {isPending ? "Signing..." : "Sign In (SIWE)"}
        </button>
      ) : (
        <div className="space-y-2 text-sm">
          <p className="text-green-700">
            Signed in as <code className="bg-gray-100 px-1 rounded">{session?.address}</code>
          </p>
          <p className="text-gray-600">
            Server verified:{" "}
            {verified === undefined ? "checking..." : verified ? "yes" : "no"}
          </p>
          <button
            onClick={() => signOut()}
            className="px-3 py-1 text-sm border rounded hover:bg-gray-50"
          >
            Sign Out
          </button>
        </div>
      )}

      {error && (
        <p className="text-sm text-red-600">{error.message}</p>
      )}

      {!isAuthenticated && (
        <p className="text-xs text-gray-500">
          Signs an EIP-4361 message, verifies via{" "}
          <code>/api/siwe/verify</code>, and persists the session locally.
        </p>
      )}
    </div>
  );
}

function AccountAbstractionPanel({
  address,
  chainId,
  walletClient,
  provider,
}: {
  address: Address;
  chainId: number;
  walletClient: NonNullable<ReturnType<typeof useWalletClient>>;
  provider: EIP1193Provider;
}) {
  const { capabilities, supportsBatch, refresh } = useCapabilities(provider, chainId);
  const { sendCalls, isPending, error, lastResult } = useSendCalls(provider);

  useEffect(() => {
    refresh();
  }, [refresh, provider, chainId]);

  async function handleBatchDemo() {
    await sendCalls(walletClient, [
      { to: address, value: "0x0" },
      { to: address, value: "0x0" },
    ]);
  }

  return (
    <div className="rounded-lg border p-4 space-y-3">
      <h2 className="font-semibold">Account Abstraction (EIP-5792)</h2>

      <div className="text-sm space-y-1">
        <p>
          Batch calls supported:{" "}
          <span className={supportsBatch ? "text-green-700" : "text-gray-600"}>
            {supportsBatch ? "yes" : "no (will fall back to sequential txs)"}
          </span>
        </p>
        {capabilities !== undefined ? (
          <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto max-h-32">
            {JSON.stringify(capabilities, null, 2)}
          </pre>
        ) : null}
      </div>

      <button
        onClick={handleBatchDemo}
        disabled={isPending}
        className="px-4 py-2 bg-violet-600 text-white rounded disabled:opacity-50"
      >
        {isPending ? "Sending..." : "Send 2× 0 ETH batch demo"}
      </button>

      {lastResult && (
        <p className="text-sm text-gray-700">
          Mode: <strong>{lastResult.mode}</strong>
          {lastResult.id && <> · batch id: <code>{lastResult.id}</code></>}
          {lastResult.hashes && (
            <> · tx hashes: {lastResult.hashes.map((h) => h.slice(0, 10)).join(", ")}…</>
          )}
        </p>
      )}

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      <p className="text-xs text-gray-500">
        Uses <code>wallet_sendCalls</code> when supported; otherwise sends two sequential
        zero-value transactions to your address.
      </p>
    </div>
  );
}

export default function Home() {
  const { address, isConnected, isConnecting, connector } = useAccount();
  const chainId = useChainId();
  const walletClient = useWalletClient();
  const { connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [connectors, setConnectors] = useState<W3bConnector[]>([]);
  const [provider, setProvider] = useState<EIP1193Provider>();

  useEffect(() => {
    discoverInjectedConnectors().then(setConnectors);
  }, []);

  useEffect(() => {
    if (!connector) {
      setProvider(undefined);
      return;
    }
    connector.getProvider().then(setProvider).catch(() => setProvider(undefined));
  }, [connector]);

  const staticConnectors: W3bConnector[] = useMemo(
    () => [
      metaMask(),
      ...(WC_PROJECT_ID
        ? [walletConnect({ projectId: WC_PROJECT_ID, chains: [1, 8453] })]
        : []),
      coinbaseWallet({ appName: "w3bsauce Demo" }),
      baseAccount({ appName: "w3bsauce Demo", appChainIds: [1, 11155111, 8453] }),
      safe(),
    ],
    [],
  );

  const [availableConnectors, setAvailableConnectors] = useState<W3bConnector[]>(staticConnectors);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      staticConnectors.map(async (connector) => {
        if (!connector.isAvailable) return connector;
        const available = await connector.isAvailable();
        return available ? connector : null;
      }),
    ).then((results) => {
      if (!cancelled) {
        setAvailableConnectors(results.filter((connector): connector is W3bConnector => connector !== null));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [staticConnectors]);

  const allConnectors = useMemo(
    () => [
      ...connectors.filter((c) => !staticConnectors.some((s) => s.id === c.id)),
      ...availableConnectors,
    ],
    [connectors, availableConnectors],
  );

  async function handleDisconnect() {
    await disconnect();
  }

  return (
    <div className="p-6 max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-bold">w3bsauce Demo</h1>

      {isConnected && address && chainId ? (
        <div className="space-y-4">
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

            <button
              onClick={handleDisconnect}
              className="px-4 py-2 bg-red-500 text-white rounded"
            >
              Disconnect
            </button>
          </div>

          {walletClient && <SiwePanel walletClient={walletClient} />}

          {walletClient && provider && (
            <AccountAbstractionPanel
              address={address}
              chainId={chainId}
              walletClient={walletClient}
              provider={provider}
            />
          )}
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
