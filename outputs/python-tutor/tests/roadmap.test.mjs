import assert from 'node:assert/strict'
import test from 'node:test'
import { tracks } from '../public/tracks.mjs'
import { contentKey, lessonLink } from '../public/course.mjs'
import { atlasLessonMap, cameraStep, edgeCurve, motionAllowed } from '../public/roadmap-atlas.mjs'
import { captionBox, systemBoundary, systemFrame, systemLayout, systemPlanets, systemPreview, systems } from '../public/roadmap-solar.mjs'
import { createSky, fragmentShader, skyAvailable, skyScene, softwareRenderer, uniformNames } from '../public/roadmap-sky.mjs'
import { nextRoadmapStep, readCourseView, roadmapEvidence } from '../public/roadmap.mjs'
import { createLearnStore } from '../public/learn-model.mjs'
import { comparisons, projects } from '../public/python-course-book.mjs'
import { atlasGraph, atlasProgress, atlasSearch, editorialDeclarations, graphDiagnostics, pathways, roadmapCourses, unitProgress } from '../public/roadmap-graph.mjs'

test('roadmap counts distinct current checkpoint responses and retains first quiz evidence', () => {
  const course = tracks.python.course
  const [unit] = course.units
  const [chapter] = unit.members.map(course.findChapter)
  const [first, second, third] = chapter.blocks.map(block => block.checkpoint)
  const events = [
    { item: contentKey(first), action: 'skip' },
    { item: contentKey(first), action: 'response', grade: { ok: false } },
    { item: contentKey(first), action: 'response', grade: { ok: true } },
    { item: contentKey(second), action: 'response', grade: { ok: true, selfReview: true } },
    { item: third.id + '@999', action: 'response', grade: { ok: true } }
  ]
  const original = { quiz: unit.quiz.id, version: unit.quiz.version, kind: 'first', score: 4, total: 9 }
  const [row] = roadmapEvidence(course, [unit], events, [original, { ...original, score: 9, kind: 'practice' }])
  assert.equal(row.total, 9)
  assert.equal(row.tried, 2)
  assert.equal(row.correct, 1)
  assert.equal(row.quiz, original)
  assert.deepEqual(row.chapters[0].blocks.map(b => [b.tried, b.correct]), [[true,true],[true,false],[false,false]])
})

test('the roadmap moves from a checkpoint to its quiz and then the next chapter', () => {
  const course = tracks.python.course
  const [unit] = course.units
  const chapter = course.findChapter(unit.members[0])
  const evidence = (events, results) => roadmapEvidence(course, [unit], events, results)
  const events = chapter.blocks.map(block => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: true } }))
  assert.match(nextRoadmapStep(evidence([], [])).href, /expressions-values$/)
  assert.match(nextRoadmapStep(evidence(events, [])).href, /^#quiz\/expressions-quiz@1$/)
  const submitted = { quiz: chapter.quiz.id, version: chapter.quiz.version, kind: 'first', score: 2, total: 5 }
  assert.match(nextRoadmapStep(evidence(events, [submitted])).href, /conditionals-boundary$/)
})

test('course book places one new comparison in every Python chapter and a project in every unit', () => {
  const { chapters, units, objectiveFor } = tracks.python.course
  assert.equal(Object.keys(comparisons).length, chapters.length)
  for (const chapter of chapters) assert.equal(chapter.blocks.filter(b => comparisons[b.id]).length, 1, chapter.id)
  for (const id of Object.keys(comparisons)) assert.ok(objectiveFor(id))
  assert.deepEqual(Object.keys(projects), units.map(unit => unit.id))
})

