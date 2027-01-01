/**
 * scripts/indexnow.mjs
 *
 * Avisa os buscadores do IndexNow (Bing, Yandex e outros; o Google não participa) das páginas que mudaram num deploy.
 *
 *   node scripts/indexnow.mjs <arquivo>   depois do deploy: compara o build com o <arquivo>, que guarda o hash de cada
 *                                         página no último aviso, envia as URLs novas, alteradas e removidas e o atualiza
 *
 * O arquivo passa de um deploy para outro pelo cache do GitHub Actions. Sem ele, avisa de todas as páginas. A comparação
 * não lê o site no ar porque o Bot Fight Mode da Cloudflare responde 403 aos servidores do GitHub.
 *
 * A chave não é segredo: fica num .txt na raiz do site e só prova que o aviso vem de quem publica nele.
 * Protocolo: https://www.indexnow.org/documentation
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { builtFileFor, markdownUrlFor, SITE_ORIGIN, sitemapLocs } from '../src/lib/publishing/checks.ts'

const ENDPOINT = 'https://api.indexnow.org/indexnow'

/** A chave é o nome do arquivo `<32 hexadecimais>.txt`, que tem ela mesma como conteúdo. */
export function findKey(dir = 'static') {
  const keys = readdirSync(dir).flatMap((file) => /^([0-9a-f]{32})\.txt$/.exec(file)?.[1] ?? [])
  if (keys.length !== 1) throw new Error(`esperava uma chave do IndexNow em ${dir}/, achei ${keys.length}`)
  if (readFileSync(join(dir, `${keys[0]}.txt`), 'utf8').trim() !== keys[0]) throw new Error('o arquivo da chave do IndexNow precisa conter a própria chave')
  return keys[0]
}

/** Hash da versão Markdown de cada página do build (`read` devolve um arquivo do build). */
export function pageHashes(read) {
  return Object.fromEntries(sitemapLocs(read('sitemap.xml')).map((url) => [url, createHash('sha256').update(read(builtFileFor(markdownUrlFor(url)))).digest('hex')]))
}

/** URLs novas, alteradas e removidas. */
export function changedUrls(before, after) {
  return [...new Set([...Object.keys(after), ...Object.keys(before)])].filter((url) => before[url] !== after[url])
}

export async function submit(urlList, key, request = fetch) {
  const response = await request(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE_ORIGIN).host, key, keyLocation: `${SITE_ORIGIN}/${key}.txt`, urlList }),
  })
  // 202: recebido, com a chave ainda por conferir.
  if (response.status !== 200 && response.status !== 202) throw new Error(`o IndexNow respondeu ${response.status}: ${await response.text()}`)
  return response.status
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2]
  if (!file) {
    console.error('Uso: node scripts/indexnow.mjs <arquivo>')
    process.exit(1)
  }
  const before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {}
  const after = pageHashes((path) => readFileSync(join('.svelte-kit/cloudflare/client', path), 'utf8'))
  const urls = changedUrls(before, after)
  console.log(`${urls.length} páginas mudaram${urls.map((url) => `\n  ${url}`).join('')}`)
  if (urls.length > 0) console.log(`IndexNow respondeu ${await submit(urls, findKey())}`)
  // Só depois do aviso: se ele falhar, o próximo deploy avisa de novo.
  writeFileSync(file, JSON.stringify(after))
}
