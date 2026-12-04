import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useTranslation } from '../../i18n'
import { useStudioStore } from '../../store/useStudioStore'
import { StudioWorkspace } from './StudioWorkspace'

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
  if (!projectId || notFoundId === projectId) return <main className="route-state" dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <title>{language === 'fa' ? 'پروژه پیدا نشد — پیکسل استودیو' : 'Project Not Found — Pixel Studio'}</title>
    <section className="project-missing-card">
      <h1>{t('projectNotFound')}</h1>
      <button className="button button-primary" onClick={() => navigate('/')}>{t('backHome')}</button>
    </section>
  </main>
  return <main className="route-state" role="status" dir={language === 'fa' ? 'rtl' : 'ltr'}>
    <title>{language === 'fa' ? 'در حال بارگذاری پروژه — پیکسل استودیو' : 'Loading Project — Pixel Studio'}</title>
    <div className="route-loading-card"><span className="route-spinner" aria-hidden="true" />{t('loadingProject')}</div>
  </main>
}
