import { z } from 'zod'
import { frameTarget } from './style.js'

// The envelope matches src/core/command-bus.ts; payload semantics remain owned by the bus.
export const commandSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    'CREATE_FOLDER', 'DELETE_FOLDER', 'CREATE_ASSET', 'DELETE_ASSET', 'UPDATE_ASSET_META',
    'CREATE_CLIP', 'DELETE_CLIP', 'UPDATE_CLIP', 'ADD_FRAME', 'CLONE_FRAME', 'DELETE_FRAME',
    'REORDER_FRAME', 'ADD_LAYER', 'DELETE_LAYER', 'UPDATE_LAYER', 'UPDATE_STYLE_CONTRACT',
    'SET_PIXELS', 'DRAW_LINE', 'DRAW_RECT', 'DRAW_CIRCLE', 'FILL_POLYGON', 'FLOOD_FILL',
    'AUTO_OUTLINE', 'SHIFT_REGION', 'RESTORE_PATCH',
  ]),
  actor: z.enum(['human', 'agent']).optional().describe('Always overwritten with agent by the MCP server.'),
  ...frameTarget,
  layerId: z.string().min(1).optional(),
  timestamp: z.string().min(1).optional(),
  payload: z.record(z.string(), z.json()).describe(
    'Core Command payload. Use palette indices and JSON number arrays for pixels; never image data.',
  ),
})
