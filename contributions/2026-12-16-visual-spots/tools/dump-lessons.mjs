// Dump every Physics and Mathematics-for-physics lesson (Learn surface + textbook) with its existing visuals,
// one Markdown packet per unit/chapter, so search agents read clean text instead of navigating JS modules.
// Usage (repository root): outputs/python-tutor/windows/node.exe contributions/2026-12-16-visual-spots/tools/dump-lessons.mjs [output dir]
// The default output is work/visual-audit/packets, which git ignores.
import { writeFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const ROOT = resolve('outputs/python-tutor/public') + '/'
const P = pathToFileURL(ROOT).href
const OUT = process.argv[2] ?? 'work/visual-audit/packets'
mkdirSync(OUT, { recursive: true })

const { physicsBook } = await import(P + 'physics-course.mjs')
const { figureCatalog } = await import(P + 'study-figures.mjs')
const { physicsStages } = await import(P + 'physics-stages.mjs')
const { physicsSimsByPart } = await import(P + 'physics-sims.mjs')
const { physicsHistory } = await import(P + 'physics-history.mjs')
const { lessonIllustration } = await import(P + 'physics-lesson-illustrations.mjs')
const { fieldLab } = await import(P + 'mechanics-labs.mjs')
const { physicsModelNotes } = await import(P + 'physics-model-notes.mjs')
const { mathLabs } = await import(P + 'physics-math-labs.mjs')
const { physicsNotes } = await import(P + 'lesson-notes-physics.mjs')
const { studies } = await import(P + 'physics-fieldwork.mjs')
const mp = await import(P + 'math-physics-parts.mjs')
const { physicsMathBook } = await import(P + 'math-book-physics.mjs')

const visualUi = readFileSync(ROOT + 'physics-visual-ui.mjs', 'utf8')
const files = readdirSync(ROOT).filter(f => f.endsWith('.mjs'))
const sourceOf = id => files.filter(f => readFileSync(ROOT + f, 'utf8').includes("'" + id + "'") || readFileSync(ROOT + f, 'utf8').includes(id + ':')).join(', ')

const strip = s => String(s).replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(\s[^<>]*)?>/g, '')
const text = v => v == null ? '' : typeof v === 'string' ? strip(v) : Array.isArray(v) ? v.map(text).join(' / ') : JSON.stringify(v, (k, x) => typeof x === 'function' ? '[fn]' : x)
const numbered = (tag, arr) => (Array.isArray(arr) ? arr : [arr]).filter(Boolean).map((p, i) => `- **${tag}${i + 1}.** ${text(p)}`).join('\n')
const figuresAt = (kind, ids) => Object.entries(figureCatalog).filter(([, f]) => (f.places?.[kind] ?? []).some(x => ids.includes(x)))
  .map(([name, f]) => `figure-kit \`${name}\` (${kind}: ${(f.places[kind]).filter(x => ids.includes(x)).join(', ')}) — “${strip(f.title ?? '')}”${f.prompt ? ' — prompt: ' + strip(f.prompt).slice(0, 160) : ''}`)

function graphSummary(g) {
  if (!g) return ''
  return `graph “${strip(g.title ?? g.caption ?? '')}” axes ${text(g.x ?? g.xLabel ?? '')} vs ${text(g.y ?? g.yLabel ?? '')}`
}

// ---------- Physics ----------
const physicsIndex = []
for (const chapter of physicsBook.chapters) {
  let md = `# Physics unit \`${chapter.id}\` — ${chapter.title}\n\nIntro: ${text(chapter.intro)}\n\n`
  for (const part of chapter.parts) {
    const id = part.id
    const existing = []
    if (physicsStages[id]) existing.push(`interactive stage “${strip(physicsStages[id].title)}” (physics-stages-*.mjs; sits beside the Learn lesson; legend ${text(physicsStages[id].legend)})`)
    if (physicsSimsByPart[id]) existing.push(`simulation “${strip(physicsSimsByPart[id].title)}” (physics-sims.mjs, Learn surface)`)
    if (physicsHistory[id]) existing.push(`history strip: ${physicsHistory[id].when} ${physicsHistory[id].who} — “${strip(physicsHistory[id].title)}” (physics-history.mjs; text story, check whether it has any image)`)
    try { if (lessonIllustration(id)) existing.push('two-state lesson illustration (physics-lesson-illustrations.mjs)') } catch { }
    try { if (fieldLab(id)) existing.push('field lab / instrument panel (mechanics-labs.mjs)') } catch { }
    if (mathLabs[id]) existing.push('maths lab panel (physics-math-labs.mjs)')
    if (physicsModelNotes[id]) existing.push('model note with optional Python experiment (physics-model-notes.mjs) — text, no picture')
    if (visualUi.includes("'" + id + "'")) existing.push('custom concept visual in physics-visual-ui.mjs')
    for (const k of ['graph', 'table', 'diagram', 'schematic', 'investigation', 'experiment']) if (part[k]) existing.push(`part.${k}` + (k === 'graph' ? ' — ' + graphSummary(part.graph) : k === 'diagram' || k === 'schematic' ? ' — ' + text(part[k]).slice(0, 160) : ''))
    existing.push(...figuresAt('lesson', [id]), ...figuresAt('parts', [id]))
    const fw = (studies ?? []).filter(s => s.lesson === id).map(s => `fieldwork study “${strip(s.title)}”`)
    existing.push(...fw)
    md += `\n---\n\n## Part \`${id}\` — ${part.title}\n\nSource modules mentioning this id: ${sourceOf(id)}\n\n### Existing visuals\n${existing.length ? existing.map(e => '- ' + e).join('\n') : '- none detected'}\n\n`
    md += `### Learn lesson text (\`lesson\`)\n${numbered('L', part.lesson)}\n\n`
    if (part.prose) md += `### Textbook prose (\`prose\`)\n${numbered('P', part.prose)}\n\n`
    if (part.math) md += `### Equations (\`math\`)\n${numbered('M', part.math)}\n\n`
    for (const k of ['prediction', 'worked', 'margin', 'bridge', 'questions', 'experiment', 'investigation']) if (part[k]) md += `### ${k}\n${text(part[k]).slice(0, 1500)}\n\n`
    if (part.example) md += `### Python example\n\`\`\`\n${text(part.example.code ?? part.example).slice(0, 900)}\n\`\`\`\n\n`
    if (part.check) md += `### Checkpoint\n${text(part.check).slice(0, 700)}\n\n`
    if (physicsNotes[id]) md += `### Lesson note key\n${text(physicsNotes[id].key)}\n\n`
    if (physicsHistory[id]) md += `### History strip (full)\n${text(physicsHistory[id]).slice(0, 1800)}\n\n`
  }
  const name = `physics--${chapter.id}.md`
  writeFileSync(OUT + '/' + name, md)
  physicsIndex.push([name, md.length, chapter.parts.length])
}

