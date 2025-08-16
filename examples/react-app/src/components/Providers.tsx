"use client";

import React from "react";
import { W3bProvider } from "@w3bsauce/react";
import { W3bExampleComponent } from "./W3bExampleComponent";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <W3bProvider>
      <div className="h-screen">
        <W3bExampleComponent />
      </div>
      {children}
    </W3bProvider>
  );
}
