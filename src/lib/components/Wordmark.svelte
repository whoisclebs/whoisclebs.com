<!--
  Letreiro da marca. Cor das letras e do ponto pelos tokens: tinta e laranja no papel, creme e amarelo no escuro.
  `skills`: o letreiro do site das skills, "whoisclebs / skills".
-->
<script lang="ts">
  import {
    LETTERS,
    LETTERS_TRANSFORM,
    SKILLS_LETTERS,
    SKILLS_SLASH,
    SKILLS_TRANSFORM,
    SKILLS_VIEWBOX,
    SYMBOL_DOT,
    SYMBOL_PATH,
    SYMBOL_TRANSFORM,
    WORDMARK_VIEWBOX,
  } from '#lib/brand/symbol.ts'

  let { skills = false }: { skills?: boolean } = $props()
</script>

<svg class="wordmark" viewBox={skills ? SKILLS_VIEWBOX : WORDMARK_VIEWBOX} width={skills ? 1763 : 1240} height="256" aria-hidden="true" focusable="false">
  <g transform={SYMBOL_TRANSFORM}>
    <path fill="var(--color-mark)" fill-rule="evenodd" d={SYMBOL_PATH} />
    <path fill="var(--color-mark-dot)" d={SYMBOL_DOT} />
  </g>
  <g transform={LETTERS_TRANSFORM} fill="var(--color-mark)" fill-rule="evenodd">
    {#each LETTERS as [x, d] (x)}<path transform="translate({x})" {d} />{/each}
  </g>
  {#if skills}
    <path fill="var(--color-mark-dot)" d={SKILLS_SLASH} />
    <g transform={SKILLS_TRANSFORM} fill="var(--color-mark)" fill-rule="evenodd">
      {#each SKILLS_LETTERS as [x, d] (x)}<path transform="translate({x})" {d} />{/each}
    </g>
  {/if}
</svg>

<style>
  .wordmark {
    display: block;
    width: 100%;
    height: auto;
  }
</style>
