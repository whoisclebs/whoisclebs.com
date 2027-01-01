import { expect, type Page } from '@playwright/test'
import { test } from './test'
import { blockingViolations } from './helpers'

/**
 * Home "O Curioso": abertura com a mesa ilustrada (os objetos são botões e links), barra de lugar, terminal num
 * diálogo, projetos em destaque, últimos textos, skills, quem é o Clebs, contato e a saudação da primeira visita.
 */

const SKILLS = 'https://skills.whoisclebs.com/'
const hero = (page: Page) => page.getByRole('region', { name: 'Clebson Augusto Fonseca' })
const terminal = (page: Page) => page.getByRole('dialog', { name: 'clebs@joaopessoa' })
const prompt = (page: Page) => page.getByRole('textbox', { name: 'Comando do terminal' })
const theme = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme ?? 'light')

test.describe('abertura', () => {
  test('o H1 fica visível na primeira tela, com a ilustração descrita e os dois caminhos', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Clebson\s+Augusto\s+Fonseca/)
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport()
    await expect(hero(page).getByRole('img', { name: /O Curioso digita em um computador amarelo/ })).toBeInViewport()
    await expect(hero(page).getByRole('link', { name: 'Ver projetos' })).toHaveAttribute('href', '#projetos')
    await expect(hero(page).getByRole('link', { name: 'Ler o blog' }).first()).toHaveAttribute('href', '/escrita/')
  })

  test('os objetos da mesa levam às páginas e ficam por cima do desenho', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const desk = hero(page).locator('.desk')
    const image = (await desk.getByRole('img').boundingBox())!
    for (const [name, href] of [
      ['Ler o blog', '/escrita/'],
      ['Sobre mim', '/sobre/'],
      ['Skills', SKILLS],
    ] as const) {
      const link = desk.getByRole('link', { name })
      await expect(link).toHaveAttribute('href', href)
      const box = (await link.boundingBox())!
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
      expect(x > image.x && x < image.x + image.width && y > image.y && y < image.y + image.height, name).toBe(true)
    }
  })

  test('o sol da mesa e o botão do cabeçalho trocam o mesmo tema, que fica guardado', async ({ page }) => {
    await page.goto('/')
    expect(await theme(page)).toBe('light')
    const sun = hero(page).getByRole('button', { name: 'Tema escuro' })
    const header = page.getByRole('banner').getByRole('button', { name: 'Tema escuro' })
    await sun.click()
    expect(await theme(page)).toBe('dark')
    await expect(sun).toHaveAttribute('aria-pressed', 'true')
    await expect(header).toHaveAttribute('aria-pressed', 'true')
    await page.reload()
    expect(await theme(page)).toBe('dark')
    await header.click()
    expect(await theme(page)).toBe('light')
  })

  test('sem JS: título, texto, links e seções; nada de botão que não responde', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText(/^Engenheiro de software\. Trabalho com pagamentos/)).toBeVisible()
    await expect(page.getByRole('button', { name: /Terminal|Abrir terminal|Tema escuro/ })).toHaveCount(0)
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(5)
    await context.close()
  })
})

test.describe('terminal num diálogo', () => {
  test('o interpretador só é baixado ao abrir; responde, e Esc fecha e devolve o foco', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(request.url())
    })
    const trigger = page.getByRole('button', { name: 'Terminal /' })
    await trigger.click()
    await expect(terminal(page)).toBeVisible()
    await expect(prompt(page)).toBeFocused()
    expect(scripts.length).toBeGreaterThan(0)
    await prompt(page).fill('ls artigos')
    await prompt(page).press('Enter')
    await expect(terminal(page).getByRole('log')).toContainText('GitHub Actions: Como fazer deploy de suas aplicações Vite')
    await prompt(page).fill('theme escuro')
    await prompt(page).press('Enter')
    expect(await theme(page)).toBe('dark')
    expect(await blockingViolations(page)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(terminal(page)).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('as teclas do gabinete rodam o comando escrito nelas e devolvem o foco à linha', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.keyboard.press('/')
    await expect(prompt(page)).toBeFocused()
    const keys = terminal(page).getByRole('list', { name: 'Comandos prontos' }).getByRole('button')
    const log = terminal(page).getByRole('log')
    for (const command of await keys.allTextContents()) {
      await keys.getByText(command, { exact: true }).click()
      await expect(log).toContainText(`$ ${command}`)
    }
    await expect(log).not.toContainText('comando não encontrado')
    await expect(prompt(page)).toBeFocused()
  })

  test('no toque abre sem chamar o teclado; as teclas funcionam e nada passa da tela', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true })
    const page = await context.newPage()
    await page.goto('/', { waitUntil: 'networkidle' })
    await hero(page).getByRole('button', { name: 'Abrir terminal' }).tap()
    await expect(prompt(page)).toBeVisible()
    await expect(prompt(page)).not.toBeFocused()
    await terminal(page).getByRole('button', { name: 'agora' }).tap()
    await expect(terminal(page).getByRole('log')).toContainText('$ agora')
    await expect(prompt(page)).not.toBeFocused()
    const box = (await terminal(page).boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(320)
    expect(box.y + box.height).toBeLessThanOrEqual(640)
    await context.close()
  })

  test('/ abre; exit fecha; o computador da mesa também abre', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.keyboard.press('/')
    await expect(prompt(page)).toBeFocused()
    await prompt(page).fill('exit')
    await prompt(page).press('Enter')
    await expect(terminal(page)).toBeHidden()
    await page.setViewportSize({ width: 1440, height: 900 })
    await hero(page).getByRole('button', { name: 'Abrir terminal' }).click()
    await expect(terminal(page)).toBeVisible()
  })
})

