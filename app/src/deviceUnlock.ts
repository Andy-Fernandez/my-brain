import { fromBase64Url, importRecoveryKey, openJson, sealJson, toBase64Url, type Sealed } from './encryption'

export type DeviceCredential = { id: string; salt: string }
export type DeviceUnlock = DeviceCredential & { sealed: Sealed }

const storageKey = (ownerId: string) => 'my-brain:device:v1:' + ownerId
const randomBytes = () => crypto.getRandomValues(new Uint8Array(32))

export async function canUseDeviceUnlock() {
  if (!window.isSecureContext || !window.PublicKeyCredential || !navigator.credentials) return false
  try {
    if (!await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()) return false
    // Older clients may support PRF without exposing capability detection.
    const capabilities = await PublicKeyCredential.getClientCapabilities?.()
    return capabilities?.['extension:prf'] !== false
  } catch {
    return false
  }
}

export function readDeviceUnlock(ownerId: string): DeviceUnlock | null {
  try {
    const record = JSON.parse(localStorage.getItem(storageKey(ownerId)) ?? 'null')
    if (typeof record?.id !== 'string' || typeof record.salt !== 'string' || !record.sealed ||
      fromBase64Url(record.salt).length !== 32 || !fromBase64Url(record.id).length) return null
    return record
  } catch {
    return null
  }
}

export function forgetDeviceUnlock(ownerId: string) {
  localStorage.removeItem(storageKey(ownerId))
}

function verifiedPrf(credential: PublicKeyCredential) {
  const { response } = credential
  const data = response instanceof AuthenticatorAttestationResponse
    ? response.getAuthenticatorData()
    : (response as AuthenticatorAssertionResponse).authenticatorData
  // The flags byte after the RP ID hash must show both presence (UP) and verification (UV).
  const required = 0x01 | 0x04
  if ((new Uint8Array(data)[32] & required) !== required) throw new Error('Falta verificar la identidad.')
  return credential.getClientExtensionResults().prf
}

// The passkey supplies key material locally. Supabase still handles account authentication.
async function wrappingKey(result?: BufferSource) {
  if (result?.byteLength !== 32) throw new DOMException('Se requiere PRF.', 'NotSupportedError')
  const bytes = ArrayBuffer.isView(result)
    ? new Uint8Array(result.buffer, result.byteOffset, result.byteLength)
    : new Uint8Array(result)
  try {
    return await crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt'])
  } finally {
    bytes.fill(0)
  }
}

export async function createDeviceCredential(signal: AbortSignal) {
  const salt = randomBytes()
  const credential = await navigator.credentials.create({ signal, publicKey: {
    challenge: randomBytes(),
    rp: { name: 'my-brain' },
    // A distinct handle avoids replacing a passkey synced from another installation.
    user: { id: randomBytes(), name: 'Mi día', displayName: 'Mi día' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: {
      authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required',
    },
    extensions: { prf: { eval: { first: salt } } },
  } })
  if (!(credential instanceof PublicKeyCredential)) throw new Error()
  const prf = verifiedPrf(credential)
  if (!prf?.enabled) throw new DOMException('Se requiere PRF.', 'NotSupportedError')
  const device: DeviceCredential = { id: credential.id, salt: toBase64Url(salt) }
  // Some authenticators can evaluate PRF only on get(), requiring another user gesture.
  return { device, key: prf.results ? await wrappingKey(prf.results.first) : null }
}

export async function requestDeviceKey(device: DeviceCredential, signal: AbortSignal) {
  const credential = await navigator.credentials.get({ signal, publicKey: {
    challenge: randomBytes(),
    allowCredentials: [{ type: 'public-key', id: fromBase64Url(device.id), transports: ['internal'] }],
    userVerification: 'required',
    extensions: { prf: { eval: { first: fromBase64Url(device.salt) } } },
  } })
  if (!(credential instanceof PublicKeyCredential) || credential.id !== device.id) throw new Error()
  return wrappingKey(verifiedPrf(credential)?.results?.first)
}

export async function rememberDeviceUnlock(ownerId: string, recovery: string, device: DeviceCredential,
  key: CryptoKey, signal: AbortSignal): Promise<DeviceUnlock> {
  const sealed = await sealJson(key, ['device', ownerId, device.id], recovery)
  signal.throwIfAborted()
  const record = { ...device, sealed }
  localStorage.setItem(storageKey(ownerId), JSON.stringify(record))
  return record
}

export async function unlockWithDevice(ownerId: string, device: DeviceUnlock, signal: AbortSignal) {
  const key = await requestDeviceKey(device, signal)
  const recovery = await openJson(key, ['device', ownerId, device.id], device.sealed)
  if (typeof recovery !== 'string') throw new Error()
  return importRecoveryKey(recovery)
}
