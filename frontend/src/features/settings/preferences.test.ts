import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PREFERENCES,
  parsePreferences,
  type Preferences,
} from './preferences'

describe('display preferences', () => {
  it('uses the workbook defaults when no saved preference exists', () => {
    expect(parsePreferences(null)).toEqual(DEFAULT_PREFERENCES)
  })

  it('loads valid date format and theme choices', () => {
    const saved: Preferences = {
      dateFormat: 'yyyy-MM-dd',
      theme: 'Dark',
    }

    expect(parsePreferences(JSON.stringify(saved))).toEqual(saved)
  })

  it('rejects invalid stored values rather than applying unsupported settings', () => {
    expect(() =>
      parsePreferences(JSON.stringify({ dateFormat: 'd/M/yyyy', theme: 'Blue' })),
    ).toThrow(/invalid saved preferences/i)
  })
})
