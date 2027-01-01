/**
 * scripts/keep-own-worker.mjs
 *
 * O adapter-cloudflare deixa em `.wrangler/deploy/config.json` um desvio que faz o `wrangler deploy` publicar o Worker
 * gerado por ele, sem o banco D1, o domínio e o cron. Este site publica a própria entrada (`src/worker.ts`, em
 * wrangler.jsonc), então o desvio sai logo depois do build.
 *
 * Uso: node scripts/keep-own-worker.mjs (depois do `vite build`)
 */
import { rmSync } from 'node:fs'

rmSync('.wrangler/deploy/config.json', { force: true })
