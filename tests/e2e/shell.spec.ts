import { expect, type Page } from '@playwright/test'
import { test } from './test'
import { blockingViolations, gotoWithEggs, horizontalOverflow, preferTheme, scrollThrough } from './helpers'

/**
 * Casca do site (edição ilustrada): cabeçalho por teclado, menu em gaveta, contato, sem JS, dois temas, `lang` na navegação pelo
 * cliente, overflow nas rotas-chave e axe, incluindo os estados abertos (notebook, gaveta do celular, atalhos,
 * livro, console de bolso, d20).
 */

const keyRoutes = [
  '/',
  '/projetos/',
  '/projetos/tuxedo/',
  '/projetos/golpher/',
  '/escrita/',
  '/escrita/github-actions-como-fazer-deploy/',
  '/escrita/assunto/hackathon/',
  '/notas/',
  '/notas/docker-healthcheck-para-servicos/',
  '/sobre/',
  '/contato/',
  '/livros/',
  '/hobbies/',
  '/rota-inexistente/',
  '/en/',
  '/en/writing/',
  '/en/writing/github-actions-como-fazer-deploy/',
]

const widths = [320, 390, 768, 1440]

async function focusedInfo(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null
    if (!el) return null
    const style = getComputedStyle(el)
    const rect = el.getBoundingClientRect()
    return {
      text: el.textContent?.trim() ?? '',
      name: el.getAttribute('aria-label') ?? el.textContent?.trim() ?? '',
      id: el.id,
      href: el.getAttribute('href'),
      outlineWidth: style.outlineWidth,
      outlineOffset: style.outlineOffset,
      outlineStyle: style.outlineStyle,
      inViewport: rect.width > 0 && rect.height > 0 && rect.top >= 0 && rect.left >= 0 && rect.right <= window.innerWidth,
    }
  })
}

