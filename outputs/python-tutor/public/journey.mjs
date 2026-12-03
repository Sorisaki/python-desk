// Journey: one page for "where am I, what's next, and how far have I come".
// Every number is derived from records the app already keeps (Learn checkpoints and quiz results, Practice
// events, the saved lesson position). Nothing here writes to storage.
import { contentKey, lessonLink, quizLink } from './course.mjs'
import { unitProgress } from './roadmap-graph.mjs'

const DAY = 864e5

// A course with several units walks unit by unit. A course with one unit (each Maths strand) walks its chapters,
// so every course has a route of more than one stop.
export function journeyStations(evidence) {
  const station = (id, title, chapters, row, complete) => {
    const blocks = chapters.flatMap(chapter => chapter.blocks)
    return { id, title, chapters, row, total: blocks.length, blocks,
      tried: blocks.filter(block => block.tried).length, correct: blocks.filter(block => block.correct).length, complete }
  }
  if (evidence.length !== 1) return evidence.map(row => station(row.unit.id, row.unit.title, row.chapters, row, unitProgress(row) === 'complete'))
  const [row] = evidence
  return row.chapters.map(chapter => station(chapter.chapter.id, chapter.chapter.title, [chapter], row,
    chapter.blocks.every(block => block.tried) && (!chapter.chapter.quiz || Boolean(chapter.submission))))
}

// A course whose route would have a single stop (a one-chapter Maths strand) walks its checkpoints instead.
export function routeStops(stations) {
  if (stations.length !== 1) return stations
  const [station] = stations
  return station.blocks.map(block => ({ id: block.block.id, title: block.block.objective, chapters: station.chapters, row: station.row, blocks: [block],
    total: 1, tried: Number(block.tried), correct: Number(block.correct), complete: block.correct, block }))
}

// Split a label into at most two lines near `width` characters, ending in an ellipsis when it is longer.
export function wrapLabel(text, width) {
  const words = String(text).split(/\s+/)
  const lines = ['']
  for (const word of words) {
    const line = lines.at(-1)
    if (!line) lines[lines.length - 1] = word
    else if ((line + ' ' + word).length <= width) lines[lines.length - 1] = line + ' ' + word
    else if (lines.length < 2) lines.push(word)
    else { lines[1] += ' ' + word }
  }
  if (lines[1]?.length > width) lines[1] = lines[1].slice(0, width - 1).trimEnd() + '…'
  return lines
}

// The stop that holds the next step in course order, or the last stop once everything has been tried.
export function currentStation(stations, next) {
  if (!stations.length) return null
  if (next) {
    const target = next.checkpoint ? contentKey(next.checkpoint) : null
    const holding = stations.find(station => target ? station.blocks.some(({ block }) => contentKey(block.checkpoint) === target) :
      station.chapters.some(({ chapter }) => chapter.quiz?.title === next.title) || station.row.unit === next.unit && station.row.unit.quiz?.title === next.title)
    if (holding) return holding
  }
  return stations.find(station => !station.complete) ?? stations.at(-1)
}

// Small-area framing (Koo & Fishbach 2012): count what is done while it is the smaller part, then what is left.
export function stationLabel(station) {
  if (station.block) return station.correct ? 'Verified' : station.tried ? 'Tried' : 'Not tried'
  if (!station.total) return 'No checkpoints yet'
  if (station.complete) return 'Complete'
  const left = station.total - station.tried
  if (!left) return 'Quiz to go'
  return station.tried * 2 < station.total ? station.tried + ' of ' + station.total + ' tried' : left + ' to go'
}

// The nearest goal (goal-gradient effect): what is left in the current stop, in one short phrase.
export function nearestGoal(station, unitWord) {
  if (!station) return ''
  const left = station.total - station.tried
  if (left) return { count: left, text: (left === 1 ? '1 checkpoint' : left + ' checkpoints') + ' to finish this ' + unitWord }
  if (!station.complete) return { count: 0, text: 'A quiz finishes this ' + unitWord }
  return { count: 0, text: 'This ' + unitWord + ' is complete' }
}

// When each checkpoint was first tried and first verified correct. Self-reviewed answers count as tried only,
// matching roadmapEvidence.
export function firstMoments(checkpoints) {
  const moments = new Map()
  for (const event of checkpoints) {
    if (event.action !== 'response' || !event.grade) continue
    const entry = moments.get(event.item) ?? {}
    if (!entry.tried || event.at < entry.tried.at) entry.tried = event
    if (event.grade.ok === true && !event.grade.selfReview && (!entry.correct || event.at < entry.correct.at)) entry.correct = event
    moments.set(event.item, entry)
  }
  return moments
}

