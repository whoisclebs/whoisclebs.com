import { expect } from '@playwright/test'
import { test } from './test'
import { blockingViolations, horizontalOverflow } from './helpers'

/**
 * 404: o Curioso perdido num barquinho e o Farol do Cabo Branco, com os caminhos de volta. O status é 404 de
 * verdade; o desenho é decorativo, acompanha o tema e fica parado com movimento reduzido.
 */

const PATH = '/nao-existe-mesmo/'

test('status 404 real, título, caminhos de volta e desenho escondido de leitores de tela', async ({ page }) => {
  const response = await page.goto(PATH)
  expect(response?.status()).toBe(404)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toContainText('404')
  await expect(title).toContainText('Página não encontrada')
  await expect(page.getByText(/farol do desenho é o do Cabo Branco/)).toBeVisible()
  const nav = page.getByRole('navigation', { name: 'Para onde ir' })
  await expect(nav.getByRole('link')).toHaveText(['Voltar para o início', 'Projetos', 'Blog'])
  await expect(page.locator('.nf svg')).toHaveAttribute('aria-hidden', 'true')
  await nav.getByRole('link', { name: 'Voltar para o início' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Clebson/)
})

test('404 em inglês: textos e links no idioma da URL', async ({ page }) => {
  const response = await page.goto('/en/nao-existe/')
  expect(response?.status()).toBe(404)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText(/lighthouse in the drawing/)).toBeVisible()
  await expect(page.getByRole('banner').getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/en/writing/')
})

test('o desenho vira noite no tema escuro', async ({ page }) => {
  await page.goto(PATH)
  const sky = () => page.locator('.nf svg .sky').evaluate((el) => getComputedStyle(el).fill)
  const day = await sky()
  await page.getByRole('banner').getByRole('button', { name: 'Tema escuro' }).click()
  await expect.poll(sky).not.toBe(day)
  await expect(page.locator('.nf svg .stars')).toHaveCSS('opacity', '1')
})

test('movimento reduzido: barco, facho e ondas parados', async ({ browser }) => {
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    const context = await browser.newContext({ reducedMotion })
    const page = await context.newPage()
    await page.goto(PATH)
    const moving = await page.locator('.nf svg').evaluate((svg) => svg.getAnimations({ subtree: true }).length)
    expect(moving).toBe(reducedMotion === 'reduce' ? 0 : 3)
    await context.close()
  }
})

for (const width of [320, 390, 768, 1440]) {
  test(`cabe na largura e o título aparece na primeira tela (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(PATH)
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0)
    await expect(page.locator('.nf__code')).toBeInViewport({ ratio: 1 })
  })
}

for (const theme of ['light', 'dark'] as const) {
  test(`axe sem critical/serious no tema ${theme}`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('whoisclebs.theme', value), theme)
    await page.goto(PATH)
    expect(await blockingViolations(page)).toEqual([])
  })
}
