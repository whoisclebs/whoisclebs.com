<!--
  Projetos: os três em destaque, os que têm página própria (do commit mais recente ao mais antigo, com ficha), a
  lista de repositórios públicos com busca e filtro por linguagem, e as áreas sem código público. Sem JS a lista
  de repositórios aparece inteira e os filtros somem.
-->
<script lang="ts">
  import Icon from '#lib/components/Icon.svelte'
  import { featuredProjects, repositories } from '#lib/content/showcase.ts'
  import { formatDate, getMessages } from '#lib/i18n/index.ts'
  import { pagePathOrDefault } from '#lib/routing/paths.ts'
  import { matches } from '#lib/search.ts'
  import type { projectsData } from '#lib/server/pages.ts'
  import ProjectStatus from './ProjectStatus.svelte'

  let { data }: { data: ReturnType<typeof projectsData> } = $props()

  const t = $derived(getMessages(data.locale))
  const languages = [...new Set(repositories.map((repo) => repo.language))]

  let query = $state('')
  let language = $state('')
  let field: HTMLInputElement
  const found = $derived(
    repositories.filter((repo) => (!language || repo.language === language) && matches(query, repo.name, repo.description[data.locale], repo.language)),
  )

  function clear() {
    query = ''
    language = ''
    field.focus()
  }
</script>

<header class="page-header page-header--art">
  <div class="page">
    <div class="page-header__text">
      <h1>{data.locale === 'en' ? 'Projects' : 'Projetos'}</h1>
      <p class="lead">{t.openSource.lead}</p>
    </div>
    <img class="page-header__art art-ink" src="/art/foguete.svg" width="176" height="148" alt="" />
  </div>
</header>

