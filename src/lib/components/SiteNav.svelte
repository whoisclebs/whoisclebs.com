<!-- Os destinos do menu, numa linha no cabeçalho e em letra grande na gaveta (`big`). -->
<script lang="ts">
  interface Item {
    href: string
    label: string
    title?: string
  }

  let { items, currentPath, big = false }: { items: Item[]; currentPath: string; big?: boolean } = $props()

  const isCurrent = (href: string) => currentPath === href || (href !== '/' && href !== '/en/' && currentPath.startsWith(href))
</script>

<ul class:big>
  {#each items as item (item.href)}
    <li><a href={item.href} title={item.title} aria-current={isCurrent(item.href) ? 'page' : undefined}>{item.label}</a></li>
  {/each}
</ul>

<style>
  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--nav-gap, 1.4rem);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  a {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: inherit;
  }

  a::after {
    content: '';
    position: absolute;
    inset: auto 0 0.35rem;
    height: 3px;
    border-radius: 70% 40% 80% 30%;
    background: var(--p-orange);
    transform: rotate(-1.5deg) scaleX(0);
    transition: transform 0.3s var(--ease-in-out);
  }

  a[aria-current]::after,
  a:focus-visible::after {
    transform: rotate(-1.5deg) scaleX(1);
  }

  .big {
    display: grid;
    gap: 0.1em;
  }

  .big a {
    width: max-content;
    max-width: 100%;
    line-height: 1.18;
    transition: translate 0.3s;
  }

  .big a::after {
    inset: calc(50% - 0.085em) auto auto -0.42em;
    width: 0.17em;
    height: 0.17em;
    border-radius: 50%;
    transform: scale(0);
  }

  .big a:is([aria-current], :focus-visible)::after {
    transform: scale(1);
  }

  @media (hover: hover) and (pointer: fine) {
    a:hover {
      color: inherit;
    }

    a:hover::after {
      transform: rotate(-1.5deg) scaleX(1);
    }

    .big a:hover {
      translate: 0.17em 0;
    }

    .big a:hover::after {
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .big a:hover {
      translate: none;
    }
  }
</style>
