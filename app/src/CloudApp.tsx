import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import App from './App'
import { Brand } from './Brand'
import { ArrowRight, Check, Copy, Mail, ShieldCheck } from 'lucide-react'
import { createCloudGoalsStore } from './goals/storage'
import { createCloudIdeasStore } from './cloudData'
import { generateRecoveryKey, importRecoveryKey, openJson, sealJson } from './encryption'
import './cloud.css'

const vaultMarker = 'mi-dia-vault-v1'
type Verifier = Awaited<ReturnType<typeof sealJson>>
type VaultState =
  | { status: 'loading' | 'error' | 'setup' }
  | { status: 'locked'; verifier: Verifier; message?: string }

async function readVerifier(client: SupabaseClient, ownerId: string, signal?: AbortSignal) {
  const request = client.from('encrypted_vaults').select('verifier').eq('owner_id', ownerId)
  const { data, error } = await (signal ? request.abortSignal(signal) : request).maybeSingle()
  if (error) throw error
  if (!data) return null
  if (!data.verifier || typeof data.verifier !== 'object' || Array.isArray(data.verifier)) {
    throw new Error('El verificador es inválido.')
  }
  return data.verifier as Verifier
}

async function verifyKey(key: CryptoKey, ownerId: string, verifier: Verifier) {
  const marker = await openJson(key, ['vault', ownerId], verifier)
  if (marker !== vaultMarker) throw new Error('El verificador es inválido.')
}

function Gate({ title, children }: { title: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => { heading.current?.focus() }, [title])

  return (
    <main className="cloud-gate">
      <div className="access-panel">
        <Brand />
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        {children}
      </div>
    </main>
  )
}

