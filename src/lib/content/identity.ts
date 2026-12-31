/**
 * Endereço do site, e-mail e perfis públicos: o que o cabeçalho e o rodapé usam em toda página. Sem dependências,
 * para o Zod ficar no build e no servidor; `library.ts` valida os perfis.
 */
export const SITE_URL = 'https://whoisclebs.com'

export const contactEmail = 'hello@whoisclebs.com'

export const profiles = [
  { label: 'GitHub', href: 'https://github.com/whoisclebs' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/whoisclebs' },
  { label: 'Substack', href: 'https://whoisclebs.substack.com' },
  { label: 'YouTube', href: 'https://www.youtube.com/@whoisclebs' },
] as const

/** Os dois perfis que acompanham o contato no rodapé, na home e no diálogo. */
export const mainProfiles = profiles.filter((link) => link.label === 'GitHub' || link.label === 'LinkedIn')
