import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Bot } from 'lucide-react'
import { STYLE_PRESETS } from '../../core/presets'
import { GlobalHeader } from '../components/GlobalHeader'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { AgentWizardPanel } from './AgentWizardPanel'
import { PresetPicker } from './PresetPicker'
import { ContractControls } from './ContractControls'
import { ReferenceImageInput } from './ReferenceImageInput'
import { RampPreviewPanel } from './RampPreviewPanel'
import { Button, Input } from '../primitives'

export function StyleWizard() {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  const [useAgent, setUseAgent] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState(STYLE_PRESETS[0].id)
  const draft = useStudioStore(state => state.wizardDraft)
  const updateDraft = useStudioStore(state => state.updateWizardDraft)
  const createNewProject = useStudioStore(state => state.createNewProject)
  const submitProject = async () => {
    await createNewProject(draft.name, draft.styleContract)
    const projectId = useStudioStore.getState().project?.id
    if (projectId) navigate(`/studio/${projectId}`)
  }
  const updateContract = (styleContract: typeof draft.styleContract) => updateDraft({ styleContract })
  const updateRamps = (ramps: typeof draft.styleContract.ramps) => updateContract({ ...draft.styleContract, ramps })
  const setPreview = (referencePreviewUrl: string | null) => updateDraft({ referencePreviewUrl })
  return (
    <div className="app-page wizard-page">
      <title>{language === 'fa' ? 'پروژه جدید — پیکسل استودیو' : 'New Project — Pixel Studio'}</title>
      <meta name="description" content={language === 'fa' ? 'یک پروژه پیکسل‌آرت جدید با قرارداد سبک دلخواه بسازید.' : 'Create a new pixel art project with your own style contract.'} />
      <GlobalHeader /><main className="wizard-main">
      <div className="wizard-title-row"><div><p className="eyebrow">{t('wizardEyebrow')}</p><h1>{t('wizardTitle')}</h1></div></div>
      <div className="wizard-layout"><form className="wizard-main-card" aria-label={t('wizardTitle')}
        onSubmit={event => { event.preventDefault(); void submitProject() }}>
        <div className="wizard-form-content">
          <label className="field-group project-name-field"><span className="field-label">{t('projectName')}</span>
             <Input value={draft.name} onChange={event => updateDraft({ name: event.target.value })} placeholder={t('projectNameHint')} /></label>
            <PresetPicker contract={draft.styleContract} onChange={updateContract}
              selected={selectedPreset} onSelect={setSelectedPreset} />
          <ReferenceImageInput onExtract={updateRamps} onPreview={setPreview} previewUrl={draft.referencePreviewUrl} />
          <div className="contract-divider" /><ContractControls contract={draft.styleContract} onChange={updateContract} />
          <div className="agent-toggle-card">
            <label className="agent-toggle"><Bot size={19} /><span>{t('useAiAgent')}</span>
              <input type="checkbox" role="switch" checked={useAgent} onChange={event => setUseAgent(event.target.checked)}
                aria-controls="wizard-agent-setup" aria-expanded={useAgent} /><span className="toggle-track" aria-hidden="true" /></label>
            <p className="muted tiny">{t('manualNotice')}</p>
          </div>
          <div id="wizard-agent-setup" className={`agent-expansion ${useAgent ? 'is-open' : ''}`} aria-hidden={!useAgent} inert={!useAgent}>
            <div className="agent-expansion-inner"><AgentWizardPanel contract={draft.styleContract} onChange={updateContract}
              hasReference={Boolean(draft.referencePreviewUrl)} /></div>
          </div>
        </div>
         <div className="wizard-footer"><Button variant="ghost" className="button button-quiet" onClick={() => navigate('/')}>{t('cancel')}</Button>
           <Button type="submit" variant="primary" className="button button-primary button-large">{t('createProject')}</Button></div>
        </form><RampPreviewPanel contract={draft.styleContract} onChange={updateContract} presetId={selectedPreset} /></div>
    </main></div>
  )
}