test('the atlas uses assembled courses and real featured units, with preparation distinct from access', () => {
  const courses = roadmapCourses()
  const graph = atlasGraph(courses)
  assert.deepEqual(graph.nodes.filter(node => node.kind === 'course').map(node => node.id), courses.map(course => course.id))
  assert.equal(new Set(graph.nodes.map(node => node.id)).size, graph.nodes.length)
  assert.ok(graph.edges.every(edge => graph.byId.has(edge.from) && graph.byId.has(edge.to) && edge.explanation))
  assert.ok(graph.edges.some(edge => edge.from === 'python' && edge.to === 'c' && edge.kind === 'preparation'))
  assert.ok(graph.edges.some(edge => edge.from === 'os' && edge.to === 'kernel' && edge.kind === 'specialization'))
  assert.ok(graph.edges.some(edge => edge.from === 'linear' && edge.to === 'physics' && edge.kind === 'related'))
  for (const node of graph.nodes.filter(node => node.kind === 'unit')) {
    assert.ok(courses.find(course => course.id === node.courseId).units.some(unit => unit.id === node.unitId))
    assert.ok(graph.edges.some(edge => edge.from === node.courseId && edge.to === node.id && edge.kind === 'contains'))
  }
  assert.ok(Object.values(pathways).every(path => path.nodes.every(id => graph.byId.has(id))))
  assert.deepEqual(atlasProgress([], graph.byId.get('kernel')), { status: 'planned' })
  const cpp = courses.find(course => course.id === 'cpp')
  assert.equal(atlasProgress(roadmapEvidence(cpp.course, cpp.units, [], []), graph.byId.get('cpp')).status, 'available')
})

test('Discrete Mathematics replaces its planned area at the same anchor and keeps its connections', () => {
  const courses = roadmapCourses()
  const graph = atlasGraph(courses)
  const node = graph.byId.get('discrete')
  assert.deepEqual([node.kind, node.title, node.x, node.y, node.family], ['course', 'Discrete Mathematics', 347, 213, 'theory'])
  assert.equal(graph.nodes.filter(entry => entry.id === 'discrete').length, 1)
  for (const to of ['algorithms', 'architecture', 'python'])
    assert.ok(graph.edges.some(edge => edge.from === 'discrete' && edge.to === to && edge.kind === 'related'), to)
  const course = courses.find(entry => entry.id === 'discrete')
  assert.deepEqual(course.units.map(unit => unit.id), ['math-unit-discrete'])
  assert.equal(atlasProgress(roadmapEvidence(course.course, course.units, [], []), node).status, 'available')
  const search = atlasSearch(graph, courses, 'finite-state machine')
  assert.ok(search.matches.some(result => result.href === '/math#learn/math-discrete@1/math-state-machine'))
  assert.ok(pathways.algorithms.nodes.includes('discrete'))
})

test('curriculum growth leaves existing anchors stable and search resolves versioned lesson routes', () => {
  const courses = roadmapCourses()
  const original = atlasGraph(courses)
  const python = courses.find(course => course.id === 'python')
  const grownCourses = [...courses, { ...python, id: 'extra', title: 'New course', path: '/extra', units: [...python.units,
    ...Array.from({ length: 70 }, (_, index) => ({ id: 'new-unit-' + index, title: 'More material ' + index, members: ['missing-chapter'] }))] }]
  const grown = atlasGraph(grownCourses)
  assert.equal(grown.nodes.length, original.nodes.length + 1)
  assert.equal(grown.byId.get('extra').kind, 'course')
  assert.ok(grown.width > original.width)
  for (const originalNode of original.nodes) assert.deepEqual(grown.byId.get(originalNode.id), originalNode)
  const lessons = atlasSearch(grown, grownCourses, 'python expressions values')
  assert.ok(lessons.matches.some(result => result.href === '/#learn/expressions@1/expressions-values'))
  assert.equal(atlasSearch(grown, grownCourses, 'more material', 8).count, 70)
  assert.equal(atlasSearch(grown, grownCourses, 'more material', 8).matches.length, 8)
  assert.equal(atlasSearch(grown, grownCourses, 'linux kernel development').matches[0].node, 'kernel')
  assert.equal(atlasSearch(grown, grownCourses, 'unlisted-subject').count, 0)
})

test('a unit illuminates for sequence completion, with quiz scores and verified answers separate', () => {
  const course = tracks.python.course
  const unit = course.units.find(unit => unit.id === 'python-algorithms-unit')
  const chapters = unit.members.map(course.findChapter)
  const blocks = chapters.flatMap(chapter => chapter.blocks)
  const tries = blocks.map(block => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: false } }))
  const forms = [...chapters.map(chapter => chapter.quiz), unit.quiz]
  const results = forms.map(form => ({ quiz: form.id, version: form.version, kind: 'first', score: 0, total: form.items.length }))
  const [pending] = roadmapEvidence(course, [unit], tries, results.slice(0, -1))
  const rows = roadmapEvidence(course, [unit], [...tries, tries[0]], results)
  assert.equal(unitProgress(pending), 'studying')
  assert.equal(unitProgress(rows[0]), 'complete')
  const node = atlasGraph(roadmapCourses()).byId.get('algorithms')
  assert.deepEqual(atlasProgress(rows, node), { completed: 1, total: blocks.length, tried: blocks.length, correct: 0, units: 1, status: 'complete' })
  assert.equal(nextRoadmapStep(rows), undefined)
  const [incomplete] = roadmapEvidence(course, [{ ...unit, members: [...unit.members, 'missing-chapter'] }], tries, results)
  assert.equal(unitProgress(incomplete), 'studying')
})

