import type { Asset, Frame, Project, StyleContract } from '../types'
import { serializeProject } from '../types'
import type { Command, CommandPayloads, CommandType } from '../command-bus'

export function style(): StyleContract {
  return {
    perspective: 'top-down-3/4', outlineRule: 'colored-sel-out', lightDirection: 'top-left',
    shadingStyle: 'cel', baseTileSize: 16, promptNotes: 'Keep clear silhouettes and clustered contrast.',
    ramps: [{ id: 'red', name: 'Red', colors: ['#180808', '#882222', '#ff8888'] },
      { id: 'blue', name: 'Blue', colors: ['#081828', '#224488', '#88bbff'] }],
  }
}

export function frame(pixels: Uint8Array, id = 'frame'): Frame {
  return { id, layers: [{ id: 'layer', name: 'Layer', visible: true, opacity: 1, locked: false, pixels }] }
}

export function asset(width = 8, height = 8): Asset {
  return { id: 'asset', name: 'Hero', folderId: null, width, height, pivot: { x: width / 2, y: height }, summary: '',
    clips: [{ id: 'clip', name: 'default', fps: 12, loop: true, frames: [frame(new Uint8Array(width * height))] }] }
}

export function project(width = 8, height = 8): Project {
  return { id: 'project', name: 'Test project', createdAt: '2026-12-03T00:00:00Z', updatedAt: '2026-12-03T00:00:00Z',
    styleContract: style(), folders: [], assets: [asset(width, height)] }
}

export function command<T extends CommandType>(type: T, payload: CommandPayloads[T], extra: Partial<Omit<Command<T>, 'type' | 'payload'>> = {}): Command<T> {
  return { id: `test:${type}`, type, actor: 'human', assetId: 'asset', clipId: 'clip', frameIndex: 0, layerId: 'layer',
    ...extra, payload } as Command<T>
}

export function bytes(state: Project): string { return JSON.stringify(serializeProject(state)) }
export function pixels(state: Project): Uint8Array { return state.assets[0].clips[0].frames[0].layers[0].pixels }
export function occupied(buffer: Uint8Array): number[] { return Array.from(buffer.keys()).filter(i => buffer[i] !== 0) }
