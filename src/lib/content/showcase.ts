/**
 * Vitrine: os três projetos em destaque (home e Projetos) e a lista de repositórios públicos. Endereços conferidos
 * no GitHub em 2026-12-30. Os projetos com página própria no site ficam em `projects.ts`.
 */
import type { Locale } from '#lib/i18n/index.ts'

type Text = Record<Locale, string>

/** Site das skills: outro repositório (whoisclebs/skills), outro domínio. */
export const skillsUrl = (locale: Locale): string => (locale === 'en' ? 'https://skills.whoisclebs.com/en/' : 'https://skills.whoisclebs.com/')

/** A skill citada na home e o comando que a instala. */
export const homeSkill = { name: 'draft-commit', command: 'npx skills add whoisclebs/skills --skill draft-commit' } as const

export interface FeaturedProject {
  key: 'paco' | 'studio' | 'filebara'
  /** Identificador em `whoisclebs://projects/{slug}` (MCP). Não pode repetir um slug de `projects.ts`. */
  slug: string
  /** Nome em `repositories`, quando o código é público. */
  repository?: string
  name: string
  href: string
  image: { src: string; width: number; height: number }
  category: Text
  description: Text
}

export const featuredProjects: readonly FeaturedProject[] = [
  {
    key: 'paco',
    slug: 'pacolang',
    repository: 'paco',
    name: 'Pacolang',
    href: 'https://pacolang.org/',
    image: { src: '/art/paco.svg', width: 768, height: 720 },
    category: { 'pt-BR': 'Linguagem de programação', en: 'Programming language' },
    description: {
      'pt-BR': 'Uma linguagem que compila ferramentas de linha de comando, serviços e aplicações de IA em um único executável.',
      en: 'A language that compiles command-line tools, services and AI applications into a single executable.',
    },
  },
  {
    key: 'studio',
    slug: 'seishin-studio',
    name: 'Seishin Studio',
    href: 'https://seishinstudio.io/',
    image: { src: '/art/studio.svg', width: 256, height: 256 },
    category: { 'pt-BR': 'Estúdio de jogos indie', en: 'Indie game studio' },
    description: {
      'pt-BR': 'Meu estúdio de jogos independentes. Foi aqui que uma capivara chamada Xuxu ganhou um castelo que soluça.',
      en: 'My indie game studio. It’s where a capybara named Xuxu found a castle with hiccups.',
    },
  },
  {
    key: 'filebara',
    slug: 'filebara',
    repository: 'filebara',
    name: 'Filebara',
    href: 'https://github.com/whoisclebs/filebara',
    image: { src: '/art/filebara.webp', width: 420, height: 556 },
    category: { 'pt-BR': 'Transferência de arquivos', en: 'File sharing' },
    description: {
      'pt-BR': 'Um jeito de enviar arquivos de um navegador para outro usando uma conexão direta via WebRTC.',
      en: 'A way to send files from one browser to another over a direct WebRTC connection.',
    },
  },
]

export interface Repository {
  name: string
  url: string
  language: string
  description: Text
}

