import { skillsUrl } from '$lib/content/showcase'
import { getMessages, type Locale } from '$lib/i18n'
import { pages } from './paths'

/** Destinos do menu, na ordem. Skills e Git são outros sites. */
export function navItems(locale: Locale): { href: string; label: string; title?: string }[] {
  const t = getMessages(locale)
  return [
    { href: pages.home[locale], label: t['nav.home'] },
    { href: pages.about[locale], label: t['nav.about'] },
    { href: pages.writing[locale], label: t['nav.writing'] },
    { href: skillsUrl(locale), label: t['nav.skills'] },
    { href: pages.projects[locale], label: t['nav.projects'] },
    { href: 'https://github.com/whoisclebs?tab=repositories', label: t['nav.git'], title: 'GitHub' },
  ]
}
