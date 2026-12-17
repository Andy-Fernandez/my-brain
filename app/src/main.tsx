import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import { createClient } from '@supabase/supabase-js'
import '@fontsource-variable/plus-jakarta-sans'
import CloudApp from './CloudApp'
import './styles.css'

const root = document.getElementById('root')

if (!root) {
  throw new Error('Falta el elemento donde se abre Mi día.')
}

const app = createRoot(root)
const endpoint = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function validEndpoint(value?: string): boolean {
  if (!value) return false
  try {
    const url = new URL(value)
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    return !url.username && !url.password && !url.search && !url.hash &&
      (url.protocol === 'https:' || (local && url.protocol === 'http:'))
  } catch {
    return false
  }
}

if (endpoint && validEndpoint(endpoint) && publishableKey?.startsWith('sb_publishable_')) {
  const client = createClient(endpoint, publishableKey, {
    auth: { detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
  })
  app.render(<StrictMode><CloudApp client={client} /></StrictMode>)
} else if (import.meta.env.DEV && !endpoint && !publishableKey) {
  void import('./LocalApp').then(({ default: LocalApp }) => {
    app.render(<StrictMode><LocalApp /></StrictMode>)
  }).catch(() => {
    app.render(<main><p role="alert">No se pudo abrir la demo local.</p><button className="button" onClick={() => location.reload()}>Reintentar</button></main>)
  })
} else {
  app.render(
    <main>
      <h1>Mi día</h1>
      <p className="notice">Falta configurar la conexión a la cuenta privada.</p>
    </main>,
  )
}

registerSW({
  onRegisterError(error) {
    console.error('No se pudo preparar el acceso sin conexión.', error)
  },
})
