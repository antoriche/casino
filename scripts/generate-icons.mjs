import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buf) {
  let c = 0xffffffff
  for (const byte of buf) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crc])
}

function png(size, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    rgba.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0))
  ])
}

function mix(a, b, t) {
  return a + (b - a) * t
}

function render(size) {
  const rgba = Buffer.alloc(size * size * 4)
  const c = size / 2
  const radius = size * 0.36
  const hole = size * 0.115
  const corner = size * 0.22
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4
      const nx = (x - c) / size
      const ny = (y - c) / size
      const d = Math.hypot(nx, ny)
      let r, g, b
      const bgT = Math.min(1, Math.max(0, (y / size) * 0.9 + d * 0.3))
      r = mix(163, 30, bgT)
      g = mix(21, 5, bgT)
      b = mix(21, 6, bgT)
      const dd = Math.hypot(x - c, y - c)
      if (dd < radius) {
        const t = Math.min(1, dd / radius)
        r = mix(255, 178, t)
        g = mix(225, 120, t)
        b = mix(140, 15, t)
        if (Math.abs(x - c) < hole && Math.abs(y - c) < hole) {
          r = 90
          g = 8
          b = 8
        }
        if (dd > radius * 0.86) {
          r = Math.min(r, 138)
          g = Math.min(g, 90)
          b = Math.min(b, 10)
        }
      }
      const rounded =
        x < corner && y < corner
          ? Math.hypot(x - corner, y - corner) > corner
          : x > size - corner && y < corner
            ? Math.hypot(x - (size - corner), y - corner) > corner
            : x < corner && y > size - corner
              ? Math.hypot(x - corner, y - (size - corner)) > corner
              : x > size - corner && y > size - corner
                ? Math.hypot(x - (size - corner), y - (size - corner)) > corner
                : false
      const alpha = rounded ? 0 : 255
      rgba[i] = Math.round(Math.min(255, r))
      rgba[i + 1] = Math.round(Math.min(255, g))
      rgba[i + 2] = Math.round(Math.min(255, b))
      rgba[i + 3] = alpha
    }
  }
  return rgba
}

mkdirSync('public/icons', { recursive: true })
for (const size of [192, 512]) {
  writeFileSync(`public/icons/icon-${size}.png`, png(size, render(size)))
  console.log(`wrote public/icons/icon-${size}.png`)
}
