import { w3bStore } from "@w3bsauce/core";
import { metaMask } from "@w3bsauce/metamask";
import { discoverInjectedConnectors } from "@w3bsauce/injected";

declare const window: Window & {
  w3b: typeof w3bStore;
  connectMetaMask: () => Promise<unknown>;
  discoverWallets: () => Promise<unknown>;
};

// Subscribe to state changes
w3bStore.subscribe((state) => {
  console.log("w3bsauce state:", state.status, state.address, state.chainId);
  const el = document.getElementById("status");
  if (el) {
    el.textContent = state.address
      ? `Connected: ${state.address} (chain ${state.chainId})`
      : "Not connected";
  }
});

w3bStore.observables.diagnostics.subscribe((msg) => console.log("[diag]", msg));
w3bStore.observables.error.subscribe((err) => console.error("[error]", err));

// Expose on window for console testing
window.w3b = w3bStore;
window.connectMetaMask = () => w3bStore.connect(metaMask());
window.discoverWallets = async () => {
  const connectors = await discoverInjectedConnectors();
  console.log("Discovered wallets:", connectors.map((c) => c.name));
  return connectors;
};

// Wire up buttons
document.getElementById("connectBtn")?.addEventListener("click", () => {
  w3bStore.connect(metaMask());
});

document.getElementById("disconnectBtn")?.addEventListener("click", () => {
  w3bStore.disconnect();
});

document.getElementById("discoverBtn")?.addEventListener("click", async () => {
  const connectors = await discoverInjectedConnectors();
  const list = document.getElementById("walletList");
  if (list) {
    list.innerHTML = connectors
      .map(
        (c) =>
          `<button data-id="${c.id}" class="wallet-btn">${c.name}</button>`,
      )
      .join("");
    list.querySelectorAll(".wallet-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = (btn as HTMLElement).dataset.id;
        const connector = connectors.find((c) => c.id === id);
        if (connector) w3bStore.connect(connector);
      });
    });
  }
});
