import type { Project } from '../core/types'
import { saveProject } from './db'

const pending = new Map<string, ReturnType<typeof setTimeout>>()

/** Flush the latest snapshot and cancel its older debounce before acknowledging Save Now. */
export async function saveProjectNow(project: Project): Promise<void> {
  const timer = pending.get(project.id)
  if (timer) clearTimeout(timer)
  pending.delete(project.id)
  await saveProject(project)
}

/** Each project has its own debounce so opening another project cannot cancel its save. */
export function scheduleSave(project: Project): void {
  const timer = pending.get(project.id)
  if (timer) clearTimeout(timer)
  pending.set(project.id, setTimeout(() => {
    pending.delete(project.id)
    void saveProject(project)
  }, 300))
}
