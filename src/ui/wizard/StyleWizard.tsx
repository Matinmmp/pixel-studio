import { useActionState, useState } from 'react'
import { useNavigate } from 'react-router'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { Bot } from 'lucide-react'
import { STYLE_PRESETS } from '../../core/presets'
import { GlobalHeader } from '../components/GlobalHeader'
import { useTranslation, type TranslationKey } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
// [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
// import { AgentWizardPanel } from './AgentWizardPanel'
import { PresetPicker } from './PresetPicker'
import { ContractControls } from './ContractControls'
import { ReferenceImageInput } from './ReferenceImageInput'
import { RampPreviewPanel } from './RampPreviewPanel'
import { Button, Input } from '../primitives'
import { SubmitButton } from '../primitives/SubmitButton'

export function StyleWizard() {
  const { t, language } = useTranslation()
  const navigate = useNavigate()
  // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
  // const [useAgent, setUseAgent] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState(STYLE_PRESETS[0].id)
  const draft = useStudioStore(state => state.wizardDraft)
  const updateDraft = useStudioStore(state => state.updateWizardDraft)
  const createNewProject = useStudioStore(state => state.createNewProject)
  const [error, formAction] = useActionState(async (_error: TranslationKey | null, data: FormData) => {
    const name = String(data.get('name') ?? '').trim()
    if (!name) return 'projectNameRequired'
    updateDraft({ name })
    try {
      await createNewProject(name, draft.styleContract)
      const projectId = useStudioStore.getState().project?.id
      if (!projectId) return 'projectCreateError'
      navigate(`/studio/${projectId}`)
      return null
    } catch {
      return 'projectCreateError'
    }
  }, null)
  const updateContract = (styleContract: typeof draft.styleContract) => updateDraft({ styleContract })
  const updateRamps = (ramps: typeof draft.styleContract.ramps) => updateContract({ ...draft.styleContract, ramps })
  const setPreview = (referencePreviewUrl: string | null) => updateDraft({ referencePreviewUrl })
  return (
    <div className="min-h-screen overflow-clip bg-studio-bg text-studio-text">
      <title>{language === 'fa' ? 'پروژه جدید — پیکسل استودیو' : 'New Project — Pixel Studio'}</title>
      <meta name="description" content={language === 'fa' ? 'یک پروژه پیکسل‌آرت جدید با قرارداد سبک دلخواه بسازید.' : 'Create a new pixel art project with your own style contract.'} />
      <GlobalHeader /><main className="mx-auto w-[min(1160px,calc(100%_-_64px))] pb-14 pt-10 max-[700px]:w-[min(calc(100%_-_36px),560px)] max-[720px]:pt-7">
      <div className="mb-[26px] flex items-end justify-between max-[460px]:mb-[19px]"><div><p className="mb-2 text-[13px] font-medium uppercase tracking-widest text-studio-muted">{t('wizardEyebrow')}</p><h1 className="text-[clamp(32px,4vw,42px)] font-semibold">{t('wizardTitle')}</h1></div></div>
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4 max-[920px]:grid-cols-[minmax(0,1fr)_280px] max-[920px]:gap-[11px] max-[720px]:grid-cols-1"><form action={formAction} noValidate className="min-w-0 overflow-visible rounded-[11px] border border-studio-border bg-studio-surface" aria-label={t('wizardTitle')}>
        <div className="grid gap-5 p-[22px] max-[460px]:p-[15px]">
          <label className="grid w-[min(420px,100%)] gap-2"><span className="flex min-h-6 items-center gap-2 text-sm font-medium">{t('projectName')}</span>
              <Input name="name" maxLength={100} className="min-h-11! px-[13px]! py-2.5! text-sm!" value={draft.name} onChange={event => updateDraft({ name: event.target.value })} placeholder={t('projectNameHint')} /></label>
          {error && <p role="alert" className="text-[13px] text-danger">{t(error)}</p>}
            <PresetPicker contract={draft.styleContract} onChange={updateContract}
              selected={selectedPreset} onSelect={setSelectedPreset} />
          <ReferenceImageInput onExtract={updateRamps} onPreview={setPreview} previewUrl={draft.referencePreviewUrl} />
          <div className="h-px bg-studio-border" /><ContractControls contract={draft.styleContract} onChange={updateContract} />
          {/* // [TEMP-DISABLED:MCP-UI] DO NOT DELETE — re-enable when MCP npm package is published
          <div className="rounded-lg border border-[#a592ff]/25 bg-[#a592ff]/5 p-3.5">
            <label className="relative flex cursor-pointer items-center gap-2.5 font-semibold"><Bot size={19} className="shrink-0 text-[#c0afff]" /><span>{t('useAiAgent')}</span>
              <input className="peer absolute size-px opacity-0" type="checkbox" role="switch" checked={useAgent} onChange={event => setUseAgent(event.target.checked)}
                aria-controls="wizard-agent-setup" aria-expanded={useAgent} /><span className="relative ms-auto h-6 w-10 shrink-0 rounded-full bg-studio-border-strong p-[3px] transition-colors duration-200 after:block after:size-[18px] after:rounded-full after:bg-studio-text after:transition-transform after:duration-200 peer-checked:bg-[#7d62d1] peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4 peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-2 motion-reduce:transition-none motion-reduce:after:transition-none" aria-hidden="true" /></label>
            <p className="mt-2 text-[13px] text-studio-muted">{t('manualNotice')}</p>
          </div>
          <div id="wizard-agent-setup" className={`grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none ${useAgent ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`} aria-hidden={!useAgent} inert={!useAgent}>
            <div className="min-h-0 overflow-hidden"><AgentWizardPanel contract={draft.styleContract} onChange={updateContract}
              hasReference={Boolean(draft.referencePreviewUrl)} /></div>
          </div> */}
        </div>
         <div className="flex items-center justify-between border-t border-studio-border px-[22px] py-[15px] max-[460px]:px-3.5"><Button variant="ghost" onClick={() => navigate('/')}>{t('cancel')}</Button>
           <SubmitButton variant="primary" className="min-h-12! px-5!">{t('createProject')}</SubmitButton></div>
        </form><RampPreviewPanel contract={draft.styleContract} onChange={updateContract} presetId={selectedPreset} /></div>
    </main></div>
  )
}
