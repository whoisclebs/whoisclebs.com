import { describe, expect, it } from 'vitest'
import { changedUrls, findKey, submit } from './indexnow.mjs'

const sitemap = (...paths: string[]) => paths.map((path) => `<loc>https://whoisclebs.com${path}</loc>`).join('')

describe('IndexNow', () => {
  it('a chave publicada confere com o nome do arquivo', () => {
    expect(findKey()).toMatch(/^[0-9a-f]{32}$/)
  })

  it('lista só as páginas novas, alteradas e removidas', async () => {
    const build: Record<string, string> = { 'sitemap.xml': sitemap('/', '/sobre/', '/nova/'), 'index.md': 'igual', 'sobre.md': 'depois', 'nova.md': 'nova' }
    const live: Record<string, string> = { '/sitemap.xml': sitemap('/', '/sobre/', '/antiga/'), '/index.md': 'igual', '/sobre.md': 'antes' }
    const request = async (url: string) => {
      const text = live[new URL(url).pathname]
      return new Response(text ?? '', { status: text === undefined ? 404 : 200 })
    }
    expect(await changedUrls((file: string) => build[file] as string, request)).toEqual(['https://whoisclebs.com/sobre/', 'https://whoisclebs.com/nova/', 'https://whoisclebs.com/antiga/'])
    await expect(changedUrls((file: string) => build[file] as string, async () => new Response('', { status: 503 }))).rejects.toThrow('503')
  })

  it('envia host, chave e lista, e falha com a resposta do serviço', async () => {
    const sent: Array<[string, RequestInit]> = []
    const request = async (url: string, init: RequestInit) => {
      sent.push([url, init])
      return new Response(null, { status: 202 })
    }
    expect(await submit(['https://whoisclebs.com/'], 'abc', request)).toBe(202)
    expect(sent[0]?.[0]).toBe('https://api.indexnow.org/indexnow')
    expect(JSON.parse(String(sent[0]?.[1].body))).toEqual({ host: 'whoisclebs.com', key: 'abc', keyLocation: 'https://whoisclebs.com/abc.txt', urlList: ['https://whoisclebs.com/'] })
    await expect(submit([], 'abc', async () => new Response('chave inválida', { status: 403 }))).rejects.toThrow('403: chave inválida')
  })
})
