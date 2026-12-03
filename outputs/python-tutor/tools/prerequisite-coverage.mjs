// Authoring CLI. Report which entry needs of each planned roadmap area are met by live lessons.
//
//   node tools/prerequisite-coverage.mjs          one line per area, then each gap and the next block to build
//   node tools/prerequisite-coverage.mjs --json   the full report
//
// Exits 1 when a lesson ID no longer resolves, a filled gap was not moved to `lessons`, the areas are
// out of order, or a live course still has a gap. The data lives in public/roadmap-prerequisites.mjs.
import { pathToFileURL } from 'node:url'
import { prerequisiteCoverage } from '../public/roadmap-prerequisites.mjs'
import { roadmapInventory } from './roadmap-inventory.mjs'

export function liveCoverage() {
  const inventory = roadmapInventory()
  const blocks = new Map(inventory.units.flatMap(unit => unit.lessons.map(lesson => [lesson.id, lesson.href])))
  const courses = inventory.topics.filter(topic => topic.kind === 'course').map(topic => topic.id)
  return prerequisiteCoverage(blocks, courses)
}

function run(args) {
  const report = liveCoverage()
  if (args.length === 1 && args[0] === '--json') return console.log(JSON.stringify(report, null, 2))
  if (args.length) throw Error('Usage: node tools/prerequisite-coverage.mjs [--json]')
  for (const area of report.areas) {
    const met = area.needs.filter(entry => entry.status === 'met').length
    console.log(area.id.padEnd(13) + (area.live ? 'live      ' : area.ready ? 'ready     ' : area.gaps.length ? 'gaps      ' : 'waits     ') +
      met + '/' + area.needs.length + ' needs met')
    for (const entry of area.needs.filter(item => item.status !== 'met')) {
      console.log('  ' + (entry.gap ? 'gap  ' + entry.gap : entry.area ? 'after ' + entry.area : 'broken') + ': ' + entry.need)
    }
  }
  if (report.next) console.log('\nNext block to build: ' + report.next.id + ' in ' + report.next.chapter + '. ' + report.next.teaches)
  for (const problem of report.problems) console.error('problem: ' + problem)
  if (report.problems.length) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    run(process.argv.slice(2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
