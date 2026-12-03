import { useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { useTranslation } from '../../i18n'
import { saveProject } from '../../store/db'
import { useStudioStore } from '../../store/useStudioStore'
import { deserializePxprojToProject } from '../studio/export/projectArchive'
import { HelpTooltip } from './HelpTooltip'

export function ProjectImportButton({ studio = false }: { studio?: boolean }) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true); setError(false)
    try {
      const project = deserializePxprojToProject(await file.text())
      await saveProject(project)
      await useStudioStore.getState().openProject(project.id)
    } catch { setError(true) }
    finally { setBusy(false) }
  }
  return <div className="project-import">
    <input ref={input} type="file" accept=".pxproj,application/json" className="sr-only" aria-label={t('importFile')}
      onChange={event => { void upload(event.target.files?.[0]); event.target.value = '' }} />
    <button type="button" className={studio ? 'studio-button' : 'button button-quiet'} disabled={busy}
      onClick={() => { useStudioStore.getState().setIsPlaying(false); input.current?.click() }}>
      <Upload size={16} /><span>{t(busy ? 'importing' : 'importProject')}</span>
    </button>
    <HelpTooltip helpKey="helpImportProject" />
    {error && <p className="project-import-error" role="alert">{t('importError')}</p>}
  </div>
}
