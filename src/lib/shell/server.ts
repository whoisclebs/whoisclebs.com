/**
 * Moldura do site das skills: HTML gerado no build (`scripts/build-shell.mjs`) pelos mesmos componentes deste site.
 * O Worker de skills.whoisclebs.com troca `{pt-BR}` e `{en}` pelo endereço da página em cada idioma.
 */
import { render } from 'svelte/server'
import SiteHeader from '#lib/components/SiteHeader.svelte'
import { locales, type Locale } from '#lib/i18n/index.ts'
import Bottom from './Bottom.svelte'

export { locales }

export function renderShell(locale: Locale): { top: string; bottom: string } {
  const alternates = { 'pt-BR': '{pt-BR}', en: '{en}' }
  return {
    top: render(SiteHeader, { props: { locale, currentPath: alternates[locale], alternates, skills: true } }).body,
    bottom: render(Bottom, { props: { locale } }).body,
  }
}
