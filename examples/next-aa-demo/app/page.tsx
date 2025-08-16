'use client';
import React from 'react';
import { initWebAA } from '@w3bsauce/aa-web';
import { sepolia } from 'viem/chains';

export default function Page() {
  const [address, setAddress] = React.useState<string | null>(null);
  const [log, setLog] = React.useState<string>("");
  const clientRef = React.useRef<any>(null);

  async function init() {
    const client = await initWebAA({
      chain: sepolia,
      entryPoint: '0.7',
      bundlerUrl: 'https://YOUR_BUNDLER/rpc',
      accountKind: 'kernel',
    });
    clientRef.current = client;
    setAddress(await client.address());
  }

  async function send() {
    const client = clientRef.current!;
    const uoHash = await client.sendUserOperation({ calls: [{ to: address!, value: 0n, data: '0x' }] });
    setLog(`uoHash: ${uoHash}`);
    const r = await client.waitForReceipt(uoHash);
    setLog(l => l + '\nreceipt: ' + JSON.stringify(r));
  }

  return (
    <main style={{ padding: 24 }}>
      <button onClick={init}>Init</button>
      {address && <p>AA address: {address}</p>}
      <button disabled={!address} onClick={send}>Send UO</button>
      <pre>{log}</pre>
    </main>
  );
}
