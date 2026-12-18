import { expect, test, type Page } from '@playwright/test'
import type { Sealed } from '../src/encryption'

test.use({ viewport: { width: 390, height: 844 } })

async function setupAccount(page: Page) {
  const email = 'prueba@example.invalid'
  const id = '10000000-0000-4000-8000-000000000001'
  const code = '123456'
  const title = 'Visitar el lago al amanecer'
  const token = 'acceso-solo-de-prueba'
  let verifier: Sealed | undefined
  let board: { revision: number; sealed: Sealed } | undefined
  let signedOut = false

  await page.route('http://127.0.0.1:54321/**', async (route) => {
    const request = route.request()
    const { pathname, searchParams } = new URL(request.url())
    const headers = { 'access-control-allow-origin': '*' }
    const reply = (json: unknown, status = 200) => route.fulfill({ status, headers, json })
    if (request.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: {
        ...headers,
        'access-control-allow-methods': 'GET, POST, PATCH',
        'access-control-allow-headers': request.headers()['access-control-request-headers'] ?? '*',
      } })
    }

    const body = request.postDataJSON()
    if (pathname === '/auth/v1/otp') {
      expect(body).toMatchObject({ email, create_user: false })
      return reply({})
    }
    if (pathname === '/auth/v1/verify') {
      expect(body).toMatchObject({ email, type: 'email' })
      if (body.token !== code) return reply({ message: 'Invalid code' }, 400)
      return reply({
        user: { id, email, role: 'authenticated', aud: 'authenticated' },
        access_token: token, token_type: 'bearer', expires_in: 3600, refresh_token: 'prueba',
      })
    }

    expect(request.headers().authorization).toBe('Bearer ' + token)
    if (pathname === '/auth/v1/logout') {
      expect(searchParams.get('scope')).toBe('local')
      signedOut = true
      return reply({})
    }
    if (request.method() === 'GET') {
      expect(searchParams.get('owner_id')).toBe('eq.' + id)
      if (pathname === '/rest/v1/encrypted_vaults') return reply(verifier ? [{ verifier }] : [])
      if (pathname === '/rest/v1/encrypted_goals') return reply(board ? [board] : [])
      if (pathname === '/rest/v1/encrypted_ideas') return reply([])
    }
    expect(request.method()).toBe('POST')
    expect(body.owner_id).toBe(id)
    expect(request.postData()).not.toContain('midia1.')
    expect(request.postData()).not.toContain(title)
    if (pathname === '/rest/v1/encrypted_vaults') {
      expect(verifier).toBeUndefined()
      expect(body.verifier).toMatchObject({ version: 1, ciphertext: expect.any(String) })
      verifier = body.verifier
      return reply({}, 201)
    }
    expect(pathname).toBe('/rest/v1/encrypted_goals')
    expect(body).toMatchObject({ revision: 1, sealed: { version: 1, ciphertext: expect.any(String) } })
    if (board) return reply({ code: '23505' }, 409)
    // A write was accepted, but the gateway failed before the confirmation.
    board = { revision: body.revision, sealed: body.sealed }
    return reply({ code: 'timeout' }, 500)
  })

  const click = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await page.goto('/')
  await page.getByLabel('Correo electrónico').fill(email)
  await expect(page.getByRole('button', { name: 'Obtener código de prueba' })).toHaveCount(0)
  await click('Enviar código')
  await page.getByLabel('Código de acceso').fill('000000')
  await click('Iniciar sesión')
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByLabel('Código de acceso').fill(code)
  await click('Iniciar sesión')
  const key = await page.locator('#generated-key').inputValue()
  expect(key).toMatch(/^midia1\.[\w-]{43}$/)
  await page.locator('#confirm-key').fill(key)
  await click('Activar cifrado')
  return { click, key, title, signedOut: () => signedOut }
}

