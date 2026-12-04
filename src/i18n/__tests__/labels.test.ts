import { afterEach, describe, expect, it } from 'vitest'
import { getRampLabel, setLanguage } from '../index'

afterEach(() => setLanguage('en'))

describe('locale-aware preset labels', () => {
  it('localizes only built-in preset ramp labels in Persian', () => {
    setLanguage('fa')
    expect(getRampLabel('dark-medieval-iron', 'Iron')).toBe('آهن')
    expect(getRampLabel('cozy-farming-meadow', 'Meadow')).toBe('چمنزار')
  })

  it('preserves custom names and internal IDs', () => {
    setLanguage('fa')
    expect(getRampLabel('dark-medieval-custom', 'My Ramp')).toBe('My Ramp')
    expect(getRampLabel('custom-iron', 'Iron')).toBe('Iron')
    setLanguage('en')
    expect(getRampLabel('dark-medieval-iron', 'Iron')).toBe('Iron')
  })
})
