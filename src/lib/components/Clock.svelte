<script lang="ts">
  /** Relógio de João Pessoa (UTC−3) ou, com `zone="visitor"`, do navegador. Sem JS fica o fuso ou um traço. */
  let { zone = 'home', seconds = true }: { zone?: 'home' | 'visitor'; seconds?: boolean } = $props()

  let now = $state<Date>()

  $effect(() => {
    const step = seconds ? 1000 : 60_000
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = () => {
      clearTimeout(timer)
      if (document.hidden) return
      // Lê a variável local, não o estado: ler `now` aqui faria o efeito depender do que ele mesmo escreve.
      const current = new Date()
      now = current
      timer = setTimeout(tick, step - (current.getTime() % step) + 10)
    }
    tick()
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  })

  const format = $derived(
    new Intl.DateTimeFormat('pt-BR', { timeZone: zone === 'home' ? 'America/Fortaleza' : undefined, timeStyle: seconds ? 'medium' : 'short', hourCycle: 'h23' }),
  )
</script>

<time datetime={now?.toISOString()}>{now ? format.format(now) : zone === 'home' ? 'UTC−3' : '—'}</time>

<style>
  time {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
</style>
