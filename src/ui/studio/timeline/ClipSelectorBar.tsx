import { Pencil, Trash2 } from 'lucide-react'
import { useTranslation } from '../../../i18n'
import { HelpTooltip } from '../../components/HelpTooltip'
import { useActiveContext } from '../useActiveContext'
import { PivotEditor } from './PivotEditor'
import { PlaybackControls } from './PlaybackControls'

export function ClipSelectorBar() {
  const { t } = useTranslation()
  const { state: s, asset, clip, target } = useActiveContext()
  if (!asset || !clip) return null
  const createClip = () => {
    const id = crypto.randomUUID()
    let number = asset.clips.length + 1
    while (asset.clips.some(c => c.name === `${t('clip')} ${number}`)) number++
    s.dispatchCommand({ id: crypto.randomUUID(), type: 'CREATE_CLIP', actor: 'human', assetId: asset.id,
      payload: { id, name: `${t('clip')} ${number}` } })
    s.selectClip(id)
  }
  return <div className="timeline-clip-bar">
    <div className="timeline-control-group" role="group" aria-label={t('activeClip')}>
      <select aria-label={t('activeClip')} value={clip.id} onChange={event => s.selectClip(event.target.value)}>
        {asset.clips.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select>
      <button className="studio-button" onClick={createClip}>{t('addClip')}</button>
      <label className="timeline-rename"><Pencil size={13} aria-hidden="true" />
        <input key={`${asset.id}:${clip.id}:${clip.name}`} aria-label={t('renameClip')} title={t('renameClip')}
          defaultValue={clip.name} maxLength={120} onBlur={event => {
            const name = event.currentTarget.value.trim()
            event.currentTarget.value = name || clip.name
            if (name && name !== clip.name) s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_CLIP', actor: 'human', ...target, payload: { name } })
          }} onKeyDown={event => {
            if (event.key === 'Enter') { event.preventDefault(); event.currentTarget.blur() }
            if (event.key === 'Escape') { event.currentTarget.value = clip.name; event.currentTarget.blur() }
          }} />
      </label>
      <button className="studio-icon" aria-label={t('deleteClip')} title={t('deleteClip')} disabled={asset.clips.length <= 1}
        onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_CLIP', actor: 'human', ...target, payload: {} })}><Trash2 size={15} /></button>
      <HelpTooltip helpKey="helpClips" placement="top" />
    </div>
    <PlaybackControls /><PivotEditor />
  </div>
}
