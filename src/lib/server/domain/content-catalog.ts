/**
 * Catálogo do conteúdo publicado, lido pelo MCP somente leitura (spec §5.4). Puro: recebe as entradas já
 * montadas (texto derivado da camada de conteúdo, o mesmo de `/llms-full.txt`) e só lista, lê e busca.
 * Sem I/O, sem D1, sem framework: a borda (`http/mcp-handler.ts`) e o SDK MCP ficam fora daqui.
 */

export const CONTENT_TYPES = ['profile', 'project', 'article', 'note'] as const
export type ContentType = (typeof CONTENT_TYPES)[number]

export const SEARCH_QUERY_MIN = 2
export const SEARCH_QUERY_MAX = 200
export const SEARCH_LIMIT_DEFAULT = 5
export const SEARCH_LIMIT_MAX = 20
/** Termos distintos por busca, sem contar palavras vazias: cada um varre o índice inteiro, então o custo de CPU fica limitado. */
export const SEARCH_TERMS_MAX = 8

/** Tamanho máximo do trecho devolvido pela busca (caracteres). */
const SNIPPET_MAX = 200

export interface CatalogEntry {
  /** Identificador MCP (`whoisclebs://…`). */
  uri: string
  type: ContentType
  title: string
  description: string
  /** Página canônica HTML do mesmo conteúdo. */
  url: string
  locale: string
  /** AAAA-MM-DD (publicação, revisão ou conferência, conforme o tipo). */
  date?: string
  mimeType: 'text/markdown' | 'application/json'
  text: string
}

export interface SearchInput {
  query: string
  type?: string
  limit?: number
}

export interface NormalizedSearch {
  query: string
  type?: ContentType
  limit: number
}

export interface SearchHit {
  uri: string
  type: ContentType
  title: string
  url: string
  locale: string
  date?: string
  snippet: string
}

export interface SearchResult {
  query: string
  type?: ContentType
  /** `partial`: nenhum item tem todos os termos; os resultados têm pelo menos metade deles. */
  match: 'all' | 'partial'
  total: number
  results: SearchHit[]
}

export class InvalidSearchError extends Error {
  override name = 'InvalidSearchError'
}

function isContentType(value: string): value is ContentType {
  return (CONTENT_TYPES as readonly string[]).includes(value)
}

export function normalizeSearchInput(input: SearchInput): NormalizedSearch {
  const query = typeof input.query === 'string' ? input.query.trim() : ''
  if (query.length < SEARCH_QUERY_MIN || query.length > SEARCH_QUERY_MAX) {
    throw new InvalidSearchError(`A busca precisa ter de ${SEARCH_QUERY_MIN} a ${SEARCH_QUERY_MAX} caracteres.`)
  }
  if (searchTerms(query).length > SEARCH_TERMS_MAX) throw new InvalidSearchError(`Use no máximo ${SEARCH_TERMS_MAX} termos distintos.`)
  const limit = input.limit ?? SEARCH_LIMIT_DEFAULT
  if (!Number.isInteger(limit) || limit < 1 || limit > SEARCH_LIMIT_MAX) {
    throw new InvalidSearchError(`O limite precisa ser um inteiro de 1 a ${SEARCH_LIMIT_MAX}.`)
  }
  if (input.type === undefined) return { query, limit }
  if (!isContentType(input.type)) throw new InvalidSearchError(`O tipo precisa ser um de: ${CONTENT_TYPES.join(', ')}.`)
  return { query, type: input.type, limit }
}

/** Minúsculas e sem diacríticos, caractere a caractere (mantém as posições para recortar o trecho). */
function foldChars(value: string): string[] {
  return Array.from(value, (char) => char.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().charAt(0) || char)
}

function fold(value: string): string {
  return foldChars(value).join('')
}

function tokens(value: string): string[] {
  return fold(value).match(/[\p{L}\p{N}]+/gu) ?? []
}

/** Palavras que não dizem o assunto, em pt-BR e inglês, já sem acento. Saem da busca para perguntas inteiras funcionarem. */
const STOPWORDS = new Set(
  (
    'a o as os um uma uns umas de do da dos das em no na nos nas por pelo pela pelos pelas para pra com e ou que quem qual quais como quando onde se ao aos sobre ' +
    'foi ser sao esta este isso ele ela dele dela seu sua seus suas meu minha ja ' +
    'the an of in on to for with and or is are was what who which how when where does did about by from his her he she it'
  ).split(' '),
)

/** Termos distintos da busca, sem as palavras vazias; se só houver palavras vazias, ficam todas. */
function searchTerms(query: string): string[] {
  const all = [...new Set(tokens(query))]
  const meaningful = all.filter((term) => !STOPWORDS.has(term))
  return meaningful.length > 0 ? meaningful : all
}