test('Cuenta privada, alta cifrada, bloqueo y recuperación de Objetivos', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'PublicKeyCredential', { value: undefined }))
  const { click, key, title, signedOut } = await setupAccount(page)

  await click('Crear objetivo')
  await page.getByLabel('Qué quiero lograr').fill(title)
  await click('Crear objetivo')
  await expect(page.getByRole('alert')).toContainText('No se pudo confirmar el guardado')
  await expect(page.getByLabel('Qué quiero lograr')).toHaveValue(title)
  await click('Crear objetivo')
  await expect(page.getByText(title, { exact: true })).toBeVisible()
  const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
  expect(storage).not.toContain(key)
  expect(storage).not.toContain(title)
  await click('Menú')
  await click('Bloquear')
  await expect(page.getByText(title, { exact: true })).toHaveCount(0)
  await page.locator('#recovery-key').fill('midia1.' + 'A'.repeat(43))
  await click('Desbloquear')
  await expect(page.getByRole('alert')).toBeVisible()

  // A reload keeps the Supabase session, but never the recovery key.
  await page.reload()
  await expect(page.locator('#recovery-key')).toHaveValue('')
  await page.locator('#recovery-key').fill(key)
  await click('Desbloquear')
  await page.getByRole('navigation').getByText('Objetivos', { exact: true }).click()
  await expect(page.getByText(title, { exact: true }).first()).toBeVisible()
  await page.getByRole('navigation').getByText('Mi día', { exact: true }).click()
  await click('Menú')
  await click('Cerrar sesión')
  await expect(page.getByLabel('Correo electrónico')).toBeVisible()
  expect(signedOut()).toBe(true)
})

async function virtualDevice(page: Page, hasPrf = true) {
  const session = await page.context().newCDPSession(page)
  await session.send('WebAuthn.enable')
  await session.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true,
      isUserVerified: true, hasPrf, automaticPresenceSimulation: true,
    },
  })
}

async function setHidden(page: Page, hidden: boolean) {
  await page.evaluate(value => {
    Object.defineProperty(document, 'hidden', { configurable: true, value })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
}

test('El desbloqueo del dispositivo respeta dos minutos fuera y funciona al reiniciar', async ({ page }) => {
  await virtualDevice(page)
  const { click, key } = await setupAccount(page)
  await click('Activar en este dispositivo')
  const home = page.getByRole('button', { name: 'Crear objetivo', exact: true })
  await expect(home).toBeVisible()
  const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, history.state]))
  expect(storage).toContain('my-brain:device:v1:')
  expect(storage).not.toContain(key)

  // Hold the first system prompt open until the test user approves it.
  await page.evaluate(() => {
    const get = navigator.credentials.get.bind(navigator.credentials)
    navigator.credentials.get = async options => {
      navigator.credentials.get = get
      await new Promise<void>(resolve => window.addEventListener('approve-passkey', () => resolve(), { once: true }))
      return get(options)
    }
  })
  await click('Crear objetivo')
  const draft = page.getByLabel('Qué quiero lograr')
  await draft.fill('Escribir al amanecer')
  const now = Date.now()
  await page.clock.setFixedTime(now)
  await setHidden(page, true)
  await expect(draft).toBeHidden()
  await page.clock.setFixedTime(now + 119_999)
  await setHidden(page, false)
  await expect(draft).toBeVisible()
  await expect(draft).toHaveValue('Escribir al amanecer')

  // The OS can suspend timers and emit both pagehide and visibilitychange.
  await setHidden(page, true)
  await page.clock.setFixedTime(now + 180_000)
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await page.clock.setFixedTime(now + 239_999)
  await setHidden(page, false)
  await expect(page.getByText('Verificando…')).toBeVisible()
  await expect(draft).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new Event('approve-passkey')))
  await expect(home).toBeVisible()

  await click('Menú')
  await click('Bloquear')
  await expect(page.getByRole('button', { name: 'Desbloquear con el dispositivo' })).toBeEnabled()
  await click('Desbloquear con el dispositivo')
  await expect(home).toBeVisible()
  await page.reload()
  await expect(home).toBeVisible()

  await click('Menú')
  page.once('dialog', dialog => dialog.accept())
  await click('Desactivar desbloqueo rápido')
  await click('Bloquear')
  await expect(page.locator('#recovery-key')).toHaveValue('')
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('my-brain:device:v1:')
})

