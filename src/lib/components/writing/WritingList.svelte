<script lang="ts">
  import Icon from '#lib/components/Icon.svelte'
  import { format, formatDate, getMessages, type Locale } from '#lib/i18n/index.ts'

  export type WritingListItem = {
    kind?: 'article' | 'note'
    slug: string
    title: string
    excerpt: string
    href: string
    date: string
    topic: { slug: string; label: string; href?: string }
    readingMinutes: number
    hreflang?: Locale
  }

  let {
    items,
    locale,
  }: {
    items: WritingListItem[]
    locale: Locale
  } = $props()

  const t = $derived(getMessages(locale))
</script>

<!-- Uma linha por texto: assunto, data e tempo; título; resumo. Um ícone à direita separa artigo de nota. -->
<ol class="writing-list list-reset">
  {#each items as item (`${item.kind ?? 'article'}:${item.slug}`)}
    <li class="row">
      <div class="row__text">
        <p class="row__facts">
          {#if item.topic.href}
            <a class="row__topic" href={item.topic.href}>{item.topic.label}</a>
          {:else}
            <span class="row__topic">{item.topic.label}</span>
          {/if}
          <time class="row__date" datetime={item.date}>{formatDate(item.date, locale)}</time>
          <span class="row__time">{format(t.writing.minutesRead, { n: item.readingMinutes })}</span>
        </p>
        <h2 class="row__title"><a href={item.href} hreflang={item.hreflang}>{item.title}</a></h2>
        <p class="row__excerpt">{item.excerpt}</p>
      </div>
      <Icon name={item.kind === 'note' ? 'terminal' : 'book'} />
    </li>
  {/each}
</ol>

<style>
  .writing-list {
    border-block-end: var(--border-hairline) solid var(--color-rule);
  }

  .row {
    --icon: 1.65rem;

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.25rem;
    padding-block: 1.65rem;
    border-block-start: var(--border-hairline) solid var(--color-rule);
    color: var(--color-text-faint);
  }

  .row__facts {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.2rem 0.85rem;
    font-size: 0.94rem;
    font-weight: 550;
  }

  .row__topic {
    font-weight: 750;
    color: var(--color-text);
  }

  /* No toque, o assunto ganha altura de alvo sem afastar as linhas. */
  @media (pointer: coarse) {
    a.row__topic {
      margin-block: -0.6rem;
      padding-block: 0.6rem;
    }
  }

  /* O separador "·" é decoração: não entra no texto lido. */
  .row__facts > :not(:last-child)::after {
    content: '·' / '';
    display: inline-block;
    margin-inline-start: 0.85rem;
  }

  .row__title {
    margin-block-start: 0.6rem;
    font-size: clamp(1.32rem, 2vw, 1.75rem);
    line-height: 1.21;
    letter-spacing: -0.035em;
  }

  .row__excerpt {
    max-width: 65ch;
    margin-block-start: 0.65rem;
    font-size: 1.09rem;
    color: var(--color-text-body);
  }

  @media (hover: hover) and (pointer: fine) {
    .row__title a:hover {
      color: var(--color-text);
      text-decoration: underline;
      text-decoration-color: var(--p-gold);
      text-underline-offset: 0.2em;
    }
  }

  @media (max-width: 760px) {
    .row > :global(svg) {
      display: none;
    }
  }
</style>
