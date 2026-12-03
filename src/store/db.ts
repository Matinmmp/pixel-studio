import { openDB } from 'idb'
import type { DBSchema } from 'idb'
import type { Project } from '../core/types'

interface PixelStudioDB extends DBSchema {
  projects: { key: string; value: Project }
}

const database = openDB<PixelStudioDB>('pixel-studio-db', 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' })
  },
})

/** Store the native project graph; IndexedDB structured clone preserves Uint8Array buffers. */
export async function listProjects(): Promise<Project[]> {
  const db = await database
  return db.getAll('projects')
}

export async function loadProject(id: string): Promise<Project | undefined> {
  const db = await database
  return db.get('projects', id)
}

export async function saveProject(project: Project): Promise<void> {
  const db = await database
  await db.put('projects', project)
}

export async function deleteProject(id: string): Promise<void> {
  const db = await database
  await db.delete('projects', id)
}
