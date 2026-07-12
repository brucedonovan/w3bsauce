<script lang="ts">
  import { onMount } from 'svelte';
  import { w3bStore } from '@w3bsauce/core';
  import { metaMask } from '@w3bsauce/metamask';
  import { discoverInjectedConnectors } from '@w3bsauce/injected';
  import type { W3bConnector } from '@w3bsauce/core';

  let address = $state<string | undefined>();
  let chainId = $state<number | undefined>();
  let status = $state('disconnected');
  let connectors = $state<W3bConnector[]>([]);

  onMount(() => {
    const unsub = w3bStore.subscribe((state) => {
      address = state.address;
      chainId = state.chainId;
      status = state.status;
    });

    discoverInjectedConnectors().then((c) => {
      connectors = c;
    });

    return unsub;
  });

  async function connect(connector: W3bConnector) {
    await w3bStore.connect(connector);
  }

  async function connectMetaMask() {
    await w3bStore.connect(metaMask());
  }

  async function disconnect() {
    await w3bStore.disconnect();
  }
</script>

<h1 class="text-2xl font-bold mb-4">w3bsauce Svelte Demo</h1>

<div class="p-4 bg-gray-100 rounded-lg mb-4">
  {#if address}
    <p>Connected: <code>{address}</code></p>
    <p>Chain: {chainId}</p>
    <button onclick={disconnect} class="mt-2 px-4 py-2 bg-red-500 text-white rounded">
      Disconnect
    </button>
  {:else}
    <p>Status: {status}</p>
    <button onclick={connectMetaMask} class="mt-2 px-4 py-2 bg-blue-600 text-white rounded">
      Connect MetaMask
    </button>
  {/if}
</div>

{#if connectors.length > 0}
  <h2 class="text-lg font-semibold mb-2">EIP-6963 Discovered Wallets</h2>
  <div class="space-y-2">
    {#each connectors as connector}
      <button
        onclick={() => connect(connector)}
        class="block w-full px-4 py-2 border rounded hover:bg-gray-50"
      >
        {connector.name}
      </button>
    {/each}
  </div>
{/if}
