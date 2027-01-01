/**
 * Entrada do Worker (wrangler.jsonc → `main`). O @sveltejs/adapter-cloudflare só gera o handler `fetch`,
 * então esta entrada o reaproveita e acrescenta `scheduled` para o cron da atividade pública. Antes dele, `servePage`
 * entrega as páginas prontas em HTML ou Markdown, conforme o `Accept` (`run_worker_first` em wrangler.jsonc).
 * `sveltekit-worker` é um alias do wrangler para `.svelte-kit/cloudflare/worker/index.js` (gerado no build).
 * Imports relativos, sem `#lib`: o wrangler (esbuild) empacota este arquivo fora do Vite.
 */
import type { ExecutionContext, ScheduledController } from '@cloudflare/workers-types'
import sveltekit from 'sveltekit-worker'
import type { ActivityEnv } from './lib/server/compose'
import { servePage, type AssetFetcher } from './lib/server/http/pages'
import { runActivitySync } from './lib/server/jobs/activity-sync'

export default {
  async fetch(request: Request, env: ActivityEnv & { ASSETS: AssetFetcher }, ctx: ExecutionContext): Promise<Response> {
    return (await servePage(request, env.ASSETS)) ?? sveltekit.fetch(request, env, ctx)
  },
  async scheduled(_controller: ScheduledController, env: ActivityEnv, ctx: ExecutionContext) {
    ctx.waitUntil(runActivitySync(env))
  },
}
