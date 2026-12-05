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
  return <StudioDialog title={t('keyboardShortcuts')} onClose={onClose} wide>
    <p className="-mt-1.5 mb-[18px] text-[13px] leading-[1.7] text-studio-subtle">{t('shortcutGuard')}</p>
    <div className="grid gap-[18px]">
      {groups.map(group => <section key={group.title}>
        <h3 className="mb-[7px] text-[13px] font-medium text-accent">{t(group.title)}</h3>
        <dl>{group.rows.map(([key, label]) => <div className="flex items-center justify-between gap-3 border-b border-white/5 py-[5px] text-[13px]" key={`${key}-${label}`}><dt className="text-studio-muted">{t(label)}</dt>
          <dd className="shrink-0"><kbd className="inline-block rounded border border-studio-border-strong/60 bg-studio-bg px-[5px] py-0.5 font-sans text-[13px] text-studio-text" dir="ltr">{key === 'shortcutWheelKey' || key === 'shortcutPanKey' || key === 'shortcutSpacePanKey' ? t(key) : key}</kbd></dd></div>)}</dl>
      </section>)}
    </div>
  </StudioDialog>
}
