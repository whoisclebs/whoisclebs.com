/** Diálogos da moldura do site (menu e contato), abertos pelo cabeçalho, pelo rodapé e pela home. */
export const shell = $state({ menu: false, contact: false, welcome: 0 })

/** Abre o diálogo de contato no lugar do link, a não ser que o visitante peça outra aba. */
export function openContact(event: MouseEvent): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  shell.menu = false
  shell.contact = true
}