test('a current revised quiz submission advances the roadmap without replacing first-attempt evidence', () => {
  const course = tracks.python.course
  const [unit] = course.units
  const chapter = course.findChapter(unit.members[0])
  const content = { ...chapter, quiz: { ...chapter.quiz, version: 2 } }
  const revised = { findChapter: id => id === content.id ? content : course.findChapter(id) }
  const events = chapter.blocks.map(block => ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: true } }))
  const first = { quiz: chapter.quiz.id, version: 1, kind: 'first', score: 2, total: 5 }
  const practice = { ...first, version: 2, kind: 'practice', score: 5 }
  const waiting = roadmapEvidence(revised, [unit], events, [first])
  assert.match(nextRoadmapStep(waiting).href, /^#quiz\/expressions-quiz@2$/)
  const submitted = roadmapEvidence(revised, [unit], events, [first, practice])
  assert.equal(submitted[0].chapters[0].quiz, undefined)
  assert.equal(submitted[0].chapters[0].submission, practice)
  assert.match(nextRoadmapStep(submitted).href, /conditionals-boundary$/)
})

test('featured lesson maps link all main blocks in authored order and label checkpoint evidence', () => {
  const courses = roadmapCourses()
  const graph = atlasGraph(courses)
  const lessonNodes = graph.nodes.filter(node => node.kind === 'unit')
  assert.deepEqual(lessonNodes.map(node => node.id), ['algorithms', 'structures'])
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')

  for (const node of lessonNodes) {
    const descriptor = courses.find(course => course.id === node.courseId)
    const { course, path, units } = descriptor
    const unit = units.find(unit => unit.id === node.unitId)
    const chapters = unit.members.map(course.findChapter)
    const [first, second, third] = chapters[0].blocks
    const events = [
      { item: contentKey(first.checkpoint), action: 'response', grade: { ok: false } },
      { item: contentKey(second.checkpoint), action: 'response', grade: { ok: true } },
      { item: contentKey(third.checkpoint), action: 'skip' }
    ]
    const [row] = roadmapEvidence(course, [unit], events, [])
    const resumeHref = path + lessonLink(chapters[0], third)
    const html = atlasLessonMap(row, { ...descriptor, resumeHref }, escape)
    const links = [...html.matchAll(/<a href="([^"]+)" data-checkpoint="([^"]+)"([^>]*)>/g)]
    assert.deepEqual(links.map(([, href]) => href),
      chapters.flatMap(chapter => chapter.blocks.map(block => path + lessonLink(chapter, block))))
    assert.deepEqual(links.map(([, , state]) => state), ['tried', 'correct', 'untried', 'untried', 'untried', 'untried'])
    assert.deepEqual(links.filter(([, , , attrs]) => attrs.includes('aria-current')).map(([, href]) => href), [resumeHref])
    assert.match(html, /2 of 3 checkpoints tried/)
    assert.match(html, /Verified correct/)
    assert.match(html, /Not tried · Last visited/)
    assert.equal(atlasLessonMap({ ...row, chapters: [] }, descriptor, escape), '')
  }
})

function algorithmsFixture() {
  const courses = roadmapCourses()
  const descriptor = courses.find(course => course.id === 'python')
  const graph = atlasGraph(courses)
  const node = graph.byId.get('algorithms')
  const unit = descriptor.units.find(unit => unit.id === node.unitId)
  const chapters = unit.members.map(descriptor.course.findChapter)
  const urls = chapters.flatMap(chapter => chapter.blocks.map(block => descriptor.path + lessonLink(chapter, block)))
  const [first, second, third] = chapters[0].blocks
  const events = [
    { item: contentKey(first.checkpoint), action: 'response', grade: { ok: false } },
    { item: contentKey(second.checkpoint), action: 'response', grade: { ok: true } },
    { item: contentKey(third.checkpoint), action: 'skip' }
  ]
  const [row] = roadmapEvidence(descriptor.course, [unit], events, [])
  return { graph, node, descriptor, row, urls, chapters }
}

