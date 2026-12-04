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
const faRampNames: Record<string, string> = {
  Iron: 'آهن', Leather: 'چرم', Moss: 'خزه', Ember: 'اخگر', Soil: 'خاک', Meadow: 'چمنزار', Cloth: 'پارچه', Petal: 'گلبرگ',
  Night: 'شب', Cyan: 'فیروزه‌ای', Magenta: 'سرخابی', Chrome: 'کروم', Shadow: 'سایه', Light: 'روشنایی', Ink: 'جوهر', Brick: 'آجر', Blue: 'آبی', Sand: 'شن',
  Royal: 'شاهانه', Gold: 'طلایی', Forest: 'جنگل', Skin: 'پوست', Slate: 'سنگ‌لوح', Wine: 'شراب', Moon: 'ماه', Candle: 'شمع', Steel: 'فولاد', Banner: 'پرچم', Grass: 'چمن', Earth: 'زمین',
  Tunic: 'تونیک', Blade: 'تیغه', Rust: 'زنگار', Stone: 'سنگ', Spectral: 'طیفی', Hull: 'بدنه', Engine: 'موتور', Cockpit: 'کابین', Signal: 'علامت', Hair: 'مو', Uniform: 'لباس فرم', Ribbon: 'روبان', Dust: 'غبار', Olive: 'زیتونی', Scrap: 'قراضه', Brass: 'برنجی', Teal: 'سبزآبی', Velvet: 'مخمل', Steam: 'بخار', Ice: 'یخ', Fur: 'خز', Rune: 'رون', Indigo: 'نیلی', Turquoise: 'فیروزه‌ای', Wood: 'چوب', Sea: 'دریا', Coat: 'کت', Sail: 'بادبان', Abyss: 'مغاک', Ichor: 'ایکور', Flesh: 'گوشت', Eye: 'چشم', Paper: 'کاغذ', Alpine: 'آلپی', Jacket: 'ژاکت', Rock: 'صخره', Armor: 'زره', Team: 'تیم',
}
const rampSlug = (value: string) => value.toLowerCase().replace(/\s+/g, '-')
function savedLanguage(): Language {
  try { return localStorage.getItem('pixel-studio-language') === 'fa' ? 'fa' : 'en' }
  catch { return 'en' }
}
let language: Language = savedLanguage()
export function getLanguage(): Language { return language }

function updateDocument(): void {
  if (typeof document === 'undefined') return
  document.documentElement.lang = language
  document.documentElement.dir = language === 'fa' ? 'rtl' : 'ltr'
}
updateDocument()

export function setLanguage(next: Language): void {
  language = next
  try { localStorage.setItem('pixel-studio-language', next) } catch { /* Locale still works when storage is blocked. */ }
  updateDocument()
  listeners.forEach(listener => listener())
}

export function getPresetLabel(id: string, fallback: string): string {
  const key = presetKeys[id]
  return key ? (language === 'fa' ? fa[key] : en[key]) : fallback
}

export function getRampLabel(id: string, fallback: string): string {
  if (language !== 'fa') return fallback
  const presetId = Object.keys(presetKeys).find(prefix => id.startsWith(`${prefix}-`))
  if (!presetId || rampSlug(fallback) !== id.slice(presetId.length + 1)) return fallback
  const entry = Object.entries(faRampNames).find(([english]) => rampSlug(english) === rampSlug(fallback))
  return entry?.[1] ?? fallback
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