// ---------- Mathematics for physics ----------
const mathIndex = []
const bookById = Object.fromEntries(physicsMathBook.chapters.map(c => [c.id, c]))
for (const block of mp.physicsBlocks) {
  const id = block.id
  const chapter = bookById[id]
  const partIds = chapter ? chapter.parts.map(p => p.id) : []
  let md = `# Mathematics for physics lesson \`${id}\`\n\nObjective: ${text(block.objective)}\n\nSource modules mentioning this id: ${sourceOf(id)}\n\n`
  const existing = [...figuresAt('lesson', [id]), ...figuresAt('parts', partIds)]
  md += `## Existing visuals (Learn block and textbook sections)\n${existing.length ? existing.map(e => '- ' + e).join('\n') : '- none detected'}\n\n`
  md += `## Learn block\n${numbered('L', block.prose)}\n\n`
  if (block.example) md += `### Learn Python example\n\`\`\`\n${text(block.example.code ?? block.example).slice(0, 900)}\n\`\`\`\n\n`
  if (block.checkpoint) md += `### Learn checkpoint\n${text(block.checkpoint).slice(0, 600)}\n\n`
  const reading = mp.physicsReading[id]
  if (reading) md += `### Reading card “${text(reading.heading)}”\n${numbered('R', reading.prose)}\n\nPrompt: ${text(reading.prompt)}\n\n`
  if (mp.physicsNotes[id]) md += `### Lesson note key\n${text(mp.physicsNotes[id].key)}\n\n`
  if (chapter) {
    md += `## Textbook chapter “${text(chapter.title)}” (${chapter.parts.length} sections)\n\n`
    for (const part of chapter.parts) {
      const figs = figuresAt('parts', [part.id])
      md += `### Section \`${part.id}\` — ${text(part.title)}\nExisting visuals here: ${figs.length ? figs.join('; ') : 'none'}${part.graph ? '; part.graph — ' + graphSummary(part.graph) : ''}${part.table ? '; part.table' : ''}\n\n${numbered('P', part.prose)}\n\n`
      if (part.math) md += `Equations:\n${numbered('M', part.math)}\n\n`
      for (const k of ['prediction', 'worked', 'margin', 'questions']) if (part[k]) md += `**${k}:** ${text(part[k]).slice(0, 1200)}\n\n`
      if (part.example) md += `Python example:\n\`\`\`\n${text(part.example.code ?? part.example).slice(0, 700)}\n\`\`\`\n\n`
    }
  }
  const name = `maths--${id}.md`
  writeFileSync(OUT + '/' + name, md)
  mathIndex.push([name, md.length, partIds.length])
}
// Applied problems chapter
const applied = physicsMathBook.chapters.find(c => c.id === 'mp-applied')
if (applied) {
  let md = `# Mathematics for physics — applied problems chapter \`mp-applied\`\n\n`
  for (const part of applied.parts) {
    const figs = figuresAt('parts', [part.id])
    md += `### Section \`${part.id}\` — ${text(part.title)}\nExisting visuals here: ${figs.length ? figs.join('; ') : 'none'}\n\n${numbered('P', part.prose)}\n\n`
    for (const k of ['questions', 'check']) if (part[k]) md += `**${k}:** ${text(part[k]).slice(0, 1200)}\n\n`
  }
  writeFileSync(OUT + '/maths--mp-applied.md', md)
  mathIndex.push(['maths--mp-applied.md', md.length, applied.parts.length])
}
console.log(JSON.stringify({ physicsIndex, mathIndex }))
