import { createAAClient } from "@w3bsauce/aa-core";
import { makeLocalOwner } from "./LocalStorageSigner";
import type { Chain } from "viem";

export async function initWebAA(config: {
  chain: Chain; entryPoint: "0.6" | "0.7"; bundlerUrl: string; accountKind: "kernel" | "safe" | "light"; paymaster?: any;
}) {
  const owner = makeLocalOwner();
  return createAAClient(config, owner);
}
