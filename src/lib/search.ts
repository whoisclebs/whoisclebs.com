/** Minúsculas e sem acento, para "compilacao" achar "compilação". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

/** Todas as palavras da busca aparecem em algum dos textos. Busca vazia acha tudo. */
export function matches(query: string, ...texts: string[]): boolean {
  const haystack = fold(texts.join(' '))
  return fold(query)
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}