export const repositories: readonly Repository[] = [
  {
    name: 'paco',
    url: 'https://github.com/pacolang/paco',
    language: 'Rust',
    description: {
      'pt-BR': 'Compilador da linguagem Paco, que gera um único executável nativo.',
      en: 'A compiler that turns Paco programs into a single native executable.',
    },
  },
  {
    name: 'filebara',
    url: 'https://github.com/whoisclebs/filebara',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Transfere arquivos diretamente entre navegadores com WebRTC e proteção por senha.',
      en: 'Transfers files directly between browsers using WebRTC and password protection.',
    },
  },
  {
    name: 'golpher',
    url: 'https://github.com/go-golpher/golpher',
    language: 'Go',
    description: {
      'pt-BR': 'Microframework HTTP para Go com rotas, grupos e middleware sobre net/http.',
      en: 'An HTTP microframework for Go with routes, route groups and middleware built on net/http.',
    },
  },
  {
    name: 'seishin',
    url: 'https://github.com/whoisclebs/seishin',
    language: 'Rust',
    description: {
      'pt-BR': 'Protótipo de motor de jogos 2D para estudar a arquitetura de execução e o reúso de componentes.',
      en: 'A 2D game engine prototype for exploring runtime architecture and component reuse.',
    },
  },
  {
    name: 'yandecode',
    url: 'https://github.com/whoisclebs/yandecode',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Busca trechos de código e coordena agentes do Claude Code com um índice local.',
      en: 'Uses a local index to find code snippets and coordinate Claude Code agents.',
    },
  },
  {
    name: 'skills',
    url: 'https://github.com/whoisclebs/skills',
    language: 'JavaScript',
    description: {
      'pt-BR': 'Catálogo de skills para Claude Code, Codex e a CLI da Vercel, com o plugin git-workflow.',
      en: 'A skill catalog for Claude Code, Codex and the Vercel Skills CLI, featuring the git-workflow plugin.',
    },
  },
  {
    name: 'rsgit',
    url: 'https://github.com/whoisclebs/rsgit',
    language: 'Rust',
    description: {
      'pt-BR': 'Navegador web para consultar arquivos e histórico de repositórios Git em modo de leitura.',
      en: 'A read-only web interface for browsing files and commit history in Git repositories.',
    },
  },
  {
    name: 'gamesmith',
    url: 'https://github.com/whoisclebs/gamesmith',
    language: 'Python',
    description: {
      'pt-BR': 'Skills para criar, testar e publicar jogos com Godot, Roblox, Unity, Blender e ferramentas web.',
      en: 'Skills for building, testing and shipping games with Godot, Roblox, Unity, Blender and web tools.',
    },
  },
  {
    name: 'crewtui',
    url: 'https://github.com/whoisclebs/crewtui',
    language: 'Rust',
    description: {
      'pt-BR': 'Framework de interfaces de terminal em Rust com estado, mensagens e renderização em buffer.',
      en: 'A Rust framework for terminal interfaces with state management, messages and buffered rendering.',
    },
  },
  {
    name: 'heimdall-lint',
    url: 'https://github.com/whoisclebs/heimdall-lint',
    language: 'Go',
    description: {
      'pt-BR': 'Valida arquivos de ambiente contra contratos declarativos antes de iniciar os contêineres.',
      en: 'Checks environment files against declarative contracts before containers start.',
    },
  },
  {
    name: 'crewcode',
    url: 'https://github.com/whoisclebs/crewcode',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Agente de programação para o terminal, derivado do OpenCode e voltado ao uso local.',
      en: 'A terminal coding agent forked from OpenCode and designed for local use.',
    },
  },
  {
    name: 'json',
    url: 'https://github.com/pacolang/json',
    language: 'Paco',
    description: {
      'pt-BR': 'Biblioteca do ecossistema Paco para ler e escrever JSON, com indicação da linha e coluna de erros.',
      en: 'A Paco library for reading and writing JSON that reports errors by line and column.',
    },
  },
  {
    name: 'arch3-diagram',
    url: 'https://github.com/whoisclebs/arch3-diagram',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Editor de diagramas de arquitetura que combina o modelo C4 com PlantUML.',
      en: 'An architecture diagram editor that combines the C4 model with PlantUML.',
    },
  },
  {
    name: 'cep-api',
    url: 'https://github.com/whoisclebs/cep-api',
    language: 'Go',
    description: {
      'pt-BR': 'API de consulta de CEPs brasileiros feita com Golpher e SQLite.',
      en: 'An API for looking up Brazilian postal codes (CEPs), built with Golpher and SQLite.',
    },
  },
  {
    name: 'struzi2d',
    url: 'https://github.com/whoisclebs/struzi2d',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Motor de jogos 2D experimental com módulos em TypeScript e renderização via PixiJS.',
      en: 'An experimental 2D game engine with TypeScript modules and PixiJS rendering.',
    },
  },
  {
    name: 'dicom.lens',
    url: 'https://github.com/whoisclebs/dicom.lens',
    language: 'JavaScript',
    description: {
      'pt-BR': 'Aplicação de análise de imagens DICOM com aprendizado de máquina para pesquisa em oncologia.',
      en: 'An application that uses machine learning to analyze DICOM images for oncology research.',
    },
  },
  {
    name: 'tuxedo',
    url: 'https://github.com/whoisclebs/tuxedo',
    language: 'Go',
    description: {
      'pt-BR': 'Cliente HTTP que encadeia operações de requisição e decodifica respostas em JSON ou XML.',
      en: 'An HTTP client that chains request operations and decodes JSON or XML responses.',
    },
  },
  {
    name: 'depenspect',
    url: 'https://github.com/whoisclebs/depenspect',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Ferramenta de inspeção e análise de dependências de pacotes npm.',
      en: 'A tool for inspecting and analyzing npm package dependencies.',
    },
  },
  {
    name: 'sentinel',
    url: 'https://github.com/whoisclebs/sentinel',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Protótipo para conferir se as notas de uma versão cobrem mudanças em vários repositórios.',
      en: 'A prototype that checks whether release notes cover changes across multiple repositories.',
    },
  },
  {
    name: 'openspec-governance',
    url: 'https://github.com/whoisclebs/openspec-governance',
    language: 'TypeScript',
    description: {
      'pt-BR': 'Plugin para acompanhar tarefas, controlar edições e registrar o histórico de execução do OpenSpec no Claude Code.',
      en: 'A Claude Code plugin that tracks tasks, controls edits and records OpenSpec runs.',
    },
  },
]
