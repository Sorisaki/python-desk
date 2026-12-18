// Merge the per-batch audit results into one normalised catalog and render readable Markdown.
// Usage (repository root): outputs/python-tutor/windows/node.exe contributions/2026-12-16-visual-spots/tools/build-catalog.mjs [results dir] [output dir]
// Reads the live course modules for titles and order, so ids that no longer resolve are reported, not guessed.
// components.json and checks.json are read from the folder above the results directory.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const home = 'contributions/2026-12-16-visual-spots'
const [resultsDir = home + '/results', outDir = home] = process.argv.slice(2)
const pub = name => pathToFileURL(resolve('outputs/python-tutor/public', name)).href
const { physicsBook, physicsTopics } = await import(pub('physics-course.mjs'))
const { physicsMathBook } = await import(pub('math-book-physics.mjs'))
const { physicsBlocks } = await import(pub('math-physics-parts.mjs'))
const { physicsHistory } = await import(pub('physics-history.mjs'))
mkdirSync(outDir, { recursive: true })

// ---- course structure: lessons in course order, with every addressable section ----
const strands = [
  ['Calculus', /^mp-calc-/], ['Linear algebra', /^mp-lin-/], ['Vector fields', /^mp-field-/], ['Dynamics from measured traces', /^mp-dyn-/],
  ['First-order differential equations', /^de-(slope-field|equilibria|integrating-factor|uniqueness|euler-rk4)$/],
  ['Second-order differential equations', /^de-(char-eq|damping|complex-exp|forced|resonance|impulse)$/],
  ['Linear systems', /^de-(system-eig|complex-eig|matrix-exp|phase-plane|linearise|generalised-eig)$/],
  ['Fourier series and PDEs', /^de-(function-inner-product|fourier-series|fourier-complex|wave-separation|heat|laplace)$/],
  ['Applied problems', /^mp-applied$/]
]
const strandOf = id => strands.find(([, re]) => re.test(id))?.[0] ?? 'Other'
const lessons = []
for (const topic of physicsTopics) for (const unit of topic.units) {
  const chapter = physicsBook.chapters.find(c => c.id === unit.id)
  for (const part of chapter.parts) lessons.push({ course: 'physics', group: topic.title, unit: unit.id, unitTitle: unit.title, id: part.id, title: part.title, sections: { [part.id]: part.title }, history: physicsHistory[part.id] ?? null })
}
const bookById = Object.fromEntries(physicsMathBook.chapters.map(c => [c.id, c]))
for (const id of [...physicsBlocks.map(b => b.id), 'mp-applied']) {
  const chapter = bookById[id]
  const sections = id === 'mp-applied' ? {} : { [id]: 'Learn block' }
  for (const p of chapter?.parts ?? []) sections[p.id] = String(p.title)
  lessons.push({ course: 'maths-for-physics', group: strandOf(id), unit: strandOf(id), unitTitle: strandOf(id), id, title: String(chapter?.title ?? id), sections, history: null })
}
const lessonById = Object.fromEntries(lessons.map(l => [l.id, l]))
const order = Object.fromEntries(lessons.map((l, i) => [l.id, i]))
const sectionOwner = {}
for (const l of lessons) for (const s of Object.keys(l.sections)) sectionOwner[s] ??= l.id

// ---- read batches ----
const batches = readdirSync(resultsDir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(resolve(resultsDir, f), 'utf8')))
const lessonBatches = batches.filter(b => !String(b.batch).startsWith('X'))
const crosscut = batches.find(b => String(b.batch).startsWith('X')) ?? null
const problems = []

function placeSection(raw, lessonId) {
  const tokens = String(raw ?? '').split(/[\s/,;()]+/).filter(Boolean)
  const hit = tokens.find(t => sectionOwner[t] && (!lessonId || sectionOwner[t] === lessonId)) ?? tokens.find(t => sectionOwner[t])
  return hit ?? lessonId
}
function normalise(spot, batch) {
  let lesson = lessonById[spot.lesson] ? spot.lesson : sectionOwner[spot.lesson] ?? sectionOwner[placeSection(spot.section)]
  if (!lesson) { problems.push(`${spot.id}: lesson ${spot.lesson} does not resolve`); lesson = spot.lesson }
  const section = placeSection(spot.section, lesson)
  const L = lessonById[lesson]
  const out = {
    id: spot.id, batch, course: L?.course ?? spot.course, group: L?.group, unit: L?.unit, unitTitle: L?.unitTitle,
    lesson, lessonTitle: L?.title, section, sectionTitle: L?.sections[section] ?? null, sectionRaw: spot.section,
    surface: spot.surface, anchor: spot.anchor, anchorQuote: spot.anchor_quote, placement: spot.placement,
    title: spot.title, kind: spot.visual_kind, purposes: spot.purposes ?? [], whatItShows: spot.what_it_shows,
    interaction: spot.interaction ?? null, reasoning: spot.reasoning, existingOverlap: spot.existing_overlap,
    priority: spot.priority, effort: spot.effort, buildWith: spot.build_with, textEquivalent: spot.text_equivalent,
    verify: spot.verify && String(spot.verify).toLowerCase() !== 'null' ? spot.verify : null
  }
  if (L?.history && (out.purposes.includes('historical-biographical') || /historical/.test(out.kind ?? '')))
    out.historySource = { strip: L.history.title, primary: L.history.primary, note: 'Primary source already opened and cited by the history strip; check the image licence on that page.' }
  return out
}

