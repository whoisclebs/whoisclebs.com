/**
 * Páginas prontas do build, com negociação de conteúdo: quem prefere `Accept: text/markdown` recebe, na mesma URL, a
 * versão Markdown da página (o arquivo `.md` ao lado do HTML). Chamado por `src/worker.ts`, fora do Vite: sem `#lib`.
 */
import { markdownPath } from '../../publishing/checks'

export type AssetFetcher = { fetch: (request: Request) => Promise<Response> }

/** O peso (`q`) que o cabeçalho `Accept` dá a um tipo citado por nome, ou `undefined` se ele não aparece. */
function weightOf(accept: string, type: string): number | undefined {
  for (const entry of accept.toLowerCase().split(',')) {
    const [name, ...parameters] = entry.split(';').map((part) => part.trim())
    if (name !== type) continue
    const q = Number(parameters.find((parameter) => parameter.startsWith('q='))?.slice(2) ?? 1)
    return Number.isFinite(q) ? q : 0
  }
  return undefined
}

/** Só quem cita `text/markdown` recebe Markdown, e só se não preferir HTML; o curinga `*\/*` continua em HTML. */
export function prefersMarkdown(accept: string | null): boolean {
  const markdown = weightOf(accept ?? '', 'text/markdown') ?? 0
  return markdown > 0 && markdown >= (weightOf(accept ?? '', 'text/html') ?? 0)
}

/** O arquivo do build que atende a requisição, ou `undefined` se não houver (rota dinâmica, endereço antigo ou 404). */
export async function servePage(request: Request, assets: AssetFetcher): Promise<Response | undefined> {
  if (request.method !== 'GET' && request.method !== 'HEAD') return undefined
  const url = new URL(request.url)
  const isPage = url.pathname.endsWith('/')

  if (isPage && prefersMarkdown(request.headers.get('accept'))) {
    const location = markdownPath(url.pathname)
    const markdown = await assets.fetch(new Request(new URL(location, url), request))
    if (markdown.ok || markdown.status === 304) {
      const response = new Response(markdown.body, markdown)
      response.headers.set('Content-Location', location)
      response.headers.append('Vary', 'Accept')
      // O noindex é do endereço `.md`; este é o da página canônica.
      response.headers.delete('X-Robots-Tag')
      return response
    }
  }

  const file = await assets.fetch(request)
  if (file.status === 404) return undefined
  if (!isPage) return file
  const response = new Response(file.body, file)
  response.headers.append('Vary', 'Accept')
  return response
}
