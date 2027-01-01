<script lang="ts">
  import { formatDate, type Locale } from '#lib/i18n/index.ts'
  import { projectStatusLabels } from '#lib/content/project-status.ts'
  import type { ProjectStatus } from '#lib/content/schema.ts'

  /** `date={false}`: só o status, sem "conferido em" (usado no cabeçalho dos cases). */
  let { locale, status, checkedAt, prefix = true, date = true }: { locale: Locale; status: ProjectStatus; checkedAt: string; prefix?: boolean; date?: boolean } = $props()
</script>

<p class="meta">
  {#if prefix}<span>Status:</span>{/if}
  {projectStatusLabels[locale][status]}
  {#if date}
    <span>· {locale === 'en' ? 'checked on' : 'conferido em'} <time datetime={checkedAt}>{formatDate(checkedAt, locale)}</time></span>
  {/if}
</p>
