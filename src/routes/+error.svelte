<!--
  Página de erro. Na 404, o texto à esquerda e a ilustração do Curioso perdido no mar à direita (`LostAtSea`), com o
  Farol do Cabo Branco à procura dele. O status HTTP continua 404 (o SvelteKit renderiza este componente com o
  status do erro). Outros erros (500 etc.) usam só o cabeçalho de página.
-->
<script lang="ts">
  import { page } from '$app/state'
  import LostAtSea from '#lib/components/notfound/LostAtSea.svelte'
  import { getMessages, localeFromPath } from '#lib/i18n/index.ts'
  import { magnet } from '#lib/motion.ts'
  import { pages } from '#lib/routing/paths.ts'
  import { pageTitle } from '#lib/seo.ts'

  const locale = $derived(localeFromPath(page.url.pathname))
  const t = $derived(getMessages(locale))
  const notFound = $derived(page.status === 404)
</script>

<svelte:head>
  <title>{pageTitle(notFound ? t['notFound.title'] : `Erro ${page.status}`)}</title>
  <meta name="robots" content="noindex" />
</svelte:head>

{#if notFound}
  <section class="page nf" aria-labelledby="nf-title">
    <div class="nf__copy">
      <h1 id="nf-title"><span class="nf__code dot">404</span> <span class="nf__name">{t['notFound.title']}</span></h1>
      <p class="nf__text">{t['notFound.description']}</p>
      <nav class="nf__links" aria-label={t['notFound.links']}>
        <a class="button button--primary" href={pages.home[locale]} {@attach magnet()}>{t['notFound.back']}</a>
        <a class="button" href={pages.projects[locale]} {@attach magnet()}>{t['notFound.projects']}</a>
        <a class="button" href={pages.writing[locale]} {@attach magnet()}>{t['notFound.writing']}</a>
      </nav>
    </div>
    <div class="nf__art"><div class="nf__print"><LostAtSea /></div></div>
  </section>
{:else}
  <section class="page page-header">
    <p class="eyebrow">{page.status}</p>
    <h1>{page.error?.message}</h1>
    <p><a class="button" href={pages.home[locale]}>{t['notFound.back']}</a></p>
  </section>
{/if}

<style>
  .nf {
    display: grid;
    grid-template-columns: 5fr 7fr;
    align-items: center;
    gap: clamp(2rem, 4.5vw, 4.5rem);
    min-height: min(46rem, calc(100svh - var(--header-h)));
    padding-block: clamp(2.6rem, 5vw, 5.6rem);
  }

  .nf__copy {
    display: grid;
    justify-items: start;
  }

  .nf__code {
    display: block;
    margin-inline-start: -0.04em;
    font-size: clamp(6rem, 13.4vw, 12.5rem);
    line-height: 0.86;
    letter-spacing: -0.075em;
  }

  .nf__name {
    display: block;
    margin-block-start: 0.55em;
    font-size: var(--step-3);
    line-height: var(--leading-heading);
    letter-spacing: -0.045em;
  }

  .nf__text {
    max-width: 34ch;
    margin-block: 0.9rem 1.7rem;
    font-size: var(--step-2);
    line-height: 1.5;
    color: var(--color-text-body);
  }

  .nf__links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.8rem;
  }

  /* A mesma gravura inclinada sobre a folha amarela da home. */
  .nf__art {
    position: relative;
    isolation: isolate;
    padding: 2%;
  }

  .nf__art::before {
    content: '';
    position: absolute;
    inset: 2%;
    z-index: -1;
    border: 2px solid var(--p-black);
    border-radius: 6px;
    background: var(--p-gold);
    transform: rotate(-4.5deg);
  }

  .nf__print {
    overflow: hidden;
    border: 2px solid var(--p-black);
    border-radius: 6px;
    box-shadow: 5px 6px 0 var(--p-black);
    transform: rotate(1.6deg);
  }

  @media (max-width: 860px) {
    .nf {
      grid-template-columns: minmax(0, 1fr);
      min-height: 0;
      padding-block: 1.6rem 3rem;
    }

    .nf__art {
      order: -1;
      padding: 3% 3% 0;
    }

    .nf__code {
      font-size: clamp(5.5rem, 30vw, 10rem);
    }
  }
</style>
