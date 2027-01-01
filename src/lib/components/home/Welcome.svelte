<!--
  Saudação da home: "Olá" em algumas línguas por cerca de 2 s, uma vez por visita. Clique, rolagem ou qualquer
  tecla de navegação pula. Não toca com movimento reduzido, em link com âncora nem ao voltar pelo histórico; os
  botões "Dizer olá" e a saudação do topo chamam de novo (`shell.welcome`).
-->
<script lang="ts">
  import { onMount, tick } from 'svelte'
  import Icon from '#lib/components/Icon.svelte'
  import { shell } from '#lib/components/shell.svelte.ts'
  import { getMessages, type Locale } from '#lib/i18n/index.ts'

  let { locale }: { locale: Locale } = $props()

  const KEY = 'whoisclebs.hello'
  const t = $derived(getMessages(locale))
  const greetings = $derived(locale === 'en' ? ['Olá', 'Hola', 'Bonjour', 'Ciao', 'Hallo', 'Hej', 'Hello'] : ['Hello', 'Hola', 'Bonjour', 'Ciao', 'Hallo', 'Hej', 'Olá'])

  let shown = $state(false)
  let leaving = $state(false)
  let word = $state('')
  let skip = $state<HTMLButtonElement>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let opener: Element | null = null

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  function hide() {
    clearTimeout(timer)
    if (!shown) return
    shown = false
    leaving = false
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    opener = null
  }

  async function play(from: Element | null) {
    clearTimeout(timer)
    opener = from
    leaving = false
    shown = true
    let index = 0
    const step = () => {
      word = greetings[index++] ?? ''
      if (index < greetings.length) timer = setTimeout(step, reduced() ? 460 : index === 1 ? 315 : 195)
      else
        timer = setTimeout(() => {
          leaving = true
          timer = setTimeout(hide, reduced() ? 0 : 670)
        }, 385)
    }
    step()
    if (from) {
      await tick()
      skip?.focus({ preventScroll: true })
    }
  }

  function onKey(event: KeyboardEvent) {
    if (!shown || !['Escape', 'Tab', '/', 'Enter', ' '].includes(event.key)) return
    if (event.key !== 'Tab') event.preventDefault()
    hide()
  }

  onMount(() => {
    const navigation = performance.getEntriesByType('navigation')[0]
    const restored = navigation instanceof PerformanceNavigationTiming && navigation.type === 'back_forward'
    if (!reduced() && !location.hash && !window.scrollY && !restored) {
      let seen = false
      try {
        seen = sessionStorage.getItem(KEY) === '1'
        sessionStorage.setItem(KEY, '1')
      } catch {
        // Sem armazenamento a saudação toca de novo na próxima carga.
      }
      if (!seen) void play(null)
    }
    return () => clearTimeout(timer)
  })

  let requests = shell.welcome
  $effect(() => {
    if (shell.welcome === requests) return
    requests = shell.welcome
    void play(document.activeElement)
  })
</script>

<svelte:window onkeydown={onKey} onwheel={hide} onpagehide={hide} />

{#if shown}
  <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions (o botão Pular e as teclas fazem o mesmo) -->
  <div class={['welcome', { leaving }]} onclick={hide}>
    <span class="hello" aria-hidden="true">{word}</span>
    <button bind:this={skip} type="button">{t['welcome.skip']} <Icon name="close" /></button>
  </div>
{/if}

<style>
  .welcome {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: grid;
    place-items: center;
    background: var(--p-black);
    color: var(--p-cream);
    cursor: pointer;
    transition: transform 0.66s var(--ease-in-out);
  }

  .welcome::after {
    content: '';
    position: absolute;
    inset: auto 0 1px;
    height: 20dvh;
    border-radius: 0 0 50% 50%;
    background: inherit;
    transform: translateY(98%);
    transition: height 0.66s var(--ease-in-out);
  }

  .leaving {
    transform: translateY(-102%);
    pointer-events: none;
  }

  .leaving::after {
    height: 0;
  }

  .hello {
    display: flex;
    align-items: center;
    gap: 0.35em;
    font-size: clamp(3.5rem, 7.1vw, 8.75rem);
    font-weight: 660;
    letter-spacing: -0.055em;
  }

  .hello::before {
    content: '';
    width: 0.21em;
    height: 0.21em;
    border-radius: 50%;
    background: var(--p-orange);
  }

  button {
    --icon: 1.15rem;

    position: absolute;
    inset: auto max(5%, 1.5rem) 5% auto;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
    padding: 0.8rem;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }

  button:focus-visible {
    outline-color: var(--p-sky);
  }
</style>
