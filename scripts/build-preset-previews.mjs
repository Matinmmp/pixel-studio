import { readdir, mkdir, writeFile } from 'node:fs/promises'
import { resolve, extname, basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { createServer } from 'vite'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const sourceDirs = [resolve(root, 'assets/raw-presets'), resolve(root, 'src/assets/raw-presets')]
const outputMaster = resolve(root, 'public/presets/master')
const outputThumbs = resolve(root, 'public/presets/thumbs')
const accepted = new Set(['.jpg', '.jpeg', '.png', '.webp'])

async function findSources() {
  const files = new Map()
  for (const directory of sourceDirs) {
    let entries = []
    try { entries = await readdir(directory) } catch { continue }
    for (const name of entries) {
      const extension = extname(name).toLowerCase()
      if (!accepted.has(extension)) continue
      const slug = basename(name, extname(name)).toLowerCase()
      const rank = extension === '.jpg' || extension === '.jpeg' ? 0 : extension === '.png' ? 1 : 2
      const current = files.get(slug)
      if (!current || rank < current.rank) files.set(slug, { path: resolve(directory, name), rank })
    }
  }
  return files
}

function paletteRgba(indices, palette) {
  const rgba = new Uint8Array(indices.length * 4)
  indices.forEach((index, pixel) => {
    if (index === 0) return
    rgba.set(palette.rgba[index], pixel * 4)
  })
  return rgba
}

const vite = await createServer({ configFile: false, root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' })
try {
  const [{ STYLE_PRESETS }, { flattenRamps }, preview] = await Promise.all([
    vite.ssrLoadModule('/src/core/presets.ts'),
    vite.ssrLoadModule('/src/core/palette.ts'),
    vite.ssrLoadModule('/src/core/presetPreview.ts'),
  ])
  const sources = await findSources()
  await mkdir(outputMaster, { recursive: true }); await mkdir(outputThumbs, { recursive: true })
  for (const preset of STYLE_PRESETS) {
    const slug = preview.getPresetPreviewSlug(preset.id)
    const source = sources.get(slug)
    if (!source) throw new Error(`Missing raw image for ${slug} in assets/raw-presets or src/assets/raw-presets`)
    const masterWebp = await sharp(source.path).resize(480, 270, { fit: 'cover' }).webp({ quality: 85 }).toBuffer()
    await writeFile(resolve(outputMaster, `${slug}.webp`), masterWebp)
    const input = await sharp(masterWebp).resize(160, 90, { fit: 'fill', kernel: sharp.kernel.nearest })
      .ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const palette = flattenRamps(preset.styleContract.ramps)
    const indices = preview.quantizeSceneRgba(new Uint8ClampedArray(input.data), input.info.width,
      input.info.height, 160, 90, palette, preset.styleContract.shadingStyle)
    const thumb = await sharp(paletteRgba(indices, palette), { raw: { width: 160, height: 90, channels: 4 } })
      .webp({ quality: 100, lossless: true }).toBuffer()
    await writeFile(resolve(outputThumbs, `${slug}.webp`), thumb)
  }
  console.log(`Built ${STYLE_PRESETS.length} master and ${STYLE_PRESETS.length} palette-quantized thumbnail WebPs.`)
} finally {
  await vite.close()
}
