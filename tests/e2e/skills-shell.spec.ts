import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * A moldura que o Worker de skills.whoisclebs.com encaixa nas páginas dele (`scripts/build-shell.mjs`). Aqui o teste faz
 * o papel do Worker: responde naquele domínio com uma página mínima e os arquivos do build.
 */
const SKILLS = 'https://skills.whoisclebs.com'
const shellFile = (path: string) => `.svelte-kit/cloudflare/client${path}`
const FONT = 'src/lib/assets/fonts/figtree-latin-wght-normal.woff2'
const types: Record<string, string> = { css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' }

function compose(locale: 'pt-BR' | 'en'): string {
  const shell = JSON.parse(readFileSync(shellFile(`/shell/${locale}.json`), 'utf8')) as Record<'css' | 'js' | 'top' | 'bottom', string>
  const top = shell.top.replaceAll('{pt-BR}', '/draft-commit/').replaceAll('{en}', '/en/draft-commit/')
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><title>draft-commit</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#fff9ed">
<link rel="stylesheet" href="${shell.css}"><style>@font-face{font-family:Figtree;font-weight:300 900;src:url(/figtree.woff2)}body{margin:0;background:var(--color-page)}</style><script src="${shell.js}" defer></script></head>
<body><div data-shell="top" data-pt="/draft-commit/" data-en="/en/draft-commit/">${top}</div>
<main id="conteudo" tabindex="-1"><h1>draft-commit</h1></main><div data-shell="bottom">${shell.bottom}</div></body></html>`
}

async function open(page: Page, locale: 'pt-BR' | 'en' = 'pt-BR') {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(message.text())
  })
  await page.route(`${SKILLS}/**`, (route) => {
    const { pathname } = new URL(route.request().url())
    if (pathname.startsWith('/shell/')) return route.fulfill({ body: readFileSync(shellFile(pathname)), contentType: types[pathname.split('.').at(-1) ?? ''] })
    if (pathname === '/figtree.woff2') return route.fulfill({ body: readFileSync(FONT), contentType: 'font/woff2' })
    if (pathname.endsWith('/draft-commit/')) return route.fulfill({ body: compose(locale), contentType: 'text/html' })
    return route.fulfill({ status: 404, body: '' })
  })
  await page.goto(`${SKILLS}${locale === 'en' ? '/en' : ''}/draft-commit/`)
  // A fonte vem da página que recebe a moldura, como no site das skills.
  await page.evaluate(() => document.fonts.ready)
  return problems
}

/** Posição e tamanho das partes que a barra e o rodapé dos dois sites têm em comum. */
const layout = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const element = document.querySelector(selector)
      if (!element) throw new Error(selector)
      const { width, height } = element.getBoundingClientRect()
      const { fontSize, fontWeight, color, letterSpacing } = getComputedStyle(element)
      return { width: Math.round(width), height: Math.round(height), fontSize, fontWeight, color, letterSpacing }
    }
    return Object.fromEntries(['.site-header', '.site-nav', '.site-nav a', '.lang summary', '.theme', '.github', '.contact', '.menu-toggle', '.site-footer .top', '.more', '.legal a'].map((selector) => [selector, box(selector)]))
  })

test('a barra e o rodapé têm as mesmas medidas nos dois sites', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/projetos/')
  await page.evaluate(() => document.fonts.ready)
  const here = await layout(page)
  await open(page)
  expect(await layout(page)).toEqual(here)
})

