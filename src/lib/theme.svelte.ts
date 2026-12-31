/**
 * Tema claro (papel, padrão) ou escuro (tinta). A escolha é um gesto: o botão do cabeçalho, o sol da ilustração da
 * home, o comando `theme` do terminal ou o app do celular. Fica só neste navegador (`whoisclebs.theme`).
 * Quem aplica antes da primeira pintura é o script curto de `src/app.html`; este módulo assume depois.
 */
import { browser } from '$app/environment'

export type Theme = 'light' | 'dark'

/** Mesma chave do script de `app.html`. */
const KEY = 'whoisclebs.theme'
const THEME_COLOR: Record<Theme, string> = { light: '#fff9ed', dark: '#191824' }

export const theme = $state({
  current: (browser && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light') as Theme,
})

export function setTheme(next: Theme): void {
  theme.current = next
  if (next === 'dark') document.documentElement.dataset.theme = 'dark'
  else delete document.documentElement.dataset.theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[next])
  try {
    localStorage.setItem(KEY, next)
  } catch {
    // Sem armazenamento (janela privada, bloqueio) a troca vale só até recarregar.
  }
}

export function toggleTheme(): void {
  setTheme(theme.current === 'dark' ? 'light' : 'dark')
}
