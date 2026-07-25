import { describe, expect, it } from 'vitest'
import { en, translate } from './translations'
import type { TranslationKey } from './translations'

describe('i18n key parity', () => {
  const keys = Object.keys(en) as TranslationKey[]

  it('has isiXhosa translations for every English key', () => {
    for (const key of keys) {
      expect(translate('xh', key).length).toBeGreaterThan(0)
      expect(translate('xh', key)).not.toBe(key)
    }
  })

  it('has Afrikaans translations for every English key', () => {
    for (const key of keys) {
      expect(translate('af', key).length).toBeGreaterThan(0)
      expect(translate('af', key)).not.toBe(key)
    }
  })
})
