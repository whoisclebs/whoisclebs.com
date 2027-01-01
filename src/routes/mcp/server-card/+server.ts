import { discoveryResponse } from '#lib/server/http/discovery.ts'
import { SERVER_CARD_TYPE, serverCard } from '#lib/server/mcp/server-card.ts'
import type { RequestHandler } from './$types'

// Cartão do servidor MCP: dinâmico só pelo CORS e pelo tipo de mídia próprios.
export const prerender = false
export const trailingSlash = 'never'

export const fallback: RequestHandler = ({ request }) => discoveryResponse(request, serverCard(), SERVER_CARD_TYPE)
