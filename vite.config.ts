import { execSync } from 'node:child_process'
import adapter from '@sveltejs/adapter-cloudflare'
import { sveltekit } from '@sveltejs/kit/vite'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

/**
 * Commit publicado, para o item "build" do HUD da home. Ordem: variável do CI da Cloudflare (Workers Builds),
 * do GitHub Actions, e por fim o Git local. Sem nenhum deles, fica vazio e o HUD mostra "sem dado".
 */
function buildSha(): string {
  const fromEnv = process.env.WORKERS_CI_COMMIT_SHA ?? process.env.GITHUB_SHA
  if (fromEnv && /^[0-9a-f]{40}$/.test(fromEnv)) return fromEnv
  try {
    const sha = execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
    return /^[0-9a-f]{40}$/.test(sha) ? sha : ''
  } catch {
    return ''
  }
}

export default defineConfig({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      compilerOptions: { runes: true },
      // O adapter só gera o Worker do SvelteKit. A entrada do deploy (fetch + cron) é `src/worker.ts`, declarada em
      // wrangler.jsonc; por isso ele lê um arquivo próprio, sem `main`. `vite dev` usa os bindings de wrangler.jsonc.
      adapter: adapter({ config: 'wrangler.sveltekit.jsonc', platformProxy: { configPath: 'wrangler.jsonc' } }),
      // CSS pequeno vai dentro do HTML: cada arquivo a menos no <head> adianta a primeira pintura no celular.
      inlineStyleThreshold: 5000,
      // O site não tem login, cookie nem formulário próprio a proteger, e o `/mcp` confere a origem ele mesmo
      // (mcp-handler.ts). Com a checagem geral ligada, um DELETE de cliente MCP recebia 403 no lugar de 405.
      csrf: { trustedOrigins: ['*'] },
      prerender: {
        // Rotas EN, feeds e arquivos para agentes são descobertos pelo crawler, mas ficam explícitos para não
        // depender de links.
        entries: ['*', '/en/', '/rss/blog.xml', '/rss/blog-en.xml', '/rss/til.xml', '/sitemap.xml', '/resume.json', '/llms.txt', '/llms-full.txt'],
        handleHttpError: 'fail',
        handleMissingId: 'fail',
        handleUnseenRoutes: 'fail',
      },
    }),
  ],
  define: {
    __BUILD_SHA__: JSON.stringify(buildSha()),
  },
  build: {
    rolldownOptions: {
      output: {
        // O auxiliar `__exportAll` do Rolldown ganha chunk próprio. Sem isto ele cai no chunk do terminal, que o runtime
        // do Svelte passa a importar em ciclo, e o estado criado no topo dos módulos quebra ("u is not a function").
        codeSplitting: { groups: [{ name: 'rolldown-runtime', test: /rolldown\/runtime/ }] },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
  },
})
