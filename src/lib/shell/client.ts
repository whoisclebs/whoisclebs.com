/**
 * Liga a moldura no navegador, dentro de skills.whoisclebs.com. A página traz dois blocos já preenchidos pelo Worker:
 * `data-shell="top"`, com o endereço dela em cada idioma (`data-pt`, `data-en`), e `data-shell="bottom"`.
 */
import '../../styles/tokens.css'
import '../../styles/base.css'
import './shell.css'
import { hydrate } from 'svelte'
import SiteHeader from '$lib/components/SiteHeader.svelte'
import Bottom from './Bottom.svelte'

const locale = document.documentElement.lang === 'en' ? 'en' : 'pt-BR'
const top = document.querySelector<HTMLElement>('[data-shell="top"]')
const bottom = document.querySelector<HTMLElement>('[data-shell="bottom"]')

if (top && bottom) {
  const alternates = { 'pt-BR': top.dataset.pt ?? '/', en: top.dataset.en ?? '/en/' }
  hydrate(SiteHeader, { target: top, props: { locale, currentPath: alternates[locale], alternates, skills: true } })
  hydrate(Bottom, { target: bottom, props: { locale } })
}
