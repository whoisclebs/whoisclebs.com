/**
 * scripts/page-markdown.mjs
 *
 * Converte uma página HTML prerenderizada na versão Markdown dela: título em H1, resumo, página canônica, idioma e o
 * conteúdo do `<main>`, sem controles nem desenhos. Sai do HTML pronto, então o texto é sempre o que a página mostra.
 */
import { createRequire } from 'node:module'
import TurndownService from 'turndown'

const domino = createRequire(createRequire(import.meta.url).resolve('turndown'))('@mixmark-io/domino')

/**
 * O que só serve a quem olha ou clica. `data-screen-only` marca, nos componentes, o trecho que não faz sentido lido
 * (relógio, terminal, atalhos do desenho); `nav` é sumário, trilha e filtro, que repetem links do próprio texto.
 */
const NOISE = 'script, style, template, noscript, svg, img, picture, video, canvas, iframe, form, input, button, dialog, nav, [hidden], [aria-hidden="true"], [data-screen-only]'

const LABELS = { 'pt-BR': { canonical: 'Canonical', language: 'Idioma' }, en: { canonical: 'Canonical', language: 'Language' } }

const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-', emDelimiter: '*' })

turndown.addRule('definition', {
  filter: 'dd',
  replacement: (content, node) => {
    let term = node.previousSibling
    while (term && term.nodeName !== 'DT') term = term.previousSibling
    return `- ${clean(term?.textContent ?? '')}: ${content.trim()}\n`
  },
})
turndown.addRule('term', { filter: 'dt', replacement: () => '' })

const list = (root, selector) => Array.from(root.querySelectorAll(selector))

const clean = (text) => text.replace(/\s+/g, ' ').trim()

export function pageMarkdown(html) {
  const document = domino.createDocument(html)
  const main = document.querySelector('main')
  const heading = main?.querySelector('h1')
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href')
  if (!main || !heading || !canonical) throw new Error(`página sem <main>, <h1> ou canonical: ${canonical ?? 'desconhecida'}`)
  const title = clean(heading.textContent)
  const description = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''
  const lang = document.documentElement.getAttribute('lang')
  const label = LABELS[lang] ?? LABELS['pt-BR']

  heading.remove()
  for (const node of list(main, NOISE)) node.remove()
  for (const link of list(main, 'a[href]')) {
    link.setAttribute('href', new URL(link.getAttribute('href'), canonical).href)
    if (!clean(link.textContent)) link.textContent = link.getAttribute('aria-label') ?? ''
    // Cartão inteiro dentro de um link: em Markdown só o título leva o link.
    const title = link.querySelector('h2, h3, h4')
    if (title) {
      const inner = document.createElement('a')
      inner.setAttribute('href', link.getAttribute('href'))
      while (title.firstChild) inner.appendChild(title.firstChild)
      title.appendChild(inner)
      while (link.firstChild) link.parentNode.insertBefore(link.firstChild, link)
      link.remove()
    }
  }
  // O <div> em volta de cada par só serve ao layout e abriria uma linha em branco entre os itens.
  for (const pair of list(main, 'dl > div')) {
    while (pair.firstChild) pair.parentNode.insertBefore(pair.firstChild, pair)
    pair.remove()
  }
  // Vizinhos que o CSS separa na tela e que aqui sairiam colados.
  for (const node of list(main, 'a, span, time')) {
    if (node.nextSibling?.nodeType === 1 && !node.closest('pre')) node.parentNode.insertBefore(document.createTextNode(' '), node.nextSibling)
  }

  return [`# ${title}`, '', `> ${clean(description)}`, '', `- ${label.canonical}: ${canonical}`, `- ${label.language}: ${lang}`, '', turndown.turndown(main), ''].join('\n').replace(/^[ \t]+$/gm, '')
}
