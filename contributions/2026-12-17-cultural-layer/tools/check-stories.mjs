// Checks stories.json against the live course. Run from the repository root:
//   outputs/python-tutor/windows/node.exe contributions/2026-12-17-cultural-layer/tools/check-stories.mjs [--catalog path]
// Needs no network. Reports a lesson, section or paragraph that has moved, a visual spot that does not exist,
// a repeated sentence, and text that breaks the house style. Exits 1 on any error.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PUBLIC = 'outputs/python-tutor/public/'
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null }
const { stories, historyNoteCaptions } = JSON.parse(readFileSync(join(HERE, '../stories.json'), 'utf8'))
const CATALOG = arg('catalog') || 'contributions/2026-12-16-visual-spots/catalog.json'
const catalog = existsSync(CATALOG) ? JSON.parse(readFileSync(CATALOG, 'utf8')) : null

const errors = [], warnings = []
const words = t => (t || '').split(/\s+/).filter(Boolean)
const norm = s => String(s ?? '').normalize('NFC').replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
  .replace(/[“”"]/g, '"').replace(/[‘’']/g, "'").replace(/\\(['"\\])/g, '$1').replace(/\*\*/g, '').replace(/\s+/g, ' ').toLowerCase()
// The lesson text lives in string literals in the public modules, so a paragraph's opening words can be found there.
const source = readdirSync(PUBLIC).filter(f => f.endsWith('.mjs')).map(f => norm(readFileSync(PUBLIC + f, 'utf8'))).join('\n')

const ids = new Set(), sentences = new Map()
for (const s of stories) {
  if (ids.has(s.id)) errors.push(`${s.id}: duplicate id`); ids.add(s.id)
  // textbook sections are named by the book builder: lesson id plus -predict, -model or -problems
  for (const id of [s.lesson, s.section.replace(/-(predict|model|problems|lab)$/, '')]) if (!source.includes(`'${id.toLowerCase()}'`) && !source.includes(`"${id.toLowerCase()}"`)) errors.push(`${s.id}: ${id} is not in the live course`)
  if (!s.anchorQuote || !source.includes(words(norm(s.anchorQuote)).slice(0, 5).join(' '))) warnings.push(`${s.id}: opening words of ${s.anchor} not found: “${s.anchorQuote}”`)
  const bw = words(s.body.join(' ')).length, [lo, hi] = s.size === 'major' ? [250, 560] : [60, 205]
  if (bw < lo || bw > hi) errors.push(`${s.id}: ${bw} words in a ${s.size} story`)
  if (s.size === 'major' && !(s.dek && s.bench)) errors.push(`${s.id}: a major story needs a dek and a bench`)
  if (!s.claims?.length || s.claims.some(c => !/^https?:/.test(c.url))) errors.push(`${s.id}: a claim has no url`)
  if (![...(s.sources?.primary || []), ...(s.sources?.secondary || [])].length) errors.push(`${s.id}: no sources`)
  const printed = [s.title, s.dek, ...s.body, s.bench, s.contested, ...s.captions.map(c => c.caption), ...s.new_visuals.map(v => v.caption)].filter(Boolean)
  for (const t of printed) {
    if (/—|[A-Za-zà-ÿ]!|"|<\/?[a-z]|\*\*|(?<![\p{L}\d])_\p{L}/u.test(t)) errors.push(`${s.id}: em dash, exclamation mark or markup in “${t.slice(0, 50)}”`)
    if (/\blesson’s [LPMR]\d|\b[PMX]\d{1,2}-\d{2}\b/.test(t)) errors.push(`${s.id}: internal label in “${t.slice(0, 50)}”`)
    for (const x of t.split(/(?<=[.?])\s+/).map(norm).filter(x => x.length > 30)) { if (sentences.has(x) && sentences.get(x) !== s.id) errors.push(`${s.id}: repeats a sentence of ${sentences.get(x)}`); else sentences.set(x, s.id) }
  }
}
if (catalog) {
  const spots = Object.fromEntries(catalog.spots.map(s => [s.id, s]))
  for (const s of stories) for (const c of [...s.captions, ...s.visual_cues]) if (!spots[c.spot]) errors.push(`${s.id}: no visual spot ${c.spot}`)
  for (const c of historyNoteCaptions) if (!spots[c.spot]) errors.push(`caption for missing spot ${c.spot}`)
  const told = new Set(stories.map(s => s.lesson))
  for (const l of catalog.lessons) if (!told.has(l.id)) errors.push(`${l.id}: no story`)
} else warnings.push(`visual-spot catalog not found at ${CATALOG}; spot ids were not checked (it arrives with PR #161)`)

for (const e of errors) console.log('ERROR ' + e)
for (const w of warnings) console.log('warn  ' + w)
console.log(`${stories.length} stories, ${stories.reduce((a, s) => a + s.claims.length, 0)} sourced claims, ${errors.length} errors, ${warnings.length} warnings`)
process.exit(errors.length ? 1 : 0)
