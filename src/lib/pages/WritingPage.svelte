<script lang="ts">
  import Icon from '#lib/components/Icon.svelte'
  import WritingList from '#lib/components/writing/WritingList.svelte'
  import { getMessages } from '#lib/i18n/index.ts'
  import { pages } from '#lib/routing/paths.ts'
  import { matches } from '#lib/search.ts'
  import type { topicData, writingData } from '#lib/server/pages.ts'

  let { data }: { data: ReturnType<typeof writingData> | ReturnType<typeof topicData> } = $props()

  const t = $derived(getMessages(data.locale))
  const total = $derived(data.topics.reduce((sum, topic) => sum + topic.count, 0))
  const feedHref = $derived(data.locale === 'en' ? '/rss/blog-en.xml' : '/rss/blog.xml')

  let query = $state('')
  let field: HTMLInputElement
  const found = $derived(data.items.filter((item) => matches(query, item.title, item.excerpt, item.topic.label)))

  function clear() {
    query = ''
    field.focus()
  }
</script>

<div class="writing">
<header class="page-header">
  <div class="page">
    <h1>{data.heading}</h1>
    <div class="writing__lead">
      <p class="lead">{data.lead}</p>
      <a class="rss" href={feedHref} type="application/rss+xml"><Icon name="rss" />{t['footer.rss']}<span class="visually-hidden">: {t.writing.rss}</span></a>
    </div>
  </div>
</header>

<div class="page page-body">
<div class="filter">
  <label class="search"><Icon name="search" /><input bind:this={field} bind:value={query} type="search" placeholder={t.writing.search} aria-label={t.writing.search} autocomplete="off" /></label>
  <!-- Filtro por assunto = links para páginas prerenderizadas; funciona sem JS e cada filtro tem URL própria. -->
  <nav aria-label={t.writing.topicsLabel}>
    <ul class="topics list-reset">
      <li>
        <a class="chip" href={pages.writing[data.locale]} aria-current={data.currentTopic ? undefined : 'page'}>{t.writing.allTopics} <span class="topics__count">{total}</span></a>
      </li>
      {#each data.topics as topic (topic.slug)}
        <li>
          <a class="chip" href={topic.href} aria-current={data.currentTopic === topic.slug ? 'page' : undefined}>{topic.label} <span class="topics__count">{topic.count}</span></a>
        </li>
      {/each}
    </ul>
  </nav>
</div>

<p class="empty" role="status">
  {#if found.length === 0}{t.writing.empty} <button type="button" class="button" onclick={clear}>{t.writing.clear}</button>{/if}
</p>
<WritingList items={found} locale={data.locale} />

{#if data.locale === 'pt-BR'}
  <p class="notes">{t.writing.notesPointer} <a href={pages.notes['pt-BR']}>{t.notes.title}</a>.</p>
{/if}
</div>
</div>

<style>
  .writing {
    --page-max: 920px;
  }

  .writing__lead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.8rem 2rem;
  }

  .writing__lead .lead {
    flex: 1 1 22rem;
  }

  .rss {
    --icon: 1.1em;

    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    font-weight: 750;
  }

  .filter {
    margin-block-end: 2rem;
  }

  .topics {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  @media (pointer: coarse) {
    .topics .chip {
      min-height: 44px;
    }
  }

  .topics__count {
    margin-inline-start: 0.4rem;
    font-family: var(--font-mono);
    font-size: var(--step--2);
    font-weight: 500;
  }

  .empty {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3) var(--space-4);
    margin-block-end: 1.5rem;
  }

  .empty:empty {
    display: none;
  }

  .notes {
    margin-block-start: 1.6rem;
    color: var(--color-text-body);
  }

  @media (scripting: none) {
    .search {
      display: none;
    }
  }
</style>
