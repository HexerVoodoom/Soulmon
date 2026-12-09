// D-64: texto ao usuário em account.js não pode dizer "Créditos/Credits" (moeda = Diamantes).
import { readFileSync } from 'node:fs'
import { describe, it, expect } from 'vitest'

describe('account.js (D-64)', () => {
  it('não usa Créditos/Credits', () => {
    const src = readFileSync(new URL('./account.js', import.meta.url), 'utf8')
    expect(src).not.toMatch(/Créditos|Credits/)
  })
})
