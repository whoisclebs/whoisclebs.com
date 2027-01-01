<script lang="ts">
  import { buildInfo } from '#lib/build-info.ts'
  import { contactEmail, mainProfiles } from '#lib/content/identity.ts'
  import { say } from '#lib/eggs/state.svelte.ts'
  import { getMessages, type Locale } from '#lib/i18n/index.ts'
  import { siteHref } from '#lib/routing/nav.ts'
  import { pagePath, pagePathOrDefault, type PageKey } from '#lib/routing/paths.ts'
  import Clock from './Clock.svelte'
  import CopyButton from './CopyButton.svelte'
  import Icon from './Icon.svelte'
  import Wordmark from './Wordmark.svelte'
  import { shell } from './shell.svelte'

  /** `skills`: o mesmo rodapé no site das skills, sem a versão (o commit é deste site) e com os links completos. */
  let { locale, home = false, skills = false }: { locale: Locale; home?: boolean; skills?: boolean } = $props()

  const t = $derived(getMessages(locale))
  const c = $derived(t.closing)
  const build = $derived(skills ? null : buildInfo())

  // Notas e Contato só existem em pt-BR: no inglês, o link vai para a página em português, marcado (o contato
  // vira o e-mail).
  const more = $derived(
    (
      [
        ['notes', t['nav.notes']],
        ['books', t['nav.books']],
        ['hobbies', t['nav.hobbies']],
      ] as const satisfies readonly (readonly [PageKey, string])[]
    ).map(([key, label]) => ({ href: siteHref(pagePathOrDefault(key, locale), skills), label, fallback: !pagePath(key, locale) })),
  )
  const contactHref = $derived(siteHref(pagePath('contact', locale) ?? `mailto:${contactEmail}`, skills))
  const feed = $derived(siteHref(locale === 'en' ? '/rss/blog-en.xml' : '/rss/blog.xml', skills))
  const legal = $derived([
    { href: siteHref(pagePathOrDefault('privacy', locale), skills), label: t['footer.privacy'] },
    { href: siteHref(pagePathOrDefault('terms', locale), skills), label: t['footer.terms'] },
  ])
  // Só os dois perfis principais; os outros estão na página de contato.

  // Easter egg: cinco toques seguidos na marca do rodapé.
  let taps = 0
  function tap() {
    taps += 1
    if (taps < 5) return
    taps = 0
    say(t.eggs.toast.taps)
  }
</script>

<!-- Na home o rodapé continua a faixa preta de contato; nas outras páginas fica no papel. -->
<footer class={['site-footer', { 'on-dark': home }]}>
  <div class="page">
    <div class="top">
      <div class="who">
        <button type="button" class="mark" aria-label="whoisclebs.com" onclick={tap}><Wordmark /></button>
        <p>{c.colophon} {t['footer.madeWith']}</p>
      </div>
      <nav aria-label={t['nav.secondary']}>
        <ul class="more">
          {#each more as item (item.href)}
            <li>
              <a href={item.href} hreflang={item.fallback ? 'pt-BR' : undefined}>{item.label}</a>{#if item.fallback}<span class="fallback"> {c.ptOnly}</span>{/if}
            </li>
          {/each}
          <li><a href={contactHref}>{t['nav.contact']}</a></li>
          <li><a href={feed} type="application/rss+xml">{t['footer.rss']}</a></li>
          <!-- /resume.json: JSON Resume gerado do conteúdo (src/lib/server/publishing/resume.ts). -->
          <li><a href={siteHref('/resume.json', skills)} type="application/json">{c.resume}</a></li>
        </ul>
        <ul class="legal">
          {#each legal as item (item.href)}<li><a href={item.href}>{item.label}</a></li>{/each}
          {#each mainProfiles as link (link.href)}
            <li><a href={link.href} rel="noopener noreferrer me">{link.label}</a></li>
          {/each}
        </ul>
      </nav>
    </div>
    <div class="info">
      {#if build}
        <div>
          <small>{t['footer.version']}</small>
          <div class="info__value"><a href={build.url} rel="noopener noreferrer">{build.short}</a><CopyButton value={build.sha} {locale} label={t['footer.copyHash']} /></div>
        </div>
      {/if}
      <div>
        <small>{t['footer.localTime']}</small>
        <div class="info__value"><Clock /> <span aria-hidden="true">UTC−3</span></div>
      </div>
      {#if home}
        <button type="button" class="replay" onclick={() => (shell.welcome += 1)}><Icon name="globe" />{t['footer.hello']}</button>
      {/if}
    </div>
  </div>
</footer>

<style>
  .site-footer {
    border-block-start: var(--border-hairline) solid var(--color-rule);
    background: var(--color-bg);
    color: var(--color-text);
    font-size: 1rem;
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.2rem 3rem;
    padding-block: 2rem 1.6rem;
  }

  .who {
    display: grid;
    gap: 0.5rem;
    font-size: 0.94rem;
    color: var(--color-text-faint);
  }

  /* A marca é um botão sem cara de botão: cinco toques seguidos respondem (easter egg). */
  .mark {
    width: 9.6rem;
    padding: 0;
    border: 0;
    background: none;
    cursor: default;
    -webkit-tap-highlight-color: transparent;
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
    font-weight: 700;
  }

  .legal {
    font-size: 0.94rem;
    font-weight: 550;
  }

  li a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
  }

  .legal a,
  .fallback {
    color: var(--color-text-faint);
  }

  .fallback {
    font-size: var(--step--2);
    font-weight: 500;
  }

  .info {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.7rem 3rem;
    padding-block: 1.4rem 1.8rem;
    border-block-start: var(--border-hairline) solid var(--color-rule);
  }

  small {
    display: block;
    font-family: var(--font-mono);
    font-size: var(--step--2);
    color: var(--color-text-faint);
  }

  .info__value {
    --icon: 1rem;

    display: flex;
    align-items: center;
    gap: 0.4rem;
    min-height: 2.75rem;
    font-family: var(--font-mono);
    font-size: 0.92rem;
    white-space: nowrap;
  }

  .replay {
    display: inline-flex;
    align-items: center;
    gap: 0.68rem;
    min-height: 2.75rem;
    margin-inline-start: auto;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 660;
    cursor: pointer;
  }

  .replay :global(svg) {
    transition: rotate 0.46s;
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: var(--color-link-hover);
      text-decoration: underline;
      text-decoration-color: var(--color-underline);
    }

    .replay:hover {
      color: var(--color-link-hover);
    }

    .replay:hover :global(svg) {
      rotate: 110deg;
    }
  }

  @media (max-width: 760px) {
    .info {
      gap: 0.4rem 1.6rem;
      justify-content: space-between;
    }

    .replay {
      margin-inline-start: 0;
    }
  }
</style>
