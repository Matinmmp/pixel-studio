import { useRef, useState, type RefObject } from 'react'
import { useNavigate } from 'react-router'
import { Upload } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { saveProject } from '../../store/db'
import { useStudioStore } from '../../store/useStudioStore'
import { deserializePxprojToProject } from '../studio/export/projectArchive'
import { HelpTooltip } from './HelpTooltip'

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
  return <div className={`project-import ${menuOnly ? 'project-import-menu' : ''}`}>
    <input ref={input} type="file" accept=".pxproj,application/json" className="sr-only" aria-label={t('importFile')}
      onChange={event => { void upload(event.target.files?.[0]); event.target.value = '' }} />
    {!menuOnly && <><button type="button" className={studio ? 'studio-button' : 'button button-quiet'} disabled={busy}
      onClick={() => { useStudioStore.getState().setIsPlaying(false); input.current?.click() }}>
      <Upload size={16} /><span>{t(busy ? 'importing' : 'importProject')}</span>
    </button>
    <HelpTooltip helpKey="helpImportProject" /></>}
    {error && <p className="project-import-error" role="alert">{t('importError')}</p>}
  </div>
}