test('Una cuenta existente puede activar la clave de acceso y recuperarse si se cancela', async ({ page }) => {
  await virtualDevice(page)
  const { click, key } = await setupAccount(page)
  await click('Ahora no')
  await page.reload()
  await page.locator('#recovery-key').fill(key)
  await click('Desbloquear')
  await click('Activar en este dispositivo')
  await click('Menú')
  await click('Bloquear')
  await page.evaluate(() => {
    navigator.credentials.get = async () => { throw new DOMException('Cancelado', 'NotAllowedError') }
  })
  await click('Desbloquear con el dispositivo')
  await expect(page.getByRole('alert')).toContainText('No se pudo desbloquear')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await click('Usar clave de recuperación')
  await page.locator('#recovery-key').fill(key)
  await click('Desbloquear')
  await expect(page.getByRole('navigation')).toBeVisible()
})

test('Sin PRF el acceso sigue disponible y no se persiste la clave', async ({ page }) => {
  await virtualDevice(page, false)
  const { click, key } = await setupAccount(page)
  await click('Activar en este dispositivo')
  await expect(page.getByRole('alert')).toContainText('no admite')
  await click('Ahora no')
  await expect(page.getByRole('navigation')).toBeVisible()
  const storage = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
  expect(storage).not.toContain(key)
  expect(storage).not.toContain('my-brain:device:v1:')
  await page.clock.install()
  await page.clock.fastForward(120_000)
  await expect(page.getByRole('navigation')).toBeVisible()
  await setHidden(page, true)
  await page.clock.fastForward(120_000)
  await expect(page.locator('nav')).toHaveCount(0)
  await setHidden(page, false)
  await expect(page.locator('#recovery-key')).toHaveValue('')
})

test('Una segunda confirmación activa el desbloqueo. Salir bloquea sin cerrar la cuenta', async ({ page }) => {
  await virtualDevice(page)
  const { click, signedOut, key } = await setupAccount(page)
  // Some providers advertise PRF on create(), but only supply the secret on get().
  await page.evaluate(() => {
    const original = PublicKeyCredential.prototype.getClientExtensionResults
    PublicKeyCredential.prototype.getClientExtensionResults = function () {
      const result = original.call(this)
      if (this.response instanceof AuthenticatorAttestationResponse && result.prf) delete result.prf.results
      return result
    }
  })
  await click('Activar en este dispositivo')
  await click('Confirmar clave de acceso')
  await expect(page.getByRole('navigation')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('dialog', { name: '¿Seguro que quieres salir?' })).toBeVisible()
  await click('Salir')
  await expect(page.getByRole('button', { name: 'Desbloquear con el dispositivo' })).toBeEnabled()
  await expect(page.getByRole('navigation')).toHaveCount(0)
  expect(signedOut()).toBe(false)
  await click('Desbloquear con el dispositivo')
  await expect(page.getByRole('navigation')).toBeVisible()

  // A valid passkey must not open a modified envelope.
  await page.evaluate(() => {
    const name = Object.keys(localStorage).find(k => k.startsWith('my-brain:device:v1:'))!
    const data = JSON.parse(localStorage.getItem(name)!)
    const { ciphertext } = data.sealed
    data.sealed.ciphertext = (ciphertext[0] === 'A' ? 'B' : 'A') + ciphertext.slice(1)
    localStorage.setItem(name, JSON.stringify(data))
  })
  await page.reload()
  await expect(page.getByRole('alert')).toContainText('No se pudo desbloquear')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await click('Usar clave de recuperación')
  await page.locator('#recovery-key').fill(key)
  await click('Desbloquear')
  await expect(page.getByRole('navigation')).toBeVisible()
})
