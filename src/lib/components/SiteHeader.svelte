<script lang="ts">
  import { contactEmail } from '#lib/content/identity.ts'
  import { skillsUrl } from '#lib/content/showcase.ts'
  import { getMessages, locales, type Locale } from '#lib/i18n/index.ts'
  import { magnet } from '#lib/motion.ts'
  import { githubHref, navItems, siteHref } from '#lib/routing/nav.ts'
  import { pagePath, pages, type Alternates } from '#lib/routing/paths.ts'
  import { theme, toggleTheme } from '#lib/theme.svelte.ts'
  import Icon from './Icon.svelte'
  import SiteNav from './SiteNav.svelte'
  import Wordmark from './Wordmark.svelte'
  import { openContact, shell } from './shell.svelte'

  /** `skills`: a mesma barra no site das skills, com o letreiro dele e os links deste site completos. */
  let { locale, currentPath, alternates, skills = false }: { locale: Locale; currentPath: string; alternates?: Alternates; skills?: boolean } = $props()

  const t = $derived(getMessages(locale))
  const items = $derived(navItems(locale, skills))

  /** Seletor de idioma por link: a página equivalente quando há tradução; senão, a home do idioma. */
  const languages = $derived(
    locales.map((code) => ({
      code,
      name: code === 'en' ? t['language.en'] : t['language.pt'],
      href: code === locale ? currentPath : (alternates?.[code] ?? pages.home[code]),
      current: code === locale,
    })),
  )
  const contactHref = $derived(siteHref(pagePath('contact', locale) ?? `mailto:${contactEmail}`, skills))

  let language: HTMLDetailsElement

  function closeLanguage(event: Event) {
    if (!language.open) return
    if (event instanceof KeyboardEvent) {
      if (event.key !== 'Escape') return
      language.querySelector('summary')?.focus()
    } else if (event.target instanceof Node && language.contains(event.target)) return
    language.open = false
  }
</script>

<svelte:document onclick={closeLanguage} onkeydown={closeLanguage} />

