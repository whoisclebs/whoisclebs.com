import { test as base } from '@playwright/test'

/**
 * `test` dos specs: todo contexto novo já viu a saudação da home nesta visita, para ela não cobrir a página nem
 * segurar cliques. Quem testa a saudação apaga a chave ou chama a repetição pelo botão.
 */
export const test = base.extend<object, { quietHome: void }>({
  quietHome: [
    async ({ browser }, use) => {
      const newContext = browser.newContext.bind(browser)
      browser.newContext = async (options) => {
        const context = await newContext(options)
        await context.addInitScript(() => {
          try {
            sessionStorage.setItem('whoisclebs.hello', '1')
          } catch {
            // about:blank e páginas sem armazenamento
          }
        })
        return context
      }
      await use()
      browser.newContext = newContext
    },
    { scope: 'worker', auto: true },
  ],
})
