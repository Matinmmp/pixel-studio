import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight, Clock3, FolderOpen, Trash2 } from 'lucide-react'
import type { Project } from '../core/types'
import { deleteSavedProject, useStudioStore } from '../store/useStudioStore'
import { listProjects } from '../store/db'
import { useTranslation } from '../i18n'

export function SavedProjects() {
  const [projects, setProjects] = useState<Project[]>([])
  const { t, language } = useTranslation()
  const openProject = useStudioStore(state => state.openProject)
  const refresh = useCallback(async () => setProjects((await listProjects()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))), [])
  useEffect(() => {
    let active = true
    void listProjects().then(items => {
      if (active) setProjects(items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
    })
    return () => { active = false }
  }, [])
  const remove = async (id: string) => { await deleteSavedProject(id); await refresh() }
  return (
    <section className="saved-section">
      <div className="section-heading"><div><p className="eyebrow">{t('libraryEyebrow')}</p><h2>{t('savedProjects')}</h2></div><span className="count-badge">{projects.length}</span></div>
      {!projects.length ? <div className="empty-projects"><FolderOpen size={21} /><p>{t('noProjects')}</p></div> :
        <div className="project-list">{projects.map(project => (
          <article className="project-row" key={project.id}>
            <div className="project-thumb"><span className="thumb-grid" /></div>
            <div className="project-info"><h3>{project.name}</h3><div className="project-meta"><span>{project.assets.length} {t('assets')}</span><span>{project.styleContract.baseTileSize}×{project.styleContract.baseTileSize}</span><span><Clock3 size={12} />{new Date(project.updatedAt).toLocaleDateString(language === 'fa' ? 'fa-IR' : 'en-US')}</span></div></div>
            <div className="project-actions"><button className="button button-small button-primary" onClick={() => void openProject(project.id)}>{t('open')} <ArrowUpRight size={14} /></button><button className="icon-button danger-hover" aria-label={t('delete')} onClick={() => void remove(project.id)}><Trash2 size={16} /></button></div>
          </article>
        ))}</div>}
    </section>
  )
}
