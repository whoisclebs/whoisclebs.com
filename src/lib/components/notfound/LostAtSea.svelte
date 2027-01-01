<!--
  Ilustração da 404: o Curioso perdido num barquinho, e o Farol do Cabo Branco procurando por ele. SVG no HTML para
  acompanhar o tema: de dia no claro, de noite (lua, estrelas e facho aceso) no escuro. Decorativa: o texto da
  página já diz tudo. O balanço do barco e o giro do facho param com movimento reduzido.
-->
<script lang="ts">
  import { SYMBOL_PATH } from '#lib/brand/symbol.ts'

  /** Folhas de coqueiro em volta de um ponto, em graus. */
  const fronds = [-172, -146, -112, -64, -28, 2, 28]
  const palms = [
    { x: 868, y: 236, size: 1, trunk: 'M868 236q26 70 8 172' },
    { x: 925, y: 284, size: 0.72, trunk: 'M925 284q-10 60 6 130' },
  ]
</script>

<svg viewBox="0 0 960 640" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="nf-dots" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M2.2 2.2h.01M6.7 6.7h.01" stroke="#191824" stroke-width="2.7" stroke-linecap="round" /></pattern>
    <pattern id="nf-dots-soft" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M2.7 2.7h.01M8.2 8.2h.01" stroke="#191824" stroke-width="1.9" stroke-linecap="round" /></pattern>
  </defs>

  <rect class="sky" width="960" height="640" />

  <!-- Sol de dia, lua à noite (o recorte é da cor do céu). -->
  <circle class="gold" cx="126" cy="122" r="62" />
  <circle class="bite" cx="152" cy="104" r="53" />
  <g class="stars gold">
    {#each [[292, 78, 0.34], [486, 52, 0.24], [62, 268, 0.26], [560, 168, 0.2], [900, 92, 0.34]] as [x, y, k] (x)}
      <path transform="translate({x} {y}) scale({k})" d="M0-50C7-14 14-7 50 0C14 7 7 14 0 50C-7 14-14 7-50 0C-14-7-7-14 0-50Z" />
    {/each}
  </g>
  <g class="cloud">
    <path d="M388 118q4-26 32-24q12-30 46-24q26 4 32 26q26-6 36 22Z" />
    <path d="M806 92q4-20 25-18q10-23 36-18q20 3 25 20q20-4 28 16Z" />
    <path d="M22 336q3-18 22-16q9-20 32-16q17 3 21 18q18-4 25 14Z" />
  </g>
  <path fill="url(#nf-dots-soft)" opacity=".34" d="M388 118q4-26 32-24q12-30 46-24q26 4 32 26q26-6 36 22Z" />

  <path class="beam" d="M700 142L-60 88V420Z" />

  <!-- Mar -->
  <path class="sea" d="M0 392q40-13 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0V640H0Z" />
  <path fill="url(#nf-dots)" opacity=".3" d="M0 560q120-46 270-20t330-12q200-40 360-4V640H0Z" />

  <!-- Falésia do Cabo Branco -->
  <path class="orange ink" d="M960 356L604 366Q572 392 584 424Q556 446 566 484Q540 506 556 544Q700 566 960 540Z" />
  <path fill="url(#nf-dots)" opacity=".5" d="M604 372Q576 394 588 426Q560 446 570 484Q546 506 560 540Q640 552 700 550Q650 500 668 452Q636 420 652 372Z" />
  <path class="line" d="M664 396q-14 34 8 66M742 404q-12 44 6 92M826 398q-10 40 6 84M898 404q-8 34 4 70" />
  <path class="gold ink" d="M588 378Q600 344 664 346Q760 326 960 336V392Q900 376 846 394Q790 376 742 396Q694 374 650 392Q616 376 588 378Z" />
  <path fill="url(#nf-dots)" opacity=".34" d="M700 352Q820 334 957 340V388Q900 374 846 390Q800 376 760 388Q770 360 700 352Z" />

  {#each palms as palm (palm.x)}
    <path class="trunk" d={palm.trunk} />
    <g class="black" transform="translate({palm.x} {palm.y}) scale({palm.size})">
      {#each fronds as angle (angle)}
        <path transform="rotate({angle})" d="M0 0Q34-26 92 8Q80 10 74 20Q66 10 58 18Q50 6 42 14Q32 3 24 9Q12 1 0 0Z" />
      {/each}
    </g>
  {/each}

  <!-- Farol: fuste branco com faixa preta e a base de três pontas -->
  <g class="cream ink">
    <path d="M668 354L674 150H728L734 354Z" />
    <path class="shade" d="M706 150H728L734 354H708Z" />
    <path fill="url(#nf-dots)" stroke="none" d="M706 153H725L731 351H708Z" />
    <path class="black" d="M671 214H730L732 282H669Z" />
    <path d="M560 326Q640 344 701 344Q762 344 842 326L826 350Q760 372 701 372Q642 372 576 350Z" />
    <path d="M664 372H738V388H664Z" />
    <path d="M664 134H738V152H664Z" />
    <path class="gold" d="M680 104H722V134H680Z" />
    <path class="black" d="M674 104L701 80L728 104Z" />
  </g>
  <path class="line" d="M701 107V131" />

  <g class="black">
    <path d="M770 400q6-34 36-28q14-26 42-8q30-12 40 18q22-2 26 22q-70 10-144-4Z" />
    <path d="M596 382q4-20 22-17q12-16 28-3q18-4 22 17q-36 8-72 3Z" />
  </g>

  <!-- O Curioso -->
  <g class="boat">
    <g transform="translate(192 210) rotate(-7 128 200)"><path class="black" fill-rule="evenodd" d={SYMBOL_PATH} /></g>
    <circle class="orange" cx="318" cy="424" r="37" />
    <path class="rays" d="M374 396l22-20M382 422l28-6M378 446l25 7" />
    <path class="line line--oar" d="M236 424L150 536" />
    <path class="cream ink" d="M160 526q-14 8-24 30q18 6 30-14Z" />
    <path class="gold ink" d="M176 446H468Q456 532 384 538H254Q194 530 176 446Z" />
    <path fill="url(#nf-dots)" opacity=".75" d="M184 470Q206 526 262 534H382Q440 528 460 470Q440 508 380 512H262Q208 506 184 470Z" />
    <path class="cream ink" d="M166 436H478V456H166Z" />
  </g>

  <g class="waves">
    <path d="M96 548q22-17 44 0t44 0t44 0t44 0t44 0t44 0t44 0t44 0" />
    <path d="M32 470q14-11 28 0t28 0M508 476q12-9 24 0t24 0M40 598q16-12 32 0t32 0t32 0M330 604q16-12 32 0t32 0t32 0t32 0M600 592q16-12 32 0t32 0t32 0t32 0M804 586q14-11 28 0t28 0" />
  </g>
</svg>

<style>
  svg {
    --sky: var(--p-cream);
    --cloud: var(--p-sky);
    --sea: var(--p-sky);
    --beam: #ffeaa6;

    display: block;
    width: 100%;
    height: auto;
  }

  :global([data-theme='dark']) svg {
    --sky: #3d5fae;
    --cloud: #5b7fd0;
    --sea: #7ba0ea;
    --beam: var(--p-gold);
  }

  .sky,
  .bite {
    fill: var(--sky);
  }

  .bite,
  .stars {
    opacity: 0;
  }

  :global([data-theme='dark']) :is(.bite, .stars) {
    opacity: 1;
  }

  .sea {
    fill: var(--sea);
  }

  .cloud {
    fill: var(--cloud);
  }

  .beam {
    fill: var(--beam);
    opacity: 0.75;
    transform-origin: 700px 142px;
  }

  .gold {
    fill: var(--p-gold);
  }

  .orange {
    fill: var(--p-orange);
  }

  .cream {
    fill: var(--p-cream);
  }

  .shade {
    fill: #e6dccb;
  }

  .black {
    fill: var(--p-black);
  }

  .ink {
    stroke: var(--p-black);
    stroke-width: 6;
    stroke-linejoin: round;
  }

  .line,
  .trunk,
  .rays,
  .waves {
    fill: none;
    stroke: var(--p-black);
    stroke-width: 5;
    stroke-linecap: round;
  }

  .trunk {
    stroke-width: 10;
  }

  .line--oar {
    stroke-width: 9;
  }

  .rays {
    stroke: var(--p-orange);
    stroke-width: 9;
  }

  .waves {
    stroke: var(--p-cream);
    stroke-width: 6;
  }

  @media (prefers-reduced-motion: no-preference) {
    .boat {
      transform-origin: 322px 540px;
      animation: bob 4.6s ease-in-out infinite alternate;
    }

    .beam {
      animation: sweep 7s ease-in-out infinite alternate;
    }

    .waves {
      animation: drift 5.5s ease-in-out infinite alternate;
    }
  }

  @keyframes bob {
    from {
      transform: translateY(-3px) rotate(-2.4deg);
    }

    to {
      transform: translateY(5px) rotate(2.4deg);
    }
  }

  @keyframes sweep {
    from {
      transform: rotate(-9deg);
    }

    to {
      transform: rotate(5deg);
    }
  }

  @keyframes drift {
    to {
      transform: translateX(16px);
    }
  }
</style>
