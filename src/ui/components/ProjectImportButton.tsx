import { useRef, useState, type RefObject } from 'react'
import { useNavigate } from 'react-router'
import { Upload } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { saveProject } from '../../store/db'
import { useStudioStore } from '../../store/useStudioStore'
import { deserializePxprojToProject } from '../studio/export/projectArchive'
import { HelpTooltip } from './HelpTooltip'
import { Button } from '../primitives'

export function ProjectImportButton({ studio = false, inputRef, menuOnly = false }: {
  studio?: boolean; inputRef?: RefObject<HTMLInputElement | null>; menuOnly?: boolean
}) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const ownInput = useRef<HTMLInputElement>(null)
  const input = inputRef ?? ownInput
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true); setError(false)
    try {
      const project = deserializePxprojToProject(await file.text())
      await saveProject(project)
      navigate(`/studio/${project.id}`)
    } catch { setError(true) }
    finally { setBusy(false) }
  }
  return <div className={`relative inline-flex shrink-0 items-center gap-1.5 ${menuOnly ? 'fixed start-3 top-20 z-[45]' : ''}`}>
    <input ref={input} type="file" accept=".pxproj,application/json" className="sr-only" aria-label={t('importFile')}
      onChange={event => { void upload(event.target.files?.[0]); event.target.value = '' }} />
    {!menuOnly && <><Button type="button" size={studio ? 'xs' : 'md'} variant={studio ? 'secondary' : 'ghost'} className={studio ? 'min-h-[30px] rounded-[5px] border-studio-border px-2 py-1 text-[13px] font-normal' : ''} disabled={busy}
      onClick={() => { useStudioStore.getState().setIsPlaying(false); input.current?.click() }}>
      <Upload size={16} /><span>{t(busy ? 'importing' : 'importProject')}</span>
    </Button>
    <HelpTooltip helpKey="helpImportProject" /></>}
    {error && <p className="absolute start-0 top-[calc(100%+8px)] z-20 w-[min(280px,75vw)] rounded-md border border-danger/50 bg-[#281b24] p-2.5 text-[13px] leading-relaxed text-danger" role="alert">{t('importError')}</p>}
  </div>
}
