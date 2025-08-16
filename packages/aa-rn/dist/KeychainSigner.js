import * as Keychain from "react-native-keychain";
import { privateKeyToAccount } from "viem/accounts";
import { toHex } from "viem";
export async function loadOrCreatePrivateKey(service = "aa-key") {
    const existing = await Keychain.getGenericPassword({ service });
    if (existing && typeof existing.password === "string" && existing.password.startsWith("0x") && existing.password.length === 66) {
        return existing.password;
    }
    // Use crypto.getRandomValues via React Native polyfill by generating through viem's built-ins
    const buf = new Uint8Array(32);
    // @ts-ignore - RN environment will polyfill getRandomValues at runtime
    (globalThis.crypto ?? {}).getRandomValues?.(buf);
    for (let i = 0; i < buf.length; i++)
        if (buf[i] === 0)
            buf[i] = 1; // avoid all-zero key
    const pk = toHex(buf);
    await Keychain.setGenericPassword("aa", pk, {
        service,
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        accessControl: Keychain.ACCESS_CONTROL.BIOMETRY_ANY_OR_DEVICE_PASSCODE,
    });
    return pk;
}
export async function makeKeychainOwner(service = "aa-key") {
    const pk = await loadOrCreatePrivateKey(service);
    const acc = privateKeyToAccount(pk);
    return {
        address: acc.address,
        signMessage: (args) => acc.signMessage(args),
    };
}
