<!--
  Home "O Curioso": abertura com a mesa ilustrada (os objetos são botões e links de verdade), a barra de lugar,
  projetos em destaque, últimos textos, skills, quem é o Clebs e a faixa de contato. O H1 é o LCP; a ilustração
  vem com prioridade alta e tamanho reservado.
-->
<script lang="ts">
  import CopyButton from '#lib/components/CopyButton.svelte'
  import Clock from '#lib/components/Clock.svelte'
  import Icon from '#lib/components/Icon.svelte'
  import TerminalDialog from '#lib/components/home/TerminalDialog.svelte'
  import Welcome from '#lib/components/home/Welcome.svelte'
  import { shell } from '#lib/components/shell.svelte.ts'
  import { contactEmail, mainProfiles } from '#lib/content/identity.ts'
  import { featuredProjects, homeSkill, skillsUrl } from '#lib/content/showcase.ts'
  import { format, formatDate, getMessages } from '#lib/i18n/index.ts'
  import { magnet } from '#lib/motion.ts'
  import { pages } from '#lib/routing/paths.ts'
  import type { homeData } from '#lib/server/pages.ts'
  import { theme, toggleTheme } from '#lib/theme.svelte.ts'

  let { data }: { data: ReturnType<typeof homeData> } = $props()

  const t = $derived(getMessages(data.locale))
  const copy = $derived(t.home)
  /** Uma cena por projeto em destaque, na mesma ordem, e uma por texto recente. */
  const projectArt = ['investigacao', 'arcade', 'trilhos']
  const storyArt = ['leitura', 'trilhos', 'investigacao']

  let scene = $state(0)
  let place: HTMLDetailsElement
  let terminal: ReturnType<typeof TerminalDialog>

  function closePlace(event: Event) {
    if (!place.open) return
    if (event instanceof KeyboardEvent) {
      if (event.key !== 'Escape') return
      place.querySelector('summary')?.focus()
    } else if (event.target instanceof Node && place.contains(event.target)) return
    place.open = false
  }
</script>

<svelte:document onclick={closePlace} onkeydown={closePlace} />