export function Login({ client, onDemo }: { client: SupabaseClient; onDemo?: never } | { client?: never; onDemo: () => void }) {
  const [email, setEmail] = useState(client ? '' : 'demo@my-brain.test')
  const [demoCode, setDemoCode] = useState('')
  const [destination, setDestination] = useState('')
  const [code, setCode] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      if (!client) {
        if (destination) {
          if (code.trim() !== demoCode) throw new Error()
          onDemo()
        } else {
          setDemoCode(String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000))
          setDestination(email)
        }
      } else if (destination) {
        const { error } = await client.auth.verifyOtp({ email: destination, token: code.trim(), type: 'email' })
        if (error) throw error
      } else {
        const recipient = email.trim()
        const { error } = await client.auth.signInWithOtp({ email: recipient, options: { shouldCreateUser: false } })
        if (error) throw error
        setDestination(recipient)
      }
    } catch {
      setError(destination
        ? 'No se pudo verificar el código. Comprueba el último código recibido y vuelve a intentarlo.'
        : 'No se pudo enviar el código. Comprueba el correo y la conexión antes de reintentar.')
    } finally {
      setPending(false)
    }
  }

  return (
    <Gate title={destination ? 'Código de acceso' : 'Acceso privado'}>
      <form className="cloud-form" onSubmit={submit}>
        {destination ? (
          <>
            {client ? <p>Escribe el código que enviamos a <strong>{destination}</strong>.</p> :
              <div className="demo-code"><span>Código de prueba <strong>{demoCode}</strong></span>
                <button className="text-button" type="button" onClick={() => setCode(demoCode)}>Usar código</button>
              </div>}
            <label htmlFor="access-code">Código de acceso</label>
            <input id="access-code" value={code} onChange={(event) => setCode(event.target.value)}
              inputMode="numeric" autoComplete="one-time-code" autoFocus pattern="[0-9]+" readOnly={pending} required />
          </>
        ) : (
          <>
            <p>{client ? 'Recibe un código en el correo de tu cuenta.' : 'Prueba Mi día y tus objetivos con una cuenta de ejemplo.'}</p>
            <label htmlFor="account-email">Correo electrónico</label>
            <div className="email-field"><Mail size={20} /><input id="account-email" type="email" autoComplete="email" autoCapitalize="none"
              value={email} onChange={(event) => setEmail(event.target.value)} readOnly={pending || !client} required /></div>
          </>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button" type="submit" disabled={pending}>
          {pending ? 'Un momento…' : destination ? 'Iniciar sesión' : client ? 'Enviar código' : 'Obtener código de prueba'} <ArrowRight size={20} />
        </button>
        {destination && (
          <button className="button secondary" type="button" disabled={pending} onClick={() => {
            setDestination('')
            setCode('')
            setError('')
          }}>
            Volver al correo
          </button>
        )}
      </form>
      <p className="access-note"><ShieldCheck size={19} />{client ? 'Solo para la cuenta autorizada.' :
        'Demo local sin envío de correo. Usa datos ficticios. Se guardan sin cifrar en este navegador.'}</p>
    </Gate>
  )
}

function SetupVault({ client, ownerId, onReady, onExisting }: {
  client: SupabaseClient
  ownerId: string
  onReady: (key: CryptoKey, verifier: Verifier) => void
  onExisting: (verifier: Verifier) => void
}) {
  const [recoveryKey] = useState(generateRecoveryKey)
  const [copied, setCopied] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (confirmation.trim() !== recoveryKey) {
      setError('La clave pegada no coincide. Copia la clave completa y vuelve a pegarla.')
      return
    }

    setPending(true)
    setError('')
    try {
      const key = await importRecoveryKey(recoveryKey)
      const verifier = await sealJson(key, ['vault', ownerId], vaultMarker)
      const { error } = await client.from('encrypted_vaults').insert({ owner_id: ownerId, verifier })
      if (!error) {
        onReady(key, verifier)
        return
      }

      // An earlier request or another device may have already created the vault.
      const storedVerifier = await readVerifier(client, ownerId)
      if (!storedVerifier) throw error
      try {
        await verifyKey(key, ownerId, storedVerifier)
      } catch {
        onExisting(storedVerifier)
        return
      }
      onReady(key, storedVerifier)
    } catch {
      setError('No se pudo activar el cifrado. Comprueba tu conexión y vuelve a intentarlo.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="cloud-form" onSubmit={submit} autoComplete="off">
      <p>Guarda la clave en un lugar seguro y pégala abajo para confirmarla. La necesitarás para abrir tus datos en otro dispositivo. Si la pierdes, perderás el acceso a tu contenido.</p>
      <label htmlFor="generated-key">Clave de recuperación generada</label>
      <textarea className="recovery-key" id="generated-key" value={recoveryKey} readOnly rows={2}
        spellCheck={false} onFocus={(event) => event.currentTarget.select()} />
      <button type="button" className="text-button copy-key" onClick={async () => {
        try {
          await navigator.clipboard.writeText(recoveryKey)
          setCopied(true)
        } catch {
          setError('Selecciona la clave y cópiala manualmente.')
        }
      }}>{copied ? <Check size={18} /> : <Copy size={18} />}{copied ? 'Clave copiada' : 'Copiar clave'}</button>
      <label htmlFor="confirm-key">Confirma tu clave de recuperación</label>
      <input id="confirm-key" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false}
        value={confirmation} onChange={(event) => setConfirmation(event.target.value)} readOnly={pending} required />
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'Activando…' : 'Activar cifrado'}
      </button>
    </form>
  )
}

function UnlockVault({ ownerId, verifier, onUnlock, message }: {
  ownerId: string
  verifier: Verifier
  onUnlock: (key: CryptoKey) => void
  message?: string
}) {
  const [value, setValue] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      const key = await importRecoveryKey(value.trim())
      await verifyKey(key, ownerId, verifier)
      setValue('')
      onUnlock(key)
    } catch {
      setError('La clave no abrió tus datos. Comprueba que pegaste la clave completa.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="cloud-form" onSubmit={submit} autoComplete="off">
      {message && <p role="status">{message}</p>}
      <label htmlFor="recovery-key">Clave de recuperación</label>
      <input id="recovery-key" type="password" autoComplete="off" autoCapitalize="none" spellCheck={false}
        value={value} onChange={(event) => setValue(event.target.value)} readOnly={pending} required />
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button" type="submit" disabled={pending}>
        {pending ? 'Desbloqueando…' : 'Desbloquear'}
      </button>
    </form>
  )
}