<div class="page page-body">
<section aria-label={t.openSource.featured}>
  <ul class="featured list-reset">
    {#each featuredProjects as project (project.key)}
      <li>
        <a class="feature feature--{project.key}" href={project.href} rel="noopener noreferrer">
          <h2>{project.name}</h2>
          <p>{project.category[data.locale]}</p>
          <img src={project.image.src} width={project.image.width} height={project.image.height} alt="" />
        </a>
      </li>
    {/each}
  </ul>
</section>

<section class="block" aria-labelledby="h-open-source">
  <div class="block__head">
    <h2 id="h-open-source" class="block__title">{t.openSource.inside}</h2>
    <p>{t.openSource.intro}</p>
  </div>
  <ol class="cases list-reset">
    {#each data.projects as project (project.slug)}
      {const primary = $derived(project.caseStudy?.href ?? project.href)}
      <li class="case-entry" data-case={project.caseStudy ? 'true' : undefined}>
        <h3 class="case-entry__name">
          <a href={primary} hreflang={project.caseStudy?.hreflang}>{project.name}</a>
        </h3>
        <div class="case-entry__body">
          <p class="case-entry__text">{project.caseStudy && data.locale === 'pt-BR' ? project.caseStudy.dek : project.description}</p>
          <p class="case-entry__links">
            {#if project.caseStudy}
              <a class="link-lit" href={project.caseStudy.href} hreflang={project.caseStudy.hreflang}>{t.openSource.readCase}<span class="visually-hidden">: {project.name}</span><span class="arrow" aria-hidden="true">→</span></a>
            {:else}
              <a class="link-lit" href={project.href}>{data.locale === 'en' ? 'Project page' : 'Ficha do projeto'}<span class="visually-hidden">: {project.name}</span><span class="arrow" aria-hidden="true">→</span></a>
            {/if}
            <a class="link-ext" href={project.repo} rel="noopener noreferrer">{t.openSource.code}<span class="visually-hidden">: {project.name}</span><span class="arrow" aria-hidden="true">↗</span></a>
          </p>
        </div>
        <dl class="ficha">
          <div><dt>{t.openSource.status}</dt><dd><ProjectStatus locale={data.locale} status={project.status} checkedAt={project.statusCheckedAt} prefix={false} /></dd></div>
          <div><dt>{t.openSource.language}</dt><dd>{project.technologies.join(', ')}</dd></div>
          <div>
            <dt>{t.openSource.lastCommit}</dt>
            <dd><a href={project.lastCommit.url} rel="noopener noreferrer"><time datetime={project.lastCommit.date}>{formatDate(project.lastCommit.date, data.locale)}</time></a></dd>
          </div>
        </dl>
      </li>
    {/each}
  </ol>
</section>

<section class="block" aria-labelledby="repos-title">
  <h2 id="repos-title" class="block__title">{t.openSource.repositories}</h2>
  <div class="filter">
    <label class="search"><Icon name="search" /><input bind:this={field} bind:value={query} type="search" placeholder={t.openSource.search} aria-label={t.openSource.search} autocomplete="off" /></label>
    <div class="filter__chips" role="group" aria-label={t.openSource.filterLabel}>
      {#each ['', ...languages] as item (item)}
        <button type="button" class="chip" aria-pressed={language === item} onclick={() => (language = item)}>{item || t.openSource.all}</button>
      {/each}
    </div>
  </div>
  <p class="empty" role="status">
    {#if found.length === 0}{t.openSource.empty} <button type="button" class="button" onclick={clear}>{t.openSource.clear}</button>{/if}
  </p>
  <ul class="repos list-reset">
    {#each found as repo (repo.url)}
      <li class="card repo">
        <h3><Icon name="branch" /><a href={repo.url} rel="noopener noreferrer">{repo.name}</a></h3>
        <p>{repo.description[data.locale]}</p>
        <span class="tag">{repo.language}</span>
      </li>
    {/each}
  </ul>
</section>

<section class="block areas" aria-labelledby="areas-title">
  <h2 id="areas-title" class="block__title">{t.portfolio.title}</h2>
  <div class="areas__body">
    <p class="areas__note">{t.openSource.areasNote}</p>
    <ul class="areas__list list-reset" aria-label={t.portfolio.areasLabel}>
      {#each t.portfolio.projects as area (area.name)}
        <li>
          <h3>{area.name}</h3>
          <p>{area.summary}</p>
          <p class="areas__stack">{area.stack}</p>
        </li>
      {/each}
    </ul>
    <p>{t.portfolio.ctaText} <a href={pagePathOrDefault('about', data.locale)}>{t.portfolio.ctaLink}</a></p>
  </div>
</section>
</div>

<style>
  /* ---------- Destaques: três cartões coloridos, com tinta preta nos dois temas ---------- */
  .featured {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(1rem, 1.68vw, 1.55rem);
  }

  .feature {
    position: relative;
    isolation: isolate;
    display: block;
    height: 100%;
    min-height: clamp(12rem, 15vw, 13rem);
    padding: clamp(1.35rem, 2vw, 1.9rem);
    overflow: hidden;
    border: 2px solid var(--p-black);
    border-radius: 1.35rem;
    box-shadow: 2px 3px 0 var(--color-edge);
    color: var(--p-black);
    transition:
      transform 0.18s,
      box-shadow 0.18s;
  }

  .feature--paco {
    background: var(--p-lime);
  }

  .feature--studio {
    background: var(--p-peach);
  }

  .feature--filebara {
    background: var(--p-ice);
  }

  .feature h2 {
    font-size: clamp(1.65rem, 2.02vw, 1.93rem);
    letter-spacing: -0.045em;
    color: inherit;
  }

  .feature p {
    max-width: 52%;
    margin-block-start: 0.5rem;
    font-weight: 600;
    line-height: 1.35;
    color: #393129;
  }

  .feature img {
    position: absolute;
    right: -0.6rem;
    bottom: -1rem;
    z-index: -1;
    width: 51%;
    height: auto;
    transform: rotate(-9deg);
    transition: transform 0.35s cubic-bezier(0.22, 1.42, 0.4, 1);
  }

  .feature--studio img {
    right: 3%;
    bottom: -11%;
    width: 41%;
    transform: rotate(8deg);
  }

  .feature--filebara img {
    right: 4%;
    bottom: -20%;
    width: 37%;
    transform: rotate(9deg);
  }

  .feature:active {
    transform: translateY(2px);
    box-shadow: none;
  }

  @media (max-width: 900px) {
    .featured {
      grid-template-columns: minmax(0, 1fr);
    }

    .feature {
      min-height: 10.8rem;
    }

    .feature img {
      max-width: 11rem;
    }

    .feature--studio img,
    .feature--filebara img {
      max-width: 8rem;
    }
  }

  /* ---------- Blocos ---------- */
  .block {
    display: grid;
    gap: var(--space-6);
    margin-block-start: var(--space-section);
  }

  .block__head {
    display: grid;
    gap: var(--space-3);
  }

  .block__head p {
    color: var(--color-text-body);
  }

  .block__title {
    font-size: clamp(2rem, 3.05vw, 2.65rem);
  }

  .cases {
    display: grid;
    border-block-start: var(--border-hairline) solid var(--color-rule);
  }

  .case-entry {
    display: grid;
    gap: var(--space-4);
    padding-block: var(--space-6);
    border-block-end: var(--border-hairline) solid var(--color-rule);
  }

  .case-entry__name {
    font-size: clamp(1.9rem, 2.55vw, 2.7rem);
    letter-spacing: -0.052em;
    overflow-wrap: anywhere;
  }

  .case-entry__name a {
    color: var(--color-text);
  }

  .case-entry__body {
    display: grid;
    gap: var(--space-2);
    max-width: 40em;
  }

  .case-entry__text {
    color: var(--color-text-body);
  }

  .case-entry__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--space-5);
  }

  .case-entry__links a {
    display: inline-block;
    padding-block: 0.6rem;
    color: var(--color-text);
    font-weight: 700;
  }

  .case-entry__links .arrow {
    display: inline-block;
    margin-inline-start: 0.4rem;
    transition: transform var(--dur-ui) var(--ease-out);
  }

  .ficha {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    align-content: start;
  }

  .ficha div {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .ficha dt {
    font-family: var(--font-mono);
    font-size: var(--step--2);
    color: var(--color-text-faint);
  }

  .ficha dd {
    margin: 0;
    font-size: var(--step--1);
    overflow-wrap: anywhere;
  }

  .ficha dd :global(.meta) {
    font-family: var(--font-text);
    font-size: var(--step--1);
    letter-spacing: 0;
    color: var(--color-text);
  }

  /* ---------- Repositórios ---------- */
  .filter__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .empty:empty {
    display: none;
  }

  .empty {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) var(--space-4);
  }

  .repos {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
    gap: 1.28rem;
  }

  .repo {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: 0.8rem;
    padding: 1.5rem;
    transition:
      transform 0.18s,
      border-color 0.18s,
      box-shadow 0.18s;
  }

  .repo h3 {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1.55rem;
    letter-spacing: -0.035em;
    overflow-wrap: anywhere;
  }

  .repo h3 a::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius-card);
  }

  .repo p {
    color: var(--color-text-body);
  }

  .repo .tag {
    margin-block-start: auto;
  }

  @media (scripting: none) {
    .filter {
      display: none;
    }
  }

  /* ---------- Áreas ---------- */
  .areas__body {
    display: grid;
    gap: var(--space-4);
  }

  .areas__note {
    justify-self: start;
    padding: 0.2rem 0.7rem;
    border-radius: 0.6rem;
    background: var(--color-band);
    font-size: var(--step--1);
    font-weight: 650;
  }

  .areas__list {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
    gap: var(--space-5) var(--grid-gap);
  }

  .areas__list li {
    display: grid;
    align-content: start;
    gap: var(--space-2);
    padding-block-start: var(--space-4);
    border-block-start: var(--border-hairline) solid var(--color-rule);
  }

  .areas__list h3 {
    font-size: 1.35rem;
    letter-spacing: -0.03em;
  }

  .areas__list p:not(.areas__stack) {
    color: var(--color-text-body);
  }

  .areas__stack {
    font-family: var(--font-mono);
    font-size: var(--step--1);
    color: var(--color-text-faint);
  }

  @media (hover: hover) and (pointer: fine) {
    .feature:hover {
      color: var(--p-black);
      transform: translateY(-3px);
      box-shadow: 2px 6px 0 var(--color-edge);
    }

    .feature:hover img {
      transform: translateY(-0.6rem) rotate(0);
    }

    .case-entry__name a:hover {
      text-decoration: underline;
      text-decoration-color: var(--p-gold);
      text-underline-offset: 0.1em;
      color: var(--color-text);
    }

    .case-entry__links a:hover .arrow {
      transform: translateX(3px);
    }

    .repo:hover {
      border-color: var(--color-edge);
      box-shadow: var(--shadow-hard);
      transform: translateY(-3px);
    }

    .repo:hover h3 a {
      color: var(--color-text);
    }
  }

  @media (min-width: 960px) {
    .block__head {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      align-items: end;
    }

    .case-entry {
      grid-template-columns: repeat(12, minmax(0, 1fr));
      column-gap: var(--grid-gap);
      align-items: start;
    }

    .case-entry__name {
      grid-column: 1 / span 4;
    }

    .case-entry__body {
      grid-column: 5 / span 5;
    }

    .ficha {
      grid-column: 10 / span 3;
    }
  }
</style>
