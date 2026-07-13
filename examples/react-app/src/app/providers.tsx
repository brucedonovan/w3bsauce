"use client";

// w3bsauce: wrap your app in <W3bProvider> once, near the root.
// This is the only provider setup required — everything else is done with hooks.
import { W3bProvider } from "@w3bsauce/react";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <W3bProvider config={{ autoConnect: false, persistConnection: true }}>
      {children}
    </W3bProvider>
  );
}
