import type { Project } from '../core/types'
import { saveProject } from './db'

const pending = new Map<string, ReturnType<typeof setTimeout>>()

/** Each project has its own debounce so opening another project cannot cancel its save. */
export function scheduleSave(project: Project): void {
  const timer = pending.get(project.id)
  if (timer) clearTimeout(timer)
  pending.set(project.id, setTimeout(() => {
    pending.delete(project.id)
    void saveProject(project)
  }, 300))
}
