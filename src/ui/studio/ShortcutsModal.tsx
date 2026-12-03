import { useTranslation, type TranslationKey } from '../../i18n'
import { StudioDialog } from './StudioDialog'

const groups: { title: TranslationKey; rows: [string, TranslationKey][] }[] = [
  { title: 'shortcutProject', rows: [['Ctrl / ⌘ + S', 'saveNow'], ['Ctrl / ⌘ + E', 'export'],
    ['Ctrl / ⌘ + Z', 'undo'], ['Ctrl / ⌘ + Y', 'redo'], ['Ctrl / ⌘ + Shift + Z', 'redo']] },
  { title: 'tools', rows: [['B', 'pencil'], ['E', 'eraser'], ['G', 'bucket'], ['L', 'line'], ['R', 'rect'],
    ['C', 'circle'], ['I', 'eyedropper'], ['M', 'marquee']] },
  { title: 'shortcutCanvas', rows: [['shortcutWheelKey', 'shortcutWheel'], ['shortcutPanKey', 'shortcutPan'],
    ['shortcutSpacePanKey', 'shortcutPan'], ['Esc', 'shortcutEscape']] },
  { title: 'shortcutPlayback', rows: [['Enter', 'shortcutPlayPause']] },
  { title: 'menuBar', rows: [['F10', 'shortcutMenuFocus'], ['← / →', 'shortcutMenuSwitch'],
    ['↑ / ↓ / Home / End', 'shortcutMenuNavigate'], ['Enter / Space', 'shortcutMenuActivate'],
    ['Esc', 'shortcutMenuClose'], ['Tab', 'shortcutMenuLeave']] },
]

export function ShortcutsModal({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  return <StudioDialog title={t('keyboardShortcuts')} onClose={onClose}>
    <p className="shortcuts-note">{t('shortcutGuard')}</p>
    <div className="shortcuts-groups">
      {groups.map(group => <section key={group.title}>
        <h3>{t(group.title)}</h3>
        <dl>{group.rows.map(([key, label]) => <div key={`${key}-${label}`}><dt>{t(label)}</dt>
          <dd><kbd dir="ltr">{key === 'shortcutWheelKey' || key === 'shortcutPanKey' || key === 'shortcutSpacePanKey' ? t(key) : key}</kbd></dd></div>)}</dl>
      </section>)}
    </div>
  </StudioDialog>
}
