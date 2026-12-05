import { useEffect, useState } from 'react'
import { flattenRamps } from '../../core/palette'
import { getPresetPreviewSlug, PRESET_PREVIEW_DIMENSIONS, quantizeSceneRgba } from '../../core/presetPreview'
import type { StyleContract } from '../../core/types'
import { loadPresetMaster, type MasterScene } from './scenePreviewAssets'

export function useScenePreview(presetId: string, contract: StyleContract) {
  const slug = getPresetPreviewSlug(presetId)
  const [loaded, setLoaded] = useState<{ slug: string; scene: MasterScene | null } | null>(null)
  const palette = flattenRamps(contract.ramps)
  const { width, height } = PRESET_PREVIEW_DIMENSIONS[contract.baseTileSize]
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

  const pixels = master
    ? quantizeSceneRgba(master.rgba, master.width, master.height, width, height, palette, contract.shadingStyle)
    : null

  return { available, pixels, width, height }
}