test.describe('skip link e navegação por teclado', () => {
  test('o skip link é o primeiro foco, fica visível e leva ao conteúdo', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Tab')
    const skip = await focusedInfo(page)
    expect(skip?.text).toBe('Pular para o conteúdo')
    expect(skip?.inViewport).toBe(true)
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#conteudo$/)
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('conteudo')
  })

  /** Tab até `count` controles depois do skip link; confere o anel de foco e devolve o nome de cada um. */
  async function walkHeader(page: Page, count: number) {
    await page.keyboard.press('Tab')
    const names: string[] = []
    for (let i = 0; i < count; i += 1) {
      await page.keyboard.press('Tab')
      const info = await focusedInfo(page)
      expect(info?.inViewport, `${info?.name} visível`).toBe(true)
      expect(info?.outlineStyle).toBe('solid')
      expect(info?.outlineWidth).toBe('3px')
      names.push(info?.name ?? '')
    }
    return names
  }

  test('header operável por teclado com foco visível (1440 px)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    expect(await walkHeader(page, 10)).toEqual(['whoisclebs', 'Home', 'Sobre', 'Blog', 'Skills', 'Projetos', 'Idioma: PT', 'Tema escuro', 'GitHub', 'Contato'])
    // Volta para "Blog" e segue o link pelo teclado.
    for (let i = 0; i < 6; i += 1) await page.keyboard.press('Shift+Tab')
    expect((await focusedInfo(page))?.name).toBe('Blog')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/escrita\/$/)
    const nav = page.getByRole('navigation', { name: 'Principal' })
    await expect(nav.getByRole('link', { name: 'Blog' })).toHaveAttribute('aria-current', 'page')
    await expect(nav.getByRole('link', { name: 'Projetos' })).not.toHaveAttribute('aria-current', /.+/)
  })

  test('menu e contato reabrem logo depois de fechar, sem esperar o evento `close`', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    for (const [button, dialog] of [
      ['Abrir menu', 'Menu'],
      ['Contato', 'Fale comigo'],
    ] as const) {
      const opener = page.getByRole('banner').getByRole(button === 'Contato' ? 'link' : 'button', { name: button })
      await opener.click()
      const open = page.getByRole('dialog', { name: dialog })
      await expect(open).toBeVisible()
      // Na mesma tarefa: fecha e pede de novo antes de o navegador avisar que fechou.
      await page.evaluate((name) => {
        document.querySelector<HTMLDialogElement>('dialog[open]')?.close()
        document.querySelector<HTMLElement>(name === 'Contato' ? '.site-header .contact' : '.menu-toggle')?.click()
      }, button)
      await page.waitForTimeout(200)
      await expect(open).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(open).toBeHidden()
    }
  })

  test('no celular os destinos ficam na gaveta: abre pelo teclado, prende o foco, navega; Esc devolve o foco', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    expect(await walkHeader(page, 5)).toEqual(['whoisclebs', 'Idioma: PT', 'Tema escuro', 'Contato', 'Abrir menu'])
    await page.keyboard.press('Enter')
    const menu = page.getByRole('dialog', { name: 'Menu' })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('link')).toHaveText([/Home/, /Sobre/, /Blog/, /Skills/, /Projetos/, 'GitHub', 'hello@whoisclebs.com'])
    expect(await blockingViolations(page)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
    expect((await focusedInfo(page))?.name).toBe('Abrir menu')
    await page.keyboard.press('Enter')
    await menu.getByRole('link', { name: 'Projetos' }).click()
    await expect(page).toHaveURL(/\/projetos\/$/)
    await expect(menu).toBeHidden()
  })

  test('ao rolar, um botão flutuante abre o mesmo menu', async ({ page }) => {
    await page.goto('/escrita/github-actions-como-fazer-deploy/')
    const quick = page.locator('button.quick')
    await expect(quick).toHaveCount(0)
    await page.mouse.wheel(0, 1500)
    await expect(quick).toBeInViewport()
    await quick.click()
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
  })

  test('Contato abre o diálogo com e-mail e perfis; Esc fecha e devolve o foco', async ({ page }) => {
    await page.goto('/projetos/', { waitUntil: 'networkidle' })
    const contact = page.getByRole('banner').getByRole('link', { name: 'Contato' })
    await contact.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByRole('link', { name: 'hello@whoisclebs.com' })).toHaveAttribute('href', 'mailto:hello@whoisclebs.com')
    await expect(dialog.getByRole('link', { name: 'LinkedIn' })).toBeVisible()
    await expect(page).toHaveURL(/\/projetos\/$/)
    expect(await blockingViolations(page)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(contact).toBeFocused()
  })

  test('seletor de idioma por link aponta para a tradução e marca o idioma atual', async ({ page }) => {
    await page.goto('/sobre/')
    const lang = page.getByRole('banner').locator('details')
    await lang.locator('summary').click()
    await expect(lang.getByRole('link', { name: 'Português' })).toHaveAttribute('aria-current', 'true')
    const english = lang.getByRole('link', { name: 'English' })
    await expect(english).toHaveAttribute('href', '/en/about/')
    await page.keyboard.press('Escape')
    await expect(english).toBeHidden()
    await lang.locator('summary').click()
    await english.click()
    await expect(page).toHaveURL(/\/en\/about\/$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('navegação secundária (Notas, Livros, Hobbies) no rodapé', async ({ page }) => {
    await page.goto('/')
    const secondary = page.getByRole('contentinfo').getByRole('navigation', { name: 'Mais' })
    for (const name of ['Notas', 'Livros', 'Hobbies']) await expect(secondary.getByRole('link', { name })).toBeVisible()
  })
})

test.describe('sem JavaScript', () => {
  test('cabeçalho, navegação e rodapé funcionam sem JS (o menu não depende de script)', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Principal' })
    for (const [name, href] of [
      ['Blog', '/escrita/'],
      ['Projetos', '/projetos/'],
      ['Sobre', '/sobre/'],
    ] as const) {
      await expect(nav.getByRole('link', { name })).toHaveAttribute('href', href)
    }
    // Com JS o Contato abre um diálogo; sem JS é o link para a página.
    await expect(page.getByRole('banner').getByRole('link', { name: 'Contato' })).toHaveAttribute('href', '/contato/')
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'Contato' })).toHaveAttribute('href', '/contato/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await nav.getByRole('link', { name: 'Projetos' }).click()
    await expect(page).toHaveURL(/\/projetos\/$/)
    await context.close()
  })
})

test.describe('dois temas', () => {
  const colors = (page: Page) =>
    page.evaluate(() => ({
      body: getComputedStyle(document.body).backgroundColor,
      scheme: getComputedStyle(document.documentElement).colorScheme,
      meta: document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
    }))
  const light = { body: 'rgb(255, 249, 237)', scheme: 'light', meta: '#fff9ed' }
  const dark = { body: 'rgb(25, 24, 36)', scheme: 'dark', meta: '#191824' }

  test('papel é o padrão em qualquer preferência do sistema; o escuro é escolha e vale nas outras páginas', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/escrita/github-actions-como-fazer-deploy/')
    expect(await colors(page)).toEqual(light)
    // O código é escuro nos dois temas.
    await expect(page.locator('.code-block').first()).toHaveCSS('background-color', dark.body)
    await page.getByRole('banner').getByRole('button', { name: 'Tema escuro' }).click()
    expect(await colors(page)).toEqual(dark)
    await page.goto('/sobre/')
    expect(await colors(page)).toEqual(dark)
  })
})

