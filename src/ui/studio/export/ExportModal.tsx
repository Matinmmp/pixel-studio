import { useMemo, useState } from 'react'
import { Download } from 'lucide-react'
import { flattenRamps } from '../../../core/palette'
import { useTranslation, type TranslationKey } from '../../../i18n'
import { useStudioStore } from '../../../store/useStudioStore'
import { HelpTooltip } from '../../components/HelpTooltip'
import { StudioDialog } from '../StudioDialog'
import { ExportPreview } from './ExportPreview'
import { Button, Select } from '../../primitives'
import { downloadExport, EXPORT_FORMATS, type ExportFormat } from './exportDownload'
import { EXPORT_SCALES, type ExportScale } from './exportLayout'
import { compactButton } from '../studioVariants'

const labels: Record<ExportFormat, TranslationKey> = {
  frame: 'formatFrame', clip: 'formatClip', sheet: 'formatSheet', zip: 'formatZip', project: 'formatProject',
}

export function ExportModal({ onClose }: { onClose(): void }) {
  const { t } = useTranslation()
  const s = useStudioStore()
  const project = s.project!
  const asset = project.assets.find(item => item.id === s.activeAssetId)
  const [format, setFormat] = useState<ExportFormat>(asset ? 'frame' : 'project')
  const [scale, setScale] = useState<ExportScale>(1)
  const [previewZoom, setPreviewZoom] = useState<'fit' | 1 | 2 | 4>('fit')
  const [status, setStatus] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const palette = useMemo(() => flattenRamps(project.styleContract.ramps), [project.styleContract.ramps])
  const request = { project, asset, clipId: s.activeClipId, frameIndex: s.activeFrameIndex, palette, scale, format }
  const busy = status === 'busy'
  return <StudioDialog title={t('exportTitle')} onClose={onClose}>
    <form className="grid gap-4 text-sm [@media(max-height:760px)]:gap-3" onSubmit={event => {
      event.preventDefault()
      if (busy) return
      setStatus('busy')
      void downloadExport(request).then(() => setStatus('done')).catch(() => setStatus('error'))
    }}>
      <div className="grid gap-[5px]">
        <div className="mb-1 flex items-center gap-2"><label htmlFor="export-format">{t('exportFormat')}</label><HelpTooltip helpKey="helpExportFormat" /></div>
        <Select id="export-format" value={format} disabled={busy} onChange={event => { setFormat(event.target.value as ExportFormat); setStatus('idle') }}>
          {EXPORT_FORMATS.map(value => <option key={value} value={value} disabled={!asset && value !== 'project'}>{t(labels[value])}</option>)}
        </Select>
      </div>
      <div className="grid gap-[5px]">
        <div className="mb-1 flex items-center gap-2"><label htmlFor="export-scale">{t('exportScale')}</label><HelpTooltip helpKey="helpExportScale" /></div>
        <Select id="export-scale" dir="ltr" value={scale} disabled={busy || format === 'project'} onChange={event => { setScale(Number(event.target.value) as ExportScale); setStatus('idle') }}>
          {EXPORT_SCALES.map(value => <option key={value} value={value}>{value}x</option>)}
        </Select>
      </div>
      <div className="flex flex-wrap gap-1.5 [&_button[aria-pressed=true]]:border-accent! [&_button[aria-pressed=true]]:bg-accent/10! [&_button[aria-pressed=true]]:text-accent!" role="group" aria-label={t('exportPreview')}>
        <Button size="xs" variant="secondary" className={compactButton} aria-pressed={previewZoom === 'fit'} onClick={() => setPreviewZoom('fit')}>{t('fit')}</Button>
        <Button size="xs" variant="secondary" className={compactButton} aria-pressed={previewZoom === 1} onClick={() => setPreviewZoom(1)}>{t('zoom100')}</Button>
        <Button size="xs" variant="secondary" className={compactButton} aria-pressed={previewZoom === 2} onClick={() => setPreviewZoom(2)}>{t('zoom200')}</Button>
        <Button size="xs" variant="secondary" className={compactButton} aria-pressed={previewZoom === 4} onClick={() => setPreviewZoom(4)}>{t('zoom400')}</Button>
      </div>
      <ExportPreview {...request} zoom={previewZoom} />
      <p className="text-[13px] leading-[1.7] text-studio-subtle">{t(format === 'clip' || format === 'sheet' ? 'sheetDownloadHint' : format === 'zip' ? 'zipDownloadHint' : format === 'project' ? 'projectBackupHint' : 'frameDownloadHint')}</p>
      {status === 'error' && <p className="text-[13px] leading-relaxed text-danger" role="alert">{t('exportError')}</p>}
      <div className="min-h-[19px] text-[13px] text-accent" role="status">{status === 'done' ? t('downloadStarted') : busy ? t('exporting') : ''}</div>
      <footer className="flex justify-end gap-2"><Button size="xs" variant="secondary" className={compactButton} onClick={onClose}>{t('close')}</Button>
        <Button type="submit" size="xs" variant="primary" className={compactButton} disabled={busy || (!asset && format !== 'project')}><Download size={16} />{t(busy ? 'exporting' : 'download')}</Button></footer>
    </form>
  </StudioDialog>
}
