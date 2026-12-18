export type Sealed = {
  version: 1
  iv: string
  ciphertext: string
}

const keyPrefix = 'midia1.'
const encoder = new TextEncoder()
const decoder = new TextDecoder('utf-8', { fatal: true })

export function toBase64Url(bytes: Uint8Array): string {
  const chunks: string[] = []
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 0x8000)))
  }
  return btoa(chunks.join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

export function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error('Formato de cifrado inválido.')
  }
  const decoded = atob(value.replaceAll('-', '+').replaceAll('_', '/'))
  return Uint8Array.from(decoded, (character) => character.charCodeAt(0))
}

function encryptionParams(iv: Uint8Array<ArrayBuffer>, context: readonly string[]): AesGcmParams {
  return {
    name: 'AES-GCM',
    iv,
    additionalData: encoder.encode(JSON.stringify(['mi-dia', 1, ...context])),
    tagLength: 128,
  }
}

export function generateRecoveryKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  try {
    return keyPrefix + toBase64Url(bytes)
  } finally {
    bytes.fill(0)
  }
}

export async function importRecoveryKey(value: string): Promise<CryptoKey> {
  const recoveryKey = value.trim()
  if (!recoveryKey.startsWith(keyPrefix) || recoveryKey.length !== keyPrefix.length + 43) {
    throw new Error('La clave de recuperación tiene un formato inválido.')
  }

  const encoded = recoveryKey.slice(keyPrefix.length)
  const bytes = fromBase64Url(encoded)
  try {
    if (bytes.length !== 32 || toBase64Url(bytes) !== encoded) {
      throw new Error('La clave de recuperación tiene un formato inválido.')
    }
    return await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
  } finally {
    bytes.fill(0)
  }
}

export async function sealJson(key: CryptoKey, context: readonly string[], value: unknown): Promise<Sealed> {
  const json = JSON.stringify(value)
  if (json === undefined) throw new Error('El contenido no se puede cifrar en este formato.')

  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt(encryptionParams(iv, context), key, encoder.encode(json))
  return { version: 1, iv: toBase64Url(iv), ciphertext: toBase64Url(new Uint8Array(ciphertext)) }
}

export async function openJson(key: CryptoKey, context: readonly string[], envelope: unknown): Promise<unknown> {
  if (typeof envelope !== 'object' || envelope === null ||
      !('version' in envelope) || envelope.version !== 1 ||
      !('iv' in envelope) || typeof envelope.iv !== 'string' || envelope.iv.length !== 16 ||
      !('ciphertext' in envelope) || typeof envelope.ciphertext !== 'string') {
    throw new Error('Formato de cifrado inválido.')
  }

  const iv = fromBase64Url(envelope.iv)
  const ciphertext = fromBase64Url(envelope.ciphertext)
  if (ciphertext.length < 17) throw new Error('El contenido cifrado está incompleto.')

  const decrypted = await crypto.subtle.decrypt(encryptionParams(iv, context), key, ciphertext)
  return JSON.parse(decoder.decode(decrypted))
}
