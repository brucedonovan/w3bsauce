import "react-native-get-random-values";
import { Button, SafeAreaView, Text } from "react-native";
import { AAProvider, useSmartAccount } from "@w3bsauce/aa-rn";
import { sepolia } from "viem/chains";

function Send() {
  const { client, address, ready } = useSmartAccount();
  if (!ready) return <Text>Loading…</Text>;
  return (
    <>
      <Text selectable>AA address: {address}</Text>
      <Button title="Send UO (noop)" onPress={async () => {
        const uoHash = await client!.sendUserOperation({ calls: [{ to: address!, value: 0n, data: "0x" }] });
        console.log("uoHash", uoHash);
        const r = await client!.waitForReceipt(uoHash);
        console.log("receipt", r);
      }} />
    </>
  );
}

export default function App() {
  return (
    <AAProvider
      config={{
        chain: sepolia,
        entryPoint: "0.7",
        bundlerUrl: "https://YOUR_BUNDLER/rpc",
        accountKind: "kernel",
      }}
    >
      <SafeAreaView style={{ padding: 24, gap: 12 }}>
        <Send />
      </SafeAreaView>
    </AAProvider>
  );
}
