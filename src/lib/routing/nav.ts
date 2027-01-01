import { skillsUrl } from '$lib/content/showcase'
import { getMessages, type Locale } from '$lib/i18n'
import { pages } from './paths'

/** GitHub: ícone ao lado de Contato no cabeçalho; no celular, onde ele não cabe, fica na gaveta. */
export const githubHref = 'https://github.com/whoisclebs?tab=repositories'

/** Destinos do menu, na ordem. Skills é outro site. */
export function navItems(locale: Locale): { href: string; label: string }[] {
  const t = getMessages(locale)
  return [
    { href: pages.home[locale], label: t['nav.home'] },
    { href: pages.about[locale], label: t['nav.about'] },
    { href: pages.writing[locale], label: t['nav.writing'] },
    { href: skillsUrl(locale), label: t['nav.skills'] },
    { href: pages.projects[locale], label: t['nav.projects'] },
  ]
}
