import { useState } from 'react'
import { Bot, SlidersHorizontal } from 'lucide-react'
import { GlobalHeader } from '../components/GlobalHeader'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { AgentWizardTab } from './AgentWizardTab'
import { ManualWizardTab } from './ManualWizardTab'
import { RampPreviewPanel } from './RampPreviewPanel'

export function StyleWizard() {
  const { t, language } = useTranslation()
  const [tab, setTab] = useState<'agent' | 'manual'>('agent')
  const draft = useStudioStore(state => state.wizardDraft)
  const updateDraft = useStudioStore(state => state.updateWizardDraft)
  const createNewProject = useStudioStore(state => state.createNewProject)
  const setView = useStudioStore(state => state.setView)
  const updateContract = (styleContract: typeof draft.styleContract) => updateDraft({ styleContract })
  const updateRamps = (ramps: typeof draft.styleContract.ramps) => updateContract({ ...draft.styleContract, ramps })
  const setPreview = (referencePreviewUrl: string) => updateDraft({ referencePreviewUrl })
  return (
    <div className="app-page wizard-page"><GlobalHeader /><main className="wizard-main">
      <div className="wizard-title-row"><div><p className="eyebrow">{t('wizardEyebrow')}</p><h1>{t('wizardTitle')}</h1></div><span className="wizard-step">{language === 'fa' ? '۰۱' : '01'} <i>/</i> {language === 'fa' ? '۰۲' : '02'}</span></div>
      <div className="wizard-name-row"><label className="field-group project-name-field"><span className="field-label">{t('projectName')}</span><input value={draft.name} onChange={event => updateDraft({ name: event.target.value })} placeholder={t('projectNameHint')} /></label></div>
      <div className="wizard-layout"><section className="wizard-main-card">
        <div className="wizard-tabs" role="tablist" aria-label={t('wizardTitle')}>
          <button id="agent-tab" role="tab" aria-selected={tab === 'agent'} className={tab === 'agent' ? 'active' : ''} onClick={() => setTab('agent')}><Bot size={16} />{t('agentTab')}</button>
          <button id="manual-tab" role="tab" aria-selected={tab === 'manual'} className={tab === 'manual' ? 'active' : ''} onClick={() => setTab('manual')}><SlidersHorizontal size={16} />{t('manualTab')}</button>
          <span className={`tab-indicator ${tab === 'manual' ? 'to-manual' : ''}`} />
        </div>
        <div role="tabpanel" aria-labelledby={tab === 'agent' ? 'agent-tab' : 'manual-tab'}>
          {tab === 'agent' ? <AgentWizardTab contract={draft.styleContract} onContractChange={updateContract} onRamps={updateRamps} onPreview={setPreview} previewUrl={draft.referencePreviewUrl} /> :
            <ManualWizardTab contract={draft.styleContract} onContractChange={updateContract} onRamps={updateRamps} onPreview={setPreview} previewUrl={draft.referencePreviewUrl} />}
        </div>
        <div className="wizard-footer"><button className="button button-quiet" onClick={() => setView('home')}>{t('cancel')}</button><button className="button button-primary button-large" onClick={() => void createNewProject(draft.name, draft.styleContract)}>{t('createProject')}</button></div>
      </section><RampPreviewPanel contract={draft.styleContract} onChange={updateContract} /></div>
    </main></div>
  )
}
