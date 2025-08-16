import { http, createPublicClient } from "viem";
import { createSmartAccountClient } from "permissionless";
import { toKernelSmartAccount, toSafeSmartAccount } from "permissionless/accounts";
import EventEmitter from "eventemitter3";
function getEntryPoint(version) {
    const v06 = "0x0576a174D229E3cFA37253523E645A78A0C91B57";
    const v07 = "0x0000000071727De22E5E9d8BAf0edAc6f37da032";
    return { address: (version === "0.7" ? v07 : v06), version };
}
export async function createAAClient(config, owner) {
    const emitter = new EventEmitter();
    const entryPoint = getEntryPoint(config.entryPoint);
    const client = createPublicClient({ chain: config.chain, transport: http(config.bundlerUrl) });
    const account = config.accountKind === "kernel"
        ? await toKernelSmartAccount({ client, owners: [owner], entryPoint, version: "0.3.3" })
        : config.accountKind === "safe"
            ? await toSafeSmartAccount({ client, owners: [owner], entryPoint, version: "1.4.1" })
            : await toKernelSmartAccount({ client, owners: [owner], entryPoint, version: "0.3.3" });
    const saClient = await createSmartAccountClient({
        account,
        chain: config.chain,
        bundlerTransport: http(config.bundlerUrl),
        paymaster: config.paymaster,
    });
    return {
        chainId: config.chain.id,
        async address() { return account.address; },
        async sendUserOperation(input) {
            const hash = await saClient.sendUserOperation(input);
            emitter.emit("op:sent", { hash, input });
            return hash;
        },
        async waitForReceipt(hash) {
            const r = await saClient.getUserOperationReceipt({ hash });
            if (r?.success)
                emitter.emit("op:included", { hash, r });
            else if (r)
                emitter.emit("op:failed", { hash, r });
            return r;
        },
        async estimate(input) {
            return saClient.estimateUserOperationGas(input);
        },
        on(event, cb) { emitter.on(event, cb); return () => emitter.off(event, cb); },
    };
}