test('"Localizado no Brazil" abre a cidade com as duas horas e fecha com Esc', async ({ page }) => {
  await page.goto('/')
  const summary = page.locator('summary', { hasText: 'Localizado no Brazil' })
  const city = page.getByText('João Pessoa, Paraíba')
  await expect(city).toBeHidden()
  await summary.click()
  await expect(city).toBeVisible()
  await expect(page.locator('.city time')).toHaveCount(2)
  for (const time of await page.locator('.city time').all()) await expect(time).toHaveText(/\d{2}:\d{2}/)
  await page.keyboard.press('Escape')
  await expect(city).toBeHidden()
  await expect(summary).toBeFocused()
})

test.describe('seções', () => {
  test('ordem da edição ilustrada, com projetos, textos e skills levando ao lugar certo', async ({ page }) => {
    await page.goto('/')
    const titles = await page.getByRole('main').getByRole('heading', { level: 2 }).evaluateAll((items) => items.map((item) => item.textContent?.trim()))
    expect(titles).toEqual(['Projetos em destaque', 'Últimos textos', 'Skills para agentes', 'Quem é o Clebs?', 'Vamos conversar?'])

    const projects = page.getByRole('region', { name: 'Projetos em destaque' })
    await expect(projects.getByRole('listitem').getByRole('heading', { level: 3 })).toHaveText(['Pacolang', 'Seishin Studio', 'Filebara'])
    await expect(projects.getByRole('link', { name: 'Todos os projetos' })).toHaveAttribute('href', '/projetos/')

    const writing = page.getByRole('region', { name: 'Últimos textos' })
    await expect(writing.getByRole('listitem')).toHaveCount(3)
    const dates = await writing.locator('time').evaluateAll((items) => items.map((item) => item.getAttribute('datetime') ?? ''))
    expect(dates).toEqual([...dates].sort().reverse())
    await expect(writing.getByRole('link', { name: 'Ver o blog' })).toHaveAttribute('href', '/escrita/')

    const skills = page.getByRole('region', { name: 'Skills para agentes' })
    await expect(skills.getByRole('link', { name: 'draft-commit' })).toHaveAttribute('href', `${SKILLS}draft-commit/`)
    await expect(skills.getByRole('link', { name: 'Explorar todas as skills' })).toHaveAttribute('href', SKILLS)
  })

  test('copiar o comando da skill e o e-mail', async ({ browser }) => {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
    const page = await context.newPage()
    await page.goto('/')
    for (const [region, value] of [
      ['Skills para agentes', 'npx skills add whoisclebs/skills --skill draft-commit'],
      ['Vamos conversar?', 'hello@whoisclebs.com'],
    ] as const) {
      const section = page.getByRole('region', { name: region })
      await section.getByRole('button', { name: 'Copiar' }).click()
      await expect(page.locator('.toast')).toHaveText('Copiado!')
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(value)
    }
    await context.close()
  })

  test('inglês: mesmas seções, em inglês', async ({ page }) => {
    await page.goto('/en/')
    const titles = await page.getByRole('main').getByRole('heading', { level: 2 }).evaluateAll((items) => items.map((item) => item.textContent?.trim()))
    expect(titles).toHaveLength(5)
    expect(titles.join(' ')).not.toMatch(/[ãçõ]|Projetos|Últimos/)
    await expect(page.getByRole('main').getByRole('link', { name: 'All projects' })).toHaveAttribute('href', '/en/projects/')
  })
})

test.describe('saudação', () => {
  /** Primeira visita: apaga a marca que o `test` dos specs deixa em todo contexto. */
  async function firstVisit(page: Page) {
    await page.addInitScript(() => {
      if (!sessionStorage.getItem('teste.visitou')) sessionStorage.removeItem('whoisclebs.hello')
      sessionStorage.setItem('teste.visitou', '1')
    })
  }
  const skip = (page: Page) => page.getByRole('button', { name: 'Pular' })

  test('aparece uma vez por visita, sai sozinha e pode ser pulada', async ({ page }) => {
    await firstVisit(page)
    await page.goto('/')
    await expect(skip(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(skip(page)).toHaveCount(0)
    // "Dizer olá" chama de novo; desta vez ela termina sozinha e o foco volta ao botão.
    const again = page.getByRole('button', { name: 'Dizer olá' })
    await again.click()
    await expect(skip(page)).toBeFocused()
    await expect(skip(page)).toHaveCount(0, { timeout: 6_000 })
    await expect(again).toBeFocused()
  })

  test('não toca com movimento reduzido', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await firstVisit(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(skip(page)).toHaveCount(0)
    await context.close()
  })
})
