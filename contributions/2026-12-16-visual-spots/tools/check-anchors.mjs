// Check every spot's anchor quote against the lesson packets and report coverage.
// Usage (repository root): outputs/python-tutor/windows/node.exe contributions/2026-12-16-visual-spots/tools/check-anchors.mjs [results dir] [packets dir]
// Make the packets first with tools/dump-lessons.mjs.
import { readFileSync, readdirSync } from 'node:fs'
const [R = 'contributions/2026-12-16-visual-spots/results/', PK = 'work/visual-audit/packets/'] = process.argv.slice(2).map(p => p.replace(/\/?$/, '/'))
const norm = s => String(s ?? '').normalize('NFKC').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/\*\*/g,'').trim().toLowerCase()
const packets = Object.fromEntries(readdirSync(PK).map(f => [f, norm(readFileSync(PK+f,'utf8'))]))
const allText = Object.values(packets).join('\n')
// expected sections
const expected = new Set()
for (const f of readdirSync(PK)) {
  const t = readFileSync(PK+f,'utf8')
  for (const m of t.matchAll(/^## Part `([^`]+)`/gm)) expected.add(m[1])
  for (const m of t.matchAll(/^### Section `([^`]+)`/gm)) expected.add(m[1])
  const les = t.match(/^# Mathematics for physics lesson `([^`]+)`/m); if (les) expected.add(les[1])
}
let all = [], nos = [], obs = [], motifs = []
for (const f of readdirSync(R).filter(f => f.endsWith('.json') && true)) {
  const j = JSON.parse(readFileSync(R+f,'utf8'))
  all.push(...j.spots.map(s => ({...s, batch: j.batch}))); nos.push(...(j.no_spot??[])); obs.push(...(j.existing_visual_observations??[]).map(o=>({...o,batch:j.batch}))); motifs.push(...(j.motifs??[]).map(m=>({...m,batch:j.batch})))
}
const covered = new Set([...all, ...nos].flatMap(s => [s.lesson, ...String(s.section ?? '').split(/[\s/,;()]+/)]))
const missing = [...expected].filter(e => !covered.has(e))
let quoteMiss = all.filter(s => { const q = norm(s.anchor_quote).replace(/\.\.\.|…/g,' ').split(' ').filter(Boolean); if (q.length<3) return true; const probe = q.slice(0, Math.min(6,q.length)).join(' '); return !allText.includes(probe) })
const by = k => all.reduce((a,s)=>(a[s[k]]=(a[s[k]]??0)+1,a),{})
console.log('spots', all.length, 'no_spot', nos.length, 'observations', obs.length, 'motifs', motifs.length)
console.log('priority', by('priority')); console.log('effort', by('effort')); console.log('course', by('course')); console.log('surface', by('surface'))
console.log('kind', by('visual_kind'))
console.log('purposes', all.flatMap(s=>s.purposes??[]).reduce((a,p)=>(a[p]=(a[p]??0)+1,a),{}))
console.log('expected sections', expected.size, 'missing coverage', missing.length, missing.slice(0,40))
console.log('anchor quote not found (first 6 words):', quoteMiss.length); for (const s of quoteMiss.slice(0,60)) console.log('  ', s.id, '|', s.anchor, '|', String(s.anchor_quote).slice(0,90))
const dupIds = Object.entries(all.reduce((a,s)=>(a[s.id]=(a[s.id]??0)+1,a),{})).filter(([,n])=>n>1); console.log('dup ids', dupIds)
