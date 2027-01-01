import { discoveryResponse } from '#lib/server/http/discovery.ts'
import { AI_CATALOG_TYPE, aiCatalog } from '#lib/server/mcp/server-card.ts'
import type { RequestHandler } from './$types'

// Catálogo do domínio: aponta para o cartão do servidor MCP.
export const prerender = false
export const trailingSlash = 'never'

export const fallback: RequestHandler = ({ request }) => discoveryResponse(request, aiCatalog(), AI_CATALOG_TYPE)
