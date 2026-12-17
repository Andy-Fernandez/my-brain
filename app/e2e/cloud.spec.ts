import { expect, test } from '@playwright/test'
import type { Sealed } from '../src/encryption'

test.use({ viewport: { width: 390, height: 844 } })

test('Cuenta privada, alta cifrada, bloqueo y recuperación de Objetivos', async ({ page }) => {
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
  expect(signedOut).toBe(true)
})