/** Singular aproximado, para "pagamentos" achar "pagamento" e "integrações" achar "integração". Recebe texto sem acento. */
function singular(word: string): string {
  if (word.length <= 4 || !word.endsWith('s') || word.endsWith('ss')) return word
  if (/[oa]es$/.test(word)) return `${word.slice(0, -3)}ao`
  if (word.endsWith('ns')) return `${word.slice(0, -2)}m`
  if (word.endsWith('ais')) return `${word.slice(0, -2)}l`
  if (/[rz]es$/.test(word)) return word.slice(0, -2)
  return word.slice(0, -1)
}

interface Word {
  raw: string
  singular: string
}

function words(value: string): Word[] {
  return tokens(value).map((raw) => ({ raw, singular: singular(raw) }))
}

/** Termos de até 2 caracteres casam a palavra inteira ("go" não casa "goiás"); os demais, o prefixo, no plural ou no singular. */
function matches(word: Word, term: Word): boolean {
  if (term.raw.length <= 2) return word.raw === term.raw
  return word.raw.startsWith(term.raw) || word.singular.startsWith(term.singular)
}

function countMatches(candidates: Word[], term: Word): number {
  let count = 0
  for (const word of candidates) if (matches(word, term)) count += 1
  return count
}

function clip(line: string, terms: Word[]): string {
  const clean = line.replace(/^#+\s*|^[-*]\s+|^>\s*/, '').replace(/\s+/g, ' ').trim()
  const chars = Array.from(clean)
  if (chars.length <= SNIPPET_MAX) return clean
  const folded = foldChars(clean).join('')
  const at = Math.max(0, ...terms.map((term) => folded.indexOf(term.singular)).filter((index) => index >= 0).slice(0, 1))
  const start = Math.max(0, Math.min(at - 40, chars.length - SNIPPET_MAX))
  const body = chars.slice(start, start + SNIPPET_MAX).join('').trim()
  return `${start > 0 ? '…' : ''}${body}${start + SNIPPET_MAX < chars.length ? '…' : ''}`
}

function snippet(entry: CatalogEntry, terms: Word[]): string {
  const hits = (text: string) => terms.some((term) => words(text).some((word) => matches(word, term)))
  if (hits(entry.description)) return clip(entry.description, terms)
  // Título não serve de trecho: o resultado já traz um, e o resumo diz mais.
  const line = entry.text.split('\n').find((candidate) => candidate.trim() && !/^#+\s/.test(candidate) && hits(candidate))
  return clip(line ?? entry.description, terms)
}

interface IndexedEntry {
  entry: CatalogEntry
  title: Word[]
  description: Word[]
  text: Word[]
}

export interface ContentCatalog {
  list(type?: ContentType): CatalogEntry[]
  read(uri: string): CatalogEntry | undefined
  search(input: SearchInput): SearchResult
}

export function createContentCatalog(entries: readonly CatalogEntry[]): ContentCatalog {
  const byUri = new Map<string, CatalogEntry>()
  for (const entry of entries) {
    if (byUri.has(entry.uri)) throw new Error(`URI duplicada no catálogo: ${entry.uri}`)
    byUri.set(entry.uri, entry)
  }
  let index: IndexedEntry[] | undefined
  const indexed = () =>
    (index ??= entries.map((entry) => ({ entry, title: words(entry.title), description: words(entry.description), text: words(entry.text) })))

  return {
    list: (type) => entries.filter((entry) => !type || entry.type === type),
    read: (uri) => byUri.get(uri),
    search(input) {
      const request = normalizeSearchInput(input)
      const terms = searchTerms(request.query).map((raw): Word => ({ raw, singular: singular(raw) }))
      const found: Array<{ entry: CatalogEntry; score: number; matched: number }> = []
      for (const item of indexed()) {
        if (request.type && item.entry.type !== request.type) continue
        let score = 0
        let matched = 0
        for (const term of terms) {
          const termScore = 5 * countMatches(item.title, term) + 3 * countMatches(item.description, term) + Math.min(5, countMatches(item.text, term))
          if (termScore > 0) matched += 1
          score += termScore
        }
        if (matched > 0 && matched >= terms.length / 2) found.push({ entry: item.entry, score, matched })
      }
      // Quem tem todos os termos ganha; só sem nenhum assim entram os que têm pelo menos metade.
      const complete = found.filter((item) => item.matched === terms.length)
      const match = complete.length > 0 || found.length === 0 ? 'all' : 'partial'
      const scored = match === 'all' ? complete : found
      scored.sort(
        (a, b) => b.matched - a.matched || b.score - a.score || (b.entry.date ?? '').localeCompare(a.entry.date ?? '') || a.entry.uri.localeCompare(b.entry.uri),
      )
      return {
        query: request.query,
        ...(request.type ? { type: request.type } : {}),
        match,
        total: scored.length,
        results: scored.slice(0, request.limit).map(({ entry }) => ({
          uri: entry.uri,
          type: entry.type,
          title: entry.title,
          url: entry.url,
          locale: entry.locale,
          ...(entry.date ? { date: entry.date } : {}),
          snippet: snippet(entry, terms),
        })),
      }
    },
  }
}
