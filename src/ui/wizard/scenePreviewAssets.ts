export interface MasterScene { rgba: Uint8ClampedArray; width: number; height: number }

const masters = new Map<string, MasterScene>()
const pending = new Map<string, Promise<MasterScene | null>>()

function readMaster(url: string): Promise<MasterScene | null> {
  return new Promise(resolve => {
    const image = new Image()
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight
        const context = canvas.getContext('2d', { willReadFrequently: true })
        if (!context) { resolve(null); return }
        context.drawImage(image, 0, 0)
        const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
        resolve({ rgba: data, width: canvas.width, height: canvas.height })
      } catch { resolve(null) }
    }
    image.onerror = () => resolve(null)
    image.src = url
  })
}

export function loadPresetMaster(slug: string): Promise<MasterScene | null> {
  const url = `/presets/master/${slug}.webp`
  const cached = masters.get(url)
  if (cached) return Promise.resolve(cached)
  let loading = pending.get(url)
  if (!loading) {
    loading = readMaster(url).then(scene => {
      if (scene) masters.set(url, scene)
      pending.delete(url)
      return scene
    })
    pending.set(url, loading)
  }
  return loading
}
