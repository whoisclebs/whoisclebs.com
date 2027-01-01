<!-- A parte de baixo da moldura: o rodapé e os diálogos do menu e do contato. -->
<script lang="ts">
  import ShellDialogs from '#lib/components/ShellDialogs.svelte'
  import SiteFooter from '#lib/components/SiteFooter.svelte'
  import type { Locale } from '#lib/i18n/index.ts'

  let { locale }: { locale: Locale } = $props()
</script>

<SiteFooter {locale} skills />
<ShellDialogs {locale} currentPath="" skills />
