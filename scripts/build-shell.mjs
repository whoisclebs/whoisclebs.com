/**
 * scripts/build-shell.mjs
 *
 * Gera a moldura que skills.whoisclebs.com mostra em volta das páginas dele: cabeçalho, menu, contato e rodapé. São os
 * mesmos componentes deste site, então mudar um deles e publicar aqui já muda lá. O Worker das skills lê estes
 * arquivos por um service binding.
 *
 *   /shell/pt-BR.json, /shell/en.json   { css, js, top, bottom }: endereços dos arquivos e o HTML das duas pontas
 *   /shell/shell.<hash>.{css,js}        estilo e comportamento
 *   /shell/mensagem.svg                 desenho do diálogo de contato
 *
 * Uso: node scripts/build-shell.mjs (depois do `vite build`)
 */
import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { build } from 'vite'

const out = resolve('.svelte-kit/cloudflare/shell')
const ssr = resolve('.svelte-kit/shell-ssr')

/**
 * Prende o `base.css` à moldura, para não mexer no conteúdo do outro site. Regras de html, body e main não valem lá; o
 * tema continua lido do <html>.
 * @type {import('postcss').Plugin}
 */
const scope = {
  postcssPlugin: 'shell-scope',
  Once(root, { result }) {
    if (!result.opts.from?.endsWith('styles/base.css')) return
    root.walkRules((rule) => {
      if (rule.parent?.type === 'atrule' && rule.parent.name === 'keyframes') return
      const kept = rule.selectors.filter((selector) => !/^(html|body|main)\b/.test(selector))
      if (!kept.length) return rule.remove()
      rule.selectors = kept.map((selector) => {
        const theme = /^\[data-theme='dark'\] /.exec(selector)?.[0] ?? ''
        return `${theme}:where([data-shell]) ${selector.slice(theme.length)}`
      })
    })
  },
}

/** @type {import('vite').InlineConfig} */
const shared = {
  configFile: false,
  publicDir: false,
  logLevel: 'warn',
  plugins: [svelte({ configFile: false, preprocess: vitePreprocess(), compilerOptions: { runes: true } })],
  define: { __BUILD_SHA__: '""' },
  css: { postcss: { plugins: [scope] } },
  resolve: {
    alias: {
      '$app/navigation': resolve('src/lib/shell/navigation.ts'),
      '$app/environment': resolve('src/lib/shell/environment.ts'),
      $lib: resolve('src/lib'),
    },
  },
}

await build({
  ...shared,
  build: {
    outDir: out,
    emptyOutDir: true,
    cssCodeSplit: false,
    rolldownOptions: {
      input: 'src/lib/shell/client.ts',
      output: { format: 'iife', entryFileNames: 'shell.[hash].js', assetFileNames: 'shell.[hash][extname]' },
    },
  },
})
await build({ ...shared, build: { outDir: ssr, emptyOutDir: true, ssr: 'src/lib/shell/server.ts', rolldownOptions: { output: { entryFileNames: 'server.js' } } } })

/** @type {typeof import('../src/lib/shell/server.ts')} */
const { locales, renderShell } = await import(pathToFileURL(join(ssr, 'server.js')).href)
const files = readdirSync(out)
const address = (/** @type {string} */ extension) => {
  const [file, ...others] = files.filter((name) => name.endsWith(extension))
  if (!file || others.length) throw new Error(`esperava um arquivo ${extension} na moldura, achei: ${files.join(', ')}`)
  return `/shell/${file}`
}

mkdirSync(out, { recursive: true })
copyFileSync('static/art/mensagem.svg', join(out, 'mensagem.svg'))
for (const locale of locales) {
  writeFileSync(join(out, `${locale}.json`), JSON.stringify({ css: address('.css'), js: address('.js'), ...renderShell(locale) }))
}
rmSync(ssr, { recursive: true, force: true })
console.log(`✓ moldura das skills: ${files.join(', ')}`)
