import { expect, test, type Page } from '@playwright/test'

function click(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true }).click()
}

async function demo(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('my-brain:demo', 'open'))
  await page.goto('/')
}

test('El acceso de prueba permite corregir el código, personalizar Mi día y salir', async ({ page }) => {
  await page.goto('/')
  await click(page, 'Obtener código de prueba')
  await page.getByLabel('Código de acceso').fill('000000')
  await click(page, 'Iniciar sesión')
  await expect(page.getByRole('alert')).toBeVisible()
  await click(page, 'Usar código')
  await click(page, 'Iniciar sesión')
  await click(page, 'Menú')
  await click(page, 'Personalizar')
  await page.getByLabel('Nombre para el saludo').fill('Alex')
  await page.getByLabel('Mostrar los otros objetivos').uncheck()
  await click(page, 'Guardar cambios')
  await expect(page.getByRole('heading', { name: 'Hola, Alex' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Hola, Alex' })).toBeVisible()
  await expect(page.getByText('Hacer medialunas')).toHaveCount(0)
  await click(page, 'Menú')
  await click(page, 'Cerrar sesión')
  await expect(page.getByRole('heading', { name: 'Acceso privado' })).toBeVisible()
  await expect(page.getByText('Hola, Alex')).toHaveCount(0)
})

test('Tachar desde Mi día, deshacer y consultar completados no concede medallas', async ({ page }) => {
  await demo(page)
  const task = 'Comprar una fuente'
  const mark = page.getByRole('checkbox', { name: task })
  await mark.click()
  await expect(mark).toHaveCount(0)
  await click(page, 'Deshacer')
  await expect(mark).not.toBeChecked()
  await mark.click()
  await click(page, 'Objetivos')
  await click(page, 'Ver completados (1)')
  await expect(mark).toBeChecked()
  await click(page, 'Mis logros')
  await expect(page.getByText('Aún no hay medallas')).toBeVisible()
})

test('Un deseo se puede añadir como paso y volver a abrir sin duplicarlo', async ({ page }) => {
  await demo(page)
  await click(page, 'Añadir a una lista')
  await click(page, 'Deseos')
  await page.getByLabel('Qué me gustaría hacer').fill('Compartir un café')
  await click(page, 'Guardar deseo')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await click(page, 'Listas')
  await click(page, 'Deseos')
  const wish = page.getByRole('button', { name: /^Compartir un café/ })
  await wish.click()
  await click(page, 'Añadir un paso')
  await page.getByRole('combobox', { name: 'Objetivo', exact: true }).selectOption({ label: 'Cuidar mis amistades' })
  await page.getByLabel('Nombre del paso').fill('Invitar a Dani')
  await click(page, 'Añadir paso')
  await expect(page.getByRole('checkbox', { name: 'Invitar a Dani' })).toHaveCount(1)
  await click(page, 'Listas')
  await wish.click()
  await expect(page.getByRole('checkbox', { name: 'Invitar a Dani' })).toHaveCount(1)
  await expect(page.getByText('2 de 6 pasos')).toBeVisible()
})

test('Una idea guardada en Mi día conserva el historial al editarla', async ({ page }) => {
  await demo(page)
  await click(page, 'Añadir a una lista')
  await click(page, 'Ideas')
  await page.getByLabel('Idea', { exact: true }).fill('Primera versión')
  await click(page, 'Guardar idea')
  await click(page, 'Listas')
  await click(page, 'Editar esta idea')
  await page.getByLabel('Idea', { exact: true }).fill('Segunda versión')
  await click(page, 'Guardar idea')
  await page.getByText('Historial (1)').click()
  await expect(page.getByText('Primera versión')).toBeVisible()
  await expect(page.getByText('Segunda versión')).toBeVisible()
})

test('El inicio y los detalles se adaptan al tamaño de pantalla y al texto ampliado', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await demo(page)
  await page.getByText('Cuidar mis amistades', { exact: true }).waitFor()
  const fits = async () => {
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
  for (const [width, height] of [[360, 800], [812, 375], [768, 1024], [1280, 850]]) {
    await page.setViewportSize({ width, height })
    await fits()
  }
  await page.setViewportSize({ width: 375, height: 812 })
  await page.addStyleTag({ content: ':root { font-size: 200% !important }' })
  await fits()
  await click(page, 'Objetivos')
  await fits()
  await page.getByText('Hacer medialunas', { exact: true }).click()
  await fits()
  await click(page, 'Editar')
  await fits()
})