function Account({ client, ownerId }: { client: SupabaseClient; ownerId: string }) {
  const [vault, setVault] = useState<VaultState>({ status: 'loading' })
  const [key, setKey] = useState<CryptoKey | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const signOutAttempts = useRef(0)
  const currentSignOutAttempt = signOutAttempts.current
  const goals = useMemo(() => key ? createCloudGoalsStore(client, ownerId, key) : null, [client, ownerId, key])
  const store = useMemo(() => (key ? createCloudIdeasStore(client, ownerId, key) : null), [client, ownerId, key])

  useEffect(() => {
    const controller = new AbortController()
    setVault({ status: 'loading' })
    void readVerifier(client, ownerId, controller.signal).then((verifier) => {
      if (controller.signal.aborted) return
      setVault(verifier ? { status: 'locked', verifier } : { status: 'setup' })
    }).catch(() => {
      if (!controller.signal.aborted) setVault({ status: 'error' })
    })
    return () => controller.abort()
  }, [client, ownerId, attempt])

  async function signOut() {
    if (signingOut) return
    signOutAttempts.current += 1
    setKey(null)
    setSigningOut(true)
    setSignOutError('')
    try {
      const { error } = await client.auth.signOut({ scope: 'local' })
      if (error) throw error
    } catch {
      setSignOutError('No se pudo cerrar la sesión. Comprueba la conexión y vuelve a intentarlo.')
    } finally {
      setSigningOut(false)
    }
  }

  if (signingOut) return <Gate title="Cerrando sesión"><p role="status">Un momento…</p></Gate>
  if (store && goals) return <App store={store} goals={goals} onLock={() => setKey(null)} onSignOut={signOut} />

  const title = vault.status === 'setup' ? 'Configurar cifrado'
    : vault.status === 'locked' ? 'Desbloquear datos' : 'Acceso privado'

  return (
    <Gate title={title}>
      {vault.status === 'loading' && <p role="status">Comprobando el acceso a tus datos…</p>}
      {vault.status === 'error' && (
        <div className="cloud-form">
          <p className="error" role="alert">No se pudo comprobar el acceso a tus datos.</p>
          <button className="button" type="button" onClick={() => setAttempt((value) => value + 1)}>
            Reintentar
          </button>
        </div>
      )}
      {vault.status === 'setup' && (
        <SetupVault client={client} ownerId={ownerId} onReady={(newKey, verifier) => {
          setVault({ status: 'locked', verifier })
          if (currentSignOutAttempt === signOutAttempts.current) setKey(newKey)
        }} onExisting={(verifier) => setVault({ status: 'locked', verifier,
          message: 'Ya activaste el cifrado en otro dispositivo. Usa la clave que guardaste allí.' })} />
      )}
      {vault.status === 'locked' && (
        <UnlockVault ownerId={ownerId} verifier={vault.verifier} message={vault.message} onUnlock={(newKey) => {
          if (currentSignOutAttempt === signOutAttempts.current) setKey(newKey)
        }} />
      )}
      {signOutError && <p className="error" role="alert">{signOutError}</p>}
      <button className="button secondary cloud-sign-out" type="button" onClick={() => void signOut()}>
        Cerrar sesión
      </button>
    </Gate>
  )
}

export default function CloudApp({ client }: { client: SupabaseClient }) {
  const [ownerId, setOwnerId] = useState<string | null | undefined>(undefined)

  useEffect(() => {
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
      setOwnerId(session?.user.id ?? null)
    })
    return () => subscription.unsubscribe()
  }, [client])

  if (ownerId === undefined) return <Gate title="Acceso privado"><p role="status">Abriendo la app…</p></Gate>
  if (ownerId === null) return <Login client={client} />
  return <Account key={ownerId} client={client} ownerId={ownerId} />
}
