import { SITE_URL } from '#lib/content/identity.ts'
import { skillsUrl } from '#lib/content/showcase.ts'
import { getMessages, type Locale } from '#lib/i18n/index.ts'
import { pages } from './paths'

/** GitHub: ícone ao lado de Contato no cabeçalho; no celular, onde ele não cabe, fica na gaveta. */
export const githubHref = 'https://github.com/whoisclebs?tab=repositories'

/**
 * Endereço de uma página deste site. O cabeçalho, o menu e o rodapé também aparecem no site das skills
 * (`src/lib/shell/`), que é outro domínio: lá o endereço vai completo.
 */
export const siteHref = (path: string, skills: boolean): string => (skills && path.startsWith('/') ? `${SITE_URL}${path}` : path)

/** Destinos do menu, na ordem. Skills é outro site. */
export function navItems(locale: Locale, skills = false): { href: string; label: string }[] {
  const t = getMessages(locale)
  return [
    { href: pages.home[locale], label: t['nav.home'] },
    { href: pages.about[locale], label: t['nav.about'] },
    { href: pages.writing[locale], label: t['nav.writing'] },
    { href: skillsUrl(locale), label: t['nav.skills'] },
    { href: pages.projects[locale], label: t['nav.projects'] },
  ].map((item) => ({ ...item, href: siteHref(item.href, skills) }))
}
