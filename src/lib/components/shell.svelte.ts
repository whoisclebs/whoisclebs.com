/**
 * Pedidos de abertura dos diálogos da moldura (menu e contato) e da saudação: cada pedido soma 1. Um booleano
 * espelhando o <dialog> se perderia, porque o evento `close` chega depois do fechamento: quem reabrisse logo em
 * seguida não mudaria o estado, ou teria o pedido desfeito pelo `close` anterior.
 */
export const shell = $state({ menu: 0, contact: 0, welcome: 0 })

/** Abre o diálogo de contato no lugar do link, a não ser que o visitante peça outra aba. */
export function openContact(event: MouseEvent): void {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
  event.preventDefault()
  shell.contact += 1
}
