import { useEffect, useState } from 'react'
import { ArrowUpRight, Clock3, FolderOpen, Trash2 } from 'lucide-react'
import type { Project } from '../core/types'
import { listProjects } from '../store/db'
import { useTranslation } from '../i18n'
import { Button, IconButton } from './primitives'

export function SavedProjects({ refreshKey, onDelete, onOpen }: { refreshKey: number; onDelete(project: Project): void; onOpen(id: string): void }) {
  const [projects, setProjects] = useState<Project[]>([])
  const { t, language } = useTranslation()
  useEffect(() => {
    let active = true
    void listProjects().then(items => {
      if (active) setProjects(items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
    })
    return () => { active = false }
  }, [refreshKey])
  return (
      <section className="px-4 pb-[52px] pt-4 max-[620px]:px-0 max-[620px]:pb-10">
      <div className="mb-[17px] flex items-end justify-between"><div><p className="mb-1.5 text-[13px] font-medium uppercase tracking-widest text-studio-muted">{t('libraryEyebrow')}</p><h2 className="text-xl font-semibold">{t('savedProjects')}</h2></div><span className="inline-grid h-[25px] min-w-[26px] place-items-center rounded-md border border-studio-border bg-white/[.02] font-mono text-[13px] text-studio-muted">{projects.length}</span></div>
      {!projects.length ? <div className="flex min-h-[92px] items-center gap-3 rounded-lg border border-dashed border-studio-border px-5 py-4 text-studio-muted"><FolderOpen size={21} /><p className="text-sm">{t('noProjects')}</p></div> :
        <div className="overflow-hidden rounded-lg border border-studio-border bg-studio-surface">{projects.map(project => (
          <article className="flex min-h-[84px] items-center gap-[15px] border-b border-white/5 px-[15px] py-3 last:border-0 max-[620px]:gap-2.5 max-[620px]:px-2.5" key={project.id}>
            <div className="grid size-[52px] shrink-0 place-items-center rounded-md border border-studio-border-strong bg-[radial-gradient(circle_at_55%_43%,#b6f36a23,#242a25_45%,#141820_76%)] max-[620px]:size-[43px]"><span className="size-5 border-[3px] border-accent/60 bg-accent/20 shadow-[4px_-4px_0_-1px_#dcf8a0a8]" /></div>
            <div className="min-w-0 flex-1"><h3 className="overflow-hidden text-ellipsis whitespace-nowrap text-sm font-medium text-studio-text">{project.name}</h3><div className="mt-1 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-sm text-studio-muted max-[620px]:gap-x-2 max-[620px]:text-[13px]"><span>{project.assets.length} {t('assets')}</span><span>{project.styleContract.baseTileSize}×{project.styleContract.baseTileSize}</span><span className="inline-flex items-center gap-1"><Clock3 size={12} />{new Date(project.updatedAt).toLocaleDateString(language === 'fa' ? 'fa-IR' : 'en-US')}</span></div></div>
            <div className="flex shrink-0 items-center gap-1.5"><Button size="sm" variant="primary" className="max-[620px]:min-h-8 max-[620px]:px-2" onClick={() => onOpen(project.id)}>{t('open')} <ArrowUpRight size={14} /></Button><IconButton variant="ghost" className="border-transparent text-studio-muted hover:border-danger/30 hover:bg-danger/5 hover:text-danger" aria-label={t('delete')} onClick={() => onDelete(project)}><Trash2 size={16} /></IconButton></div>
          </article>
        ))}</div>}
      </section>
  )
}
