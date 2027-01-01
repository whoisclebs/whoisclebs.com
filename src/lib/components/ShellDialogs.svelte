<!--
  Menu (gaveta à direita, aberta pelo cabeçalho no celular e pelo botão flutuante depois da primeira dobra) e o
  diálogo de contato. Os dois são <dialog> modais: foco preso, Esc e volta do foco são do navegador.
-->
<script lang="ts">
  import { onNavigate } from '$app/navigation'
  import { contactEmail, mainProfiles } from '#lib/content/identity.ts'
  import { skillsUrl } from '#lib/content/showcase.ts'
  import { getMessages, type Locale } from '#lib/i18n/index.ts'
  import { lightDismiss, magnet } from '#lib/motion.ts'
  import { githubHref, navItems } from '#lib/routing/nav.ts'
  import CopyButton from './CopyButton.svelte'
  import Icon from './Icon.svelte'
  import SiteNav from './SiteNav.svelte'
  import { shell } from './shell.svelte'

  let { locale, currentPath, skills = false }: { locale: Locale; currentPath: string; skills?: boolean } = $props()

  const t = $derived(getMessages(locale))

  let menu: HTMLDialogElement
  let contact: HTMLDialogElement
  let scrollY = $state(0)
  let innerHeight = $state(0)
  const quick = $derived(innerHeight > 0 && scrollY >= Math.min(innerHeight * 0.6, 480))

  // Só pedidos feitos com a moldura montada abrem alguma coisa.
  const before = { menu: shell.menu, contact: shell.contact }

  $effect(() => {
    if (shell.menu !== before.menu && !menu.open) menu.showModal()
  })
  $effect(() => {
    if (shell.contact === before.contact) return
    menu.close()
    if (!contact.open) contact.showModal()
  })

  onNavigate(() => {
    menu.close()
    contact.close()
  })
</script>

<svelte:window bind:scrollY bind:innerHeight />

