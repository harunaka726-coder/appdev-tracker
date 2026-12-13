import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SIZE = 512
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'app-icon-512.png')

const WHITE = [255, 255, 255, 255]
const STROKE = [218, 220, 224, 255]
const COLORS = [
  [123, 50, 62, 255],
  [51, 68, 112, 255],
  [62, 111, 72, 255],
  [143, 122, 50, 255],
]

function crc32(buf) {
  let c = ~0
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : c >>> 1
  }
  return ~c >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function roundedRectMask(w, h, r) {
  const mask = new Float32Array(w * h)
  const rr = Math.max(0, Math.min(r, Math.min(w, h) / 2))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let inside = 1
      if (x < rr && y < rr) {
        const dx = rr - x - 0.5
        const dy = rr - y - 0.5
        inside = Math.hypot(dx, dy) <= rr ? 1 : 0
      } else if (x >= w - rr && y < rr) {
        const dx = x + 0.5 - (w - rr)
        const dy = rr - y - 0.5
        inside = Math.hypot(dx, dy) <= rr ? 1 : 0
      } else if (x < rr && y >= h - rr) {
        const dx = rr - x - 0.5
        const dy = y + 0.5 - (h - rr)
        inside = Math.hypot(dx, dy) <= rr ? 1 : 0
      } else if (x >= w - rr && y >= h - rr) {
        const dx = x + 0.5 - (w - rr)
        const dy = y + 0.5 - (h - rr)
        inside = Math.hypot(dx, dy) <= rr ? 1 : 0
      }
      mask[y * w + x] = inside
    }
  }
  return mask
}

function fillRoundRect(px, ox, oy, w, h, r, rgba) {
  const mask = roundedRectMask(w, h, r)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[y * w + x]) continue
      const i = ((oy + y) * SIZE + (ox + x)) * 4
      px[i] = rgba[0]
      px[i + 1] = rgba[1]
      px[i + 2] = rgba[2]
      px[i + 3] = rgba[3]
    }
  }
}

function strokeRoundRect(px, ox, oy, w, h, r, rgba, thickness) {
  const outer = roundedRectMask(w, h, r)
  const inset = Math.max(1, Math.round(thickness))
  const iw = w - inset * 2
  const ih = h - inset * 2
  if (iw <= 0 || ih <= 0) return
  const innerR = Math.max(0, r - inset)
  const inner = roundedRectMask(iw, ih, innerR)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!outer[y * w + x]) continue
      const ix = x - inset
      const iy = y - inset
      const inInner = ix >= 0 && iy >= 0 && ix < iw && iy < ih && inner[iy * iw + ix]
      if (inInner) continue
      const i = ((oy + y) * SIZE + (ox + x)) * 4
      px[i] = rgba[0]
      px[i + 1] = rgba[1]
      px[i + 2] = rgba[2]
      px[i + 3] = rgba[3]
    }
  }
}

const pixels = new Uint8Array(SIZE * SIZE * 4)
for (let i = 0; i < pixels.length; i += 4) {
  pixels[i] = 255
  pixels[i + 1] = 255
  pixels[i + 2] = 255
  pixels[i + 3] = 255
}

fillRoundRect(pixels, 16, 16, 480, 480, 144, WHITE)
strokeRoundRect(pixels, 16, 16, 480, 480, 144, STROKE, 8)

const pad = 88
const gap = 28
const tile = Math.floor((SIZE - 2 * pad - gap) / 2)
const tileR = 48
const positions = [
  [pad, pad],
  [pad + tile + gap, pad],
  [pad, pad + tile + gap],
  [pad + tile + gap, pad + tile + gap],
]
positions.forEach(([x, y], i) => {
  fillRoundRect(pixels, x, y, tile, tile, tileR, COLORS[i])
})

const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE)
for (let y = 0; y < SIZE; y++) {
  const rowStart = y * (SIZE * 4 + 1)
  raw[rowStart] = 0
  Buffer.from(pixels.buffer, y * SIZE * 4, SIZE * 4).copy(raw, rowStart + 1)
}

const ihdr = Buffer.alloc(13)
ihdr.writeUInt32BE(SIZE, 0)
ihdr.writeUInt32BE(SIZE, 4)
ihdr[8] = 8
ihdr[9] = 6
ihdr[10] = 0
ihdr[11] = 0
ihdr[12] = 0

const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
])

writeFileSync(OUT, png)
console.log(`Wrote ${OUT} (${png.length} bytes, ${SIZE}x${SIZE})`)
