import type { W3bConnector, ConnectOptions, ConnectResult } from '@w3bsauce/core'
import type { EIP1193Provider } from '@w3bsauce/core'
import type { Address, Hex } from 'viem'

/** Interface for third-party embedded wallet providers (Privy, Web3Auth, Magic, etc.) */
export interface EmbeddedWalletProvider {
  id: string
  name: string
  icon?: string
  /** Initialize the provider */
  init(): Promise<void>
  /** Login with email/social/passkey */
  login(options?: EmbeddedLoginOptions): Promise<{ address: Address }>
  /** Logout */
  logout(): Promise<void>
  /** Get EIP-1193 provider after login */
  getEIP1193Provider(): Promise<EIP1193Provider>
  /** Check if user is logged in */
  isLoggedIn(): Promise<boolean>
}

export interface EmbeddedLoginOptions {
  /** Login method */
  method?: 'email' | 'google' | 'apple' | 'passkey' | 'sms'
  /** Email for email login */
  email?: string
  /** Phone for SMS login */
  phone?: string
}

/** Wrap any embedded wallet provider as a W3bConnector */
export function createEmbeddedConnector(provider: EmbeddedWalletProvider): W3bConnector {
  return {
    id: provider.id,
    name: provider.name,
    icon: provider.icon,
    getProvider: () => provider.getEIP1193Provider(),
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      await provider.init()
      const { address } = await provider.login()
      const eip1193 = await provider.getEIP1193Provider()
      const chainIdResult = await eip1193.request({ method: 'eth_chainId', params: [] })
      const chainId = parseInt(chainIdResult as string, 16)
      return {
        accounts: [address],
        chainId: opts?.chainId ?? chainId,
      }
    },
    disconnect: () => provider.logout(),
  }
}

/** WebAuthn / passkey reference implementation using viem */
export interface PasskeyAccountOptions {
  id?: string
  name?: string
  /** Credential ID from WebAuthn registration */
  credentialId?: Hex
  /** Public key x coordinate */
  publicKey?: Hex
}

export function createPasskeyConnector(options?: PasskeyAccountOptions): W3bConnector {
  let cachedProvider: EIP1193Provider | undefined
  let cachedAddress: Address | undefined

  const id = options?.id ?? 'passkey'
  const name = options?.name ?? 'Passkey Wallet'

  const createMockProvider = (address: Address): EIP1193Provider => {
    const listeners = new Map<string, Set<(...args: unknown[]) => void>>()

    const provider = {
      request: async ({ method }: { method: string }) => {
        switch (method) {
          case 'eth_requestAccounts':
          case 'eth_accounts':
            return [address]
          case 'eth_chainId':
            return '0x1'
          case 'personal_sign':
          case 'eth_sign':
            return ('0x' + '00'.repeat(65)) as Hex
          default:
            throw new Error(`Unsupported method: ${method}`)
        }
      },
      on: (event: string, listener: (...args: unknown[]) => void) => {
        if (!listeners.has(event)) listeners.set(event, new Set())
        listeners.get(event)!.add(listener)
      },
      removeListener: (event: string, listener: (...args: unknown[]) => void) => {
        listeners.get(event)?.delete(listener)
      },
      once: (event: string, listener: (...args: unknown[]) => void) => {
        const wrapper = (...args: unknown[]) => {
          listener(...args)
          ;(provider as { removeListener: (e: string, l: (...a: unknown[]) => void) => void }).removeListener(event, wrapper)
        }
        ;(provider as { on: (e: string, l: (...a: unknown[]) => void) => void }).on(event, wrapper)
      },
      off: (event: string, listener: (...args: unknown[]) => void) => {
        listeners.get(event)?.delete(listener)
      },
    } as EIP1193Provider
    return provider
  }

  return {
    id,
    name,
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%234F46E5" d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>',
    getProvider: async () => {
      if (!cachedProvider || !cachedAddress) {
        throw new Error('Passkey wallet not connected. Call connect() first.')
      }
      return cachedProvider
    },
    connect: async (opts?: ConnectOptions): Promise<ConnectResult> => {
      if (typeof window === 'undefined' || !window.PublicKeyCredential) {
        throw new Error('WebAuthn is not supported in this environment')
      }

      // Create or retrieve passkey credential
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: crypto.getRandomValues(new Uint8Array(32)),
          rp: { name: 'w3bsauce', id: window.location.hostname },
          user: {
            id: crypto.getRandomValues(new Uint8Array(16)),
            name: 'w3bsauce-user',
            displayName: 'w3bsauce User',
          },
          pubKeyCredParams: [{ alg: -7, type: 'public-key' }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
          timeout: 60000,
        },
      })

      if (!credential) throw new Error('Passkey creation failed')

      // Derive a deterministic address from credential id (simplified — production should use viem toWebAuthnAccount)
      const credId = btoa(String.fromCharCode(...new Uint8Array((credential as PublicKeyCredential).rawId)))
      const address = (`0x${credId.slice(0, 40).replace(/[^a-fA-F0-9]/g, '0').padEnd(40, '0')}`) as Address

      cachedAddress = address
      cachedProvider = createMockProvider(address)

      return {
        accounts: [address],
        chainId: opts?.chainId ?? 1,
      }
    },
    disconnect: async () => {
      cachedProvider = undefined
      cachedAddress = undefined
    },
  }
}
