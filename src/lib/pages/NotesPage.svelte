<script lang="ts">
  import Icon from '#lib/components/Icon.svelte'
  import WritingList from '#lib/components/writing/WritingList.svelte'
  import { getMessages } from '#lib/i18n/index.ts'
  import type { notesData } from '#lib/server/pages.ts'

  let { data }: { data: ReturnType<typeof notesData> } = $props()

  const t = $derived(getMessages(data.locale))
</script>

<div class="notes">
<header class="page-header">
  <div class="page">
    <h1>{t.notes.title}</h1>
    <p class="lead">{t.notes.lead}</p>
  </div>
</header>

<div class="page page-body">
<WritingList items={data.items} locale={data.locale} />
<p class="notes__feed"><a href="/rss/til.xml" type="application/rss+xml"><Icon name="rss" />{t.notes.rss}</a></p>
</div>
</div>

<style>
  .notes {
    --page-max: 920px;
  }

  .notes__feed a {
    --icon: 1.1em;

    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    margin-block-start: 1rem;
    font-weight: 750;
    text-decoration: none;
  }
</style>
