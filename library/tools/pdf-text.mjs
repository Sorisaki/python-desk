// Extract readable text from a PDF without external dependencies.
//
// Usage:
//   node library/tools/pdf-text.mjs <file.pdf> [--pages N] [--grep "phrase"]
//
// It inflates FlateDecode content streams, keeps text-showing operators, and
// prints what it finds. Extraction is approximate: ligatures, hyphenation, and
// font-specific encodings may be mangled. Use it to confirm what a document
// says and where, then quote from the page itself.
import { readFileSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

const [file, ...rest] = process.argv.slice(2)
if (!file) {
  console.error('usage: node pdf-text.mjs <file.pdf> [--grep "phrase"]')
  process.exit(1)
}
const grepIndex = rest.indexOf('--grep')
const phrase = grepIndex >= 0 ? rest[grepIndex + 1] : null
const limitIndex = rest.indexOf('--limit')
const limit = limitIndex >= 0 ? Number(rest[limitIndex + 1]) : 4000
const fromIndex = rest.indexOf('--from')
const from = fromIndex >= 0 ? Number(rest[fromIndex + 1]) : 0

const buffer = readFileSync(file)
const chunks = []
let offset = 0
while (true) {
  const start = buffer.indexOf('stream', offset)
  if (start < 0) break
  let from = start + 6
  if (buffer[from] === 0x0d) from++
  if (buffer[from] === 0x0a) from++
  const end = buffer.indexOf('endstream', from)
  if (end < 0) break
  const raw = buffer.subarray(from, end)
  try {
    chunks.push(inflateSync(raw).toString('latin1'))
  } catch {
    // Uncompressed or unsupported filter: keep the raw bytes if they look like text.
    const text = raw.toString('latin1')
    if (text.includes('BT')) chunks.push(text)
  }
  offset = end + 9
}

const decode = s => s
  .replace(/\\([nrtbf()\\])/g, (_, c) => ({ n: '\n', r: '\r', t: '\t', b: '', f: '', '(': '(', ')': ')', '\\': '\\' })[c])
  .replace(/\\[0-7]{1,3}/g, m => String.fromCharCode(parseInt(m.slice(1), 8)))

let out = ''
for (const chunk of chunks) {
  for (const block of chunk.matchAll(/BT([\s\S]*?)ET/g)) {
    const body = block[1]
    for (const show of body.matchAll(/\(((?:\\.|[^\\()])*)\)\s*Tj|\[((?:[^\][]|\\.)*)\]\s*TJ|T\*|Td|TD/g)) {
      if (show[1] !== undefined) out += decode(show[1])
      else if (show[2] !== undefined) {
        for (const part of show[2].matchAll(/\(((?:\\.|[^\\()])*)\)/g)) out += decode(part[1])
      } else if (show[0] === 'T*') out += '\n'
    }
    out += '\n'
  }
}
out = out.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n')

if (phrase) {
  const lower = out.toLowerCase()
  const needle = phrase.toLowerCase()
  let shown = 0
  let index = lower.indexOf(needle)
  while (index >= 0 && shown < 3) {
    console.log('...' + out.slice(Math.max(0, index - 60), index + 420).replace(/\s+/g, ' ') + '...')
    console.log('')
    shown++
    index = lower.indexOf(needle, index + needle.length)
  }
  if (!shown) console.log('no match for: ' + phrase)
} else {
  console.log(out.slice(from, from + limit))
}
