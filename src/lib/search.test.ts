import { describe, expect, it } from 'vitest'
import { matches } from './search'

describe('matches', () => {
  it('ignora acento e caixa', () => {
    expect(matches('compilacao', 'Tempo de Compilação')).toBe(true)
    expect(matches('CÓDIGO', 'codigo aberto')).toBe(true)
  })

  it('pede todas as palavras, em qualquer texto e ordem', () => {
    expect(matches('go http', 'Cliente HTTP', 'Go')).toBe(true)
    expect(matches('go grpc', 'Cliente HTTP', 'Go')).toBe(false)
  })

  it('vazia ou só com espaços acha tudo', () => {
    expect(matches('', 'x')).toBe(true)
    expect(matches('  ', 'x')).toBe(true)
  })
})
