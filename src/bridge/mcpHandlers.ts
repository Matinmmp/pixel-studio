import { validateStyleContract } from '../core/palette'
import type { StyleContract } from '../core/types'
import { useStudioStore } from '../store/useStudioStore'
import { executeAgentCommand } from './mcpCommands'
import { folderManifest, inspectRegion, lintTarget, paletteLegend } from './mcpInspection'
import { optionalId, record } from './mcpTargets'
import type { Params } from './mcpTargets'

function wizardDraft() {
  const draft = useStudioStore.getState().wizardDraft
  return { name: draft.name, styleContract: draft.styleContract, hasReferenceImage: Boolean(draft.referencePreviewUrl) }
}

function updateWizard(params: Params) {
  const state = useStudioStore.getState()
  const patch: Partial<typeof state.wizardDraft> = {}
  if (params.name !== undefined) {
    if (typeof params.name !== 'string') throw new TypeError('name must be a string')
    patch.name = params.name
  }
  if (params.styleContract !== undefined) {
    const fields = record(params.styleContract, 'styleContract')
    const style = { ...state.wizardDraft.styleContract, ...fields } as StyleContract
    validateStyleContract(style)
    patch.styleContract = structuredClone(style)
  }
  state.updateWizardDraft(patch)
  return wizardDraft()
}

/** Synchronous transport-independent dispatcher; all project mutations use the command bus. */
export function handleMcpRequest(method: string, params: Params): unknown {
  record(params, 'params')
  const state = useStudioStore.getState()
  let result: unknown
  switch (method) {
    case 'get_project_brief': {
      const project = state.project
      result = project ? {
        id: project.id, name: project.name, styleContract: project.styleContract, paletteLegend: paletteLegend(),
        folders: project.folders.map(({ id, name, parentId }) => ({ id, name, parentId })),
        assets: project.assets.map(({ id, name, folderId, width, height, clips, summary }) => ({
          id, name, folderId, width, height, clips: clips.map(clip => ({ id: clip.id, name: clip.name })), summary,
        })),
      } : null
      break
    }
    case 'get_active_context': {
      const { activeView, activeAssetId, activeClipId, activeFrameIndex, activeLayerId, selectionBox } = state
      result = { activeView, activeAssetId, activeClipId, activeFrameIndex, activeLayerId, selectionBox }
      break
    }
    case 'get_folder_manifest': result = folderManifest(params); break
    case 'get_wizard_draft': result = wizardDraft(); break
    case 'update_wizard_draft': result = updateWizard(params); break
    case 'inspect_region_ascii': result = inspectRegion(params); break
    case 'get_reference_draft': result = {
      available: Boolean(state.referenceOverlay?.asciiDraft), asciiDraft: state.referenceOverlay?.asciiDraft ?? null,
    }; break
    case 'execute_command': result = executeAgentCommand(params); break
    case 'lint_asset': optionalId(params, 'assetId'); result = lintTarget(params); break
    default: throw new Error(`Unknown MCP method: ${method}`)
  }
  // Never hand callers a mutable reference into Zustand/Immer state.
  return structuredClone(result)
}
