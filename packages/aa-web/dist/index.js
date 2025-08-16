import { createAAClient } from "@w3bsauce/aa-core";
import { makeLocalOwner } from "./LocalStorageSigner";
export async function initWebAA(config) {
    const owner = makeLocalOwner();
    return createAAClient(config, owner);
}