test('the Algorithms lesson system shares versioned destinations, numbers and distinct evidence with its lesson map', () => {
  const { node, descriptor, row, urls } = algorithmsFixture()
  const layout = systemLayout(node, row, { ...descriptor, resumeHref: urls[2] })
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
  const html = systemPlanets(layout, escape)
  const planets = [...html.matchAll(/<a class="orrery-planet"[^>]*>/g)].map(match => match[0])
  assert.deepEqual(planets.map(tag => tag.match(/href="([^"]+)"/)[1]), urls)
  assert.deepEqual(planets.map(tag => tag.match(/data-state="([^"]+)"/)[1]), ['tried', 'correct', 'untried', 'untried', 'untried', 'untried'])
  assert.match(planets[0], /aria-label="01 Linear scan · Trace a scan until it finds a match · Tried"/)
  assert.match(planets[1], / · Verified correct"/)
  assert.match(planets[2], /aria-current="location".*Not tried · Last visited"/)
  assert.equal(planets.filter(tag => tag.includes('aria-current')).length, 1)
  // The decorative preview is hidden from assistive technology and has no destinations of its own.
  const preview = systemPreview(layout)
  assert.match(preview, /^<g class="orrery-planets orrery-preview" aria-hidden="true">/)
  assert.doesNotMatch(preview, /href=/)
  // The lesson map carries the same planet numbers on the same destinations.
  const map = atlasLessonMap(row, { ...descriptor, resumeHref: urls[2] }, escape, layout)
  const entries = [...map.matchAll(/<a href="([^"]+)" data-checkpoint="[^"]+" data-block="([^"]+)" data-planet="(\d)"/g)]
  assert.deepEqual(entries.map(([, href, , number]) => [href, Number(number)]), urls.map((href, i) => [href, i + 1]))
  // Planets and entries name the block they open, so a return can focus the exact place.
  assert.deepEqual(planets.map(tag => tag.match(/data-block="([^"]+)"/)[1]), entries.map(([, , block]) => block))
  assert.match(map, /Numbers match the planets in the map/)
  assert.doesNotMatch(atlasLessonMap(row, descriptor, escape), /data-planet|Numbers match/)
})

test('a lesson system is withheld when the curriculum no longer matches its composition', () => {
  const { node, descriptor, row } = algorithmsFixture()
  assert.equal(systemLayout(node, { ...row, chapters: row.chapters.slice(1) }, descriptor), null)
  const reordered = { ...row, chapters: [{ ...row.chapters[0], blocks: [...row.chapters[0].blocks].reverse() }, row.chapters[1]] }
  assert.equal(systemLayout(node, reordered, descriptor), null)
  const extended = { ...row, chapters: [row.chapters[0], { ...row.chapters[1], blocks: [...row.chapters[1].blocks, row.chapters[1].blocks[0]] }] }
  assert.equal(systemLayout(node, extended, descriptor), null)
  assert.equal(systemLayout(atlasGraph(roadmapCourses()).byId.get('structures'), row, descriptor), null)
  assert.deepEqual(Object.keys(systems), ['algorithms'])
})

test('the Algorithms system keeps clear of neighbouring stars and connections, which meet its outer orbit', () => {
  const { graph, node, descriptor, row } = algorithmsFixture()
  const layout = systemLayout(node, row, descriptor)
  const lookup = new Map([[node.id, layout]])
  const quad = ([start, control, end], t) => [0, 1].map(axis => (1 - t) ** 2 * start[axis] + 2 * (1 - t) * t * control[axis] + t * t * end[axis])
  const sample = curve => Array.from({ length: 101 }, (_, i) => quad(curve, i / 100))
  for (const planet of layout.planets) {
    const at = [node.x + planet.x, node.y + planet.y]
    const ring = planet.size + 4
    assert.ok(Math.hypot(planet.x, planet.y) - ring >= 22, planet.id + ' clears the sun')
    for (const other of graph.nodes.filter(other => other.id !== node.id)) {
      assert.ok(Math.hypot(at[0] - other.x, at[1] - other.y) - ring - 18 >= 25, planet.id + ' clears ' + other.id)
    }
    for (const edge of graph.edges) {
      const distance = Math.min(...sample(edgeCurve(edge, graph, lookup)).map(([x, y]) => Math.hypot(x - at[0], y - at[1])))
      assert.ok(distance - ring >= 4, planet.id + ' clears ' + edge.from + '→' + edge.to)
    }
    const box = captionBox(planet)
    assert.ok(box.right > box.left && box.bottom > box.top)
  }
  for (const edge of graph.edges.filter(edge => edge.from === node.id || edge.to === node.id)) {
    const [start, , end] = edgeCurve(edge, graph, lookup)
    const [x, y] = edge.from === node.id ? start : end
    const dx = x - node.x, dy = y - node.y, length = Math.hypot(dx, dy)
    assert.ok(Math.abs(length - systemBoundary(layout, dx / length, dy / length) - 3) < .05, edge.from + '→' + edge.to + ' meets the orbit')
  }
  const plain = graph.edges.find(edge => edge.from === 'python' && edge.to === 'structures')
  assert.deepEqual(edgeCurve(plain, graph, lookup), edgeCurve(plain, graph))
})

test('the system camera frame keeps every planet in view and leaves neighbouring topics visible', () => {
  const { graph, node, descriptor, row } = algorithmsFixture()
  const layout = systemLayout(node, row, descriptor)
  const ratio = graph.height / graph.width
  const frame = systemFrame(layout, { ratio, minWidth: 720, maxWidth: graph.width })
  assert.equal(frame.width, 720)
  for (const planet of layout.planets) {
    const [x, y] = [node.x + planet.x, node.y + planet.y]
    assert.ok(x > frame.x + 20 && x < frame.x + frame.width - 20 && y > frame.y + 20 && y < frame.y + frame.width * ratio - 20, planet.id)
  }
  const neighbours = ['python', 'discrete', 'structures', 'c'].map(id => graph.byId.get(id))
  assert.ok(neighbours.every(({ x, y }) => x > frame.x && x < frame.x + frame.width && y > frame.y && y < frame.y + frame.width * ratio))
  const compact = systemFrame(layout, { ratio: .82, minWidth: 380, maxWidth: 595 })
  assert.ok(compact.width >= 380 && compact.width <= 595)
})

test('the camera glide is eased, ends exactly on its target and is skipped for reduced motion', () => {
  const height = width => width * .55
  const from = { x: 0, y: 0, width: 1120 }, to = { x: 100, y: 150, width: 720 }
  assert.deepEqual(cameraStep(from, to, 0, height), from)
  assert.deepEqual(cameraStep(from, to, 1, height), to)
  const middle = cameraStep(from, to, .5, height)
  assert.ok(middle.width < from.width && middle.width > to.width)
  const widths = [0, .25, .5, .75, 1].map(t => cameraStep(from, to, t, height).width)
  assert.ok(widths.every((width, i) => !i || width <= widths[i - 1]))
  const view = reduce => ({ requestAnimationFrame() {}, matchMedia: () => ({ matches: reduce }) })
  assert.equal(motionAllowed(view(false)), true)
  assert.equal(motionAllowed(view(true)), false)
  assert.equal(motionAllowed({}), false)
})

test('the decorative sky follows the map selection and filters and steps aside without WebGL2', () => {
  const graph = atlasGraph(roadmapCourses())
  const all = skyScene(graph, { here: 'python' })
  assert.equal(all.glows.length, graph.nodes.length)
  const shown = new Set(['python', 'algorithms', 'discrete'])
  const scene = skyScene(graph, { selected: 'algorithms', here: 'python', shown, focusing: true, adjacent: new Set(['algorithms', 'python']), sun: graph.byId.get('algorithms') })
  assert.deepEqual(scene.glows.map(glow => [glow.x, glow.y]).sort(), [...shown].map(id => [graph.byId.get(id).x, graph.byId.get(id).y]).sort())
  const strength = id => scene.glows.find(glow => glow.x === graph.byId.get(id).x && glow.y === graph.byId.get(id).y).strength
  assert.ok(strength('algorithms') > strength('python') && strength('python') > strength('discrete'))
  assert.equal(scene.sun.strength, .95)
  assert.equal(skyScene(graph, { shown: new Set(['python']), sun: graph.byId.get('algorithms') }).sun, null)
  assert.equal(scene.clusters.length, 4)
  for (const name of uniformNames) assert.match(fragmentShader, new RegExp('uniform \\w+ ' + name + '[\\[;]'))
  assert.equal(skyAvailable({}), false)
  assert.equal(skyAvailable({ WebGL2RenderingContext: class {}, matchMedia: () => ({ matches: true }) }), false)
  assert.equal(createSky({ ownerDocument: { defaultView: {} } }), null)
  assert.equal(createSky(null), null)
  // A software rasteriser keeps the SVG sky and releases its context.
  let released = false
  const gl = { RENDERER: 1, getExtension: name => name === 'WEBGL_lose_context' ? { loseContext: () => { released = true } } : null, getParameter: () => 'ANGLE (SwiftShader Device)' }
  const view = { WebGL2RenderingContext: class {}, matchMedia: () => ({ matches: false }) }
  assert.equal(createSky({ ownerDocument: { defaultView: view }, getContext: () => gl }), null)
  assert.equal(released, true)
  assert.ok(softwareRenderer.test('Microsoft Basic Render Driver') && !softwareRenderer.test('ANGLE (AMD, Radeon RX 7800 XT Direct3D11)'))
})

test('shipped editorial declarations resolve against the live registry with zero diagnostics', () => {
  assert.deepEqual(graphDiagnostics(), [])
  assert.deepEqual(graphDiagnostics(roadmapCourses(), editorialDeclarations()), [])
})

test('each broken editorial declaration is rejected by ID before the map filters it out', () => {
  const courses = roadmapCourses()
  const broken = (change, input = courses) => {
    const declarations = editorialDeclarations()
    change(declarations)
    return graphDiagnostics(input, declarations)
  }
  const edge = (declarations, from, to) => declarations.connections.find(line => line[0] === from && line[1] === to)
  const cases = [
    ['edge typo', d => { edge(d, 'python', 'c')[1] = 'cee' }, ['roadmap: connection python -> cee references unknown topic cee']],
    ['alias unit', d => { d.featuredUnits[0][2] = 'python-missing-unit' },
      ['roadmap: featured unit algorithms references missing unit python-missing-unit in python']],
    ['alias course', d => { d.featuredUnits[1][1] = 'ruby' }, ['roadmap: featured unit structures references missing course ruby']],
    ['repeated planned ID', d => { d.planned.push([...d.planned.find(([id]) => id === 'os')]) }, ['roadmap: duplicate planned area ID os']],
    ['repeated featured ID', d => { d.featuredUnits.push([...d.featuredUnits[0]]) }, ['roadmap: duplicate featured unit ID algorithms']],
    ['alias collides with course', d => { d.featuredUnits.push(['cpp', ...d.featuredUnits[0].slice(1)]) },
      ['roadmap: featured unit cpp collides with course cpp']],
    ['alias collides with planned', d => { d.featuredUnits.push(['kernel', ...d.featuredUnits[0].slice(1)]) },
      ['roadmap: featured unit kernel collides with planned area kernel']],
    ['bad kind', d => { edge(d, 'os', 'kernel')[2] = 'requires' }, ['roadmap: connection os -> kernel has unsupported kind requires']],
    ['blank rationale', d => { edge(d, 'linear', 'physics')[3] = '  ' }, ['roadmap: connection linear -> physics has no teaching rationale']],
    ['missing path member', d => { d.pathways.kernel.nodes.push('compilers') }, ['roadmap: pathway kernel references unknown topic compilers']],
    ['orphan', d => { d.planned.push(['compilers', 'Compilers', 'Translate a small language.']); d.anchors.compilers = [700, 80, 'n', 'systems'] },
      ['roadmap: topic compilers has no connection']],
    ['missing pose', d => { delete d.anchors.distributed }, ['roadmap: topic distributed has no map position']],
    ['bad side', d => { d.anchors.shell[2] = 'nw' }, ['roadmap: topic shell has unsupported label side nw']],
    ['bad family', d => { d.anchors.kernel[3] = 'hardware' }, ['roadmap: topic kernel has unsupported family hardware']],
    ['non-finite pose', d => { d.anchors.concurrency[0] = NaN }, ['roadmap: topic concurrency has non-finite map coordinates']]
  ]
  for (const [name, change, expected] of cases) assert.deepEqual(broken(change), expected, name)
  const cpp = courses.find(course => course.id === 'cpp')
  assert.deepEqual(graphDiagnostics([...courses, { ...cpp }], editorialDeclarations()), ['roadmap: duplicate course ID cpp'])
})

test('a promoted planned area and a fallback-only course validate without a second star', () => {
  const courses = roadmapCourses()
  const python = courses.find(course => course.id === 'python')
  const grown = [...courses, { ...python, id: 'shell', title: 'Shell & Git', path: '/shell' }, { ...python, id: 'fallback-only', title: 'Fallback only', path: '/fallback-only' }]
  assert.deepEqual(graphDiagnostics(grown), [])
  const graph = atlasGraph(grown)
  assert.deepEqual(graph.nodes.filter(node => node.id === 'shell').map(node => [node.kind, node.x, node.y]), [['course', 282, 530]])
  assert.equal(graph.nodes.filter(node => node.id === 'fallback-only').length, 1)
  assert.ok(graph.byId.get('fallback-only').x > 1120)
})

// G12 · readCourseView is the one place a course's nextHref and resumeHref are computed.
function memoryStorage() {
  const values = new Map()
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  }
}
const readOnly = storage => ({
  getItem: key => storage.getItem(key),
  setItem: () => { throw new Error('readCourseView wrote to storage') },
  removeItem: () => { throw new Error('readCourseView removed from storage') }
})

test('G12: readCourseView gives the Python next step, its draft suffix and the saved position without writing', () => {
  const descriptor = roadmapCourses().find(course => course.id === 'python')
  const storage = memoryStorage()
  const store = createLearnStore(storage, descriptor.prefix, { uuid: () => 'g12', now: () => new Date(0) })
  const chapter = descriptor.course.findChapter(descriptor.units[0].members[0])
  const [first] = chapter.blocks

  const fresh = readCourseView(descriptor, readOnly(storage))
  assert.equal(fresh.nextHref, '/#learn/expressions@1/expressions-values')
  assert.equal(fresh.draftAtNext, false)
  assert.equal(fresh.resumeHref, undefined)

  store.saveCheckpoint(first.checkpoint, '7')
  const drafted = readCourseView(descriptor, readOnly(storage))
  assert.equal(drafted.nextHref, '/#learn/expressions@1/expressions-values/checkpoint')
  assert.equal(drafted.draftAtNext, true)

  store.visit(chapter, first)
  store.checkpoint(first.checkpoint, 'response', { ok: false })
  const afterWrong = readCourseView(descriptor, readOnly(storage))
  assert.match(afterWrong.nextHref, /^\/#learn\/expressions@1\/expressions-order(\/checkpoint)?$/)
  assert.equal(afterWrong.resumeHref, '/' + lessonLink(chapter, first))
  assert.equal(afterWrong.activeUnit, descriptor.units[0])
})

test('G12: a finished Python sequence has no next step', () => {
  const descriptor = roadmapCourses().find(course => course.id === 'python')
  const storage = memoryStorage()
  const base = descriptor.prefix + 'learn.'
  const chapters = descriptor.units.flatMap(unit => unit.members.map(descriptor.course.findChapter).filter(Boolean))
  const events = chapters.flatMap(chapter => chapter.blocks.map(block =>
    ({ item: contentKey(block.checkpoint), action: 'response', grade: { ok: true } })))
  const quizzes = [...chapters.map(chapter => chapter.quiz), ...descriptor.units.map(unit => unit.quiz)].filter(Boolean)
  const results = quizzes.map(quiz => ({ id: 'r-' + quiz.id, quiz: quiz.id, version: quiz.version, kind: 'first', score: 0, total: 1 }))
  storage.setItem(base + 'checkpoints', JSON.stringify(events))
  storage.setItem(base + 'results', JSON.stringify(results))
  const view = readCourseView(descriptor, readOnly(storage))
  assert.equal(view.next, undefined)
  assert.equal(view.nextHref, undefined)
})

test('G12: each Maths strand resolves its own next step under /math', () => {
  const maths = roadmapCourses().filter(course => course.path === '/math')
  assert.ok(maths.length >= 3)
  const storage = memoryStorage()
  for (const descriptor of maths) {
    const view = readCourseView(descriptor, readOnly(storage))
    assert.match(view.nextHref, /^\/math#learn\//, descriptor.id)
    const own = descriptor.units.flatMap(unit => unit.members.map(descriptor.course.findChapter)).map(contentKey)
    assert.ok(own.some(key => view.nextHref.startsWith('/math#learn/' + key + '/')), descriptor.id + ' points at its own chapter')
  }
})
