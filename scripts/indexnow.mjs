/**
 * scripts/indexnow.mjs
 *
 * Avisa os buscadores do IndexNow (Bing, Yandex e outros; o Google não participa) das páginas que mudaram num deploy.
 * São dois passos, porque a comparação precisa do site antigo ainda no ar:
 *
 *   node scripts/indexnow.mjs changed <arquivo>   antes do deploy: compara a versão Markdown de cada página do build com
 *                                                 a publicada e grava as URLs novas, alteradas e removidas
 *   node scripts/indexnow.mjs submit <arquivo>    depois do deploy: envia a lista
 *
 * A chave não é segredo: fica num .txt na raiz do site e só prova que o aviso vem de quem publica nele.
 * Protocolo: https://www.indexnow.org/documentation
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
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

/** Texto publicado, ou `undefined` se o endereço ainda não existe. Outra resposta interrompe: não dá para comparar. */
async function published(url, request) {
  const response = await request(url, { redirect: 'manual' })
  if (response.status === 404) return undefined
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`)
  return response.text()
}

/** URLs novas, alteradas e removidas entre o site no ar e o build (`read` devolve um arquivo do build). */
export async function changedUrls(read, request = fetch) {
  const built = sitemapLocs(read('sitemap.xml'))
  const before = sitemapLocs((await published(`${SITE_ORIGIN}/sitemap.xml`, request)) ?? '')
  const changed = await Promise.all(
    built.map(async (url) => {
      const markdown = markdownUrlFor(url)
      return (await published(markdown, request)) !== read(builtFileFor(markdown))
    }),
  )
  return [...built.filter((_, index) => changed[index]), ...before.filter((url) => !built.includes(url))]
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
  const [, , command, file] = process.argv
  if (command === 'changed' && file) {
    const urls = await changedUrls((path) => readFileSync(join('.svelte-kit/cloudflare/client', path), 'utf8'))
    writeFileSync(file, JSON.stringify(urls))
    console.log(`${urls.length} páginas mudaram${urls.map((url) => `\n  ${url}`).join('')}`)
  } else if (command === 'submit' && file) {
    const urls = JSON.parse(readFileSync(file, 'utf8'))
    if (urls.length === 0) console.log('Nenhuma página mudou: nada a avisar.')
    else console.log(`IndexNow respondeu ${await submit(urls, findKey())} para ${urls.length} páginas.`)
  } else {
    console.error('Uso: node scripts/indexnow.mjs <changed|submit> <arquivo>')
    process.exit(1)
  }
}
