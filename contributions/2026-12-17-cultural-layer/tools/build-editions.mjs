// Prints the stories and the visual spots together, lesson by lesson, in reading order. Run from the repository root:
//   outputs/python-tutor/windows/node.exe contributions/2026-12-17-cultural-layer/tools/build-editions.mjs [--catalog path]
// Reads stories.json and the visual-spot catalog (contributions/2026-12-16-visual-spots/catalog.json, PR #161).
// Writes woven.json (the reading order), PHYSICS.md and MATHS-FOR-PHYSICS.md beside stories.json.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..')
const i = process.argv.indexOf('--catalog')
const CATALOG = i > 0 ? process.argv[i + 1] : 'contributions/2026-12-16-visual-spots/catalog.json'
if (!existsSync(CATALOG)) { console.error(`No visual-spot catalog at ${CATALOG}. It arrives with PR #161; pass --catalog to use another copy.`); process.exit(1) }
const catalog = JSON.parse(readFileSync(CATALOG, 'utf8'))
const { stories, historyNoteCaptions } = JSON.parse(readFileSync(join(OUT, 'stories.json'), 'utf8'))
const lessonById = Object.fromEntries(catalog.lessons.map(l => [l.id, l]))
const spotById = Object.fromEntries(catalog.spots.map(s => [s.id, s]))
const storyById = Object.fromEntries(stories.map(s => [s.id, s]))
const problems = []

// What the stories give each visual spot: a caption to print, or a cue for the person who draws it.
const forSpot = {}
const give = (spot, entry) => { if (!spotById[spot]) problems.push(`unknown spot ${spot}`); (forSpot[spot] ??= []).push(entry) }
for (const c of historyNoteCaptions) give(c.spot, { role: 'caption', story: null, text: c.caption, source: c.source })
for (const s of stories) {
  if (!lessonById[s.lesson]) problems.push(`${s.id}: unknown lesson ${s.lesson}`)
  for (const c of s.captions) give(c.spot, { role: 'caption', story: s.id, text: c.caption })
  for (const c of s.visual_cues) give(c.spot, { role: 'cue', story: s.id, text: c.cue })
}

// Reading order: section, then the paragraph an item is anchored to, then before, beside or after it.
const rank = (a, course) => {
  if (a === 'margin' && course === 'physics') return 2 // a Physics margin note belongs to the whole part, so it reads with the opening
  const [, word = '', n = 0] = /^([A-Za-z]+)(\d*)$/.exec(a || '') || []
  return ({ opening: 0, history: 1, l: 10, prediction: 40, p: 50, m: 80, worked: 90, example: 92, bridge: 93, r: 94, check: 97, checkpoint: 97, margin: 98, questions: 99, closing: 200 }[word.toLowerCase()] ?? 150) + n * 0.01
}
const shift = p => ({ before: -0.004, opening: -0.5, beside: 0.001, margin: 0.002, after: 0.003, 'inside worked reasoning': 0.002, 'upgrade existing': 0.001, closing: 0.5 }[p] ?? 0)
const place = x => Math.max(0, Object.keys(lessonById[x.lesson].sections).indexOf(x.section)) * 1000 + rank(x.anchor, lessonById[x.lesson].course) + shift(x.placement)
const woven = catalog.lessons.map(l => ({
  lesson: l.id, course: l.course,
  blocks: [
    ...catalog.spots.filter(s => s.lesson === l.id).map(s => ({ visual: s.id, at: place(s) })),
    ...stories.filter(s => s.lesson === l.id).map(s => ({ story: s.id, at: place(s) }))
  ].sort((a, b) => a.at - b.at).map(({ at, ...b }) => b)
}))
writeFileSync(join(OUT, 'woven.json'), JSON.stringify({ lessons: woven, forSpot }, null, 1) + '\n')

const link = ([title, url]) => `[${title.replace(/[[\]]/g, '')}](${url.replace(/\(/g, '%28').replace(/\)/g, '%29')})`
function edition(course, name) {
  const out = [`# ${name}: stories and visual spots in reading order`, '',
    'Every lesson, with its new stories in full and its catalogued visual spots as one-line markers (▣). Under a marker stand the caption or the drawing cue that a story wrote for it. ◇ marks a picture that a story asks for and the visual catalog does not have. The claims behind each story are in [stories.json](stories.json).', '']
  let unit = ''
  for (const w of woven.filter(x => x.course === course)) {
    const l = lessonById[w.lesson]
    if (l.unitTitle !== unit) { unit = l.unitTitle; out.push(`## ${unit}`, '') }
    out.push(`### ${l.title}`, '', `\`${l.id}\`${l.historyStrip ? ` · already has the history note “${l.historyStrip.title}”` : ''}`, '')
    for (const b of w.blocks) {
      if (b.visual) {
        const s = spotById[b.visual]
        out.push(`▣ **${s.id}** ${s.title} (${s.kind}, ${s.priority} priority)`)
        for (const x of forSpot[s.id] || []) out.push(`  - ${x.role === 'caption' ? 'Caption' : 'Drawing cue'}${x.story ? ` from ${x.story}` : ', for the lesson’s own history note'}: ${x.text}`)
        out.push('')
        continue
      }
      const s = storyById[b.story]
      out.push(`#### ${s.title}`, '', `*${s.id} · ${s.size === 'major' ? 'story' : 'margin note'} · ${s.placement} ${s.anchor}: “${s.anchorQuote}…”*`, '')
      if (s.dek) out.push(`**${s.dek}**`, '')
      for (const p of s.body) out.push(p, '')
      if (s.bench) out.push(`*At the bench.* ${s.bench}`, '')
      if (s.contested) out.push(`*What is disputed.* ${s.contested}`, '')
      for (const v of s.new_visuals) out.push(`◇ **New ${v.kind}.** ${v.what.replace(/\.?$/, '.')} Caption: ${v.caption} (${v.source_url ? `[source](${v.source_url.replace(/\(/g, '%28').replace(/\)/g, '%29')})` : 'no source'}; rights: ${v.rights || 'not stated'})`, '')
      out.push(`Sources: ${[...(s.sources.primary || []), ...(s.sources.secondary || [])].map(link).join(' · ')}`, '')
    }
  }
  return out.join('\n').replace(/[<>$]/g, c => ({ '<': '&lt;', '>': '&gt;', '$': '\\$' })[c]).trimEnd() + '\n'
}
writeFileSync(join(OUT, 'PHYSICS.md'), edition('physics', 'Physics'))
writeFileSync(join(OUT, 'MATHS-FOR-PHYSICS.md'), edition('maths-for-physics', 'Mathematics for physics'))
for (const p of problems) console.log('ERROR ' + p)
console.log(`${woven.length} lessons, ${stories.length} stories, ${Object.keys(forSpot).length} of ${catalog.spots.length} visual spots given a caption or cue`)
process.exit(problems.length ? 1 : 0)