// Monday of the local week that contains `now`.
export function weekStart(now) {
  const day = new Date(now)
  day.setHours(0, 0, 0, 0)
  day.setDate(day.getDate() - (day.getDay() + 6) % 7)
  return day
}

// Days studied this week, as seven booleans from Monday. It is not a streak: it never counts across weeks and a
// missed day takes nothing away.
export function weekDays(stamps, now) {
  const start = weekStart(now).getTime()
  const days = Array(7).fill(false)
  for (const stamp of stamps) {
    const time = Date.parse(stamp)
    if (!(time >= start) || time > now) continue
    const index = Math.floor((new Date(time).setHours(12, 0, 0, 0) - start) / DAY)
    if (index >= 0 && index < 7) days[index] = true
  }
  return days
}

export function weekTally(momentsList, now) {
  const start = weekStart(now).toISOString()
  let tried = 0, correct = 0
  for (const moments of momentsList) for (const { tried: first, correct: verified } of moments.values()) {
    if (first && first.at >= start) tried++
    if (verified && verified.at >= start) correct++
  }
  return { tried, correct }
}

// The most recent wins in one course: first verified answers, first tries, and first quiz scores, newest first.
export function logbookEntries(view, checkpoints, results, limit = 5) {
  const blocks = new Map()
  for (const row of view.evidence) for (const { chapter, blocks: list } of row.chapters) for (const { block } of list)
    blocks.set(contentKey(block.checkpoint), { block, chapter })
  const quizzes = new Map()
  for (const row of view.evidence) {
    if (row.unit.quiz) quizzes.set(contentKey(row.unit.quiz), { quiz: row.unit.quiz, label: 'Unit quiz' })
    for (const { chapter } of row.chapters) if (chapter.quiz) quizzes.set(contentKey(chapter.quiz), { quiz: chapter.quiz, label: 'Chapter quiz' })
  }
  const entries = []
  for (const [item, { tried, correct }] of firstMoments(checkpoints)) {
    const place = blocks.get(item)
    if (!place) continue
    const href = view.path + lessonLink(place.chapter, place.block)
    if (correct) entries.push({ kind: 'correct', at: correct.at, title: place.block.objective, detail: 'Verified correct · ' + place.chapter.title, href })
    else entries.push({ kind: 'tried', at: tried.at, title: place.block.objective, detail: 'Tried · ' + place.chapter.title, href })
  }
  for (const result of results) {
    if (result.kind !== 'first') continue
    const found = quizzes.get(contentKey({ id: result.quiz, version: result.version }))
    if (!found) continue
    entries.push({ kind: 'quiz', at: result.at, title: found.quiz.title + ' · ' + result.score + ' of ' + result.total,
      detail: 'First score · ' + found.label, href: view.path + quizLink(found.quiz, encodeURIComponent(result.id)) })
  }
  return entries.sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, limit)
}

const ring = (radius, part, total) => {
  const length = 2 * Math.PI * radius
  return { length, dash: total ? Math.min(1, part / total) * length : 0 }
}
const fixed = value => Math.round(value * 10) / 10

// One arc per stop around the course total: gold for tried, a thinner mint arc inside for verified correct.
export function courseRing(stations, escape, label) {
  const radius = 84, gap = stations.length > 1 ? 5 : 0
  const total = stations.reduce((sum, station) => sum + Math.max(1, station.total), 0)
  const circumference = 2 * Math.PI * radius
  let offset = 0
  const arcs = stations.map(station => {
    const span = circumference * Math.max(1, station.total) / total - gap
    const arc = (css, part, width) => '<circle class="' + css + '" cx="100" cy="100" r="' + radius + '" stroke-width="' + width +
      '" stroke-dasharray="' + fixed(Math.max(0, span * part)) + ' ' + fixed(circumference) + '" stroke-dashoffset="' + fixed(-offset) + '"/>'
    const markup = arc('journey-arc-track', 1, 12) + (station.tried ? arc('journey-arc-tried', station.tried / station.total, 12) : '') +
      (station.correct ? arc('journey-arc-correct', station.correct / station.total, 5) : '')
    offset += span + gap
    return markup
  }).join('')
  return '<svg class="journey-ring" viewBox="0 0 200 200" role="img" aria-label="' + escape(label) + '"><g transform="rotate(-90 100 100)">' +
    arcs + '</g><circle class="journey-ring-inner" cx="100" cy="100" r="66"/></svg>'
}

