import { Eye, EyeOff, Layers, Lock, Plus, Trash2, Unlock } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { useActiveContext } from './useActiveContext'
import { IconButton } from '../primitives'
import { compactIcon, dangerIcon, panel, panelEmpty, panelHeader, panelTitle } from './studioVariants'

export function LayersPanel() {
  const { t } = useTranslation()
  const { state: s, frame, target } = useActiveContext()
  return <section className={panel} aria-label={t('layers')}>
    <header className={panelHeader}><h2 className={panelTitle}><Layers size={17} />{t('layers')}</h2>
      <IconButton size="xs" variant="ghost" className={compactIcon} aria-label={t('addLayer')} title={t('addLayer')} disabled={!frame} onClick={() => {
        if (!frame) return
        const id = crypto.randomUUID()
        s.dispatchCommand({ id: crypto.randomUUID(), type: 'ADD_LAYER', actor: 'human', ...target, payload: { id, name: `${t('layer')} ${frame.layers.length + 1}` } })
        s.setActiveLayer(id)
      }}><Plus size={18} /></IconButton>
    </header>
    <ul className="m-0 grid list-none gap-1 px-2">
      {frame?.layers.slice().reverse().map(layer => <li key={layer.id} className={`flex min-h-11 items-center rounded-[5px] border p-[3px] ${s.activeLayerId === layer.id ? 'border-accent/20 bg-accent/5' : 'border-transparent'}`}>
        <IconButton size="xs" variant="ghost" className={`${compactIcon} w-[27px]!`} aria-label={`${t('layerVisibility')}: ${layer.name}`} title={t('layerVisibility')} aria-pressed={layer.visible}
          onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_LAYER', actor: 'human', ...target, layerId: layer.id, payload: { visible: !layer.visible } })}>{layer.visible ? <Eye size={16} /> : <EyeOff size={16} />}</IconButton>
        <button className="flex min-w-0 flex-1 items-center gap-2 border-0 bg-transparent px-1 py-0 text-start text-sm text-studio-muted" aria-pressed={s.activeLayerId === layer.id} onClick={() => s.setActiveLayer(layer.id)}><span className="size-[25px] shrink-0 rounded-[3px] border border-studio-border-strong/70 bg-[repeating-conic-gradient(#283144_0%_25%,#1a2231_0%_50%)] bg-size-[8px_8px]" aria-hidden="true" /><span className="truncate">{layer.name}</span></button>
        <IconButton size="xs" variant="ghost" className={`${compactIcon} w-[27px]!`} aria-label={`${t('layerLock')}: ${layer.name}`} title={t('layerLock')} aria-pressed={layer.locked}
          onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'UPDATE_LAYER', actor: 'human', ...target, layerId: layer.id, payload: { locked: !layer.locked } })}>{layer.locked ? <Lock size={15} /> : <Unlock size={15} />}</IconButton>
        <IconButton size="xs" variant="ghost" className={`${compactIcon} ${dangerIcon} w-[27px]!`} aria-label={`${t('deleteLayer')}: ${layer.name}`} title={frame.layers.length === 1 ? t('lastLayer') : t('deleteLayer')} disabled={frame.layers.length === 1}
          onClick={() => s.dispatchCommand({ id: crypto.randomUUID(), type: 'DELETE_LAYER', actor: 'human', ...target, layerId: layer.id, payload: {} })}><Trash2 size={15} /></IconButton>
      </li>)}
    </ul>
    {!frame && <p className={panelEmpty}>{t('noActiveAsset')}</p>}
  </section>
}
