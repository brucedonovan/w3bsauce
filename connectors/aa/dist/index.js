import { toEip1193Provider, createAAClient } from "@w3bsauce/aa-core";
export function createAAConnector(config, owner) {
    return {
        id: "w3bsauce-aa",
        name: "W3B AA",
        async connect() {
            const aa = await createAAClient(config, owner);
            const provider = toEip1193Provider(aa);
            return { aa, provider, address: await aa.address() };
        },
    };
}
