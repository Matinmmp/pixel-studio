import { validateProject } from '../../../core/command-bus'
import type { Project } from '../../../core/types'
import { archiveProjectShape } from './archiveShape'

function decodePixels(value: unknown): Uint8Array {
  if (typeof value !== 'string' || value.length > 21848
    || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
    throw new TypeError('Invalid Base64 pixel buffer')
  }
  const binary = atob(value)
  if (btoa(binary) !== value) throw new TypeError('Noncanonical Base64 pixel buffer')
  return Uint8Array.from(binary, character => character.charCodeAt(0))
}

/** Base64 exists only inside this downloaded JSON file; native projects retain index bytes. */
export function serializeProjectToPxproj(project: Project): Blob {
  validateProject(project)
  const archive = { format: 'pixel-studio', version: 1, ...archiveProjectShape(project) }
  const json = JSON.stringify(archive, (_, value: unknown) => value instanceof Uint8Array
    ? btoa(String.fromCharCode(...value)) : value, 2)
  return new Blob([json], { type: 'application/json' })
}

export function deserializePxprojToProject(jsonText: string): Project {
  const source = JSON.parse(jsonText, (key, value: unknown) => key === 'pixels' ? decodePixels(value) : value)
  if (!source || typeof source !== 'object' || Array.isArray(source)
    || (source.format !== undefined && source.format !== 'pixel-studio')
    || (source.version !== undefined && source.version !== 1)) throw new TypeError('Unsupported project archive')
  // Always fork imported backups, including archives missing an ID, to protect saved projects.
  const project = archiveProjectShape({ ...source, id: crypto.randomUUID() } as Project)
  validateProject(project)
  if (![project.createdAt, project.updatedAt].every(date => Number.isFinite(Date.parse(date)))) {
    throw new TypeError('Invalid project dates')
  }
  return project
}
