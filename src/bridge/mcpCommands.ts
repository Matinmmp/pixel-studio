import type { Command } from '../core/command-bus'
import { useStudioStore } from '../store/useStudioStore'
import { activeProject, optionalId, record, resolveTarget } from './mcpTargets'
import type { Params } from './mcpTargets'

const drawingTypes = new Set(['SET_PIXELS', 'DRAW_LINE', 'DRAW_RECT', 'DRAW_CIRCLE',
  'FILL_POLYGON', 'FLOOD_FILL', 'AUTO_OUTLINE', 'SHIFT_REGION'])
const assetTypes = new Set(['DELETE_ASSET', 'UPDATE_ASSET_META', 'CREATE_CLIP'])
const clipTypes = new Set(['DELETE_CLIP', 'UPDATE_CLIP', 'ADD_FRAME', 'CLONE_FRAME', 'DELETE_FRAME', 'REORDER_FRAME'])
const layerTypes = new Set(['ADD_LAYER', 'DELETE_LAYER', 'UPDATE_LAYER'])

export function executeAgentCommand(params: Params) {
  activeProject()
  const input = record(params.command, 'command')
  optionalId(input, 'id'); optionalId(input, 'type')
  if (input.id === undefined || input.type === undefined) throw new Error('Command id and type are required')
  record(input.payload, 'command.payload')
  for (const key of ['assetId', 'clipId', 'layerId', 'timestamp']) optionalId(input, key)
  const type = input.type as string
  const targets: Params = {}
  if (drawingTypes.has(type) || layerTypes.has(type) || clipTypes.has(type) || assetTypes.has(type)) {
    const target = resolveTarget(input)
    targets.assetId = target.asset.id
    if (!assetTypes.has(type)) Object.assign(targets, { clipId: target.clip.id, frameIndex: target.frameIndex })
    if (drawingTypes.has(type) || layerTypes.has(type)) targets.layerId = target.layer.id
  }
  // The core validates JSON transport, command type, payload semantics and locked layers.
  const command = { ...input, ...targets, actor: 'agent' } as Command
  const state = useStudioStore.getState()
  state.dispatchCommand(command)
  state.setIsPlaying(false)
  return { ok: true, id: command.id }
}
