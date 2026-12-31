/**
 * scripts/build-brand.mjs
 * Gera os arquivos da marca (`static/brand/`) a partir de src/lib/brand/symbol.ts: favicon, ícones PNG, símbolo e
 * assinatura horizontal para fundo claro e escuro. Uso: node scripts/build-brand.mjs   (Node ≥ 22.18)
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { ICON_DOT, ICON_PATH, LETTERS, LETTERS_TRANSFORM, SYMBOL_DOT, SYMBOL_PATH, SYMBOL_TRANSFORM, WORDMARK_VIEWBOX } from '../src/lib/brand/symbol.ts'

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'static', 'brand')
mkdirSync(out, { recursive: true })

const BLACK = '#191824'
const CREAM = '#fff9ed'
const GOLD = '#ffd447'
const ORANGE = '#ef502c'

const svg = (viewBox, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${extra}>${body}</svg>\n`
const title = '<title>whoisclebs</title>'
const symbol = (ink, dot) => `<g transform="${SYMBOL_TRANSFORM}"><path fill="${ink}" fill-rule="evenodd" d="${SYMBOL_PATH}"/><path fill="${dot}" d="${SYMBOL_DOT}"/></g>`
const letters = (ink) =>
  `<g transform="${LETTERS_TRANSFORM}" fill="${ink}" fill-rule="evenodd">${LETTERS.map(([x, d]) => `<path transform="translate(${x})" d="${d}"/>`).join('')}</g>`
/** Quadrado amarelo do favicon; `radius` 0 para o iOS, que arredonda sozinho. */
const icon = (radius, extra = '') =>
  svg('0 0 256 256', `<rect width="256" height="256" rx="${radius}" fill="${GOLD}"/><g fill="${BLACK}" transform="translate(14.08 14.08) scale(.89) rotate(4 128 128)"><path fill-rule="evenodd" d="${ICON_PATH}"/><path d="${ICON_DOT}"/></g>`, extra)

/** Contêiner ICO com PNGs dentro: cabeçalho de 6 bytes, uma entrada de 16 por tamanho e os arquivos em seguida. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(([size, data], index) => {
    const at = 6 + 16 * index
    header.writeUInt8(size, at)
    header.writeUInt8(size, at + 1)
    header.writeUInt16LE(1, at + 4)
    header.writeUInt16LE(32, at + 6)
    header.writeUInt32LE(data.length, at + 8)
    header.writeUInt32LE(offset, at + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...images.map(([, data]) => data)])
}

writeFileSync(join(out, 'favicon.svg'), icon(52))
writeFileSync(join(out, 'symbol.svg'), svg('0 0 256 256', title + symbol(BLACK, ORANGE), ' role="img"'))
writeFileSync(join(out, 'lockup-horizontal.svg'), svg(WORDMARK_VIEWBOX, title + symbol(BLACK, ORANGE) + letters(BLACK), ' role="img"'))
writeFileSync(join(out, 'lockup-horizontal-dark.svg'), svg(WORDMARK_VIEWBOX, title + symbol(CREAM, GOLD) + letters(CREAM), ' role="img"'))

const raster = (size, radius) => sharp(Buffer.from(icon(radius, ` width="${size}" height="${size}"`))).png({ compressionLevel: 9, palette: true }).toBuffer()
const png = async (size, radius, file) => writeFileSync(join(out, file), await raster(size, radius))
await png(180, 0, 'apple-touch-icon.png')
await png(32, 52, 'icon-32.png')
// Na raiz: /icon.png é endereço antigo que continua valendo, e /favicon.ico é o que navegadores e leitores de feed pedem sozinhos.
await png(500, 102, '../icon.png')
writeFileSync(join(out, '..', 'favicon.ico'), ico(await Promise.all([16, 32, 48].map(async (size) => [size, await raster(size, 52)]))))
console.log('ok', out)
