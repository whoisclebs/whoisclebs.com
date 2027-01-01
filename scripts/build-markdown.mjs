/**
 * scripts/build-markdown.mjs
 *
 * Grava a versão Markdown de cada página HTML do build ao lado dela (`/sobre/` → `/sobre.md`, `/` → `/index.md`).
 * Artigos e notas já têm a sua, gerada do texto original (`src/routes/**\/[slug].md`), e ficam como estão.
 *
 * Uso: node scripts/build-markdown.mjs (depois do `vite build`)
 */
import { existsSync, globSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { markdownPath } from '../src/lib/publishing/checks.ts'
import { pageMarkdown } from './page-markdown.mjs'

const dir = '.svelte-kit/cloudflare/client'
let count = 0
for (const file of globSync('**/index.html', { cwd: dir })) {
  const path = `/${file.replaceAll('\\', '/').replace(/index\.html$/, '')}`
  const target = join(dir, markdownPath(path))
  if (existsSync(target)) continue
  writeFileSync(target, pageMarkdown(readFileSync(join(dir, file), 'utf8')))
  count += 1
}
console.log(`✓ versão Markdown de ${count} páginas`)
