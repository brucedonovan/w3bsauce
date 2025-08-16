export function toEip1193Provider(aa) {
    return {
        request: async ({ method, params }) => {
            switch (method) {
                case "eth_accounts":
                case "eth_requestAccounts":
                    return [await aa.address()];
                case "eth_chainId":
                    return `0x${aa.chainId.toString(16)}`;
                case "eth_sendTransaction": {
                    const [{ to, data, value }] = (params || []);
                    const uoHash = await aa.sendUserOperation({ calls: [{ to, data, value: BigInt(value ?? 0) }] });
                    return uoHash;
                }
                case "eth_sendUserOperation": {
                    return aa.sendUserOperation(params?.[0]);
                }
                default:
                    throw new Error(`Unsupported method: ${method}`);
            }
        }
    };
}
