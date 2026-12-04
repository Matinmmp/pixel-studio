import { useEffect, useMemo, useState } from 'react'
import { flattenRamps } from '../../core/palette'
import { getPresetPreviewSlug, PRESET_PREVIEW_DIMENSIONS, quantizeSceneRgba } from '../../core/presetPreview'
import type { StyleContract } from '../../core/types'
import { loadPresetMaster, type MasterScene } from './scenePreviewAssets'

const quantizedBuffers = new Map<string, Uint8Array>()

function structureSignature(ramps: StyleContract['ramps']): string {
  const palette = flattenRamps(ramps)
  const slots: string[] = []
  for (let index = 1; index <= 255; index++) {
    const allocation = palette.getRampForIndex(index)
    if (allocation) slots.push(`${index}:${allocation.ramp.id}:${allocation.colorOffset}`)
  }
  return slots.join('|')
}

export function useScenePreview(presetId: string, contract: StyleContract) {
  const slug = getPresetPreviewSlug(presetId)
  const [loaded, setLoaded] = useState<{ slug: string; scene: MasterScene | null } | null>(null)
  const signature = useMemo(() => structureSignature(contract.ramps), [contract.ramps])
  const palette = useMemo(() => flattenRamps(contract.ramps), [contract.ramps])
  const { width, height } = PRESET_PREVIEW_DIMENSIONS[contract.baseTileSize]
  const key = `${slug}|${contract.baseTileSize}|${contract.shadingStyle}|${signature}`
  const master = loaded?.slug === slug ? loaded.scene : null
  const available = loaded?.slug === slug ? Boolean(loaded.scene) : null

  useEffect(() => {
    let active = true
    void loadPresetMaster(slug).then(scene => {
      if (!active) return
      setLoaded({ slug, scene })
    })
    return () => { active = false }
  }, [slug])

  const pixels = useMemo(() => {
    if (!master) return null
    let pixels = quantizedBuffers.get(key)
    if (!pixels) {
      pixels = quantizeSceneRgba(master.rgba, master.width, master.height, width, height, palette, contract.shadingStyle)
      quantizedBuffers.set(key, pixels)
    }
    return pixels
  }, [master, key, width, height, palette, contract.shadingStyle])

  return { available, pixels, width, height }
}
