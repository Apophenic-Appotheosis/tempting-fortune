'use strict'

// Rebuild with node visuals/src/type.cjs. At 8, 16, 24... px per em the
// artwork has integral pixels, including the one-pixel advance after each glyph.
const fs = require('node:fs')
const path = require('node:path')
const pixels = require('./font.cjs')
const unit = 128
const em = 8 * unit
const cap = 7 * unit
const cat = (...buffers) => Buffer.concat(buffers)
const ascii = s => Buffer.from(s, 'ascii')

function words(...values) {
  const b = Buffer.alloc(values.length * 2)
  values.forEach((v, i) => b.writeUInt16BE(v & 0xffff, i * 2))
  return b
}

function longs(...values) {
  const b = Buffer.alloc(values.length * 4)
  values.forEach((v, i) => b.writeUInt32BE(v >>> 0, i * 4))
  return b
}

function pad(b) {
  return cat(b, Buffer.alloc((-b.length) & 3))
}

function checksum(b) {
  let sum = 0
  for (let i = 0; i < b.length; i += 4) sum = (sum + b.readUInt32BE(i)) >>> 0
  return sum
}

function searchFields(count, stride) {
  const power = Math.floor(Math.log2(count))
  const size = 2 ** power * stride
  return words(size, power, count * stride - size)
}

// Keep the ink on the right of each directed edge. Adjacent pixels cancel
// their shared edges. A right turn at a diagonal contact separates corners.
function trace(rows) {
  const stride = rows[0].length + 1
  const step = [1, -stride, -1, stride]
  const edges = new Set()
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '#') continue
      let v = (rows.length - y) * stride + x
      for (let d = 0; d < 4; d++) {
        const next = v + step[d]
        if (!edges.delete(next * 4 + ((d + 2) % 4))) edges.add(v * 4 + d)
        v = next
      }
    }
  })
  const loops = []
  while (edges.size) {
    const first = edges.values().next().value
    const start = first >> 2
    let v = start, d = first % 4
    const loop = []
    do {
      if (!edges.delete(v * 4 + d)) throw new Error('Broken pixel outline')
      v += step[d]
      const next = v === start ? first % 4 :
        [(d + 1) % 4, d, (d + 3) % 4].find(t => edges.has(v * 4 + t))
      if (next !== d) loop.push([(v % stride) * unit, Math.floor(v / stride) * unit])
      d = next
    } while (v !== start)
    loops.push(loop)
  }
  return loops
}

function glyph(rows) {
  const loops = trace(rows)
  const points = loops.flat()
  const advance = (rows[0].length + 1) * unit
  if (!points.length) return { advance, count: 0, contours: 0, bytes: Buffer.alloc(0) }
  const [x, y] = [0, 1].map(axis => points.map(p => p[axis]))
  const deltas = a => words(...a.map((v, i) => v - (a[i - 1] || 0)))
  let last = -1
  const bytes = pad(cat(
    words(loops.length, Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)),
    words(...loops.map(loop => (last += loop.length)), 0), // no hinting instructions
    Buffer.alloc(points.length, 1), // on-curve, signed 16-bit x and y deltas
    deltas(x), deltas(y)
  ))
  return { advance, count: points.length, contours: loops.length, bytes }
}

function characterMap(keys) {
  const ids = new Map()
  keys.forEach((key, i) => {
    ids.set(key.charCodeAt(0), i + 1)
    if (/[A-Z]/.test(key)) ids.set(key.toLowerCase().charCodeAt(0), i + 1)
  })
  // Format 4 stores consecutive BMP runs as a start, end and glyph-ID delta.
  const runs = []
  for (const [code, id] of [...ids].sort((a, b) => a[0] - b[0])) {
    const prev = runs.at(-1)
    if (prev && prev.end + 1 === code && prev.delta === id - code) prev.end = code
    else runs.push({ start: code, end: code, delta: id - code })
  }
  runs.push({ start: 0xffff, end: 0xffff, delta: 1 })
  const n = runs.length
  return cat(
    words(0, 2, 0, 3), longs(20), words(3, 1), longs(20), // Unicode and Windows BMP
    words(4, 16 + 8 * n, 0, 2 * n), searchFields(n, 2),
    words(...runs.map(r => r.end), 0, ...runs.map(r => r.start), ...runs.map(r => r.delta)),
    Buffer.alloc(n * 2)
  )
}

function names() {
  const family = 'Moonlit Arcade'
  const strings = [family, 'Regular', 'Moonlit Arcade Regular 1.000', family,
    'Version 1.000', 'MoonlitArcade'].map(s => Buffer.from(s, 'utf16le').swap16())
  let offset = 0
  const records = strings.map((s, i) => {
    const record = words(3, 1, 0x0409, i + 1, s.length, offset)
    offset += s.length
    return record
  })
  return cat(words(0, records.length, 6 + records.length * 12), ...records, ...strings)
}

function assemble(tables) {
  const tags = Object.keys(tables).sort()
  let offset = 12 + tags.length * 16
  const directory = [longs(0x10000), words(tags.length), searchFields(tags.length, 16)]
  const data = []
  let head
  for (const tag of tags) {
    const block = pad(tables[tag])
    if (tag === 'head') head = offset
    directory.push(ascii(tag), longs(checksum(block), offset, tables[tag].length))
    data.push(block)
    offset += block.length
  }
  const font = cat(...directory, ...data)
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, head + 8)
  return font
}

module.exports = function makeFont() {
  const keys = Object.keys(pixels).sort()
  const missing = ['#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####']
  const glyphs = [glyph(missing), ...keys.map(k => glyph(pixels[k]))]
  const offsets = [0]
  for (const g of glyphs) offsets.push(offsets.at(-1) + g.bytes.length)
  const max = field => Math.max(...glyphs.map(g => g[field]))
  const avg = Math.round(glyphs.reduce((sum, g) => sum + g.advance, 0) / glyphs.length)
  const width = max('advance') - unit
  // A fixed build date keeps identical sources byte-identical.
  const stamp = longs(0, (Date.UTC(2026, 0, 1) - Date.UTC(1904, 0, 1)) / 1000)
  return assemble({
    'OS/2': cat(
      words(4, avg, 400, 5, 0, 640, 640, 0, 128, 640, 640, 0, 256, unit, 3 * unit, 0),
      Buffer.alloc(10), longs(1, 0xe020, 0, 0), ascii('    '),
      words(0xc0, 32, keys.at(-1).charCodeAt(0), cap, -unit, 0, cap, unit),
      longs(1, 0), words(cap, cap, 0, 32, 1)
    ),
    cmap: characterMap(keys),
    gasp: words(1, 1, 0xffff, 0),
    glyf: cat(...glyphs.map(g => g.bytes)),
    head: cat(longs(0x10000, 0x10000, 0, 0x5f0f3cf5), words(3, em), stamp, stamp,
      words(0, 0, width, cap, 0, 8, 2, 1, 0)),
    hhea: cat(longs(0x10000), words(cap, -unit, 0, max('advance'), 0, unit, width,
      1, 0, 0, 0, 0, 0, 0, 0, glyphs.length)),
    hmtx: cat(...glyphs.map(g => words(g.advance, 0))),
    loca: longs(...offsets),
    maxp: cat(longs(0x10000), words(glyphs.length, max('count'), max('contours'),
      0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)),
    name: names(),
    post: cat(longs(0x30000, 0), words(-unit, unit), longs(0, 0, 0, 0, 0))
  })
}

if (require.main === module) {
  const file = path.join(__dirname, '../assets/type/MoonlitArcade.ttf')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, module.exports())
}