const spots = []
for (const b of lessonBatches) for (const s of b.spots ?? []) spots.push(normalise(s, b.batch))
const crossSpots = (crosscut?.spots ?? []).map(s => normalise(s, crosscut.batch))
const all = [...spots, ...crossSpots]
const rank = { high: 0, medium: 1, low: 2 }
const anchorRank = a => { const m = /^([A-Z]+)(\d+)/.exec(a ?? ''); return m ? m[1].charCodeAt(0) * 100 + Number(m[2]) : 9000 }
all.sort((a, b) => (order[a.lesson] ?? 1e9) - (order[b.lesson] ?? 1e9) || Object.keys(lessonById[a.lesson]?.sections ?? {}).indexOf(a.section) - Object.keys(lessonById[b.lesson]?.sections ?? {}).indexOf(b.section) || anchorRank(a.anchor) - anchorRank(b.anchor) || rank[a.priority] - rank[b.priority])

const noSpot = lessonBatches.flatMap(b => (b.no_spot ?? []).map(n => ({ ...n, batch: b.batch, section: placeSection(n.section, lessonById[n.lesson] ? n.lesson : sectionOwner[n.lesson]) })))
let checks = []
try { checks = JSON.parse(readFileSync(resolve(resultsDir, '..', 'checks.json'), 'utf8')) } catch { }
const observations = lessonBatches.flatMap(b => (b.existing_visual_observations ?? []).map(o => {
  const check = checks.find(c => c.batch === b.batch && c.lesson === o.lesson && String(o.observation).includes(c.contains))
  return { ...o, batch: b.batch, ...(check ? { check: { verdict: check.verdict, note: check.note } } : {}) }
}))
for (const c of checks) if (!observations.some(o => o.check?.note === c.note)) problems.push('Check did not match an observation: ' + c.batch + ' ' + c.contains)
const motifs = lessonBatches.flatMap(b => (b.motifs ?? []).map(m => ({ ...m, batch: b.batch })))

// coverage
const covered = new Set([...all.map(s => s.section), ...noSpot.map(n => n.section)])
const uncovered = lessons.flatMap(l => Object.keys(l.sections).filter(s => !covered.has(s)).map(s => l.id + ' / ' + s))

const count = (xs, k) => xs.reduce((a, x) => (a[x[k]] = (a[x[k]] ?? 0) + 1, a), {})
const stats = { spots: all.length, lessonSpots: spots.length, crosscutSpots: crossSpots.length, noSpot: noSpot.length, observations: observations.length, motifs: motifs.length,
  byPriority: count(all, 'priority'), byEffort: count(all, 'effort'), byCourse: count(all, 'course'), bySurface: count(all, 'surface'), byKind: count(all, 'kind'),
  byPurpose: all.flatMap(s => s.purposes).reduce((a, p) => (a[p] = (a[p] ?? 0) + 1, a), {}),
  lessons: lessons.length, sections: lessons.reduce((n, l) => n + Object.keys(l.sections).length, 0), uncovered, problems }

// Shared components: each agent motif maps to one component by exact name; lessons are the union of the agents' lists.
let components = []
try { components = JSON.parse(readFileSync(resolve(resultsDir, '..', 'components.json'), 'utf8')) } catch { }
const motifHome = Object.fromEntries(components.flatMap(c => c.motifs.map(m => [m, c.key])))
const unmapped = motifs.filter(m => !motifHome[m.name]).map(m => `${m.batch}: ${m.name}`)
if (components.length && unmapped.length) problems.push('Motifs with no component: ' + unmapped.join('; '))
// The cross-course read (batch X) names its motifs separately; those map by exact name through `crosscut`.
const crossMotifs = crosscut?.motifs ?? []
const crossHome = Object.fromEntries(components.flatMap(c => (c.crosscut ?? []).map(m => [m, c.key])))
const crossUnmapped = crossMotifs.filter(m => !crossHome[m.name]).map(m => m.name)
if (components.length && crossUnmapped.length) problems.push('Cross-course motifs with no component: ' + crossUnmapped.join('; '))
const crossLessons = m => [m.first_appearance?.lesson, ...(m.recurrences ?? []).map(r => r.lesson)].filter(Boolean)
const resolveId = id => lessonById[id] ? id : sectionOwner[id] ?? null
components = components.map(c => {
  const from = motifs.filter(m => motifHome[m.name] === c.key)
  const cross = crossMotifs.filter(m => crossHome[m.name] === c.key)
  const raw = [...from.flatMap(m => m.lessons ?? []), ...cross.flatMap(crossLessons)]
  for (const id of raw) if (!resolveId(id)) problems.push(`Component ${c.key}: lesson ${id} does not resolve`)
  const lessonIds = [...new Set(raw.map(resolveId).filter(Boolean))].sort((a, b) => order[a] - order[b])
  const first = cross.find(m => m.first_appearance)?.first_appearance ?? null
  return { ...c, lessons: lessonIds, courses: [...new Set(lessonIds.map(id => lessonById[id]?.course))], batches: [...new Set([...from.map(m => m.batch), ...(cross.length ? [crosscut.batch] : [])])],
    firstAppearance: first, crossRules: cross.map(m => m.consistency_rules).filter(Boolean), priority: cross.some(m => m.priority === 'high') ? 'high' : cross[0]?.priority ?? null }
}).sort((a, b) => b.lessons.length - a.lessons.length)

