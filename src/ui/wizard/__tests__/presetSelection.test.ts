import { expect, it } from 'vitest'
import { STYLE_PRESETS } from '../../../core/presets'
import { applyStylePreset, hasCustomNotes } from '../presetSelection'

const first = STYLE_PRESETS[0].styleContract
const next = STYLE_PRESETS[1].styleContract

it('loads all preset rules and ramps when previous notes are untouched or empty', () => {
  for (const promptNotes of [first.promptNotes, '', '  \n']) {
    const current = { ...first, promptNotes }
    const result = applyStylePreset(current, next, first.promptNotes)
    expect(result).toEqual(next)
    expect(result).not.toBe(next)
    expect(result.ramps).not.toBe(next.ramps)
  }
})

it('preserves exact custom user/agent notes through successive preset selections', () => {
  const notes = 'Keep tiny owl silhouettes.\n  حفظ جزئیات سفارشی'
  let current = { ...structuredClone(first), promptNotes: notes }
  let previousNotes = first.promptNotes
  for (const preset of STYLE_PRESETS) {
    current = applyStylePreset(current, preset.styleContract, previousNotes)
    expect(current).toEqual({ ...preset.styleContract, promptNotes: notes })
    previousNotes = preset.styleContract.promptNotes
  }
  expect(first.promptNotes).not.toBe(notes)
})

it('only replaces empty notes or notes matching the previously selected preset', () => {
  expect(hasCustomNotes(first.promptNotes, first.promptNotes)).toBe(false)
  expect(hasCustomNotes(' ', first.promptNotes)).toBe(false)
  expect(hasCustomNotes(first.promptNotes + ' ', first.promptNotes)).toBe(true)
  expect(hasCustomNotes(next.promptNotes, first.promptNotes)).toBe(true)
})
