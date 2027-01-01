# whoisclebs.com

Site pessoal de Clebson Augusto Fonseca: engenharia de software, projetos open source e escrita técnica.

## Stack

- **SvelteKit 3 + Svelte 5 + TypeScript 7 estrito**, com `@sveltejs/adapter-cloudflare`.
- O pacote `typescript` (versão 6) fica só para o `typescript-eslint`, que ainda não aceita a 7; quem confere os tipos é o `@typescript/native`.
- Páginas editoriais prerenderizadas; conteúdo tipado com Zod em `src/lib/content/` (Markdown em `src/content/`).
- Deploy previsto em **Cloudflare Workers**. `src/worker.ts` é a entrada do Worker e reaproveita o handler do SvelteKit.
- Publicação para agentes gerada do mesmo conteúdo: JSON-LD, `/resume.json`, `/llms.txt`, `/llms-full.txt`, versão `.md` de cada página, sitemap, RSS
  e um servidor MCP somente leitura em `/mcp`.

## Comandos

```sh
npm ci
npm run dev                # desenvolvimento (Vite)
npm run build              # valida conteúdo e locales, gera OG e faz o build
npm run preview            # wrangler dev na porta 8787, contra o build

npm run check              # svelte-check + tsc (TypeScript 7)
npm run lint
npm test                   # unitários (Vitest)
npm run test:integration   # D1 local com as migrações
npm run test:e2e           # Playwright (sobe o wrangler dev)
npm run verify             # tudo acima em sequência
```

Checagens extras: `check:contrast` (pares de cor AA), `check:budgets` (peso de JS, fontes e imagens),
`check:island` (ilhas com import dinâmico) e `lhci` (Lighthouse CI).

## Estrutura

```
src/content/            artigos e notas em Markdown
src/lib/content/        schemas e dados (projetos, cases, perfil, vitrine, textos legais)
src/lib/pages/          páginas
src/lib/components/     componentes (cabeçalho, rodapé, home, 404, diagrama dos cases…)
src/lib/server/         domínio, portas, adaptadores, publicação e MCP
src/routes/             rotas do SvelteKit
static/                 assets servidos como estão (marca, ilustrações, fotos, vídeo de boot)
scripts/                build de OG, marca e mídias, validações e checagens
migrations/             SQL do D1
tests/                  e2e (Playwright), integração (D1) e fixtures
```

As regras visuais (cores, tipografia, ilustração, temas) estão em `design.md`. As skills para agentes têm site e
repositório próprios: [skills.whoisclebs.com](https://skills.whoisclebs.com/), em
[whoisclebs/skills](https://github.com/whoisclebs/skills).

O site das skills é um microfrontend deste: o conteúdo é dele, e a moldura (cabeçalho, menu, contato e rodapé) sai
daqui. `scripts/build-shell.mjs` gera `/shell/*` a partir dos mesmos componentes, e o Worker de lá encaixa a moldura em
cada página por um service binding. Mudou a barra aqui e publicou, mudou lá, sem deploy no outro repositório. O formato
dos arquivos está no topo do script; `tests/e2e/skills-shell.spec.ts` confere que os dois sites ficam iguais.

As URLs do site antigo continuam respondendo por 301 (`src/lib/routing/redirects.ts`), e
`tests/e2e/url-parity.spec.ts` confere o inventário em `tests/fixtures/url-inventory.json`.

## API e D1

Existe um backend de atividade pública do GitHub (`GET /api/activity`, job agendado e tabela no D1), separado em
`domain/` (regras puras), `ports/` (contratos), `infra/` (D1, GitHub, memória) e `compose.ts` (o único arquivo que
lê bindings). O teste `src/lib/server/architecture.test.ts` impede que `domain/` e `ports/` dependam de framework ou
plataforma.

Hoje ele está **desligado**: o endpoint de eventos do GitHub deixou de retornar dados, o site não chama mais a API e o
trigger `crons` saiu do `wrangler.jsonc`. O código e os testes continuam, para religar com outra fonte:

1. Implemente `PublicActivitySource` em `src/lib/server/infra/<fonte>/`.
2. Troque a fonte em `compose.ts`.
3. Volte o `crons` no `wrangler.jsonc`.

Para trocar D1 por outro banco, implemente `PublicActivityRepository` com a mesma semântica coberta pelos testes de
integração (upsert por `external_id`, remoção dos ausentes numa transação) e troque o adaptador em `compose.ts`.

## Markdown

Cada página tem uma versão em Markdown, em dois endereços: o da própria página, com `Accept: text/markdown`, e o mesmo
caminho com `.md` no lugar da barra final (`/sobre.md`; a da home é `/index.md`). A de artigos e notas vem do texto
original; a das outras páginas é convertida do HTML do build (`scripts/build-markdown.mjs`). O atributo
`data-screen-only` deixa um trecho fora dela.

```sh
curl -H 'Accept: text/markdown' https://whoisclebs.com/sobre/
```

## MCP

`/mcp` fala Streamable HTTP, sem estado e somente leitura. Expõe perfil, projetos (com os destaques da home e as
skills), artigos e notas como recursos, a tool `search_content` e os ícones da marca. Aceita requisições sem `Origin` ou do próprio domínio.

```sh
claude mcp add --transport http whoisclebs https://whoisclebs.com/mcp        # depois do deploy
claude mcp add --transport http whoisclebs-local http://127.0.0.1:8787/mcp   # com npm run preview
```

Para ser descoberto sem configuração manual, o servidor tem um cartão em `/mcp/server-card`
([SEP-2127](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/seps/2127-mcp-server-cards.md)), e
`/.well-known/ai-catalog.json` leva a ele quem só conhece o domínio.

## Deploy

O site é um Worker do Cloudflare (`wrangler.jsonc`): assets prerenderizados, D1 e o servidor MCP na mesma entrada.
O workflow `.github/workflows/deploy.yml` verifica cada PR (tipos, lint, testes, build, e2e, contraste, orçamentos) e,
na `main`, aplica as migrações do D1 e roda `wrangler deploy`. Secrets do repositório: `CLOUDFLARE_API_TOKEN`
(Workers Scripts: Edit e D1: Edit) e `CLOUDFLARE_ACCOUNT_ID`. Deploy manual: `npm run build && npx wrangler deploy`.

Cada deploy pelo workflow avisa os buscadores do [IndexNow](https://www.indexnow.org/documentation) das páginas que
mudaram desde o último aviso (`scripts/indexnow.mjs`). A chave é o arquivo `<32 hexadecimais>.txt` em `static/` e não é segredo.

### Domínio

`whoisclebs.com` é um Custom Domain do Worker (`routes` no `wrangler.jsonc`): a Cloudflare cria e mantém o registro DNS
do apex, e o `wrangler deploy` o reaplica. Os demais registros da zona (e-mail, subdomínios do servidor) não fazem parte
do Worker. O `www` redireciona para a raiz por uma Redirect Rule da zona (os arquivos prerenderizados são servidos antes
do Worker, então o redirecionamento não pode viver no código). Para recriá-la:
`CLOUDFLARE_API_TOKEN=... node scripts/cloudflare-www-redirect.mjs` (precisa de Zone Rulesets: Edit na zona).
