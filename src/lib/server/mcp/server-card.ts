/**
 * Descoberta do servidor MCP: o Server Card (SEP-2127, em `/mcp/server-card`) diz o que é o servidor e onde conectar; o
 * AI Catalog (`/.well-known/ai-catalog.json`) leva até o cartão quem só conhece o domínio. Formatos conferidos em
 * 2027-01-01 em github.com/modelcontextprotocol/experimental-ext-server-card. Nada aqui lista recursos nem tools.
 */
import { SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/sdk/types.js'
import { MCP_CARD_PATH, MCP_PATH } from '#lib/publishing/checks.ts'
import { absoluteUrl } from '#lib/routing/paths.ts'
import { MCP_SERVER_ICONS, MCP_SERVER_VERSION } from './server'

export const SERVER_CARD_TYPE = 'application/mcp-server-card+json'
export const AI_CATALOG_TYPE = 'application/ai-catalog+json'

export function serverCard() {
  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: 'com.whoisclebs/whoisclebs',
    version: MCP_SERVER_VERSION,
    title: 'whoisclebs.com',
    description: 'Perfil, projetos, artigos e notas de Clebson Augusto Fonseca, em Markdown. Somente leitura.',
    websiteUrl: absoluteUrl('/'),
    repository: { source: 'github', url: 'https://github.com/whoisclebs/whoisclebs.com' },
    icons: MCP_SERVER_ICONS,
    remotes: [{ type: 'streamable-http', url: absoluteUrl(MCP_PATH), supportedProtocolVersions: [...SUPPORTED_PROTOCOL_VERSIONS] }],
  }
}

export function aiCatalog() {
  return {
    specVersion: '1.0',
    entries: [{ identifier: 'urn:air:whoisclebs.com:mcp:whoisclebs', type: SERVER_CARD_TYPE, url: absoluteUrl(MCP_CARD_PATH) }],
  }
}
