import type { Attachment } from 'svelte/attachments'

const canHover = '(hover: hover) and (pointer: fine)'
const reduced = '(prefers-reduced-motion: reduce)'

/** O controle acompanha de leve o ponteiro preciso. Só `translate`; sem mouse ou com movimento reduzido, parado. */
export function magnet(scale = 0.075): Attachment<HTMLElement> {
  return (node) => {
    if (!matchMedia(canHover).matches) return
    const quiet = matchMedia(reduced)
    const move = (event: PointerEvent) => {
      if (quiet.matches || event.pointerType === 'touch') return
      const box = node.getBoundingClientRect()
      node.style.translate = `${(event.clientX - box.left - box.width / 2) * scale}px ${(event.clientY - box.top - box.height / 2) * scale}px`
    }
    const clear = () => (node.style.translate = '')
    node.addEventListener('pointermove', move)
    for (const type of ['pointerleave', 'pointercancel', 'blur']) node.addEventListener(type, clear)
    return () => {
      node.removeEventListener('pointermove', move)
      for (const type of ['pointerleave', 'pointercancel', 'blur']) node.removeEventListener(type, clear)
    }
  }
}

/** Fecha o <dialog> modal com um clique fora da caixa. */
export const lightDismiss: Attachment<HTMLDialogElement> = (node) => {
  const onClick = (event: MouseEvent) => {
    if (event.target !== node) return
    const box = node.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) node.close()
  }
  node.addEventListener('click', onClick)
  return () => node.removeEventListener('click', onClick)
}