{#if quick}
  <button type="button" class="quick" aria-label={t['nav.openMenu']} aria-haspopup="dialog" onclick={() => (shell.menu += 1)} {@attach magnet()}><Icon name="menu" /></button>
{/if}

<dialog bind:this={menu} class="menu on-dark" aria-label="Menu" {@attach lightDismiss}>
  <button type="button" class="icon-button menu__close" aria-label={t['nav.closeMenu']} onclick={() => menu.close()}><Icon name="close" /></button>
  <p class="menu__label">Menu</p>
  <nav class="menu__nav" aria-label={t['nav.primaryMobile']}><SiteNav items={navItems(locale, skills)} currentPath={skills ? skillsUrl(locale) : currentPath} big /></nav>
  <a class="menu__github" href={githubHref} rel="noopener noreferrer me"><Icon name="github" />GitHub</a>
  <a class="menu__mail" href="mailto:{contactEmail}">{contactEmail}</a>
</dialog>

<dialog bind:this={contact} class="contact" aria-labelledby="contact-title" {@attach lightDismiss}>
  <button type="button" class="icon-button contact__close" aria-label={t['dialog.close']} onclick={() => contact.close()}><Icon name="close" /></button>
  <img class="art-ink" src={skills ? '/shell/mensagem.svg' : '/art/mensagem.svg'} width="112" height="94" alt="" loading="lazy" />
  <h2 id="contact-title">{t['dialog.contactTitle']}</h2>
  <p>{t['dialog.contactText']}</p>
  <div class="contact__address"><a href="mailto:{contactEmail}">{contactEmail}</a><CopyButton value={contactEmail} {locale} /></div>
  <div class="contact__social">
    {#each mainProfiles as link (link.href)}
      <a href={link.href} rel="noopener noreferrer me"><Icon name={link.label === 'GitHub' ? 'github' : 'linkedin'} />{link.label}</a>
    {/each}
  </div>
</dialog>

<style>
  .quick {
    --icon: 42%;

    position: fixed;
    inset: clamp(1rem, 2.6vw, 3rem) clamp(1rem, 2.6vw, 3rem) auto auto;
    z-index: 10;
    display: grid;
    place-items: center;
    width: clamp(3.3rem, 5.3vw, 5rem);
    aspect-ratio: 1;
    padding: 0;
    border: 1px solid #fff9ed60;
    border-radius: 50%;
    background: var(--p-black);
    color: var(--p-cream);
    cursor: pointer;
    animation: appear 0.34s cubic-bezier(0.18, 0.67, 0.2, 1.25) both;
    transition:
      translate 0.34s cubic-bezier(0.15, 0.77, 0.23, 1.15),
      background-color 0.2s;
  }

  @keyframes appear {
    from {
      scale: 0.2;
      opacity: 0;
    }
  }

  :global(html:has(dialog[open])) {
    overflow: hidden;
  }

  dialog::backdrop {
    background: #20191387;
    backdrop-filter: blur(3px);
  }

  .menu {
    inset: 0 0 0 auto;
    width: min(100%, 35rem);
    max-width: none;
    height: 100%;
    max-height: 100%;
    margin: 0;
    padding: clamp(3rem, 12vh, 9rem) clamp(2rem, 6vw, 6rem) 3rem;
    border: 0;
    background: var(--color-bg);
    overscroll-behavior: contain;
  }

  .menu[open] {
    animation: slide-in 0.47s cubic-bezier(0.22, 0.85, 0.2, 1);
  }

  @keyframes slide-in {
    from {
      transform: translateX(100%);
      border-radius: 50% 0 0 50%;
    }
  }

  .menu__close {
    position: absolute;
    inset: clamp(1rem, 2.6vw, 3rem) clamp(1rem, 2.6vw, 3rem) auto auto;
    width: 3.25rem;
    height: 3.25rem;
    background: #ffffff17;
  }

  .menu__label {
    font-family: var(--font-mono);
    font-size: var(--step--2);
    color: var(--color-text-faint);
  }

  .menu__nav {
    margin-block: 1.5rem;
    padding-block: 1rem;
    border-block: 1px solid #ffffff3b;
    font-size: clamp(2rem, min(9.2vw, 7.4vh), 3.8rem);
    font-weight: 490;
    letter-spacing: -0.048em;
  }

  .menu__github,
  .menu__mail {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    width: max-content;
    min-height: 44px;
  }

  .contact {
    width: min(92%, 28rem);
    margin: auto;
    padding: 2rem;
    border: 2px solid var(--color-edge);
    border-radius: 1.5rem;
    background: var(--color-bg);
    box-shadow: 4px 5px 0 var(--color-edge);
  }

  .contact[open] {
    animation: rise 0.22s ease-out both;
  }

  @keyframes rise {
    from {
      opacity: 0.01;
      transform: translateY(18px);
    }
  }

  .contact img {
    height: auto;
    margin-block-end: 0.65rem;
  }

  .contact h2 {
    font-size: 2rem;
  }

  .contact p {
    margin-block-start: 0.8rem;
    font-size: 1.12rem;
    color: var(--color-text-body);
  }

  .contact__close {
    position: absolute;
    inset: 1rem 1rem auto auto;
  }

  .contact__address {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.7rem;
    margin-block-start: 1.4rem;
    padding: 0.3rem 0.5rem 0.3rem 1rem;
    border: 1.6px solid var(--color-edge);
    border-radius: 0.85rem;
    background: var(--color-surface);
    font-weight: 700;
    overflow-wrap: anywhere;
  }

  .contact__social {
    display: flex;
    gap: 1.5rem;
    margin-block-start: 0.9rem;
    font-weight: 700;
  }

  .contact__social a {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    min-height: 44px;
  }

  @media (hover: hover) and (pointer: fine) {
    .quick:hover,
    .menu__close:hover {
      background: var(--p-gold);
      color: var(--p-black);
    }

    .menu__github:hover,
    .menu__mail:hover {
      text-decoration: underline;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .quick,
    .menu[open],
    .contact[open] {
      animation: none;
    }
  }
</style>
