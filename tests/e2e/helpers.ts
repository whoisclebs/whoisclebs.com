import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

/** Abre as próximas páginas no tema pedido, como se a pessoa já o tivesse escolhido. */
export async function preferTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  await page.addInitScript((value) => localStorage.setItem('whoisclebs.theme', value), theme)
}

/** Violações critical/serious do axe na página como está agora (com o que estiver aberto). */
export async function blockingViolations(page: Page): Promise<string[]> {
  // Uma animação de entrada pela metade (diálogo surgindo) daria contraste falso: leva as finitas ao fim. Esperar
  // por `finished` pode travar, porque sem quadro novo na tela o navegador não encerra a animação.
  await page.evaluate(() => {
    for (const animation of document.getAnimations()) {
      if (animation.timeline === document.timeline && animation.effect?.getComputedTiming().iterations === 1) animation.finish()
    }
  })
  const results = await new AxeBuilder({ page }).analyze()
  return results.violations
    .filter((violation) => violation.impact === 'critical' || violation.impact === 'serious')
    .map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`)
}

/** Rola até o fim em passos de meia tela (dispara os IntersectionObserver das ilhas) e para no rodapé. */
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y)
      await new Promise((resolve) => setTimeout(resolve, 40))
    }
    window.scrollTo(0, document.documentElement.scrollHeight)
    await new Promise((resolve) => setTimeout(resolve, 200))
  })
}

/** Quanto o documento passa da largura da viewport (≤ 0: sem rolagem horizontal). */
export function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

/**
 * Abre a página e espera a ilha dos easter eggs montar (o layout a baixa depois do `load`, num momento ocioso).
 * O sinal é o convite que ela escreve no console, que só existe depois da montagem.
 */
export async function gotoWithEggs(page: Page, path: string): Promise<void> {
  const ready = page.waitForEvent('console', { predicate: (message) => /Aperte \?|Press \?/.test(message.text()), timeout: 15_000 })
  await page.goto(path)
  await ready
}
