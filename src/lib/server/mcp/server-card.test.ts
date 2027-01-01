import { describe, expect, it } from 'vitest'
import { discoveryResponse } from '../http/discovery'
import { aiCatalog, SERVER_CARD_TYPE, serverCard } from './server-card'
import { MCP_SERVER_VERSION } from './server'

describe('cartão do servidor MCP (SEP-2127)', () => {
  it('segue os limites do schema e aponta para /mcp', () => {
    const card = serverCard()
    expect(card.$schema).toBe('https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json')
    expect(card.name).toMatch(/^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/)
    expect(card.version).toBe(MCP_SERVER_VERSION)
    for (const text of [card.title, card.description]) {
      expect(text.length).toBeGreaterThan(0)
      expect(text.length).toBeLessThanOrEqual(100)
    }
    expect(card.remotes).toEqual([{ type: 'streamable-http', url: 'https://whoisclebs.com/mcp', supportedProtocolVersions: expect.arrayContaining(['2025-11-25']) }])
  })

  it('o catálogo do domínio leva até o cartão', () => {
    expect(aiCatalog().entries).toEqual([{ identifier: 'urn:air:whoisclebs.com:mcp:whoisclebs', type: SERVER_CARD_TYPE, url: 'https://whoisclebs.com/mcp/server-card' }])
  })
})

describe('discoveryResponse', () => {
  const ask = (init?: RequestInit) => discoveryResponse(new Request('https://whoisclebs.com/mcp/server-card', init), { a: 1 }, SERVER_CARD_TYPE)

  it('responde com tipo, CORS, cache e ETag, e 304 a quem já tem a versão', async () => {
    const response = await ask()
    expect(await response.json()).toEqual({ a: 1 })
    expect(response.headers.get('content-type')).toBe(SERVER_CARD_TYPE)
    expect(response.headers.get('access-control-allow-origin')).toBe('*')
    expect(response.headers.get('cache-control')).toBe('public, max-age=3600')
    const etag = response.headers.get('etag') ?? ''
    for (const known of [etag, `W/${etag}`]) expect((await ask({ headers: { 'if-none-match': known } })).status).toBe(304)
    expect((await ask({ headers: { 'if-none-match': '"outro"' } })).status).toBe(200)
  })

  it('aceita preflight e recusa escrita', async () => {
    expect((await ask({ method: 'OPTIONS' })).status).toBe(204)
    expect((await ask({ method: 'POST' })).status).toBe(405)
  })
})
