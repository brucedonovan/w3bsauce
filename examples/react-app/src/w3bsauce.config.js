// SSR-safe base config. Do not import browser-only connectors here.

const settings = {
  inactiveConnectionListener: true, // listen the window.ethereum events even if not connected.
  suppressNetworkConnection: false, // no fallback network
  
  useEip1193Bridge: false,

  defaultNetwork: 1,
  supportedNetworks: [1, 4],

  customNetworkProvider: undefined,
  showDiagnostics: true,

  reloadOnNetworkChange: false,
  
  // IMPORTANT: Set in client code after dynamic import of a connector
  defaultConnection: undefined,
  autoConnect: true,
}

export default settings;
