import type { StyleContract } from '../../core/types'

export function hasCustomNotes(notes: string, previousPresetNotes: string): boolean {
  return notes.trim().length > 0 && notes !== previousPresetNotes
}

export function applyStylePreset(current: StyleContract, next: StyleContract, previousPresetNotes: string): StyleContract {
  const contract = structuredClone(next)
  if (hasCustomNotes(current.promptNotes, previousPresetNotes)) contract.promptNotes = current.promptNotes
  return contract
}