{#snippet social()}
  <div class="profiles">
    {#each mainProfiles as link (link.href)}
      <a href={link.href} rel="noopener noreferrer me"><Icon name={link.label === 'GitHub' ? 'github' : 'linkedin'} />{link.label}</a>
    {/each}
  </div>
{/snippet}

{#snippet art(name: string, alt = '')}
  <img src="/art/{name}.webp" width="768" height="512" loading="lazy" decoding="async" {alt} />
{/snippet}

<Welcome locale={data.locale} />

<section class="page opening" aria-labelledby="hero-title">
  <div class="intro">
    <button type="button" class="salute" title={copy.replay} onclick={() => (shell.welcome += 1)}>
      <svg viewBox="0 0 34 33" fill="none" aria-hidden="true"><path d="M3.5 21l10 2.2M10 9l9.3 8M25.5 3.5l1 9.7" stroke="currentColor" stroke-width="4.6" stroke-linecap="round" /></svg>{copy.greeting}
    </button>
    <h1 id="hero-title" class="dot">{#each copy.name as word, index (word)}{#if index}<br />{/if}{index ? ` ${word}` : word}{/each}</h1>
    <p class="bio">{copy.bio}</p>
    <div class="actions">
      <a class="button button--primary" href="#projetos" {@attach magnet()}><Icon name="folder" />{copy.ctaPrimary}</a>
      <a class="button" href={pages.writing[data.locale]} {@attach magnet()}><Icon name="book" />{copy.ctaSecondary}</a>
    </div>
  </div>
  <div class="desk" data-screen-only>
    <img
      class="office"
      src="/art/oficina-768.avif"
      srcset="/art/oficina-768.avif 768w, /art/oficina-1536.avif 1536w"
      sizes="(max-width: 760px) 92vw, (max-width: 1530px) 50vw, 770px"
      width="1536"
      height="1024"
      alt={copy.desk.alt}
      fetchpriority="high"
    />
    <button type="button" class="object screen js" aria-haspopup="dialog" aria-label={copy.desk.terminal} onclick={(event) => terminal.open(event.currentTarget)}></button>
    <!-- A tela do computador, nas coordenadas do desenho: o remendo da cor da tela apaga o cursor pintado, e ao
         passar o mouse o computador digita a palavra depois do ">". -->
    <svg class="crt js" viewBox="0 0 1536 1024" aria-hidden="true">
      <rect class="crt__patch" x="387" y="574" width="49" height="20" />
      <text x="392" y="587">{#each copy.desk.typed as letter, index (index)}<tspan style:--i={index}>{letter}</tspan>{/each}</text>
      <rect class="crt__cursor" x="391" y="578.5" width="41" height="11" rx="2.5" style:--n={copy.desk.typed.length} />
    </svg>
    <button type="button" class="object sun js" aria-pressed={theme.current === 'dark'} aria-label={t['theme.dark']} onclick={toggleTheme}><span aria-hidden="true">{copy.desk.theme}</span></button>
    <a class="object notebook" href={pages.writing[data.locale]}><span>{copy.desk.writing}</span></a>
    <a class="object cup" href={pages.about[data.locale]}><span>{copy.desk.about}</span></a>
    <a class="object keycap" href={skillsUrl(data.locale)}><span>{copy.desk.skills}</span></a>
  </div>
</section>

<div class="placebar">
  <div class="page placebar__inner">
    <div class="hometown" data-screen-only>
      <details bind:this={place}>
        <summary>
          <svg class="orb" viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <circle cx="25" cy="25" r="23" /><ellipse cx="25" cy="25" rx="11" ry="23" /><ellipse cx="25" cy="25" rx="20" ry="23" />
            <path d="M2 25h46M6 12q19 7 38 0M6 38q19-7 38 0M25 2v46" />
          </svg>
          <span>{copy.place.label} <span lang="en">Brazil</span></span>
        </summary>
        <div class="city">
          <strong>João Pessoa, Paraíba</strong>
          <p>{copy.place.here} <Clock /></p>
          <p>{copy.place.there} <Clock zone="visitor" /></p>
        </div>
      </details>
      <span class="hometown__clock"><Clock seconds={false} /></span>
    </div>
    <button type="button" class="term-trigger js" aria-haspopup="dialog" onclick={() => terminal.open()} {@attach magnet()}><Icon name="terminal" />Terminal <kbd>/</kbd></button>
    {@render social()}
  </div>
</div>

<section class="page block selected" id="projetos" aria-labelledby="projects-title">
  <div class="heading">
    <h2 id="projects-title" class="dot">{copy.projects.title}</h2>
    <a class="text-link" href={pages.projects[data.locale]}>{copy.projects.all}</a>
  </div>
  <div class="exhibit">
    <ul class="works list-reset">
      {#each featuredProjects as project, index (project.key)}
        <li>
          <a class={['work', { current: scene === index }]} href={project.href} rel="noopener noreferrer" onpointerenter={() => (scene = index)} onfocus={() => (scene = index)}>
            <img class="work__logo" src={project.image.src} width={project.image.width} height={project.image.height} loading="lazy" alt="" />
            <div>
              <h3>{project.name}</h3>
              <span class="work__kind">{project.category[data.locale]}</span>
              <p>{project.description[data.locale]}</p>
            </div>
            <svg class="work__star" viewBox="0 0 42 42" aria-hidden="true"><path fill="currentColor" d="M17 0h8l-1 15L37 7l4 7-14 7 14 7-4 7-13-8 1 15h-8l1-15-13 8-4-7 14-7-14-7 4-7 13 8Z" /></svg>
          </a>
        </li>
      {/each}
    </ul>
    <div class="art-stack" aria-hidden="true">
      {#each projectArt as name, index (name)}<div class={['print', { shown: scene === index }]}>{@render art(name)}</div>{/each}
    </div>
  </div>
</section>

<section class="journal" aria-labelledby="writing-title">
  <div class="page block">
    <div class="heading">
      <h2 id="writing-title" class="dot">{copy.writing.title}</h2>
      <a class="text-link" href={pages.writing[data.locale]}>{copy.writing.all}</a>
    </div>
    <ul class="stories list-reset">
      {#each data.recent as item, index (`${item.kind}:${item.slug}`)}
        <li class="story">
          <div class="frame">{@render art(storyArt[index % storyArt.length] ?? 'leitura')}</div>
          <p class="story__meta"><span>{item.topic.label}</span><time datetime={item.date}>{formatDate(item.date, data.locale)}</time><span>{format(t.writing.minutesRead, { n: item.readingMinutes })}</span></p>
          <h3><a href={item.href} hreflang={item.hreflang}>{item.title}</a></h3>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="page block toolbox" aria-labelledby="skills-title">
  <div class="frame">{@render art('ferramentas', copy.skills.alt)}</div>
  <div>
    <h2 id="skills-title" class="dot">{copy.skills.title}</h2>
    <p>{copy.skills.before} <a class="skill" href="{skillsUrl(data.locale)}{homeSkill.name}/">{homeSkill.name}</a> {copy.skills.after}</p>
    <div class="command on-dark"><code>{homeSkill.command}</code><CopyButton value={homeSkill.command} locale={data.locale} /></div>
    <a class="text-link" href={skillsUrl(data.locale)}>{copy.skills.all}</a>
  </div>
</section>

<section class="origin" aria-labelledby="about-title">
  <div class="page block memoir">
    <div>
      <h2 id="about-title">{copy.about.title}</h2>
      {#each copy.about.paragraphs as paragraph (paragraph)}<p>{paragraph}</p>{/each}
      <a class="text-link" href={pages.about[data.locale]}>{copy.about.link}</a>
    </div>
    <img class="stamp" src="/art/cafe.svg" width="256" height="216" loading="lazy" alt="" />
  </div>
</section>

<section class="reach on-dark" aria-labelledby="contact-band-title">
  <div class="page block">
    <h2 id="contact-band-title">{copy.contact.title}<span>?</span></h2>
    <div class="reach__line">
      <div class="direct"><a href="mailto:{contactEmail}">{contactEmail}</a><CopyButton value={contactEmail} locale={data.locale} /></div>
      {@render social()}
    </div>
  </div>
</section>

<TerminalDialog bind:this={terminal} catalog={data.terminal} />

<style>
  /* ---------- Abertura ---------- */
  .opening {
    display: grid;
    grid-template-columns: 43% 57%;
    align-items: center;
    overflow-x: clip;
    overflow-clip-margin: var(--page-gutter);
    padding-block: clamp(2.6rem, 4.7vw, 5.6rem) clamp(3.2rem, 5.45vw, 6.1rem);
  }

  .intro {
    position: relative;
    z-index: 1;
    pointer-events: none;
  }

  .intro > * {
    width: fit-content;
    pointer-events: auto;
  }

  .salute {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    color: var(--color-text);
    font: inherit;
    font-size: clamp(1.35rem, 1.8vw, 1.8rem);
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: -0.025em;
    cursor: pointer;
  }

  .salute svg {
    width: 1.25em;
    margin: -0.18em 0 0 -0.08em;
    color: var(--p-orange);
    transition: rotate 0.4s cubic-bezier(0.22, 1.6, 0.45, 1);
  }

  .salute:focus-visible svg {
    rotate: -25deg;
  }

  h1 {
    margin: 0.06em 0 0.195em -0.046em;
    font-size: var(--step-6);
    font-weight: 860;
    line-height: 0.899;
    letter-spacing: -0.074em;
  }

  .bio {
    max-width: min(94%, 24em);
    font-size: clamp(1.14rem, 1.53vw, 1.46rem);
    font-weight: 480;
    line-height: 1.46;
    letter-spacing: -0.013em;
    color: var(--color-text-body);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem 1rem;
    margin-block-start: clamp(1.4rem, 2.15vw, 2.1rem);
  }

  .desk {
    position: relative;
    isolation: isolate;
    width: 105%;
    aspect-ratio: 3 / 2;
    margin-inline-start: -1%;
  }

  .desk::before {
    content: '';
    position: absolute;
    inset: -9% -7% -6% 6%;
    z-index: -1;
    /* closest-side: o clarão some antes da borda da caixa, sem corte reto. */
    background: radial-gradient(closest-side, var(--p-sky) 0 56%, transparent);
    opacity: 0;
    transition: opacity 0.35s;
  }

  :global([data-theme='dark']) .desk::before {
    opacity: 0.86;
  }

  .office {
    width: 100%;
    height: auto;
    user-select: none;
    pointer-events: none;
  }

  :global([data-theme='dark']) .office {
    filter: drop-shadow(1.4px 1.4px 0 var(--p-cream)) drop-shadow(-1.4px -1.4px 0 var(--p-cream));
  }

  /* Objetos da mesa: áreas clicáveis por cima do desenho, com a dica em etiqueta escura. */
  .object {
    position: absolute;
    z-index: 1;
    display: block;
    min-width: 32px;
    min-height: 32px;
    padding: 0;
    border: 0;
    border-radius: 40%;
    background: none;
    cursor: pointer;
  }

  .object span {
    position: absolute;
    bottom: 100%;
    left: 50%;
    padding: 0.45rem 0.83rem;
    border: 1px solid var(--p-cream);
    border-radius: 0.6rem;
    background: var(--p-black);
    color: var(--p-cream);
    font-family: var(--font-mono);
    font-size: 0.85rem;
    font-weight: 600;
    line-height: 1.3;
    white-space: nowrap;
    opacity: 0;
    transform: translate(-50%, 6px) scale(0.94);
    transform-origin: center bottom;
    transition:
      opacity 0.2s,
      transform 0.25s;
    pointer-events: none;
  }

  .object:focus-visible {
    z-index: 2;
    outline: 3px solid var(--color-text);
    outline-offset: 0.25rem;
    box-shadow: 0 0 0 5px var(--color-bg);
  }

  .object:focus-visible span {
    opacity: 1;
    transform: translate(-50%, -8px);
  }

  /* O contorno do vidro no desenho, que é visto de lado. */
  .screen {
    left: 18%;
    top: 34%;
    width: 21.6%;
    height: 32%;
    border-radius: 14%;
  }

  .crt {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .crt__patch {
    fill: #1a1824; /* a tinta da tela no desenho */
    opacity: 0;
    animation: blink 1.2s steps(1, end) 16;
  }

  .crt text {
    fill: #fbf2e3;
    font: 700 40px var(--font-mono);
  }

  .crt tspan,
  .crt__cursor {
    opacity: 0;
  }

  .crt__cursor {
    fill: #fbf2e3;
  }

  .screen:focus-visible + .crt {
    .crt__patch {
      opacity: 1;
      animation: none;
    }

    tspan,
    .crt__cursor {
      opacity: 1;
    }

    .crt__cursor {
      transform: translateX(calc(var(--n) * 24px));
    }
  }

  @keyframes blink {
    50% {
      opacity: 1;
    }
  }

  .notebook {
    left: 48%;
    top: 81%;
    width: 35%;
    height: 17%;
  }

  .cup {
    left: 71%;
    top: 64%;
    width: 16%;
    height: 17%;
  }

  .keycap {
    left: 46%;
    top: 54%;
    width: 11%;
    height: 19%;
  }

  .sun {
    left: 70.4%;
    top: 6.1%;
    width: 11.4%;
    height: 16.9%;
    border-radius: 50%;
    transition: box-shadow 0.3s;
  }

  .sun span {
    top: 120%;
    bottom: auto;
  }

  /* No escuro o sol vira lua crescente. */
  .sun::before {
    content: '';
    position: absolute;
    top: -1%;
    left: 20%;
    width: 79%;
    height: 79%;
    border-radius: 50%;
    background: var(--p-black);
    opacity: 0;
    transform: scale(0.5);
    transform-origin: 100% 0;
    transition:
      opacity 0.25s,
      transform 0.4s;
  }

  :global([data-theme='dark']) .sun::before {
    opacity: 1;
    transform: scale(1);
  }

  @media (hover: hover) and (pointer: fine) {
    .salute:hover svg {
      rotate: -25deg;
    }

    .object:hover {
      z-index: 2;
    }

    .object:hover span {
      opacity: 1;
      transform: translate(-50%, -8px);
    }

    .screen:hover + .crt {
      .crt__patch {
        opacity: 1;
        animation: none;
      }

      tspan {
        opacity: 1;
        transition: opacity 0s calc(var(--i) * 70ms + 60ms);
      }

      .crt__cursor {
        opacity: 1;
        transform: translateX(calc(var(--n) * 24px));
        transition: transform calc(var(--n) * 70ms) steps(var(--n), end);
      }
    }

    .sun:hover {
      box-shadow:
        0 0 0 0.35rem #ffd44740,
        0 0 0 0.75rem #ffd44725;
    }
  }

  /* Sem JS estes controles não fazem nada: somem. */
  @media (scripting: none) {
    .js {
      display: none !important;
    }
  }

  /* ---------- Barra de lugar ---------- */
  .placebar {
    border-block: var(--border-hairline) solid var(--color-rule);
  }

  .placebar__inner {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 1.35rem;
    min-height: 4.7rem;
    font-size: 1.02rem;
    font-weight: 690;
    letter-spacing: -0.01em;
  }

  .hometown {
    display: flex;
    align-items: center;
    gap: 0.63em;
  }

  .hometown__clock {
    padding-inline-start: 1em;
    border-inline-start: var(--border-hairline) solid var(--color-rule);
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--color-text-faint);
  }

  details {
    position: relative;
    z-index: 3;
  }

  summary {
    display: flex;
    align-items: center;
    gap: 0.62em;
    min-height: 2.9rem;
    list-style: none;
    cursor: pointer;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  .orb {
    flex: none;
    width: 1.5rem;
    height: 1.5rem;
    rotate: -23deg;
  }

  details[open] .orb {
    color: var(--p-orange);
  }

  .orb ellipse {
    transform-box: view-box;
    transform-origin: center;
  }

  @keyframes wire {
    from {
      scale: 0 1;
    }

    50% {
      scale: 1.12 1;
    }

    to {
      scale: 0 1;
    }
  }

  .city {
    position: absolute;
    left: 0;
    top: calc(100% + 0.45rem);
    min-width: min(16rem, 80vw);
    padding: 1.2rem 1.4rem;
    border: 1.5px solid var(--color-edge);
    border-radius: 1.1rem;
    background: var(--color-surface);
    box-shadow: 3px 4px 0 var(--color-edge);
  }

  .city strong {
    display: block;
    margin-block-end: 0.6rem;
    font-size: 1.14rem;
    letter-spacing: -0.025em;
  }

  .city p {
    display: flex;
    justify-content: space-between;
    font-size: 0.95rem;
    font-weight: 540;
  }

  .term-trigger {
    display: flex;
    align-items: center;
    gap: 0.63em;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    transition: translate 0.34s cubic-bezier(0.15, 0.77, 0.23, 1.15);
  }

  kbd {
    min-width: 1.5rem;
    border: 1px solid var(--color-rule);
    border-bottom-width: 2px;
    border-radius: 5px;
    font-family: var(--font-mono);
    font-size: 0.88rem;
    line-height: 1.48;
    text-align: center;
    color: var(--color-text-faint);
  }

  .profiles {
    display: flex;
    justify-self: end;
    gap: 1.8rem;
    font-weight: 690;
  }

  .profiles a {
    --icon: 1.23rem;

    display: inline-flex;
    align-items: center;
    gap: 0.63em;
    min-height: 44px;
  }

  @media (hover: hover) and (pointer: fine) {
    .term-trigger:hover kbd {
      background: var(--p-gold);
      color: var(--p-black);
    }

    .profiles a:hover,
    .direct a:hover {
      color: inherit;
      text-decoration: underline;
      text-decoration-color: var(--p-orange);
      text-underline-offset: 0.28em;
    }
  }

  /* ---------- Blocos ---------- */
  .block {
    padding-block: var(--space-section);
  }

  h2 {
    font-size: var(--step-4);
    line-height: 1.04;
    letter-spacing: -0.057em;
  }

  .heading {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1.5rem;
    margin-block-end: clamp(2.3rem, 3.5vw, 3.4rem);
  }

  .selected {
    scroll-margin-block-start: 0;
  }

  .exhibit {
    display: grid;
    grid-template-columns: 52% 42%;
    align-items: center;
    justify-content: space-between;
  }

  .works {
    border-block-end: var(--border-hairline) solid var(--color-rule);
  }

  .work {
    display: grid;
    grid-template-columns: clamp(3.3rem, 5vw, 5rem) 1fr 1.85rem;
    align-items: center;
    gap: clamp(0.9rem, 1.8vw, 1.8rem);
    padding-block: clamp(1.2rem, 1.8vw, 1.8rem);
    border-block-start: var(--border-hairline) solid var(--color-rule);
    color: var(--color-text);
  }

  /* Categoria acima do nome na tela; no HTML o título vem primeiro. */
  .work > div {
    display: grid;
  }

  .work h3 {
    margin-block: 0.12em 0.2em;
    font-size: clamp(1.9rem, 2.55vw, 2.7rem);
    letter-spacing: -0.052em;
  }

  .work p {
    max-width: 48ch;
    font-size: 1.04rem;
    font-weight: 460;
    line-height: 1.46;
    color: var(--color-text-body);
  }

  .work__kind {
    order: -1;
    font-family: var(--font-mono);
    font-size: 0.83rem;
    font-weight: 550;
    color: var(--color-text-faint);
  }

  .work__logo {
    width: 100%;
    height: 5rem;
    object-fit: contain;
    transition: transform 0.45s var(--ease-spring);
  }

  :global([data-theme='dark']) .work__logo[src$='.svg'] {
    filter: drop-shadow(1px 1px 0 var(--p-cream)) drop-shadow(-1px -1px 0 var(--p-cream));
  }

  .work__star {
    width: 1.6rem;
    color: var(--p-orange);
    opacity: 0;
    transform: rotate(-60deg) scale(0.4);
    transition:
      transform 0.35s,
      opacity 0.25s;
  }

  .work.current .work__star {
    opacity: 1;
    transform: none;
  }

  .work:focus-visible h3 {
    text-decoration: underline;
    text-decoration-color: var(--p-gold);
  }

  .art-stack {
    position: relative;
    isolation: isolate;
    display: grid;
    padding: 2%;
  }

  .print,
  .art-stack::before {
    grid-area: 1 / 1;
    overflow: hidden;
    border: 2px solid var(--p-black);
    border-radius: 5px;
  }

  .art-stack::before {
    content: '';
    z-index: -1;
    background: var(--p-gold);
    transform: rotate(-6deg) translate(-1%, -1%);
  }

  .print {
    background: var(--p-cream);
    opacity: 0;
    transform: translate(1%, 4%) rotate(7deg) scale(0.96);
    transition:
      opacity 0.2s,
      transform 0.45s cubic-bezier(0.2, 0.8, 0.25, 1);
  }

  .print.shown {
    z-index: 1;
    opacity: 1;
    transform: rotate(2.6deg);
    box-shadow: 4px 5px 0 var(--p-black);
  }

  .print :global(img),
  .frame img {
    display: block;
    width: 100%;
    height: auto;
  }

  /* ---------- Textos ---------- */
  .journal {
    border-block: var(--border-hairline) solid var(--color-rule);
    background: var(--color-band);
  }

  .stories {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(1.35rem, 2.65vw, 2.65rem);
  }

  .story {
    position: relative;
  }

  .frame {
    overflow: hidden;
    border: 1.6px solid var(--p-black);
    border-radius: var(--radius-media);
  }

  .story img {
    transition: transform 0.5s cubic-bezier(0.18, 0.8, 0.3, 1);
  }

  .story__meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.75rem;
    margin-block: 1.2rem 0.65rem;
    font-family: var(--font-mono);
    font-size: 0.84rem;
    color: var(--color-text-faint);
  }

  .story__meta span:first-child {
    font-weight: 750;
    color: var(--color-text);
  }

  .story__meta > :not(:last-child)::after {
    content: '·' / '';
    margin-inline-start: 0.75rem;
  }

  .story h3 {
    font-size: clamp(1.4rem, 2.05vw, 2.1rem);
    line-height: 1.12;
    letter-spacing: -0.04em;
    text-wrap: pretty;
  }

  /* O cartão inteiro é a área do link do título. */
  .story h3 a::after {
    content: '';
    position: absolute;
    inset: 0;
  }

  .story h3 a:focus-visible {
    outline: none;
  }

  .story:has(a:focus-visible) {
    outline: var(--focus-width) solid var(--color-focus);
    outline-offset: 8px;
    border-radius: var(--radius-media);
  }

  @media (hover: hover) and (pointer: fine) {
    .work:hover {
      color: var(--color-text);
    }

    .work:hover .work__logo {
      transform: scale(1.1) rotate(-6deg);
    }

    .work:hover h3 {
      text-decoration: underline;
      text-decoration-color: var(--p-gold);
      text-underline-offset: 0.1em;
    }

    .story:hover img {
      transform: scale(1.044);
    }

    .story:hover h3 a {
      color: var(--color-text);
      text-decoration: underline;
      text-decoration-color: var(--p-orange);
      text-underline-offset: 0.11em;
    }
  }

  /* ---------- Skills e Sobre ---------- */
  .toolbox,
  .memoir {
    display: grid;
    grid-template-columns: 43% minmax(0, 1fr);
    align-items: center;
    gap: 7%;
  }

  .toolbox p,
  .memoir p {
    margin-block-start: 1.15rem;
    font-size: clamp(1.14rem, 1.45vw, 1.35rem);
    font-weight: 470;
    line-height: 1.58;
    letter-spacing: -0.012em;
    color: var(--color-text-body);
  }

  .skill {
    font-family: var(--font-mono);
    font-size: 0.88em;
    font-weight: 750;
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }

  .command {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-block: 1.4rem 1rem;
    padding: 0.6rem 0.7rem 0.6rem 1.35rem;
    border: var(--border-hairline) solid var(--color-rule);
    border-radius: 15px;
    background: var(--p-black);
    color: var(--p-cream);
  }

  .command code {
    font-size: 0.94rem;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .origin {
    background: var(--p-sky);
    color: var(--p-black);
  }

  .memoir {
    grid-template-columns: 58% 35%;
  }

  .memoir p {
    max-width: 52ch;
    color: var(--p-black);
  }

  .memoir :is(h2, .text-link) {
    color: var(--p-black);
  }

  .memoir .text-link {
    margin-block-start: 1rem;
  }

  .origin a:focus-visible {
    outline-color: var(--p-black);
  }

  .stamp {
    width: 87%;
    height: auto;
    justify-self: center;
  }

  /* ---------- Contato ---------- */
  .reach {
    background: var(--p-black);
    color: var(--p-cream);
  }

  .reach h2 {
    font-size: clamp(3.4rem, 9.1vw, 9.8rem);
    line-height: 1;
    letter-spacing: -0.07em;
  }

  .reach h2 span {
    color: var(--p-gold);
  }

  .reach__line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 1.2rem;
    margin-block-start: 2rem;
  }

  .direct {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    font-size: clamp(1.2rem, 2.35vw, 2.4rem);
    font-weight: 650;
    letter-spacing: -0.04em;
  }

  .direct :global(.icon-button) {
    border: 1px solid #fff9ed78;
    font-size: 1.1rem;
  }

  /* ---------- Larguras ---------- */
  @media (max-width: 1160px) {
    .exhibit {
      grid-template-columns: 54% 40%;
    }

    .work {
      grid-template-columns: 3.5rem 1fr 1.25rem;
    }

    .actions .button {
      padding-inline: 1rem;
      font-size: 1rem;
    }
  }

  @media (max-width: 990px) {
    h1 {
      font-size: 8.65vw;
    }

    .bio {
      font-size: 1.1rem;
    }

    .work {
      grid-template-columns: 3rem 1fr;
    }

    .work__star {
      display: none;
    }

    .placebar__inner {
      grid-template-columns: 1fr auto auto;
    }

    .profiles {
      gap: 1.05rem;
    }

    .toolbox {
      gap: 5%;
      grid-template-columns: 39% 56%;
    }
  }

  @media (max-width: 760px) {
    .opening {
      grid-template-columns: minmax(0, 1fr);
      gap: 1.15rem;
      padding-block: 1.8rem 2.3rem;
      text-align: center;
    }

    .intro > * {
      margin-inline: auto;
    }

    h1 {
      margin-block: 0.06em 0.21em;
      font-size: clamp(3.4rem, 18vw, 6.5rem);
    }

    .bio {
      max-width: min(100%, 24em);
      text-wrap: balance;
    }

    .actions {
      justify-content: center;
    }

    .desk {
      width: min(103%, 32rem);
      margin: 0;
      justify-self: center;
    }

    .placebar__inner {
      display: flex;
      justify-content: space-between;
      min-height: 4.15rem;
    }

    .placebar .profiles,
    .hometown__clock,
    kbd {
      display: none;
    }

    .heading {
      display: contents;
    }

    .selected,
    .journal .block {
      display: flex;
      flex-direction: column;
      gap: 1.9rem;
    }

    .heading .text-link {
      order: 3;
      align-self: flex-start;
    }

    .exhibit,
    .stories,
    .toolbox,
    .memoir {
      grid-template-columns: minmax(0, 1fr);
      gap: 2rem;
    }

    .work {
      grid-template-columns: 3.5rem 1fr;
      padding-block: 1.5rem;
    }

    .art-stack {
      display: none;
    }

    .stories {
      gap: 2.4rem;
    }

    .story h3 {
      font-size: 1.66rem;
    }

    .toolbox .frame {
      order: 1;
    }

    .stamp {
      width: min(69%, 16rem);
    }

    .reach h2 {
      font-size: clamp(3rem, 13.2vw, 6rem);
    }
  }

  @media (max-width: 390px) {
    .actions .button {
      padding-inline: 0.7rem;
    }
  }

  @media (hover: none) {
    .object:not(:focus-visible) span {
      opacity: 0;
    }
  }

  /* ---------- Movimento ---------- */
  @media (prefers-reduced-motion: no-preference) {
    .orb ellipse {
      animation: wire 3.2s linear infinite;
    }

    .orb ellipse + ellipse {
      animation-delay: -0.8s;
    }

    /* Só deslocamento: o H1 (LCP) nunca espera a animação para aparecer. */
    .intro > *,
    .office {
      animation: settle 0.53s cubic-bezier(0.12, 0.7, 0.15, 1) both;
    }
  }

  @keyframes settle {
    from {
      transform: translateY(18px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .crt__patch {
      animation: none;
    }

    .screen:hover + .crt :is(tspan, .crt__cursor),
    .print,
    .work__star,
    .work__logo,
    .story img {
      transition: none;
    }
  }
</style>
