import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { sitemapEntries } from '#lib/server/feeds.ts'
import { prefersMarkdown, servePage } from './pages'

const assets = {
  fetch: async (request: Request) => {
    const files: Record<string, string> = { '/sobre/': '<html>', '/sobre.md': '# Sobre', '/so-html/': '<html>', '/robots.txt': 'User-agent' }
    const { pathname } = new URL(request.url)
    const text = files[pathname]
    return new Response(request.method === 'HEAD' ? null : (text ?? ''), { status: text === undefined ? 404 : 200, headers: pathname.endsWith('.md') ? { 'x-robots-tag': 'noindex', 'content-type': 'text/markdown; charset=utf-8' } : {} })
  },
}
const visit = (path: string, accept?: string, method = 'GET') => servePage(new Request(`https://whoisclebs.com${path}`, { method, headers: accept ? { accept } : {} }), assets)

describe('prefersMarkdown', () => {
  it('só quem cita text/markdown, sem preferir HTML', () => {
    for (const accept of ['text/markdown', 'text/markdown, text/html, */*', 'text/html;q=0.8, Text/Markdown', 'text/markdown;charset=utf-8;q=0.5']) expect(prefersMarkdown(accept), accept).toBe(true)
    for (const accept of [null, '', '*/*', 'text/*', 'text/html,application/xhtml+xml,*/*;q=0.8', 'text/markdown;q=0', 'text/html, text/markdown;q=0.5', 'text/markdown;q=x']) expect(prefersMarkdown(accept), String(accept)).toBe(false)
  })
})

describe('servePage', () => {
  it('a mesma URL sai em Markdown ou HTML, sempre com Vary: Accept', async () => {
    const markdown = await visit('/sobre/', 'text/markdown')
    expect(await markdown?.text()).toBe('# Sobre')
    expect(markdown?.headers.get('content-type')).toBe('text/markdown; charset=utf-8')
    expect(markdown?.headers.get('content-location')).toBe('/sobre.md')
    expect(markdown?.headers.get('vary')).toBe('Accept')
    expect(markdown?.headers.get('x-robots-tag')).toBeNull()
    const html = await visit('/sobre/', 'text/html')
    expect(await html?.text()).toBe('<html>')
    expect(html?.headers.get('vary')).toBe('Accept')
  })

  it('sem versão Markdown, devolve o HTML; o .md direto continua noindex', async () => {
    expect(await (await visit('/so-html/', 'text/markdown'))?.text()).toBe('<html>')
    const direct = await visit('/sobre.md')
    expect([direct?.status, direct?.headers.get('x-robots-tag'), direct?.headers.get('vary')]).toEqual([200, 'noindex', null])
    expect((await visit('/sobre/', 'text/markdown', 'HEAD'))?.status).toBe(200)
  })

  it('deixa para o SvelteKit o que não é arquivo do build', async () => {
    expect(await visit('/nada/', 'text/markdown')).toBeUndefined()
    expect(await visit('/mcp', undefined, 'POST')).toBeUndefined()
  })

  it('toda página do site passa pelo Worker', () => {
    const rules = (JSON.parse(readFileSync('wrangler.jsonc', 'utf8').replace(/^\s*\/\/.*$/gm, '')) as { assets: { run_worker_first: string[] } }).assets.run_worker_first
    for (const { path } of sitemapEntries()) expect(rules.some((rule) => (rule.endsWith('*') ? path.startsWith(rule.slice(0, -1)) : path === rule)), path).toBe(true)
  })
})
