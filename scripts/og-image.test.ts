import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { caseStudies } from '../src/lib/content/cases/index'
import { projects } from '../src/lib/content/projects'
import { fitTitle, loadFonts, OG_HEIGHT, OG_MAX_BYTES, OG_WIDTH, ogJpeg, ogSvg, readPrimitives, TEXT_WIDTH, textPath } from './og-image.mjs'

const colors = readPrimitives(readFileSync('src/styles/tokens.css', 'utf8'))
const fonts = loadFonts('.')

describe('imagens Open Graph', () => {
  it('usa as cores da marca, lidas dos tokens', () => {
    const svg = ogSvg({ colors, fonts, lines: ['Clebson', 'Augusto', 'Fonseca'] })
    for (const name of ['gold', 'black', 'cream']) expect(svg).toContain(`fill="${colors[name]}"`)
  })

  it('token ausente derruba o build em vez de sair preto', () => {
    expect(() => readPrimitives(':root { --p-gold: #ffd447; }')).toThrow(/--p-black/)
  })

  it('desenha o texto como path e recusa caractere fora da fonte', () => {
    expect(textPath(fonts.title, 'Clebson', 0, 0, 100).d).toMatch(/^M/)
    expect(() => textPath(fonts.title, '日', 0, 0, 100)).toThrow(/sem glifo/)
  })

  it('o nome de todo case cabe na coluna do texto', () => {
    for (const study of caseStudies) {
      const name = projects.find((project) => project.slug === study.slug)?.name
      expect(name).toBeTruthy()
      const size = fitTitle(fonts.title, [String(name)])
      expect(textPath(fonts.title, String(name), 0, 0, size, -0.045).width).toBeLessThanOrEqual(TEXT_WIDTH)
    }
  })

  it('renderiza JPEG 1200×630 com até 100 KiB', async () => {
    const jpeg = await ogJpeg(ogSvg({ colors, fonts, lines: ['Clebson', 'Augusto', 'Fonseca'] }), 'static/art/oficina-1536.webp')
    const meta = await sharp(jpeg).metadata()
    expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', OG_WIDTH, OG_HEIGHT])
    expect(jpeg.length).toBeLessThanOrEqual(OG_MAX_BYTES)
  })
})
