<!--
  O terminal da home num diálogo. A moldura (título, atalhos em botão) já está na página; o interpretador
  (`$lib/eggs/terminal/Terminal.svelte`) só é baixado quando alguém abre.
-->
<script lang="ts">
  import { onNavigate } from '$app/navigation'
  import { tick, type Component } from 'svelte'
  import Icon from '$lib/components/Icon.svelte'
  import { eggs } from '$lib/eggs/state.svelte'
  import type { TerminalCatalog } from '$lib/eggs/terminal/catalog'
  import { getMessages } from '$lib/i18n'
  import { lightDismiss } from '$lib/motion'
  import { navItems } from '$lib/routing/nav'

  let { catalog }: { catalog: TerminalCatalog } = $props()

  const t = $derived(getMessages(catalog.locale))
  const places = $derived(navItems(catalog.locale).slice(1))

  let dialog: HTMLDialogElement
  let Terminal = $state<Component<{ catalog: TerminalCatalog; onclose?: () => void }, { focus(): void }>>()
  let terminal = $state<{ focus(): void }>()

  export async function open() {
    if (dialog.open) return
    dialog.showModal()
    Terminal ??= (await import('$lib/eggs/terminal/Terminal.svelte')).default
    await tick()
    if (dialog.open) terminal?.focus()
  }

  onNavigate(() => dialog.close())

  function onKey(event: KeyboardEvent) {
    if (event.key !== '/' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || eggs.keysCaptured) return
    if (event.defaultPrevented || document.querySelector('dialog[open]')) return
    if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]')) return
    event.preventDefault()
    void open()
  }
</script>

<svelte:window onkeydown={onKey} />

<dialog bind:this={dialog} id="terminal" class="console on-dark" aria-labelledby="console-title" {@attach lightDismiss}>
  <div class="console__top">
    <h2 id="console-title"><Icon name="terminal" /> {t.desk.title}</h2>
    <button type="button" class="icon-button" aria-label={t.desk.close} onclick={() => dialog.close()}><Icon name="close" /></button>
  </div>
  <div class="console__body">
    <p>{t.desk.hint}</p>
    <ul class="places">
      {#each places as place (place.href)}<li><a href={place.href}>{place.label}</a></li>{/each}
    </ul>
    <div class="console__screen">
      {#if Terminal}<Terminal bind:this={terminal} {catalog} onclose={() => dialog.close()} />{/if}
    </div>
  </div>
</dialog>

<style>
  .console {
    width: min(93%, 42rem);
    max-height: 92dvh;
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 2px solid var(--p-black);
    border-radius: 1.1rem;
    background: var(--p-black);
    box-shadow: 0 0.6rem 0 #19182452;
  }

  :global([data-theme='dark']) .console {
    border-color: var(--p-cream);
  }

  .console[open] {
    animation: rise 0.22s ease-out both;
  }

  @keyframes rise {
    from {
      opacity: 0.01;
      transform: translateY(18px);
    }
  }

  .console::backdrop {
    background: #20191387;
    backdrop-filter: blur(3px);
  }

  .console__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.3rem 0.65rem 0.3rem 1.5rem;
    background: var(--p-gold);
    color: var(--p-black);
  }

  .console__top button:hover {
    color: var(--p-black);
  }

  .console__top button:focus-visible {
    outline-color: var(--p-black);
    outline-offset: -4px;
  }

  h2 {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    font-family: var(--font-mono);
    font-size: 1rem;
    font-weight: 700;
    letter-spacing: 0;
  }

  .console__body {
    font-family: var(--font-mono);
  }

  .console__body > p {
    padding: 1.3rem 1.5rem 0;
  }

  .places {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin: 1rem 1.5rem 0;
    padding: 0;
    list-style: none;
  }

  .places a {
    display: inline-flex;
    align-items: center;
    min-height: 2.5rem;
    padding: 0 0.75rem;
    border: 1px solid #fff9ed42;
    border-radius: 0.55rem;
    background: #fff9ed16;
  }

  @media (hover: hover) and (pointer: fine) {
    .places a:hover {
      background: var(--p-gold);
      color: var(--p-black);
    }
  }

  .console__screen {
    height: min(24rem, 48dvh);
    margin-block-start: 1.1rem;
    border-block-start: 1px solid #ffffff48;
  }

  @media (prefers-reduced-motion: reduce) {
    .console[open] {
      animation: none;
    }
  }
</style>
