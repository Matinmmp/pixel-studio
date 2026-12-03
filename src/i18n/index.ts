import { useSyncExternalStore } from 'react'
import en from './en'
import fa from './fa'

export type Language = 'en' | 'fa'
type Key = keyof typeof en
const listeners = new Set<() => void>()
const presetKeys: Record<string, Key> = {
  'dark-medieval': 'presetDarkMedieval', 'cozy-farming': 'presetCozyFarming', 'cyberpunk-neon': 'presetCyberpunk',
  'game-boy': 'presetGameBoy', 'nes-retro': 'presetNes', 'snes-jrpg': 'presetSnes', 'gothic-metroidvania': 'presetGothic',
  'isometric-tactics': 'presetIsoTactics', 'action-adventure': 'presetAction', 'roguelike-dungeon': 'presetRoguelike',
  'space-shooter': 'presetSpace', 'chibi-anime': 'presetChibi', wasteland: 'presetWasteland', steampunk: 'presetSteampunk',
  'nordic-frost': 'presetNordic', 'arabian-nights': 'presetArabian', pirate: 'presetPirate', eldritch: 'presetEldritch',
  'one-bit': 'presetOneBit', 'mountain-platformer': 'presetMountain', 'fantasy-rts': 'presetFantasy',
}
let language: Language = typeof localStorage === 'undefined' ? 'en' : localStorage.getItem('pixel-studio-language') === 'fa' ? 'fa' : 'en'

function updateDocument(): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = language
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'
  document.documentElement.style.setProperty('--font-ui', language === 'fa' ? '"Vazirmatn", sans-serif' : '"Inter", sans-serif')
}
updateDocument()

export function setLanguage(next: Language): void {
  language = next
  localStorage.setItem('pixel-studio-language', next)
  updateDocument()
  listeners.forEach(listener => listener())
}

export function getPresetLabel(id: string, fallback: string): string {
  const key = presetKeys[id]
  return key ? (language === 'fa' ? fa[key] : en[key]) : fallback
}

export function useTranslation(): { t: (key: Key) => string; language: Language; setLanguage: typeof setLanguage } {
  const current = useSyncExternalStore<Language>(
    callback => { listeners.add(callback); return () => listeners.delete(callback) },
    () => language,
    () => 'en',
  )
  const dictionary = current === 'fa' ? fa : en
  return { t: key => dictionary[key], language: current, setLanguage }
}

export type TranslationKey = Key
