<!-- Ícones de uma cor só, traço de 2 px em 24×24. Decorativos: o nome acessível fica no controle. -->
<script lang="ts" module>
  const strokes = {
    moon: ['M20.8 14a9.2 9.2 0 0 1-11-11 9.3 9.3 0 1 0 11 11Z'],
    sun: ['M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'],
    globe: ['M2.5 12a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0-19 0', 'M7.8 12a4.2 9.5 0 1 0 8.4 0a4.2 9.5 0 1 0-8.4 0', 'M2.5 12h19'],
    mail: ['M5 4.5h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-9a3 3 0 0 1 3-3Z', 'm3 6 8 6q1 .7 2 0l8-6'],
    folder: ['M2 17.5V6a2 2 0 0 1 2-2h5l2.6 3H20a2 2 0 0 1 2 2v1.5M2 18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-1.6l2-8H6.4a2 2 0 0 0-2 1.4L2.5 18'],
    book: ['M12 6.2C9 4 6.5 4 2 4.7V19c4-1 7-.8 10 1.1C15 18.2 18 18 22 19V4.7c-4.5-.7-7-.7-10 1.5V20'],
    down: ['m6 9 6 6 6-6'],
    close: ['m5 5 14 14M19 5 5 19'],
    menu: ['M3 6h18M3 12h18M3 18h18'],
    search: ['M3 10.5a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0-15 0', 'm16 16 5 5'],
    copy: ['M11 8h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z', 'M4 15a2 2 0 0 1-1-2V5q0-2 2-2h8a2 2 0 0 1 2 1'],
    check: ['m4 12 5 5L20 6'],
    rss: ['M4 4a16 16 0 0 1 16 16M4 11a9 9 0 0 1 9 9', 'M4 19h.02'],
    terminal: ['m4 6 6 6-6 6m8 0h8'],
    branch: ['M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0', 'M15 6a3 3 0 1 0 6 0a3 3 0 1 0-6 0', 'M6 3v12c1-4 12 0 12-6'],
  } as const
  const fills = {
    github:
      'M12 .65A11.6 11.6 0 0 0 8.33 23.26c.58.11.79-.25.79-.55l-.02-2.15c-3.22.7-3.9-1.36-3.9-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.71.08-.7.08-.7 1.16.09 1.77 1.2 1.77 1.2 1.03 1.78 2.71 1.27 3.37.97.1-.75.41-1.26.74-1.55-2.57-.29-5.28-1.29-5.28-5.74 0-1.26.45-2.3 1.19-3.1-.12-.29-.52-1.47.11-3.07 0 0 .98-.31 3.2 1.19a11.08 11.08 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.07a4.45 4.45 0 0 1 1.18 3.1c0 4.46-2.71 5.44-5.29 5.73.42.36.79 1.07.79 2.16l-.02 3.14c0 .3.21.67.8.55A11.6 11.6 0 0 0 12 .65Z',
    linkedin:
      'M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1 8h3v9H5ZM6.5 5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10 10v9h3v-4.9c0-2.7 3.2-2.8 3.2 0V19h3v-5.9c0-4-4.4-4.5-6.2-2.1v-1Z',
  } as const

  export type IconName = keyof typeof strokes | keyof typeof fills
</script>

<script lang="ts">
  let { name }: { name: IconName } = $props()
</script>

{#if name === 'github' || name === 'linkedin'}
  <svg class="ico" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false"><path d={fills[name]} /></svg>
{:else}
  <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    {#each strokes[name] as d (d)}<path {d} />{/each}
  </svg>
{/if}

<style>
  .ico {
    flex: none;
    width: var(--icon, 1.3em);
    height: var(--icon, 1.3em);
  }
</style>
