// Run from the app directory. Count lesson blocks once even if several figures share a placement.
import { strands } from '../public/math-model.mjs'
import { physicsTopics } from '../public/physics-course.mjs'
import { figureCatalog } from '../public/study-figures.mjs'

const figures = Object.entries(figureCatalog)
const groups = [
  ...strands.map(s => [s.title, s.blocks]),
  ...physicsTopics.map(t => [t.title, t.units.flatMap(u => u.parts)])
]
const totals = []
for (const [group, blocks] of groups) {
  const placements = blocks.map(block => figures.filter(([, f]) => f.places.lesson?.includes(block.id)))
  const count = matches => placements.filter(list => list.some(([, f]) => matches(f))).length
  totals.push({
    group, blocks: blocks.length, figures: placements.flat().length, covered: count(() => true),
    predict: count(f => f.predict), explore: count(f => f.predict?.explore), followUp: count(f => f.followUp),
    scrub: count(f => f.scrub), transfer: count(f => f.transfer)
  })
  if (process.argv.includes('--list')) {
    for (const [i, block] of blocks.entries()) {
      console.log(block.id, placements[i].map(([id, f]) =>
        [id, f.predict && 'predict', f.predict?.explore && 'explore', f.followUp && 'followUp',
          f.scrub && 'scrub', f.transfer && 'transfer'].filter(Boolean).join(' ')
      ).join(', '))
    }
  }
}
console.table(totals)
