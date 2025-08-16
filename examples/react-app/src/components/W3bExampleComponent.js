"use client";

import React, { useEffect } from "react";
import { W3bContext } from "@w3bsauce/react";
import { W3bConnectorId } from "@w3bsauce/core/bin/types";
import settings from "../w3bsauce.config";

const W3bExampleComponent = () => {
  const { w3bState , w3bFunctions } = React.useContext(W3bContext);
  const [metamask, setMetamask] = React.useState(null);
  const [walletconnect, setWalletConnect] = React.useState(null);

  // Apply base config once (without defaultConnection to avoid SSR imports)
  useEffect(() => {
    w3bFunctions.updateConfig(settings);
  }, []); // only do this once on load

  // Dynamically import metamask only on the client to avoid SSR window usage
  useEffect(() => {
    import("@w3bsauce/metamask").then((m) => setMetamask(m && (m.default || m)));
  }, []);

  // After metamask is available, set it as defaultConnection (client-only)
  useEffect(() => {
    if (metamask) {
      w3bFunctions.updateConfig({ ...settings, defaultConnection: metamask });
    }
  }, [metamask]);

  // Dynamically import walletconnect only on the client as well
  useEffect(() => {
    import("@w3bsauce/walletconnect").then((m) => setWalletConnect(m && (m.default || m)));
  }, []);

  useEffect(() => {
    w3bState.diagnostics ? console.log(w3bState.diagnostics): console.log('diagnostic ok') ;
    w3bState.error ? console.log(w3bState.error): console.log('no errors') ;
  }, [w3bState.diagnostics, w3bState.error]);

  return (
    <div
      align="left"
      style={{
        backgroundImage: `url("https://user-images.githubusercontent.com/5603206/153614570-2a6f817c-fe12-4c14-b9d3-a79c170485ab.gif")`,
        height: '100%',
        backgroundRepeat: 'no-repeat',
        backgroundSize: '100%',
        overflow:'auto',
      }}
    >
      {/* <img src="https://user-images.githubusercontent.com/5603206/153614570-2a6f817c-fe12-4c14-b9d3-a79c170485ab.gif" width="100%" alt='w3bSauce' /> */}

      {w3bState.activeConnector !== undefined ? (
        <p>Account Connected : {w3bState.accounts[0]} </p>
      ) : (
        <p> No Wallet connected </p>
      )}
      <div>
        <button
          onClick={() => { if (metamask) w3bFunctions.activate(metamask) }}
          disabled={
            !metamask ||
            w3bState.activeConnector === W3bConnectorId.metamask ||
            w3bState.activatingConnector === W3bConnectorId.metamask
          }
        >
          Connect to metamask
        </button>

        {w3bState.activeConnector === W3bConnectorId.walletconnect ? (
          <button onClick={() => walletconnect && walletconnect.provider && walletconnect.provider.disconnect && walletconnect.provider.disconnect()}>
            Disconnect from walletconnect
          </button>
        ) : (
          <button onClick={() => walletconnect && w3bFunctions.activate(walletconnect)}>
            Connect to WalletConnect
          </button>
        )}
      </div>

      {w3bState.activeConnector && <p> Connected to : {w3bState.activeConnector}</p>}
      {w3bState.activatingConnecotr && (
        <p> Connecting to {w3bState.activatingConnector}: Please check your wallet. </p>
      )}
    </div>
  );
};

export { W3bExampleComponent };
