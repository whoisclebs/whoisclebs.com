import { describe, expect, it } from 'vitest'
import { pageMarkdown } from './page-markdown.mjs'

const page = (main: string) =>
  `<html lang="pt-BR"><head><meta name="description" content="Resumo."><link rel="canonical" href="https://whoisclebs.com/x/"></head><body><nav>Menu</nav><main>${main}</main></body></html>`

describe('versão Markdown de uma página', () => {
  it('abre com título, resumo, página canônica e idioma, e traz só o <main>', () => {
    expect(pageMarkdown(page('<p>Antes</p><h1>Um <b>título</b></h1><p>Texto.</p>'))).toBe('# Um título\n\n> Resumo.\n\n- Canonical: https://whoisclebs.com/x/\n- Idioma: pt-BR\n\nAntes\n\nTexto.\n')
  })

  it('tira controles, desenhos e o que só vale na tela', () => {
    const md = pageMarkdown(page('<h1>T</h1><button>Abrir</button><svg><text>arte</text></svg><span aria-hidden="true">enfeite</span><div data-screen-only>relógio</div><nav>sumário</nav><p>Fica.</p>'))
    expect(md.endsWith('pt-BR\n\nFica.\n')).toBe(true)
  })

  it('resolve links, dá nome aos que só têm desenho e põe o do cartão no título', () => {
    expect(pageMarkdown(page('<h1>T</h1><p><a href="/a/">A</a><a href="#b">B</a></p>'))).toContain('[A](https://whoisclebs.com/a/) [B](https://whoisclebs.com/x/#b)')
    expect(pageMarkdown(page('<h1>T</h1><a href="https://e.com/" aria-label="Livro"><img src="x"></a>'))).toContain('[Livro](https://e.com/)')
    expect(pageMarkdown(page('<h1>T</h1><a href="https://e.com/"><div><h2>Paco</h2><p>Linguagem.</p></div></a>'))).toContain('## [Paco](https://e.com/)\n\nLinguagem.')
  })

  it('escreve listas de definição e mantém o código intacto', () => {
    const md = pageMarkdown(page('<h1>T</h1><dl><div><dt>Status</dt><dd><p>Ativo</p></dd></div><div><dt>Linguagem</dt><dd>Go</dd></div></dl><pre><code><span>func</span><span> a()</span></code></pre>'))
    expect(md).toContain('- Status: Ativo\n- Linguagem: Go')
    expect(md).toContain('```\nfunc a()\n```')
  })

  it('recusa página sem título', () => {
    expect(() => pageMarkdown(page('<p>x</p>'))).toThrow(/h1/)
  })
})