// A small ring for the rail's course switcher.
export function miniRing(tried, total, correct, family = '') {
  const { length, dash } = ring(8, tried, total)
  const verified = ring(4.5, correct, total)
  return '<svg class="mini-ring" viewBox="0 0 22 22" aria-hidden="true"' + (family ? ' data-family="' + family + '"' : '') + '>' +
    '<g transform="rotate(-90 11 11)"><circle class="mini-ring-track" cx="11" cy="11" r="8"/>' +
    (dash ? '<circle class="mini-ring-tried" cx="11" cy="11" r="8" stroke-dasharray="' + fixed(Math.max(1.5, dash)) + ' ' + fixed(length) + '"/>' : '') +
    (verified.dash ? '<circle class="mini-ring-correct" cx="11" cy="11" r="4.5" stroke-dasharray="' + fixed(Math.max(1, verified.dash)) + ' ' + fixed(verified.length) + '"/>' : '') +
    '</g></svg>'
}

function seeded(text, index) {
  let hash = 2166136261
  for (const char of text + ':' + index) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return ((hash >>> 0) % 1000) / 1000
}

// Each course drawn as its own small constellation: one star per stop, lit as the stop progresses.
export function courseGlyph(id, stations) {
  const count = Math.max(1, stations.length)
  const points = stations.map((_, index) => [fixed(10 + (count > 1 ? index * 80 / (count - 1) : 40) + seeded(id, index) * 6),
    fixed(12 + seeded(id, index + 31) * 28)])
  const star = (station, [x, y]) => station.complete ? '<circle class="glyph-halo glyph-correct" cx="' + x + '" cy="' + y + '" r="6.5"/><circle class="glyph-correct" cx="' + x + '" cy="' + y + '" r="3.3"/>' :
    station.tried ? '<circle class="glyph-halo glyph-tried" cx="' + x + '" cy="' + y + '" r="6"/><circle class="glyph-tried" cx="' + x + '" cy="' + y + '" r="3"/>' :
      '<circle class="glyph-open" cx="' + x + '" cy="' + y + '" r="2.5"/>'
  return '<svg class="journey-glyph" viewBox="0 0 100 52" aria-hidden="true">' +
    (points.length > 1 ? '<polyline class="glyph-line" points="' + points.map(point => point.join(',')).join(' ') + '"/>' : '') +
    stations.map((station, index) => star(station, points[index])).join('') + '</svg>'
}

