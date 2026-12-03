import type { StyleContract } from '../../core/types'
import type { TranslationKey } from '../../i18n'

export const perspectiveLabels: Record<StyleContract['perspective'], TranslationKey> = {
  'top-down-3/4': 'perspectiveTopDown', 'top-down': 'perspectiveTop', isometric: 'perspectiveIso',
  'side-scroller': 'perspectiveSide', custom: 'perspectiveCustom',
}
export const outlineLabels: Record<StyleContract['outlineRule'], TranslationKey> = {
  none: 'outlineNone', black: 'outlineBlack', 'colored-sel-out': 'outlineColored',
}