test('o menu não sai do lugar ao passar de um site para o outro', async ({ page }) => {
  const positions = async () => {
    await page.evaluate(() => document.fonts.ready)
    const found: Record<string, number[]> = {}
    for (const width of [991, 1100, 1140, 1141, 1240, 1241, 1280, 1440, 1680, 1920]) {
      await page.setViewportSize({ width, height: 900 })
      found[width] = await page.evaluate(() => [...document.querySelectorAll('.site-nav a, .tools > *')].map((element) => Math.round(element.getBoundingClientRect().left)))
    }
    return found
  }
  await page.goto('/')
  const here = await positions()
  await open(page)
  expect(await positions()).toEqual(here)
  for (const width of [991, 1140, 1141, 1240, 1241, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    const gap = await page.evaluate(() => document.querySelector('.site-nav')!.getBoundingClientRect().left - document.querySelector('.brand')!.getBoundingClientRect().right)
    expect(gap, `${width} px`).toBeGreaterThan(24)
  }
})

test('o letreiro é "whoisclebs / skills" e Skills fica marcado no menu', async ({ page }) => {
  await open(page)
  const header = page.getByRole('banner')
  await expect(header.getByRole('link', { name: 'whoisclebs / skills' })).toHaveAttribute('href', '/')
  await expect(header.getByRole('link', { name: 'Skills', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(header.locator('nav [aria-current]')).toHaveCount(1)
})

test('o idioma continua na mesma skill', async ({ page }) => {
  await open(page)
  await page.locator('.lang summary').click()
  await expect(page.locator('.lang a[hreflang="en"]')).toHaveAttribute('href', '/en/draft-commit/')
  await expect(page.locator('.lang a[hreflang="pt-BR"]')).toHaveAttribute('aria-current', 'true')
  await page.keyboard.press('Escape')
  await expect(page.locator('.lang')).not.toHaveAttribute('open')
})

for (const locale of ['pt-BR', 'en'] as const) {
  test(`os links para este site vão completos e existem (${locale})`, async ({ page, request }) => {
    await open(page, locale)
    const links = await page.locator('[data-shell] a').evaluateAll((list) => list.map((link) => link.getAttribute('href') ?? ''))
    const relative = [...new Set(links.filter((href) => href.startsWith('/')))]
    expect(relative.sort()).toEqual([locale === 'en' ? '/en/' : '/', '/draft-commit/', '/en/draft-commit/'].sort())
    const own = [...new Set(links.filter((href) => href.startsWith('https://whoisclebs.com')))]
    expect(own.length).toBeGreaterThan(8)
    for (const href of own) expect((await request.get(new URL(href).pathname)).status(), href).toBe(200)
  })
}

test('tema, menu e contato funcionam, sem erro no console', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  const problems = await open(page)
  await page.getByRole('button', { name: 'Tema escuro' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: 'Abrir menu' }).click()
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await expect(menu.getByRole('link', { name: 'Sobre' })).toHaveAttribute('href', 'https://whoisclebs.com/sobre/')
  await menu.getByRole('button', { name: 'Fechar menu' }).click()
  await expect(menu).toBeHidden()

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.getByRole('banner').getByRole('link', { name: 'Contato' }).click()
  const contact = page.getByRole('dialog', { name: 'Fale comigo' })
  await expect(contact).toBeVisible()
  await expect.poll(() => contact.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  expect(problems).toEqual([])
})

test('não passa da largura da tela nem falha em acessibilidade', async ({ page }) => {
  await open(page)
  for (const width of [320, 360, 390, 430, 600, 601, 760, 768, 990, 991, 1024, 1140, 1141, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const { over, rows } = await page.evaluate(() => {
      const parts = [...document.querySelectorAll('.brand, .site-nav, .tools')].map((part) => part.getBoundingClientRect()).filter((box) => box.width)
      const overlap = parts.some((box, index) => index > 0 && box.left < (parts[index - 1]?.right ?? 0) + 4)
      return { over: document.documentElement.scrollWidth - innerWidth, rows: overlap || (document.querySelector('.site-nav ul')?.getBoundingClientRect().height ?? 0) > 60 }
    })
    expect({ width, over, rows }).toEqual({ width, over: 0, rows: false })
  }
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => (document.documentElement.dataset.theme = value), theme)
    await page.waitForTimeout(400)
    expect((await new AxeBuilder({ page }).include('[data-shell="top"]').include('[data-shell="bottom"]').analyze()).violations).toEqual([])
  }
})