const catalog = { generated: new Date().toISOString().slice(0, 10), stats, components,
  lessons: lessons.map(({ history, ...l }) => ({ ...l, historyStrip: history ? { title: history.title, when: history.when, who: history.who, primary: history.primary } : null })),
  spots: all, noSpot, observations, motifs, crosscut: crosscut ? { motifs: crosscut.motifs ?? [], historyStripImages: crosscut.history_strip_images ?? [], courseLevel: crosscut.course_level ?? [], notes: crosscut.notes ?? '' } : null }
writeFileSync(resolve(outDir, 'catalog.json'), JSON.stringify(catalog, null, 1))

// ---- Markdown ----
const esc = s => String(s ?? '').replace(/\|/g, '\\|').replace(/\n+/g, ' ')
const badge = s => `**${s.priority}** · effort ${s.effort} · ${s.kind}`
function spotMd(s) {
  return [`#### ${s.id} · ${esc(s.title)}`,
    `${badge(s)} · ${s.surface}${s.section !== s.lesson ? ` · section \`${s.section}\`` : ''} · anchor **${s.anchor}** (${s.placement})`,
    s.anchorQuote ? `> ${esc(s.anchorQuote)}` : '',
    `- **Shows:** ${esc(s.whatItShows)}`,
    s.interaction ? `- **Interaction:** ${esc(s.interaction)}` : '',
    `- **Why here:** ${esc(s.reasoning)}`,
    `- **Purposes:** ${s.purposes.join(', ')} · **Build with:** ${esc(s.buildWith)}`,
    s.existingOverlap && !/^none\.?$/i.test(s.existingOverlap) ? `- **Existing:** ${esc(s.existingOverlap)}` : '',
    `- **Text equivalent:** ${esc(s.textEquivalent)}`,
    s.historySource ? `- **Vetted source:** ${esc(s.historySource.primary?.[0])} — ${s.historySource.primary?.[1]}` : '',
    s.verify ? `- **Verify first:** ${esc(s.verify)}` : ''].filter(Boolean).join('\n')
}
function courseMd(course, heading, intro) {
  const ls = lessons.filter(l => l.course === course)
  let md = `# ${heading}\n\n${intro}\n\n`
  let group = null
  for (const l of ls) {
    if (l.group !== group) { group = l.group; md += `\n## ${group}\n` }
    const here = all.filter(s => s.lesson === l.id)
    const ns = noSpot.filter(n => (lessonById[n.lesson] ? n.lesson : sectionOwner[n.lesson]) === l.id)
    const ob = observations.filter(o => o.lesson === l.id)
    const hi = here.filter(s => s.priority === 'high').length
    md += `\n### \`${l.id}\` — ${esc(l.title)}\n\n${here.length} spots (${hi} high)${course === 'physics' ? ` · unit ${l.unitTitle}` : ''}${l.history ? ` · history strip: ${esc(l.history.when)}, ${esc(l.history.who)}` : ''}\n\n`
    md += here.map(spotMd).join('\n\n') + '\n'
    if (ob.length) md += `\n**Notes on existing visuals**\n\n` + ob.map(o => `- *${esc(o.visual)}* — ${esc(o.observation)} **Suggestion:** ${esc(o.suggestion)}` + (o.check ? ` **Checked (${o.check.verdict}):** ${esc(o.check.note)}` : "")).join('\n') + '\n'
    if (ns.length) md += `\n<details><summary>Sections judged better without a new visual (${ns.length})</summary>\n\n` + ns.map(n => `- \`${n.section}\`: ${esc(n.why)}`).join('\n') + '\n\n</details>\n'
  }
  return md
}
writeFileSync(resolve(outDir, 'PHYSICS.md'), courseMd('physics', 'Visual spots · Physics',
  'Generated from `catalog.json` by `tools/build-catalog.mjs`. Each spot names its lesson part, the surface (Learn or textbook), the packet anchor and the opening words of the paragraph it belongs beside. See the [README](README.md) for method, priorities and the shared components.'))
writeFileSync(resolve(outDir, 'MATHS-FOR-PHYSICS.md'), courseMd('maths-for-physics', 'Visual spots · Mathematics for physics',
  'Generated from `catalog.json` by `tools/build-catalog.mjs`. Learn-block spots use the lesson id as their section; textbook spots name the textbook section id. See the [README](README.md) for method, priorities and the shared components.'))
console.log(JSON.stringify({ ...stats, byKind: undefined, byPurpose: undefined }, null, 1))
