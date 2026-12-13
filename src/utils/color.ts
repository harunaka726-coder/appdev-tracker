import { APP_COLOR_PALETTE } from '../types'

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ]
}

function colorDistance(
  a: [number, number, number],
  b: [number, number, number],
): number {
  const dr = a[0] - b[0]
  const dg = a[1] - b[1]
  const db = a[2] - b[2]
  return dr * dr + dg * dg + db * db
}

export function nearestPaletteColor(hex: string): string {
  const rgb = hexToRgb(hex)
  let best: string = APP_COLOR_PALETTE[0]
  let bestDist = Infinity
  for (const c of APP_COLOR_PALETTE) {
    const d = colorDistance(rgb, hexToRgb(c))
    if (d < bestDist) {
      bestDist = d
      best = c
    }
  }
  return best
}

export function paletteColorAt(index: number): string {
  return APP_COLOR_PALETTE[index % APP_COLOR_PALETTE.length]
}

/**
 * Extract dominant non-near-white/near-black color from an image data URL,
 * then snap to the app palette.
 */
export async function extractDominantPaletteColor(
  dataUrl: string,
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const size = 64
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) {
        resolve(APP_COLOR_PALETTE[0])
        return
      }
      ctx.drawImage(img, 0, 0, size, size)
      const { data } = ctx.getImageData(0, 0, size, size)

      const buckets = new Map<string, { count: number; r: number; g: number; b: number }>()

      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3]
        if (a < 128) continue
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        // skip near-white / near-black / gray
        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        if (max < 40 || min > 230) continue
        if (max - min < 18) continue

        const key = `${r >> 4},${g >> 4},${b >> 4}`
        const prev = buckets.get(key)
        if (prev) {
          prev.count++
          prev.r += r
          prev.g += g
          prev.b += b
        } else {
          buckets.set(key, { count: 1, r, g, b })
        }
      }

      let best: { count: number; r: number; g: number; b: number } | null = null
      for (const v of buckets.values()) {
        if (!best || v.count > best.count) best = v
      }

      if (!best) {
        resolve(APP_COLOR_PALETTE[0])
        return
      }

      const hex =
        '#' +
        [
          Math.round(best.r / best.count),
          Math.round(best.g / best.count),
          Math.round(best.b / best.count),
        ]
          .map((n) => n.toString(16).padStart(2, '0'))
          .join('')
          .toUpperCase()

      resolve(nearestPaletteColor(hex))
    }
    img.onerror = () => resolve(APP_COLOR_PALETTE[0])
    img.src = dataUrl
  })
}

/** Resize image file to square data URL for localStorage */
export async function fileToIconDataUrl(file: File, size = 128): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas unsupported')

  const scale = Math.max(size / bitmap.width, size / bitmap.height)
  const w = bitmap.width * scale
  const h = bitmap.height * scale
  ctx.drawImage(bitmap, (size - w) / 2, (size - h) / 2, w, h)
  bitmap.close()
  return canvas.toDataURL('image/png')
}
