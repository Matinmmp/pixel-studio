import { Eye, EyeOff, Layers, Lock, Plus, Trash2, Unlock } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useActiveContext } from './useActiveContext'

export function LayersPanel() {
  const { t } = useTranslation()
  const { state: s, frame, target } = useActiveContext()
  return <section className="studio-panel layers-panel" aria-label={t('layers')}>
    <header className="studio-panel-title"><h2><Layers size={17} />{t('layers')}</h2>
      <button className="studio-icon" aria-label={t('addLayer')} title={t('addLayer')} disabled={!frame} onClick={() => {
        if (!frame) return
        const id = crypto.randomUUID()
        s.dispatchCommand({ id: crypto.randomUUID(), type: 'ADD_LAYER', actor: 'human', ...target, payload: { id, name: `${t('layer')} ${frame.layers.length + 1}` } })
        s.setActiveLayer(id)
      }}><Plus size={18} /></button>
    </header>
    <ul className="layer-list">
      {frame?.layers.slice().reverse().map(layer => <li key={layer.id} className={s.activeLayerId === layer.id ? 'selected' : ''}>
        <button className="studio-icon" aria-label={`${t('layerVisibility')}: ${layer.name}`} title={t('layerVisibility')} aria-pressed={layer.visible}
          onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_LAYER', actor: 'human', ...target, layerId: layer.id, payload: { visible: !layer.visible } })}>{layer.visible ? <Eye size={16} /> : <EyeOff size={16} />}</button>
        <button className="layer-select" aria-pressed={s.activeLayerId === layer.id} onClick={() => s.setActiveLayer(layer.id)}><span className="layer-thumbnail" aria-hidden="true" /><span>{layer.name}</span></button>
        <button className="studio-icon" aria-label={`${t('layerLock')}: ${layer.name}`} title={t('layerLock')} aria-pressed={layer.locked}
          onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_LAYER', actor: 'human', ...target, layerId: layer.id, payload: { locked: !layer.locked } })}>{layer.locked ? <Lock size={15} /> : <Unlock size={15} />}</button>
        <button className="studio-icon danger-hover" aria-label={`${t('deleteLayer')}: ${layer.name}`} title={frame.layers.length === 1 ? t('lastLayer') : t('deleteLayer')} disabled={frame.layers.length === 1}
          onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_LAYER', actor: 'human', ...target, layerId: layer.id, payload: {} })}><Trash2 size={15} /></button>
      </li>)}
    </ul>
    {!frame && <p className="panel-empty">{t('noActiveAsset')}</p>}
  </section>
}
