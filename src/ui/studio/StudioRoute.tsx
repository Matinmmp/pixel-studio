import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { StudioWorkspace } from './StudioWorkspace'
import { Button } from '../primitives'

export default function StudioRoute() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  const { t, language } = useTranslation()
  const project = useStudioStore(state => state.project)
  const openProject = useStudioStore(state => state.openProject)
  const [notFoundId, setNotFoundId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (projectId && useStudioStore.getState().project?.id !== projectId) {
      void openProject(projectId).then(found => {
        if (active && (!found || useStudioStore.getState().project?.id !== projectId)) setNotFoundId(projectId)
      }).catch(() => { if (active) setNotFoundId(projectId) })
    }
    return () => { active = false }
  }, [projectId, openProject])

  if (project?.id === projectId) return <StudioWorkspace />
  if (!projectId || notFoundId === projectId) return <main className="grid min-h-dvh place-items-center bg-studio-bg p-6 text-studio-text" dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <title>{language === 'fa' ? 'پروژه پیدا نشد — پیکسل استودیو' : 'Project Not Found — Pixel Studio'}</title>
    <section className="flex max-w-[420px] flex-col items-center justify-center gap-3.5 rounded-2xl border border-studio-border bg-studio-surface p-8 text-center text-studio-muted">
      <h1 className="text-xl font-semibold text-studio-text">{t('projectNotFound')}</h1>
      <Button variant="primary" onClick={() => navigate('/')}>{t('backHome')}</Button>
    </section>
  </main>
  return <main className="grid min-h-dvh place-items-center bg-studio-bg p-6 text-studio-text" role="status" dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <title>{language === 'fa' ? 'در حال بارگذاری پروژه — پیکسل استودیو' : 'Loading Project — Pixel Studio'}</title>
    <div className="flex items-center justify-center gap-3.5 rounded-2xl border border-studio-border bg-studio-surface px-[26px] py-[22px] text-studio-muted"><span className="size-5 rounded-full border-2 border-studio-border border-t-studio-purple motion-safe:animate-spin" aria-hidden="true" />{t('loadingProject')}</div>
  </main>
}
