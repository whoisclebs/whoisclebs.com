import { describe, expect, it } from 'vitest'
import { getPublishedNotes } from '#lib/content/notes.ts'
import { getPublishedPosts } from '#lib/content/posts.ts'
import { projects } from '#lib/content/projects.ts'
import { featuredProjects, homeSkill } from '#lib/content/showcase.ts'
import { caseStudies } from '#lib/content/cases/index.ts'
import { getMessages } from '#lib/i18n/index.ts'
import { SITE_URL } from '#lib/routing/paths.ts'
import { createContentCatalog } from '../domain/content-catalog'
import { llmsFull } from './llms'
import { articleUri, buildCatalogEntries, noteUri, PROFILE_URI, projectUri, SKILLS_URI } from './mcp-catalog'

const entries = buildCatalogEntries()
const uris = entries.map((entry) => entry.uri)

describe('buildCatalogEntries (catálogo MCP a partir da camada de conteúdo)', () => {
  it('tem o perfil, a vitrine, as skills, todos os projetos, artigos publicados nos dois idiomas e notas', () => {
    expect(uris[0]).toBe(PROFILE_URI)
    expect(uris).toEqual(
      expect.arrayContaining([
        ...featuredProjects.map((project) => projectUri(project.slug)),
        SKILLS_URI,
        ...projects.map((project) => projectUri(project.slug)),
        ...getPublishedPosts('pt-BR').map((post) => articleUri(post.slug, 'pt-BR')),
        ...getPublishedPosts('en').map((post) => articleUri(post.slug, 'en')),
        ...getPublishedNotes().map((note) => noteUri(note.slug)),
      ]),
    )
    expect(entries).toHaveLength(2 + featuredProjects.length + projects.length + getPublishedPosts('pt-BR').length + getPublishedPosts('en').length + getPublishedNotes().length)
    expect(new Set(uris).size).toBe(uris.length)
  })

  it('o perfil traz as frentes da página Sobre antes das outras áreas da página Projetos', () => {
    const profile = entries[0]?.text ?? ''
    const t = getMessages('pt-BR')
    expect(profile).toContain('João Pessoa')
    expect(profile).toContain(t.about.rows.now.text)
    const other = profile.indexOf(`### ${t.portfolio.title}`)
    for (const front of t.about.offer.items) {
      const at = profile.indexOf(`- ${front.title}: `)
      expect(at, front.title).toBeGreaterThan(profile.indexOf('### Áreas de atuação'))
      expect(at, front.title).toBeLessThan(other)
    }
    for (const area of t.portfolio.projects) expect(profile.indexOf(`- ${area.name}: `), area.name).toBeGreaterThan(other)
  })

  it('a busca acha os destaques, as skills e o perfil pelo nome', () => {
    const catalog = createContentCatalog(entries)
    const first = (query: string) => catalog.search({ query }).results[0]?.uri
    for (const project of featuredProjects) expect(first(project.name), project.name).toBe(projectUri(project.slug))
    expect(first(homeSkill.name)).toBe(SKILLS_URI)
    expect(first('pagamentos')).toBe(PROFILE_URI)
    expect(first('quem é Clebson Augusto Fonseca')).toBe(PROFILE_URI)
    expect(first('como publicar um site no github')).toContain('github-actions-como-fazer-deploy')
  })

  it('usa URIs próprias por idioma para artigos com o mesmo slug', () => {
    expect(articleUri('x', 'pt-BR')).toBe('whoisclebs://articles/x')
    expect(articleUri('x', 'en')).toBe('whoisclebs://en/articles/x')
  })

  it('não expõe rascunho: nenhum artigo com published: false', () => {
    const published = new Set(getPublishedPosts('pt-BR').map((post) => post.slug))
    const drafts = entries.filter((entry) => entry.uri.startsWith('whoisclebs://articles/') && !published.has(entry.uri.slice('whoisclebs://articles/'.length)))
    expect(drafts).toEqual([])
  })

  it('não duplica nem inventa texto: todo recurso é um trecho de /llms-full.txt', () => {
    const full = llmsFull()
    for (const entry of entries) expect(full.includes(entry.text), entry.uri).toBe(true)
  })

  it('cases trazem o estudo inteiro e toda URL é canônica do site', () => {
    for (const study of caseStudies) {
      const entry = entries.find((candidate) => candidate.uri === projectUri(study.slug))
      expect(entry?.text).toContain(study.dek)
      expect(entry?.url).toBe(`${SITE_URL}/projetos/${study.slug}/`)
    }
    for (const entry of entries) {
      expect(entry.url.startsWith(`${SITE_URL}/`), entry.uri).toBe(true)
      expect(entry.title.trim(), entry.uri).not.toBe('')
      expect(entry.mimeType).toBe('text/markdown')
    }
  })
})
