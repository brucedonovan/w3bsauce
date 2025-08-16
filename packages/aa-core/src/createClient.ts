import { http, type Chain, createPublicClient } from "viem";
import { createSmartAccountClient } from "permissionless";
import { toKernelSmartAccount, toSafeSmartAccount } from "permissionless/accounts";
import EventEmitter from "eventemitter3";

export type EntryPointVersion = "0.6" | "0.7";
export type AccountKind = "kernel" | "safe" | "light";

export type AAConfig = {
  chain: Chain;
  entryPoint: EntryPointVersion;
  bundlerUrl: string;
  accountKind: AccountKind;
  paymaster?: any;
};

export type AAClient = {
  address(): Promise<`0x${string}`>;
  sendUserOperation(input: { calls: { to: `0x${string}`; value?: bigint; data?: `0x${string}` }[] }): Promise<`0x${string}`>;
  waitForReceipt(hash: `0x${string}`): Promise<any>;
  estimate(input: { calls: { to: `0x${string}`; data?: `0x${string}`; value?: bigint }[] }): Promise<any>;
  on(event: "op:sent" | "op:included" | "op:failed", cb: (p: any) => void): () => void;
  chainId: number;
};

export type OwnerLike = {
  address: `0x${string}`;
  sign?: (args: { hash: `0x${string}` }) => Promise<`0x${string}`>;
  signMessage?: (args: { message: { raw: Uint8Array } } | { message: string }) => Promise<`0x${string}`>;
};

function getEntryPoint(version: EntryPointVersion): { address: `0x${string}`; version: EntryPointVersion } {
  const v06 = "0x0576a174D229E3cFA37253523E645A78A0C91B57" as const;
  const v07 = "0x0000000071727De22E5E9d8BAf0edAc6f37da032" as const;
  return { address: (version === "0.7" ? v07 : v06) as `0x${string}`, version };
}

export async function createAAClient(config: AAConfig, owner: OwnerLike): Promise<AAClient> {
  const emitter = new (EventEmitter as any)();

  const entryPoint = getEntryPoint(config.entryPoint);
  const client = createPublicClient({ chain: config.chain, transport: http(config.bundlerUrl) });

  const account =
    config.accountKind === "kernel"
      ? await (toKernelSmartAccount as any)({ client, owners: [owner], entryPoint, version: "0.3.3" })
      : config.accountKind === "safe"
        ? await (toSafeSmartAccount as any)({ client, owners: [owner], entryPoint, version: "1.4.1" })
        : await (toKernelSmartAccount as any)({ client, owners: [owner], entryPoint, version: "0.3.3" });

  const saClient = await createSmartAccountClient({
    account,
    chain: config.chain,
    bundlerTransport: http(config.bundlerUrl),
    paymaster: config.paymaster,
  });

  return {
    chainId: config.chain.id,
    async address() { return account.address as `0x${string}`; },
    async sendUserOperation(input) {
      const hash = await saClient.sendUserOperation(input as any);
      emitter.emit("op:sent", { hash, input });
      return hash;
    },
    async waitForReceipt(hash) {
      const r = await saClient.getUserOperationReceipt({ hash });
      if (r?.success) emitter.emit("op:included", { hash, r });
      else if (r) emitter.emit("op:failed", { hash, r });
      return r;
    },
    async estimate(input) {
      return saClient.estimateUserOperationGas(input as any);
    },
    on(event, cb) { emitter.on(event, cb); return () => emitter.off(event, cb); },
  };
}
