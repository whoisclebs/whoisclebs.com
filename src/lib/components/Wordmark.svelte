<!-- Letreiro da marca. Cor das letras e do ponto pelos tokens: tinta e laranja no papel, creme e amarelo no escuro. -->
<script lang="ts">
  import { LETTERS, LETTERS_TRANSFORM, SYMBOL_DOT, SYMBOL_PATH, SYMBOL_TRANSFORM, WORDMARK_VIEWBOX } from '$lib/brand/symbol'
</script>

<svg class="wordmark" viewBox={WORDMARK_VIEWBOX} width="1240" height="256" aria-hidden="true" focusable="false">
  <g transform={SYMBOL_TRANSFORM}>
    <path fill="var(--color-mark)" fill-rule="evenodd" d={SYMBOL_PATH} />
    <path fill="var(--color-mark-dot)" d={SYMBOL_DOT} />
  </g>
  <g transform={LETTERS_TRANSFORM} fill="var(--color-mark)" fill-rule="evenodd">
    {#each LETTERS as [x, d] (x)}<path transform="translate({x})" {d} />{/each}
  </g>
</svg>

<style>
  .wordmark {
    display: block;
    width: 100%;
    height: auto;
  }
</style>
