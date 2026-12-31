import adapter from '@sveltejs/adapter-cloudflare'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),
  compilerOptions: {
    runes: true,
  },
  kit: {
    // O adapter grava o Worker do SvelteKit em `main` desse arquivo. A entrada de deploy (fetch + cron)
    // é `src/worker.ts`, declarada em wrangler.jsonc. `vite dev` segue lendo wrangler.jsonc (binding D1).
    adapter: adapter({ config: 'wrangler.sveltekit.jsonc' }),
    // CSS pequeno vai dentro do HTML: cada arquivo a menos no <head> adianta a primeira pintura no celular.
    inlineStyleThreshold: 5000,
    prerender: {
      // Rotas EN, feeds e arquivos para agentes são descobertos pelo crawler, mas ficam explícitos para não
      // depender de links.
      entries: ['*', '/en/', '/rss/blog.xml', '/rss/blog-en.xml', '/rss/til.xml', '/sitemap.xml', '/resume.json', '/llms.txt', '/llms-full.txt'],
      handleHttpError: 'fail',
      handleMissingId: 'fail',
      handleUnseenRoutes: 'fail',
    },
  },
}

export default config
