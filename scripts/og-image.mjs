/**
 * Imagens Open Graph (1200×630) no estilo do site: fundo amarelo, marca, título em Figtree e uma ilustração
 * emoldurada. O texto vira path a partir dos próprios arquivos de fonte do site (`src/lib/assets/fonts`), então o
 * resultado é igual em qualquer máquina de build, sem depender de fonte instalada.
 * Quem grava os arquivos é `scripts/build-og.mjs`.
 */
import { join } from 'node:path'
import { openSync } from 'fontkit'
import sharp from 'sharp'
import { LETTERS, LETTERS_TRANSFORM, SYMBOL_DOT, SYMBOL_PATH, SYMBOL_TRANSFORM } from '../src/lib/brand/symbol.ts'

export const OG_WIDTH = 1200
export const OG_HEIGHT = 630
export const OG_MAX_BYTES = 100 * 1024

const MARGIN = 56
/** Moldura da ilustração; o texto fica à esquerda dela. */
const FRAME = { x: 528, y: 105, width: 612, height: 408, shadow: 17 }
export const TEXT_WIDTH = FRAME.x - MARGIN - 38
const MAX_TITLE = 104

/** Primitivos `--p-*` do tokens.css (ex.: `black`, `gold`). */
export function readPrimitives(css) {
  const colors = {}
  for (const match of css.matchAll(/--p-([a-z-]+):\s*(#[0-9a-f]{6})/gi)) colors[match[1]] = match[2].toLowerCase()
  for (const name of ['black', 'gold', 'cream', 'orange']) {
    if (!colors[name]) throw new Error(`tokens.css sem o primitivo --p-${name}`)
  }
  return colors
}

/** Fontes do site prontas para desenhar: título em Figtree bem pesada, assinatura em JetBrains Mono. */
export function loadFonts(root) {
  const dir = join(root, 'src', 'lib', 'assets', 'fonts')
  return {
    title: openSync(join(dir, 'figtree-latin-wght-normal.woff2')).getVariation({ wght: 850 }),
    mono: openSync(join(dir, 'jetbrains-mono-latin-wght-normal.woff2')).getVariation({ wght: 500 }),
  }
}

/** Uma linha de texto → path SVG. Lança erro para caractere fora do subset (nada de glifo vazio silencioso). */
export function textPath(font, text, x, baseline, size, tracking = 0) {
  const scale = size / font.unitsPerEm
  const run = font.layout(text)
  let pen = 0
  let d = ''
  run.glyphs.forEach((glyph, index) => {
    if (glyph.id === 0) throw new Error(`sem glifo para "${text}"`)
    const left = x + pen + run.positions[index].xOffset * scale
    d += glyph.path.scale(scale, -scale).translate(left, baseline).toSVG()
    pen += run.positions[index].xAdvance * scale + tracking * size
  })
  return { d, width: pen - tracking * size }
}

/** Maior corpo para a linha mais longa caber na coluna do texto. */
export function fitTitle(font, lines) {
  const widest = Math.max(...lines.map((line) => textPath(font, line, 0, 0, 100, -0.045).width))
  return Math.min(MAX_TITLE, Math.floor((TEXT_WIDTH / widest) * 100))
}

/** `kicker` (casos): rótulo pequeno em cima do título. */
export function ogSvg({ colors, fonts, kicker, lines }) {
  const size = fitTitle(fonts.title, lines)
  const leading = size * 0.9
  const first = 320 - ((lines.length - 1) * leading) / 2 + size * 0.24
  const text = (font, value, y, px, tracking) => `<path fill="${colors.black}" d="${textPath(font, value, MARGIN, y, px, tracking).d}"/>`
  const letters = LETTERS.map(([x, d]) => `<path transform="translate(${x} 0)" d="${d}"/>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${OG_WIDTH}" height="${OG_HEIGHT}" viewBox="0 0 ${OG_WIDTH} ${OG_HEIGHT}">
<rect width="${OG_WIDTH}" height="${OG_HEIGHT}" fill="${colors.gold}"/>
<g transform="translate(${MARGIN} 54) scale(.205)" fill="${colors.black}" fill-rule="evenodd"><g transform="${SYMBOL_TRANSFORM}"><path d="${SYMBOL_PATH}"/><path d="${SYMBOL_DOT}"/></g><g transform="${LETTERS_TRANSFORM}">${letters}</g></g>
${kicker ? text(fonts.mono, kicker, first - size * 1.02, 24) : ''}
${lines.map((line, index) => text(fonts.title, line, first + index * leading, size, -0.045)).join('\n')}
<path d="M${MARGIN} 492H${FRAME.x - 40}" stroke="${colors.black}" stroke-width="2"/>
${text(fonts.mono, 'whoisclebs.com', 540, 23)}
<rect x="${FRAME.x + FRAME.shadow}" y="${FRAME.y + FRAME.shadow}" width="${FRAME.width}" height="${FRAME.height}" fill="${colors.black}"/>
<rect x="${FRAME.x}" y="${FRAME.y}" width="${FRAME.width}" height="${FRAME.height}" fill="${colors.cream}" stroke="${colors.black}" stroke-width="3"/>
</svg>`
}

/** SVG + ilustração (3:2) dentro da moldura → JPEG. */
export async function ogJpeg(svg, art) {
  const inset = 2
  const picture = await sharp(art)
    .resize(FRAME.width - 2 * inset, FRAME.height - 2 * inset, { fit: 'cover' })
    .toBuffer()
  return sharp(Buffer.from(svg))
    .composite([{ input: picture, left: FRAME.x + inset, top: FRAME.y + inset }])
    .jpeg({ quality: 76, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer()
}