// The stops along one winding path. `vertical` lays the same route down the page for narrow screens.
export function routeMap(stations, { current, selected, href, escape, unitWord, vertical = false }) {
  const count = stations.length
  const width = vertical ? 340 : 1000, height = vertical ? Math.max(200, 40 + count * 92) : 236
  const spot = index => vertical ? [fixed(170 + Math.sin(index * 1.3) * 88), 46 + index * 92] :
    [fixed(count > 1 ? 70 + index * (860 / (count - 1)) : 500), fixed(118 + Math.sin(index * 1.1) * 26)]
  const points = stations.map((_, index) => spot(index))
  const segment = index => {
    const [x0, y0] = points[index - 1], [x1, y1] = points[index]
    if (vertical) { const mid = fixed((y0 + y1) / 2); return ' C' + x0 + ',' + mid + ' ' + x1 + ',' + mid + ' ' + x1 + ',' + y1 }
    const mid = fixed((x0 + x1) / 2)
    return ' C' + mid + ',' + y0 + ' ' + mid + ',' + y1 + ' ' + x1 + ',' + y1
  }
  const path = points.length > 1 ? 'M' + points[0].join(',') + stations.slice(1).map((_, index) => segment(index + 1)).join('') : ''
  let lit = 0
  while (lit < count && stations[lit].complete) lit++
  const travelled = lit > 0 ? 'M' + points[0].join(',') + stations.slice(1, Math.min(count, lit + 1)).map((_, index) => segment(index + 1)).join('') : ''
  const stops = stations.map((station, index) => {
    const [x, y] = points[index]
    const radius = 22
    const { length, dash } = ring(radius, station.tried, station.total)
    const inner = ring(radius - 6.5, station.correct, station.total)
    const here = station === current
    const side = vertical ? (x > 170 ? 'end' : 'start') : 'middle'
    const lx = vertical ? fixed(x > 170 ? x - 40 : x + 40) : x
    const lines = wrapLabel(station.title, vertical ? 17 : Math.max(12, Math.round(1500 / count / 8.5)))
    const above = !vertical && index % 2 === 1
    const ly = vertical ? y - 3 - (lines.length - 1) * 7 : above ? y - 48 : y + 50
    const mark = station.complete ? '<path class="route-check" d="M' + (x - 7) + ' ' + y + 'l5 5 9-10"/>' :
      '<text class="route-number" x="' + x + '" y="' + (y + 5) + '" text-anchor="middle">' + (index + 1) + '</text>'
    return '<a class="route-stop" href="' + escape(href(station)) + '"' + (station === selected ? ' aria-current="true"' : '') +
      ' data-station="' + escape(station.id) + '"' + (here ? ' data-here' : '') + (station.complete ? ' data-complete' : '') +
      ' aria-label="' + escape(unitWord[0].toUpperCase() + unitWord.slice(1) + ' ' + (index + 1) + ', ' + station.title + ': ' + station.tried + ' of ' +
        station.total + ' checkpoints tried, ' + station.correct + ' verified' + (station.complete ? ', complete' : '') + (here ? ', next step' : '')) + '">' +
      (here ? '<circle class="route-here" cx="' + x + '" cy="' + y + '" r="33"/>' : '') +
      '<circle class="route-hit" cx="' + x + '" cy="' + y + '" r="36"/>' +
      '<circle class="route-track" cx="' + x + '" cy="' + y + '" r="' + radius + '"/>' +
      '<g transform="rotate(-90 ' + x + ' ' + y + ')">' +
      (dash ? '<circle class="route-tried" cx="' + x + '" cy="' + y + '" r="' + radius + '" stroke-dasharray="' + fixed(Math.max(3, dash)) + ' ' + fixed(length) + '"/>' : '') +
      (inner.dash ? '<circle class="route-correct" cx="' + x + '" cy="' + y + '" r="' + (radius - 6.5) + '" stroke-dasharray="' + fixed(Math.max(2, inner.dash)) + ' ' + fixed(inner.length) + '"/>' : '') +
      '</g>' + mark +
      '<text class="route-name" x="' + lx + '" y="' + (above && lines.length > 1 ? ly - 15 : ly) + '" text-anchor="' + side + '">' +
        lines.map((line, row) => '<tspan x="' + lx + '"' + (row ? ' dy="15"' : '') + '>' + escape(line) + '</tspan>').join('') + '</text>' +
      '<text class="route-count" x="' + lx + '" y="' + ((above && lines.length > 1 ? ly - 15 : ly) + 15 * lines.length) + '" text-anchor="' + side + '">' + escape(stationLabel(station)) + '</text></a>'
  }).join('')
  return '<svg class="journey-route' + (vertical ? ' journey-route-vertical' : ' journey-route-wide') + '" viewBox="0 0 ' + width + ' ' + height +
    '" role="group" aria-label="' + escape(count + ' ' + unitWord + 's in order') + '">' +
    (path ? '<path class="route-path" d="' + path + '"/>' : '') + (travelled ? '<path class="route-travelled" d="' + travelled + '"/>' : '') + stops + '</svg>'
}

// The whole constellation in miniature, from the same graph as the map. Courses with progress glow.
export function skyPreview(graph, progress, currentId) {
  const scale = 300 / graph.width
  const height = fixed(graph.height * scale)
  const at = node => [fixed(node.x * scale), fixed(node.y * scale)]
  const lines = graph.edges.map(edge => {
    const from = graph.byId.get(edge.from), to = graph.byId.get(edge.to)
    if (!from || !to) return ''
    const [x1, y1] = at(from), [x2, y2] = at(to)
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'
  }).join('')
  const stars = graph.nodes.map(node => {
    const [x, y] = at(node)
    if (node.kind === 'planned') return '<rect class="preview-planned" x="' + (x - 2.5) + '" y="' + (y - 2.5) + '" width="5" height="5" transform="rotate(45 ' + x + ' ' + y + ')"/>'
    const state = progress.get(node.id)
    const lit = state?.tried ? ' data-lit' : ''
    return '<g data-family="' + node.family + '"' + lit + '>' + (state?.tried ? '<circle class="preview-halo" cx="' + x + '" cy="' + y + '" r="8"/>' : '') +
      '<circle class="preview-star" cx="' + x + '" cy="' + y + '" r="' + (node.kind === 'course' ? 3.4 : 2.6) + '"/>' +
      (node.id === currentId ? '<circle class="preview-here" cx="' + x + '" cy="' + y + '" r="11"/>' : '') + '</g>'
  }).join('')
  return '<svg class="journey-preview" viewBox="0 0 300 ' + height + '" aria-hidden="true"><g class="preview-lines">' + lines + '</g>' + stars + '</svg>'
}

export const blockState = ({ tried, correct }) => correct ? 'correct' : tried ? 'tried' : 'open'
export const stateMark = { correct: '★', tried: '◆', open: '◇' }
export const stateName = { correct: 'Verified correct', tried: 'Tried', open: 'Not tried' }
