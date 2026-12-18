import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Fingerprint } from 'lucide-react'
import {
  createDeviceCredential, rememberDeviceUnlock, requestDeviceKey, unlockWithDevice,
  type DeviceCredential, type DeviceUnlock,
} from './deviceUnlock'

export function EnableDevice({ ownerId, recovery, onDone }: {
  ownerId: string
  recovery: string
  onDone: (device?: DeviceUnlock) => void
}) {
  const [confirm, setConfirm] = useState<DeviceCredential | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)
  useEffect(() => () => request.current?.abort(), [])

  async function enable() {
    if (pending) return
    setPending(true)
    setError('')
    const controller = new AbortController()
    request.current = controller
    const { signal } = controller
    try {
      const { device, key } = confirm
        ? { device: confirm, key: await requestDeviceKey(confirm, signal) }
        : await createDeviceCredential(signal)
      if (!key) {
        setConfirm(device)
        return
      }
      const record = await rememberDeviceUnlock(ownerId, recovery, device, key, signal)
      if (!signal.aborted) onDone(record)
    } catch (cause) {
      if (signal.aborted) return
      setError(cause instanceof DOMException && cause.name === 'NotSupportedError'
        ? 'Este dispositivo no admite el desbloqueo cifrado. Puedes continuar con tu clave de recuperación.'
        : 'No se activó el desbloqueo. Vuelve a intentarlo o elige «Ahora no».')
    } finally {
      setPending(false)
    }
  }

  return <div className="cloud-form">
    <p>Crea una clave de acceso para usar Face ID, huella o PIN. Conserva tu clave de recuperación.</p>
    <p>Tras 2 minutos fuera, la app se bloquea y descarta los cambios sin guardar.</p>
    {confirm && <p role="status">Confirma la clave de acceso que acabas de crear.</p>}
    {error && <p className="error" role="alert">{error}</p>}
    <button className="button" type="button" disabled={pending} onClick={enable}>
      <Fingerprint aria-hidden="true" />
      {pending ? 'Verificando…' : confirm ? 'Confirmar clave de acceso' : 'Activar en este dispositivo'}
    </button>
    <button className="text-button" type="button" disabled={pending} onClick={() => onDone()}>Ahora no</button>
  </div>
}

export function DevicePrompt({ ownerId, device, automatic, verify, onUnlock, onRecover }: {
  ownerId: string
  device: DeviceUnlock
  automatic: boolean
  verify: (key: CryptoKey) => Promise<void>
  onUnlock: (key: CryptoKey) => void
  onRecover: () => void
}) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)
  const attempted = useRef(false)
  useEffect(() => () => request.current?.abort(), [])

  async function unlock() {
    if (request.current) return
    attempted.current = true
    const controller = new AbortController()
    request.current = controller
    setPending(true)
    setError('')
    try {
      const key = await unlockWithDevice(ownerId, device, controller.signal)
      await verify(key)
      if (!controller.signal.aborted) onUnlock(key)
    } catch {
      if (!controller.signal.aborted) {
        setError('No se pudo desbloquear. Inténtalo otra vez o usa tu clave de recuperación.')
      }
    } finally {
      request.current = null
      setPending(false)
    }
  }

  const promptOnce = useEffectEvent(() => {
    if (!attempted.current && !document.hidden) void unlock()
  })

  useEffect(() => {
    if (!automatic) return
    // Wait for the page to resume. Never loop the system prompt after a cancellation.
    const timer = window.setTimeout(promptOnce, 0)
    return () => window.clearTimeout(timer)
  }, [automatic])

  return <div className="cloud-form">
    <p>Confirma tu identidad con Face ID, huella o el código de tu dispositivo.</p>
    {error && <p className="error" role="alert">{error}</p>}
    <button className="button" type="button" disabled={pending} onClick={unlock}>
      <Fingerprint aria-hidden="true" />{pending ? 'Verificando…' : 'Desbloquear con el dispositivo'}
    </button>
    <button className="text-button" type="button" onClick={onRecover}>Usar clave de recuperación</button>
  </div>
}
