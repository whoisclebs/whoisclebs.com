import type { Locale } from '#lib/i18n/index.ts'
import type { ProjectStatus } from './schema'

/** Nome de cada status de projeto por idioma: a página de projetos, os estudos de caso e o terminal usam os mesmos. */
export const projectStatusLabels: Record<Locale, Record<ProjectStatus, string>> = {
  'pt-BR': { active: 'Ativo', published: 'Publicado', experimental: 'Experimental', study: 'Estudo' },
  en: { active: 'Active', published: 'Published', experimental: 'Experimental', study: 'Study' },
}
