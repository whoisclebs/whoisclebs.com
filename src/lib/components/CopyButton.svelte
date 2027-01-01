<script lang="ts">
  import Icon from './Icon.svelte'
  import { say } from '#lib/eggs/state.svelte.ts'
  import { getMessages, type Locale } from '#lib/i18n/index.ts'

  /** Copia `value`. O aviso vai para o toast do site; dentro de um <dialog> (o resto fica inerte) ele fica aqui. */
  let { value, locale, label }: { value: string; locale: Locale; label?: string } = $props()

  const t = $derived(getMessages(locale))
  let button: HTMLButtonElement
  let copied = $state(false)
  let status = $state('')
  let timer: ReturnType<typeof setTimeout> | undefined

  async function copy() {
    let done = true
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      done = false
    }
    copied = done
    const message = done ? t['copy.done'] : t['copy.failed']
    if (button.closest('dialog')) status = message
    else say(message)
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied = false
      status = ''
    }, 1800)
  }
</script>

<button bind:this={button} type="button" class="icon-button" aria-label={label ?? t['copy.action']} title={label ?? t['copy.action']} onclick={copy}>
  <Icon name={copied ? 'check' : 'copy'} />
</button>
<span class="visually-hidden" role="status">{status}</span>
