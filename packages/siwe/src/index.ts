import {
  createSiweMessage,
  generateSiweNonce,
  parseSiweMessage,
  verifySiweMessage,
  type SiweMessage,
} from 'viem/siwe'
import { createPublicClient, http, type Address, type Hex, type WalletClient } from 'viem'
import { mainnet } from 'viem/chains'

export interface SiweSession {
  address: Address
  chainId: number
  message: string
  signature: Hex
  nonce: string
  issuedAt: string
  expirationTime?: string
}

export interface SiweConfig {
  domain: string
  uri: string
  statement?: string
  version?: '1'
  /** Custom nonce generator (defaults to viem generateSiweNonce) */
  getNonce?: () => Promise<string> | string
  /** Server-side verification endpoint */
  verifyUrl?: string
  /** Storage key for persisted session */
  storageKey?: string
}

const DEFAULT_STORAGE_KEY = 'w3bsauce.siwe.session'

function loadSession(key: string): SiweSession | undefined {
  if (typeof localStorage === 'undefined') return undefined
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as SiweSession) : undefined
  } catch {
    return undefined
  }
}

function saveSession(key: string, session: SiweSession): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(key, JSON.stringify(session))
}

function clearSession(key: string): void {
  if (typeof localStorage === 'undefined') return
  localStorage.removeItem(key)
}

export async function createSiweMessageForSign(
  address: Address,
  chainId: number,
  config: SiweConfig,
): Promise<{ message: string; nonce: string }> {
  const nonce = config.getNonce ? await config.getNonce() : generateSiweNonce()
  const message = createSiweMessage({
    address,
    chainId,
    domain: config.domain,
    nonce,
    uri: config.uri,
    version: config.version ?? '1',
    statement: config.statement,
  })
  return { message, nonce }
}

export async function signInWithEthereum(
  walletClient: WalletClient,
  config: SiweConfig,
): Promise<SiweSession> {
  const account = walletClient.account
  if (!account) throw new Error('No account on wallet client')
  const chainId = walletClient.chain?.id ?? 1

  const { message, nonce } = await createSiweMessageForSign(account.address, chainId, config)

  const signature = await walletClient.signMessage({
    account,
    message,
  })

  const session: SiweSession = {
    address: account.address,
    chainId,
    message,
    signature,
    nonce,
    issuedAt: new Date().toISOString(),
  }

  if (config.verifyUrl) {
    const res = await fetch(config.verifyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, signature }),
    })
    if (!res.ok) throw new Error('SIWE verification failed')
  }

  const key = config.storageKey ?? DEFAULT_STORAGE_KEY
  saveSession(key, session)
  return session
}

export async function verifySiweSession(
  session: SiweSession,
  config?: { domain?: string },
): Promise<boolean> {
  const client = createPublicClient({ chain: mainnet, transport: http() })
  return verifySiweMessage(client, {
    address: session.address,
    message: session.message,
    signature: session.signature,
    domain: config?.domain,
    nonce: session.nonce,
    time: new Date(),
  })
}

export function getSiweSession(storageKey = DEFAULT_STORAGE_KEY): SiweSession | undefined {
  return loadSession(storageKey)
}

export function clearSiweSession(storageKey = DEFAULT_STORAGE_KEY): void {
  clearSession(storageKey)
}

export { createSiweMessage, generateSiweNonce, parseSiweMessage, verifySiweMessage }
export type { SiweMessage }
