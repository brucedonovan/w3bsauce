import { privateKeyToAccount } from "viem/accounts";

const KEY = "w3bsauce-aa-pk";

export function loadOrCreatePk() {
  let pk = localStorage.getItem(KEY);
  if (!pk) {
    const random = crypto.getRandomValues(new Uint8Array(32));
    pk = "0x" + Array.from(random).map(b => b.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(KEY, pk);
  }
  return pk as `0x${string}`;
}

export function makeLocalOwner() {
  const acc = privateKeyToAccount(loadOrCreatePk());
  return { address: acc.address, signMessage: (args: any) => acc.signMessage(args) };
}
