import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import "react-native-get-random-values";
import { Button, SafeAreaView, Text } from "react-native";
import { AAProvider, useSmartAccount } from "@w3bsauce/aa-rn";
import { sepolia } from "viem/chains";
function Send() {
    const { client, address, ready } = useSmartAccount();
    if (!ready)
        return _jsx(Text, { children: "Loading\u2026" });
    return (_jsxs(_Fragment, { children: [_jsxs(Text, { selectable: true, children: ["AA address: ", address] }), _jsx(Button, { title: "Send UO (noop)", onPress: async () => {
                    const uoHash = await client.sendUserOperation({ calls: [{ to: address, value: 0n, data: "0x" }] });
                    console.log("uoHash", uoHash);
                    const r = await client.waitForReceipt(uoHash);
                    console.log("receipt", r);
                } })] }));
}
export default function App() {
    return (_jsx(AAProvider, { config: {
            chain: sepolia,
            entryPoint: "0.7",
            bundlerUrl: "https://YOUR_BUNDLER/rpc",
            accountKind: "kernel",
        }, children: _jsx(SafeAreaView, { style: { padding: 24, gap: 12 }, children: _jsx(Send, {}) }) }));
}
