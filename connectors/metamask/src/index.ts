import type { W3bConnector } from '@w3bsauce/core'
import { injected } from '@w3bsauce/injected'

/** MetaMask preset — selects MetaMask via EIP-6963 rdns */
export function metaMask(): W3bConnector {
  return injected({
    rdns: 'io.metamask',
    id: 'metamask',
    name: 'MetaMask',
  })
}

/** @deprecated Use metaMask() instead */
const provider: W3bConnector = metaMask()
export default provider
