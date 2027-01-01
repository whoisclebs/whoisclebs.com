<!--
  O terminal da home num diálogo com a cara do computador da ilustração: gabinete amarelo, vidro escuro e, embaixo,
  teclas que rodam um comando pronto. Aberto pela tela do desenho, ele cresce a partir dela. O gabinete já está na
  página; o interpretador (`#lib/eggs/terminal/Terminal.svelte`) só é baixado quando alguém abre.
-->
<script lang="ts">
  import { onNavigate } from '$app/navigation'
  import { tick, type Component, type Snippet } from 'svelte'
  import Icon from '#lib/components/Icon.svelte'
  import { SYMBOL_DOT, SYMBOL_PATH, SYMBOL_TRANSFORM } from '#lib/brand/symbol.ts'
  import { eggs } from '#lib/eggs/state.svelte.ts'
  import type { TerminalCatalog } from '#lib/eggs/terminal/catalog.ts'
  import { getMessages } from '#lib/i18n/index.ts'
  import { lightDismiss } from '#lib/motion.ts'

  let { catalog }: { catalog: TerminalCatalog } = $props()

  type Handle = { focus(): void; execute(command: string): void }

  const t = $derived(getMessages(catalog.locale))

  let dialog: HTMLDialogElement
  let Terminal = $state<Component<{ catalog: TerminalCatalog; onclose?: () => void; intro?: Snippet }, Handle>>()
  let terminal = $state<Handle>()

  /** No toque o foco abriria o teclado por cima da tela; as teclas do gabinete já dão o que fazer. */
  const focusLine = () => {
    if (matchMedia('(pointer: fine)').matches) terminal?.focus()
  }

  export async function open(from?: Element) {
    if (dialog.open) return
    dialog.showModal()
    if (from) grow(from.getBoundingClientRect())
    Terminal ??= (await import('#lib/eggs/terminal/Terminal.svelte')).default
    await tick()
    if (dialog.open) focusLine()
  }

  function grow(start: DOMRect) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const end = dialog.getBoundingClientRect()
    const x = start.left + start.width / 2 - (end.left + end.width / 2)
    const y = start.top + start.height / 2 - (end.top + end.height / 2)
    dialog.animate([{ transform: `translate(${x}px, ${y}px) scale(${start.width / end.width}, ${start.height / end.height})` }, { transform: 'none' }], {
      duration: 340,
      easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    })
  }

  function press(command: string) {
    terminal?.execute(command)
    if (dialog.open) focusLine()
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

{#snippet intro()}
  <div class="intro">
    <svg viewBox="20 0 224 256" aria-hidden="true"><g transform={SYMBOL_TRANSFORM}><path fill="currentColor" fill-rule="evenodd" d={SYMBOL_PATH} /><path class="intro__dot" d={SYMBOL_DOT} /></g></svg>
    <dl>
      {#each catalog.now.items as item (item.label)}<div><dt>{item.label}</dt> <dd>{item.text}</dd></div>{/each}
    </dl>
    <p>{t.desk.hint}</p>
  </div>
{/snippet}

<dialog bind:this={dialog} id="terminal" class="computer" aria-labelledby="computer-title" {@attach lightDismiss}>
  <div class="computer__top">
    <h2 id="computer-title">{t.desk.title}</h2>
    <button type="button" class="power" aria-label={t.desk.close} onclick={() => dialog.close()}><Icon name="close" /></button>
  </div>
  <div class="glass on-dark">
    {#if Terminal}<Terminal bind:this={terminal} {catalog} {intro} onclose={() => dialog.close()} />{/if}
  </div>
  <ul class="keys" aria-label={t.desk.keysLabel}>
    {#each t.desk.keys as command (command)}<li><button type="button" class="key" onclick={() => press(command)}>{command}</button></li>{/each}
  </ul>
</dialog>

<style>
  .computer {
    --ink: var(--p-black);

    width: min(94%, 50rem);
    max-height: 94dvh;
    margin: auto;
    padding: 0 clamp(0.75rem, 2.4vw, 1.6rem) clamp(0.9rem, 2vw, 1.4rem);
    overflow: auto;
    border: 3px solid var(--ink);
    border-radius: clamp(1.2rem, 3vw, 2rem);
    background-color: var(--p-gold);
    color: var(--ink);
    box-shadow: 0 0.7rem 0 var(--ink);
    font-family: var(--font-mono);
  }

  /* A retícula do desenho, só no canto de sombra do gabinete. */
  .computer::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    background: radial-gradient(circle, var(--ink) 1.25px, transparent 1.6px) 0 0 / 7px 7px;
    mask: linear-gradient(35deg, #000 0, transparent 34%);
    pointer-events: none;
  }

  :global([data-theme='dark']) .computer {
    box-shadow:
      0 0 0 2px var(--p-cream),
      0 0.7rem 0 2px var(--ink);
  }

  .computer::backdrop {
    background: #20191399;
  }

  .computer__top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.7rem 0.2rem 0.95rem;
  }

  h2 {
    font-family: var(--font-mono);
    font-size: 1rem;
    font-weight: 700;
    letter-spacing: 0;
  }

  /* O botão vermelho do computador desliga. */
  .power {
    --icon: 1.15rem;

    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 2.5px solid var(--ink);
    border-radius: 0.6rem;
    background: var(--p-orange);
    color: var(--ink);
    cursor: pointer;
  }

  .glass {
    height: min(24rem, 54dvh);
    overflow: hidden;
    border-radius: clamp(0.9rem, 2.2vw, 1.4rem);
    outline: 3px solid var(--ink);
    outline-offset: 5px;
    background: var(--p-black);
    color: var(--p-cream);
  }

  .keys {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin: 1.4rem 0 0;
    padding: 0 0.2rem 0.3rem;
    list-style: none;
  }

  .key {
    min-height: 2.75rem;
    padding: 0 0.95rem;
    border: 2px solid var(--ink);
    border-radius: 0.55rem;
    background: var(--p-cream);
    color: var(--ink);
    box-shadow: 0 4px 0 var(--ink);
    font: 600 0.9rem var(--font-mono);
    cursor: pointer;
  }

  li:last-child .key {
    background: var(--p-orange);
  }

  .key:active {
    transform: translateY(3px);
    box-shadow: 0 1px 0 var(--ink);
  }

  .key:focus-visible,
  .power:focus-visible {
    outline: 3px solid var(--ink);
    outline-offset: 3px;
  }

  @media (hover: hover) and (pointer: fine) {
    .key:hover {
      transform: translateY(1px);
      box-shadow: 0 3px 0 var(--ink);
    }
  }

  .intro {
    display: grid;
    grid-template-columns: 5.6rem minmax(0, 1fr);
    gap: 0.4rem 1.6rem;
    align-items: center;
    padding-block-end: 1.2rem;
  }

  .intro svg {
    width: 100%;
  }

  .intro__dot {
    fill: var(--p-orange);
  }

  .intro dl {
    margin: 0;
  }

  .intro dl div {
    display: grid;
    grid-template-columns: 12ch minmax(0, 1fr);
  }

  .intro dt {
    color: var(--p-gold);
  }

  .intro dd {
    margin: 0;
  }

  .intro p {
    grid-column: 1 / -1;
    margin-block-start: 0.7rem;
    color: var(--color-text-faint);
  }

  @media (max-width: 640px) {
    .computer {
      margin-block-start: 1rem;
    }

    .keys {
      gap: 0.6rem 0.45rem;
    }

    .key {
      padding-inline: 0.7rem;
      font-size: 0.85rem;
    }

    .intro {
      grid-template-columns: 1fr;
    }

    .intro svg {
      width: 4rem;
    }

    .intro dl div {
      grid-template-columns: 1fr;
      margin-block-end: 0.3rem;
    }
  }
</style>