test.describe('lang do <html> na navegação pelo cliente', () => {
  test('/en/ → Notas (pt-BR) pelo roteador do cliente → voltar', async ({ page }) => {
    await page.goto('/en/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    // Confirma que é navegação no cliente: o marcador sobrevive se não houver HTML novo.
    await page.evaluate(() => ((window as unknown as { __spa: boolean }).__spa = true))
    await page.getByRole('contentinfo').getByRole('link', { name: 'Notes' }).click()
    await expect(page).toHaveURL(/\/notas\/$/)
    expect(await page.evaluate(() => (window as unknown as { __spa?: boolean }).__spa)).toBe(true)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await page.goBack()
    await expect(page).toHaveURL(/\/en\/$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})

test.describe('layout', () => {
  for (const width of widths) {
    test(`sem overflow horizontal em ${width} px nas rotas-chave`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of keyRoutes) {
        await page.goto(path)
        // Rola a página inteira: as ilhas (aparelho, d20, estante) entram e o rodapé também conta.
        await scrollThrough(page)
        expect(await horizontalOverflow(page), `${path} em ${width} px`).toBeLessThanOrEqual(0)
      }
    })
  }

  for (const width of [320, 768]) {
    test(`em ${width} px o header cabe numa linha e o nome fica em três linhas`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      const centers = await page.getByRole('banner').locator('a, summary, button').evaluateAll((items) =>
        items.filter((el) => el.checkVisibility()).map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top + r.height / 2),
      )
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(12)
      const lines = await page.getByRole('heading', { level: 1 }).evaluate((h1) => {
        const lineHeight = parseFloat(getComputedStyle(h1).lineHeight)
        return Math.round(h1.getBoundingClientRect().height / lineHeight)
      })
      // "Clebson / Augusto / Fonseca": sem quebra extra a partir de 320 px.
      expect(lines).toBe(3)
    })
  }
})

test.describe('axe-core', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const path of ['/', '/en/']) {
      test(`sem violações critical/serious em ${path} (${scheme})`, async ({ page }) => {
        await preferTheme(page, scheme)
        await page.goto(path, { waitUntil: 'load' })
        await scrollThrough(page)
        expect(await blockingViolations(page)).toEqual([])
      })
    }
  }

  test('Hobbies com o notebook aberto e o terminal ligado', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/hobbies/')
    await page.locator('#terminal').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: 'Abrir o notebook' }).click()
    await expect(page.getByRole('textbox', { name: 'Comando do terminal' })).toBeFocused({ timeout: 10_000 })
    await page.getByRole('textbox', { name: 'Comando do terminal' }).fill('help')
    await page.keyboard.press('Enter')
    expect(await blockingViolations(page)).toEqual([])
  })

  test('Hobbies no celular com a gaveta de aplicativos aberta', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/hobbies/')
    await page.locator('#terminal').scrollIntoViewIfNeeded()
    await page.getByRole('group', { name: 'Celular com aplicativos' }).getByRole('button', { name: 'Ligar o celular' }).first().click()
    await expect(page.getByRole('navigation', { name: 'Aplicativos' })).toBeVisible({ timeout: 10_000 })
    expect(await blockingViolations(page)).toEqual([])
  })

  test('painel de atalhos aberto', async ({ page }) => {
    await gotoWithEggs(page, '/')
    await page.keyboard.press('?')
    await expect(page.getByRole('dialog', { name: 'Atalhos' })).toBeVisible()
    expect(await blockingViolations(page)).toEqual([])
  })

  test('livro aberto na estante', async ({ page }) => {
    await page.goto('/livros/')
    await page.getByRole('region', { name: 'Recomendações' }).getByRole('button').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.waitForTimeout(800) // fim da animação de abrir
    expect(await blockingViolations(page)).toEqual([])
  })

  test('console de bolso aberto no Sobre', async ({ page }) => {
    await page.goto('/sobre/')
    await page.getByRole('button', { name: 'Abrir o console de bolso' }).click()
    await expect(page.getByRole('group', { name: 'Pocket CLEBS' })).toBeVisible()
    expect(await blockingViolations(page)).toEqual([])
  })

  test('d20 depois de uma rolagem em Hobbies', async ({ page }) => {
    await page.goto('/hobbies/')
    const dice = page.getByRole('region', { name: 'Um d20 na mesa' })
    await dice.scrollIntoViewIfNeeded()
    await dice.getByRole('button', { name: 'Rolar o d20' }).click()
    await expect(dice).toContainText(/Resultado:/, { timeout: 5_000 })
    expect(await blockingViolations(page)).toEqual([])
  })
})
