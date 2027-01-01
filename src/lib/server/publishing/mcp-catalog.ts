/**
 * Entradas do catálogo MCP (`/mcp`) montadas da mesma camada de conteúdo que as páginas e `/llms-full.txt`.
 * O texto de cada recurso é a seção correspondente de `/llms-full.txt` (mesmas funções), então pessoas,
 * `/llms-full.txt` e clientes MCP leem o mesmo conteúdo canônico (spec §5.5). Nada vem do D1.
 */
import type { Locale } from '#lib/i18n/index.ts'
import { getMessages } from '#lib/i18n/index.ts'
import { author } from '#lib/content/library.ts'
import { getPublishedNotes } from '#lib/content/notes.ts'
import { getPublishedPosts } from '#lib/content/posts.ts'
import { projects } from '#lib/content/projects.ts'
import { featuredProjects } from '#lib/content/showcase.ts'
import { getCaseStudy } from '#lib/content/cases/index.ts'
import { absoluteUrl, pages, projectPath } from '#lib/routing/paths.ts'
import type { CatalogEntry } from '../domain/content-catalog'
import { caseSection, entrySection, featuredSection, profileSection, projectSummary, skillsSection, skillsText } from './llms'
import { JOB_TITLE } from './structured-data'

export const PROFILE_URI = 'whoisclebs://profile'
/** O catálogo de skills entra como projeto: tem repositório e site próprios. */
export const SKILLS_URI = 'whoisclebs://projects/skills'

export function projectUri(slug: string): string {
  return `whoisclebs://projects/${slug}`
}

/** pt-BR é o idioma principal; artigos em inglês com o mesmo slug ganham o prefixo `en/`. */
export function articleUri(slug: string, locale: Locale): string {
  return locale === 'en' ? `whoisclebs://en/articles/${slug}` : `whoisclebs://articles/${slug}`
}

export function noteUri(slug: string): string {
  return `whoisclebs://notes/${slug}`
}

export function buildCatalogEntries(): CatalogEntry[] {
  const t = getMessages('pt-BR')
  const entries: CatalogEntry[] = [
    {
      uri: PROFILE_URI,
      type: 'profile',
      title: `${author.name} — ${JOB_TITLE['pt-BR']}`,
      description: t.about.lead,
      url: absoluteUrl(pages.about['pt-BR']),
      locale: 'pt-BR',
      mimeType: 'text/markdown',
      text: profileSection(),
    },
  ]
  for (const project of featuredProjects) {
    entries.push({
      uri: projectUri(project.slug),
      type: 'project',
      title: `${project.name}: ${project.category['pt-BR'].toLocaleLowerCase('pt-BR')}`,
      description: project.description['pt-BR'],
      url: absoluteUrl(pages.projects['pt-BR']),
      locale: 'pt-BR',
      mimeType: 'text/markdown',
      text: featuredSection(project),
    })
  }
  entries.push({
    uri: SKILLS_URI,
    type: 'project',
    title: 'Skills para agentes de código',
    description: skillsText(),
    url: absoluteUrl(pages.home['pt-BR']),
    locale: 'pt-BR',
    mimeType: 'text/markdown',
    text: skillsSection(),
  })
  for (const project of projects) {
    const study = getCaseStudy(project.slug)
    entries.push({
      uri: projectUri(project.slug),
      type: 'project',
      title: study?.title ?? project.name,
      description: study?.dek ?? t.openSource.projects[project.slug as keyof typeof t.openSource.projects],
      url: absoluteUrl(projectPath(project.slug, 'pt-BR')),
      locale: 'pt-BR',
      date: study?.checkedAt ?? project.statusCheckedAt,
      mimeType: 'text/markdown',
      text: study ? caseSection(study) : projectSummary(project),
    })
  }
  for (const locale of ['pt-BR', 'en'] as const) {
    for (const post of getPublishedPosts(locale)) {
      entries.push({
        uri: articleUri(post.slug, locale),
        type: 'article',
        title: post.title,
        description: post.excerpt,
        url: post.canonical,
        locale,
        date: post.updated ?? post.date,
        mimeType: 'text/markdown',
        text: entrySection(post, locale === 'en' ? 'Article' : 'Artigo'),
      })
    }
  }
  for (const note of getPublishedNotes()) {
    entries.push({
      uri: noteUri(note.slug),
      type: 'note',
      title: note.title,
      description: note.excerpt,
      url: note.canonical,
      locale: note.locale,
      date: note.updated ?? note.date,
      mimeType: 'text/markdown',
      text: entrySection(note, 'Nota'),
    })
  }
  return entries
}