<a class="skip-link" href="#conteudo">{t['nav.skip']}</a>
<header class={['site-header', { 'site-header--skills': skills }]}>
  <div class="page site-header__inner">
    <a class="brand" href={pages.home[locale]} aria-label={skills ? 'whoisclebs / skills' : 'whoisclebs'}><Wordmark {skills} /></a>

    <nav class="site-nav" aria-label={t['nav.primary']}><SiteNav {items} currentPath={skills ? skillsUrl(locale) : currentPath} /></nav>

    <div class="tools">
      <details class="lang" bind:this={language}>
        <summary aria-label="{t['language.label']}: {locale === 'en' ? 'EN' : 'PT'}"><span class="lang__globe"><Icon name="globe" /></span>{locale === 'en' ? 'EN' : 'PT'}<span class="lang__caret"><Icon name="down" /></span></summary>
        <ul>
          {#each languages as item (item.code)}
            <li>
              <a href={item.href} hreflang={item.code} lang={item.code} aria-current={item.current ? 'true' : undefined} data-sveltekit-reload>
                {item.name}{#if item.current}<Icon name="check" />{/if}
              </a>
            </li>
          {/each}
        </ul>
      </details>
      <!-- Com JS o tema troca na hora; sem JS o botão não faria nada e some (styles). -->
      <button type="button" class="icon-button theme" aria-label={t['theme.dark']} aria-pressed={theme.current === 'dark'} title={t['theme.switch']} onclick={toggleTheme}>
        <span class="theme__moon"><Icon name="moon" /></span><span class="theme__sun"><Icon name="sun" /></span>
      </button>
      <a class="icon-button github" href={githubHref} rel="noopener noreferrer me" aria-label="GitHub" title="GitHub"><Icon name="github" /></a>
      <a class="button contact" href={contactHref} onclick={openContact} {@attach magnet()}><Icon name="mail" /><span>{t['nav.contact']}</span></a>
      <button type="button" class="icon-button menu-toggle" aria-label={t['nav.openMenu']} aria-haspopup="dialog" onclick={() => (shell.menu += 1)}><Icon name="menu" /></button>
    </div>
  </div>
</header>

<style>
  .skip-link {
    position: fixed;
    inset: 1rem auto auto 1rem;
    z-index: 60;
    padding: 0.5rem 1rem;
    border: var(--border-ink) solid var(--p-black);
    border-radius: var(--radius-control);
    background: var(--p-gold);
    color: var(--p-black);
    font-weight: 700;
    transform: translateY(-250%);
  }

  .skip-link:focus-visible {
    color: var(--p-black);
    transform: none;
  }

  .site-header {
    position: relative;
    z-index: 6;
    border-block-end: var(--border-hairline) solid var(--color-rule);
  }

  .site-header__inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.2rem;
    min-height: calc(var(--header-h) - 1px);
  }

  .brand {
    --brand: clamp(10.8rem, 13.4vw, 12.3rem);

    flex: none;
    width: var(--brand);
    padding-block: 0.4rem;
  }

  /*
   * "whoisclebs / skills" é 1,42 vez mais largo: as letras ficam do mesmo tamanho. A margem desconta a sobra,
   * para o menu não sair do lugar quando se passa de um site para o outro.
   */
  .site-header--skills .brand {
    --brand-skills: clamp(15.35rem, 19.05vw, 17.5rem);

    width: var(--brand-skills);
    margin-inline-end: calc(var(--brand) - var(--brand-skills));
  }

  .site-nav {
    --nav-gap: clamp(1.1rem, 2.25vw, 2.4rem);

    font-size: 1.04rem;
    font-weight: 690;
    letter-spacing: -0.015em;
  }

  .tools {
    display: flex;
    align-items: center;
    gap: 0.8rem;
  }

  .lang {
    position: relative;
  }

  .lang summary {
    display: flex;
    align-items: center;
    gap: 0.34rem;
    min-height: 44px;
    font-weight: 750;
    list-style: none;
    cursor: pointer;
  }

  .lang summary::-webkit-details-marker {
    display: none;
  }

  .lang__caret {
    --icon: 0.91rem;

    display: grid;
  }

  .lang__globe {
    display: grid;
  }

  .lang[open] .lang__caret {
    transform: rotate(180deg);
  }

  .lang ul {
    position: absolute;
    inset: 100% -1rem auto auto;
    z-index: 10;
    min-width: 10rem;
    margin: 0;
    padding: 0.38rem;
    border: 1.7px solid var(--color-edge);
    border-radius: 14px;
    background: var(--color-surface);
    box-shadow: var(--shadow-hard);
    list-style: none;
  }

  .lang li a {
    --icon: 1rem;

    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 44px;
    padding: 0 0.65rem;
    border-radius: 8px;
    font-weight: 600;
  }

  .theme {
    --icon: 1.4rem;
  }

  .theme span {
    display: grid;
  }

  .theme__sun,
  :global([data-theme='dark']) .theme__moon {
    display: none !important;
  }

  :global([data-theme='dark']) .theme__sun {
    display: grid !important;
  }

  .github {
    --icon: 1.4rem;
  }

  .contact {
    min-height: 2.75rem;
    padding: 0 1.23rem;
    border-radius: 2rem;
    border-color: var(--color-text);
    background: var(--color-text);
    color: var(--color-bg);
    font-size: 1rem;
    gap: 0.55rem;
  }

  @media (hover: hover) and (pointer: fine) {
    .lang li a:hover {
      background: var(--color-band);
      color: var(--color-text);
    }

    .contact:hover {
      border-color: var(--p-black);
      background: var(--p-gold);
      color: var(--p-black);
    }
  }

  .menu-toggle {
    display: none;
  }

  @media (min-width: 991px) and (max-width: 1240px) {
    .site-nav {
      --nav-gap: 1rem;
    }

    .tools {
      gap: 0.45rem;
    }

    .contact {
      padding-inline: 0.9rem;
    }
  }

  @media (min-width: 991px) and (max-width: 1140px) {
    .site-header--skills .brand {
      --brand-skills: 12rem;
    }
  }

  @media (max-width: 990px) {
    .site-header--skills .brand {
      margin-inline-end: 0;
    }
  }

  @media (max-width: 990px) and (scripting: enabled) {
    .site-nav {
      display: none;
    }

    .menu-toggle {
      display: inline-flex;
      margin-inline-end: -0.6rem;
    }
  }

  @media (scripting: none) {
    .theme {
      display: none;
    }

    .site-header__inner {
      flex-wrap: wrap;
      padding-block: 0.6rem;
    }
  }

  @media (max-width: 760px) {
    .brand {
      width: clamp(8rem, 41vw, 10rem);
    }

    .site-header--skills .brand {
      width: clamp(7.8rem, calc(100vw - 2 * var(--page-gutter) - 10rem), 14.2rem);
    }

    .tools {
      gap: 0.1rem;
    }
  }

  @media (max-width: 600px) {
    .lang__globe {
      display: none;
    }

    .contact {
      width: 2.5rem;
      min-height: 2.5rem;
      margin-inline: 0.2rem;
      padding: 0;
    }

    .contact span {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }

  /* O letreiro das skills é maior: no celular o contato fica só na gaveta. */
  @media (max-width: 600px) and (scripting: enabled) {
    .site-header--skills .contact {
      display: none;
    }
  }

  /* No celular o GitHub fica na gaveta. */
  @media (max-width: 600px) and (scripting: enabled) {
    .github {
      display: none;
    }
  }

  @media (max-width: 371px) and (scripting: enabled) {
    .contact {
      display: none;
    }
  }
</style>
