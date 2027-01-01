/** JSON público de descoberta: leitura de qualquer origem, cache de uma hora e revalidação por ETag. */
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET',
  'access-control-allow-headers': 'Content-Type, If-None-Match',
  'access-control-expose-headers': 'ETag',
}
const ALLOW = 'GET, HEAD, OPTIONS'

export async function discoveryResponse(request: Request, document: unknown, type: string): Promise<Response> {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, allow: ALLOW } })
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { ...CORS, allow: ALLOW } })
  const body = JSON.stringify(document, null, 2)
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body)))
  const etag = `"${[...hash.slice(0, 16)].map((byte) => byte.toString(16).padStart(2, '0')).join('')}"`
  const headers = { ...CORS, 'cache-control': 'public, max-age=3600', etag }
  // A Cloudflare pode enfraquecer o ETag ao comprimir (`W/"…"`): a comparação ignora o prefixo.
  const known = (request.headers.get('if-none-match') ?? '').split(',').map((value) => value.trim().replace(/^W\//, ''))
  if (known.includes(etag)) return new Response(null, { status: 304, headers })
  return new Response(request.method === 'HEAD' ? null : body, { headers: { ...headers, 'content-type': type } })
}
