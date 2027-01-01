/**
 * Gera as imagens Open Graph em `static/og/` (antes do `vite build`, que as copia para o build):
 * `default.jpg` para todo o site e `<slug>.jpg` para cada estudo de caso. Falha se alguma passar de 100 KiB.
 * Uso: node scripts/build-og.mjs   (Node ≥ 22.18: importa TypeScript por type stripping)
 * A pasta é gerada, não versionada (.gitignore).
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { caseStudies } from '../src/lib/content/cases/index.ts'
import { projects } from '../src/lib/content/projects.ts'
import { loadFonts, OG_HEIGHT, OG_MAX_BYTES, OG_WIDTH, ogJpeg, ogSvg, readPrimitives } from './og-image.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'static', 'og')
mkdirSync(out, { recursive: true })
for (const file of readdirSync(out)) if (/\.(png|jpg)$/.test(file)) rmSync(join(out, file))

const colors = readPrimitives(readFileSync(join(root, 'src', 'styles', 'tokens.css'), 'utf8'))
const fonts = loadFonts(root)
const art = (name) => join(root, 'static', 'art', `${name}.webp`)

const images = [{ file: 'default.jpg', art: art('oficina-1536'), svg: ogSvg({ colors, fonts, lines: ['Clebson', 'Augusto', 'Fonseca'] }) }]
for (const study of caseStudies) {
  const name = projects.find((project) => project.slug === study.slug)?.name ?? study.slug
  images.push({ file: `${study.slug}.jpg`, art: art('investigacao'), svg: ogSvg({ colors, fonts, kicker: 'Estudo de caso', lines: [name] }) })
}

let failed = false
for (const image of images) {
  const jpeg = await ogJpeg(image.svg, image.art)
  const meta = await sharp(jpeg).metadata()
  const ok = meta.width === OG_WIDTH && meta.height === OG_HEIGHT && jpeg.length <= OG_MAX_BYTES
  if (!ok) failed = true
  writeFileSync(join(out, image.file), jpeg)
  console.log(`${ok ? 'ok' : 'FALHOU'} og/${image.file} ${meta.width}×${meta.height} ${(jpeg.length / 1024).toFixed(1)} KiB`)
}
if (failed) {
  console.error(`Imagem OG fora do tamanho (${OG_WIDTH}×${OG_HEIGHT}, ≤ ${OG_MAX_BYTES / 1024} KiB).`)
  process.exit(1)
}
