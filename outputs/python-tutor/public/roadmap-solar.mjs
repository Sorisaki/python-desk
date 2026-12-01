import { lessonLink } from './course.mjs'

export const algorithmsSystemURL = '#roadmap/system/algorithms'

// Only the short chart captions and artwork are editorial. Chapter membership,
// lesson order, destinations, and learner evidence come from the assembled course.
const captions = new Map([
  ['py-search-scan', 'Linear scan'], ['py-search-half', 'Binary search'], ['py-search-cost', 'Probe counts'],
  ['py-sort-prefix', 'Sorted prefix'], ['py-sort-ties', 'Stable ties'], ['py-sort-work', 'Shift counts']
])

function orbitalSky() {
  const stars = Array.from({ length: 125 }, (_, i) => {
    const x = (i * 313 + 41) % 1000, y = (i * i * 13 + i * 73 + 29) % 600
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (i % 9 ? 1.1 : 2) + '"/>'
  }).join('')
  return '<svg class="solar-sky" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">' +
    '<g fill="#c4d2e9" opacity=".62">' + stars + '</g>' +
    '<g fill="none" stroke="#8095b8" opacity=".62"><ellipse cx="500" cy="300" rx="260" ry="148"/>' +
    '<ellipse cx="500" cy="300" rx="400" ry="235" stroke-dasharray="5 5"/></g>' +
    '<g fill="none" stroke="#7387a6" opacity=".25"><ellipse cx="500" cy="300" rx="407" ry="240"/>' +
    '<path d="M25 42V24h22m906 0h22v18M25 558v18h22m906 0h22v-18"/></g></svg>'
}

export function algorithmsSystem(row, course, escape) {
  let count = 0
  const chapters = row.chapters.map(({ chapter, blocks }) => ({
    title: chapter.title,
    planets: blocks.map(({ block, tried, correct }) => {
      const href = course.path + lessonLink(chapter, block)
      return { id: block.id, objective: block.objective, number: ++count, href, current: href === course.resumeHref,
        state: correct ? 'Verified correct' : tried ? 'Tried' : 'Not tried', mark: correct ? '✓' : tried ? '◐' : '○' }
    })
  }))
  // A curriculum revision must always retain the complete directory. The pilot
  // chart has a deliberately composed layout for these two chapter orbits.
  const order = [...captions.keys()]
  const chartFits = chapters.length === 2 && chapters.every(({ planets }, orbit) =>
    planets.length === 3 && planets.every((planet, i) => planet.id === order[orbit * 3 + i]))
  const number = planet => String(planet.number).padStart(2, '0')
  const status = planet => planet.state + (planet.current ? ' · Last visited' : '')
  const current = planet => planet.current ? ' aria-current="location"' : ''
  const planetLink = planet => '<a class="solar-planet" data-planet="' + planet.number + '" href="' + escape(planet.href) +
    '"' + current(planet) + ' aria-label="' + escape(number(planet) + ' ' + captions.get(planet.id) + ' · ' + planet.objective + ' · ' + status(planet)) + '">' +
    '<span class="solar-world" aria-hidden="true"></span><span class="solar-caption"><b>' + number(planet) +
    '</b> ' + captions.get(planet.id) + '<span class="solar-mark" aria-hidden="true">' + planet.mark + '</span></span></a>'
  const directory = chapters.map(({ title, planets }, i) => '<section class="solar-chapter"><h2>' +
    '<span class="solar-orbit-label">' + (chartFits ? 'Orbit ' : 'Chapter ') + (i + 1) + '</span>' + escape(title) + '</h2><ol role="list">' +
    planets.map(planet => '<li><a href="' + escape(planet.href) + '"' + current(planet) + '><span class="solar-number" aria-hidden="true">' +
      number(planet) + '</span><span>' + escape(planet.objective) + '<small><span aria-hidden="true">' + planet.mark + '</span> ' +
      status(planet) + '</small></span></a></li>').join('') + '</ol></section>').join('')

  return '<nav class="solar-breadcrumb" aria-label="Roadmap navigation"><a href="#roadmap/map">← Constellation</a>' +
    '<a href="#roadmap/index/algorithms">Topic index</a></nav><section class="atlas-shell solar-system" aria-labelledby="solar-title">' +
    '<header class="solar-header"><div><p class="atlas-kicker">Python · Lesson system</p><h1 tabindex="-1" id="solar-title">Algorithms</h1>' +
    '<p>' + (chartFits ? 'Choose a planet to open its lesson.' : escape(row.unit.title)) +
    '</p></div><div class="solar-metrics"><span><strong>' + row.tried + '/' + row.total +
    '</strong> checkpoints tried</span><span><strong>' + row.correct + '</strong> verified correct</span></div></header>' +
    '<div class="solar-layout">' + (chartFits ? '<div class="solar-chart"><div class="solar-field" role="group" aria-label="Checkpoint planets">' +
    orbitalSky() + '<div class="solar-sun" aria-hidden="true"></div>' + chapters.flatMap(ch => ch.planets).map(planetLink).join('') +
    '</div><p class="solar-key"><span>○ Not tried</span><span>◐ Tried</span><span>✓ Verified correct</span></p></div>' : '') +
    '<section class="solar-directory" aria-label="Lessons by chapter">' + directory + '</section></div>' +
    '<footer class="solar-footer"><a href="#roadmap/' + escape(course.id) + '/' + escape(row.unit.id) +
    '">Full unit, quizzes &amp; projects ↗</a></footer></section>'
}

export function bindSolarZoom(svg) {
  const star = svg.querySelector('[data-node="algorithms"]')
  if (!star) return
  const viewport = svg.ownerDocument.defaultView
  let flight
  star.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      viewport.matchMedia('(prefers-reduced-motion: reduce)').matches || !svg.animate) return
    event.preventDefault()
    if (flight) return
    const route = viewport.location.href
    const map = svg.getBoundingClientRect(), core = star.querySelector('.atlas-core').getBoundingClientRect()
    const x = core.left + core.width / 2 - map.left, y = core.top + core.height / 2 - map.top
    const origin = x + 'px ' + y + 'px'
    const center = 'translate(' + (map.width / 2 - x) + 'px, ' + (map.height / 2 - y) + 'px) '
    flight = svg.animate([{ transformOrigin: origin, transform: 'scale(1)' },
      { transformOrigin: origin, transform: center + 'scale(4)', opacity: .12 }], { duration: 320, easing: 'cubic-bezier(.55,.08,.85,.45)', fill: 'forwards' })
    flight.onfinish = () => {
      if (svg.isConnected && viewport.location.href === route) viewport.location.hash = algorithmsSystemURL
      flight.cancel()
      flight = undefined
    }
  })
}
