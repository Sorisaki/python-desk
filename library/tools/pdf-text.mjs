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
import { extractPureNodePdfText } from './lib/pdf.mjs'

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

const out = extractPureNodePdfText(readFileSync(file))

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
