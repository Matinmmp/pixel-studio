import { z } from 'zod'

export const styleContractSchema = z.object({
  perspective: z.enum(['top-down-3/4', 'top-down', 'isometric', 'side-scroller', 'custom']),
  outlineRule: z.enum(['none', 'black', 'colored-sel-out']),
  lightDirection: z.enum(['top-left', 'top', 'top-right', 'left', 'right']),
  shadingStyle: z.enum(['flat', 'cel', 'soft']),
  baseTileSize: z.union([z.literal(8), z.literal(16), z.literal(32), z.literal(64), z.literal(128)]),
  promptNotes: z.string(),
  ramps: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    colors: z.array(z.string().regex(/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i)).min(1).max(255),
    indices: z.array(z.number().int().min(1).max(255)).optional(),
  })).min(1).max(255),
})

export const frameTarget = {
  assetId: z.string().min(1).optional(),
  clipId: z.string().min(1).optional(),
  frameIndex: z.number().int().nonnegative().optional(),
}

export const regionSchema = z.object({
  x: z.number().int(),
  y: z.number().int(),
  w: z.number().int().positive(),
  h: z.number().int().positive(),
})
