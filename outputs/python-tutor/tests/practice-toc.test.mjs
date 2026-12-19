import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { labels, taskKey } from '../public/bank.mjs'
import { contentKey } from '../public/course.mjs'
import { unitCompletion } from '../public/learn.mjs'
import { recordGrade, schedule, recommend, DAY, DEFAULTS } from '../public/model.mjs'
import { tracks } from '../public/tracks.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'
import { physicsTopics } from '../public/physics-course.mjs'
import { rungs } from '../public/physics-problems-mechanics.mjs'
import { wanted } from '../tools/desk-update.mjs'
import { ART_FILES, artKey, artSrc, courseArt, taskArt } from '../public/course-art.mjs'
import { buildPracticeModel, renderPracticeTOC } from '../public/practice-toc.mjs'

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch])

function expectCover(id) {
  const src = artSrc(id)
  assert.ok(ART_FILES.includes(src), id + ' has its own local illustration')
  return src
}

test('illustrations are distinct full-resolution WebPs and cover every course unit and chapter', async () => {
  assert.ok(wanted('public/toc.css'))
  assert.ok(wanted('public/practice-toc.mjs'))
  const files = await readdir(new URL('../public/art/', import.meta.url))
  assert.deepEqual([...ART_FILES].sort(), files.map(name => '/art/' + name).sort())
  const hashes = new Set()
  for (const file of [...ART_FILES, '/study-desk.webp']) {
    assert.ok(wanted('public' + file), file + ' is included in installed desk copies')
    const bytes = await readFile(new URL('../public' + file, import.meta.url))
    assert.equal(bytes.subarray(0, 4).toString('ascii'), 'RIFF', file)
    assert.equal(bytes.subarray(8, 16).toString('ascii'), 'WEBPVP8 ', file)
    assert.ok(bytes.length > 1000, file + ' non-empty')
    assert.equal(bytes.readUInt16LE(26) & 0x3fff, 1774, file)
    assert.equal(bytes.readUInt16LE(28) & 0x3fff, 887, file)
    const digest = createHash('sha256').update(bytes).digest('hex')
    assert.ok(!hashes.has(digest), file + ' has unique image data')
    hashes.add(digest)
  }

  const destinations = []
  for (const { course } of Object.values(tracks)) {
    for (const { id } of [...course.units, ...course.chapters]) {
      destinations.push(id)
      const markup = courseArt(id)
      assert.match(markup, /<img src="\/art\/[\w-]+\.webp" alt="" width="1774" height="887" loading="lazy"/)
      assert.doesNotMatch(markup, /\sstyle=/i)
    }
  }
  for (const { id } of tracks.python.course.units) destinations.push('project-' + id)
  for (const { id } of tracks.c.course.chapters) destinations.push('learn-' + id)
  for (const { title } of mathBooks['physics-maths'].groups) destinations.push(title)
  destinations.push('field-pulls', 'field-gates', 'capstone-crc32', 'capstone-circuit')
  assert.equal(new Set(destinations.map(expectCover)).size, destinations.length)
  for (const strand of strands) assert.equal(expectCover(strand.id), artSrc('math-unit-' + strand.id))
  for (const topic of physicsTopics) {
    for (const unit of topic.units) expectCover(unit.id + '-unit')
  }
  assert.equal(artKey('python-capstone'), 'python-event-registration')
  assert.equal(expectCover('python-capstone'), artSrc('python-event-registration'))
  assert.equal(artSrc('../unknown'), '/study-desk.webp')
})

test('buildPracticeModel covers every task across all 9 courses without drops, duplicates, or mutations', () => {
  const now = Date.UTC(2026, 6, 1, 12, 0, 0)
  const cases = [
    { subject: 'python', expectedTasks: tracks.python.bank },
    { subject: 'cpp', expectedTasks: tracks.cpp.bank },
    { subject: 'c', expectedTasks: tracks.c.bank },
    { subject: 'physics', expectedTasks: tracks.physics.bank },
    ...strands.map(s => ({
      subject: 'math',
      mathStrand: s,
      expectedTasks: tracks.math.bank.filter(t => t.skill === s.skill)
    }))
  ]

  for (const { subject, mathStrand, expectedTasks } of cases) {
    const events = Object.freeze([])
    const drafts = new Map()
    const track = tracks[subject]
    const model = buildPracticeModel({
      subject,
      track,
      events,
      drafts,
      now,
      config: DEFAULTS,
      schedule: (ev, sk, nw, cfg) => schedule(ev, sk, nw, cfg, track.bank),
      recommend: () => recommend(events, now, DEFAULTS, track.bank, track.skills),
      mathStrand,
      mathReadiness: () => ({ ready: false }),
      mathBooks,
      physicsTopics,
      strands,
      labels,
      rungs
    })

    const collected = model.sections.flatMap(sec => sec.groups.flatMap(g => g.items))
    const collectedKeys = collected.map(item => item.key)
    const expectedKeys = expectedTasks.map(taskKey)

    assert.equal(collectedKeys.length, new Set(collectedKeys).size, `${subject}:${mathStrand?.id ?? ''} has no duplicates`)
    assert.deepEqual(
      new Set(collectedKeys),
      new Set(expectedKeys),
      `${subject}:${mathStrand?.id ?? ''} covers every task cleanly`
    )
    assert.equal(events.length, 0, 'model builder does not record events')
    assert.equal(drafts.size, 0, 'model builder does not create drafts')

    for (const task of expectedTasks) expectCover(taskArt(track.course, task))
    expectCover(model.hero.artId)
    for (const sec of model.sections) {
      expectCover(sec.artId)
      for (const group of sec.groups) expectCover(group.artId)
    }

    const html = renderPracticeTOC(model, { escape: escapeHtml })
    const sources = [...html.matchAll(/<img [^>]*src="([^"]+)"/g)].map(m => m[1])
    assert.ok(sources.length >= model.sections.length + 1)
    assert.equal(new Set(sources).size, sources.length, subject + ' has distinct hero and section images')
    assert.doesNotMatch(html, /\sstyle=/i, `${subject} Practice TOC obeys strict style-src 'self' CSP`)
    assert.match(html, /class="toc-hero"/, `${subject} renders studio hero`)
    assert.match(html, /class="toc-deck"/, `${subject} renders visual section cards`)
    assert.match(html, /<progress class="toc-progress"/, `${subject} renders progress meters`)
  }
})

test('Python Practice TOC enforces delayed-review gating cleanly and shows due reviews once eligible', () => {
  const track = tracks.python
  const firstIndep = track.bank.find(t => t.skill === 'expressions' && t.kind === 'independent')
  const firstDelayed = track.bank.find(t => t.skill === 'expressions' && t.kind === 'delayed')
  assert.ok(firstIndep && firstDelayed)

  const t0 = Date.UTC(2026, 6, 1, 10, 0, 0)
  // Before any independent pass, delayed review is locked
  const lockedModel = buildPracticeModel({
    subject: 'python',
    track,
    events: [],
    now: t0,
    config: DEFAULTS,
    schedule: (ev, sk, nw, cfg) => schedule(ev, sk, nw, cfg, track.bank),
    recommend: () => recommend([], t0, DEFAULTS, track.bank, track.skills),
    labels
  })
  const lockedItem = lockedModel.sections.flatMap(s => s.groups.flatMap(g => g.items)).find(i => i.key === taskKey(firstDelayed))
  assert.equal(lockedItem.state, 'locked')
  assert.equal(lockedItem.clickable, false)

  // Pass the first independent check, then fast-forward 2 days (interval tier 0 = 1 day)
  const passedEvents = recordGrade([], firstIndep, 's1', 'g1', { results: [{ ok: true }], output: '26' }, t0)
  const tLater = t0 + 2 * DAY
  const dueModel = buildPracticeModel({
    subject: 'python',
    track,
    events: passedEvents,
    now: tLater,
    config: DEFAULTS,
    schedule: (ev, sk, nw, cfg) => schedule(ev, sk, nw, cfg, track.bank),
    recommend: () => recommend(passedEvents, tLater, DEFAULTS, track.bank, track.skills),
    labels
  })
  const dueItem = dueModel.sections.flatMap(s => s.groups.flatMap(g => g.items)).find(i => i.key === taskKey(firstDelayed))
  assert.equal(dueItem.state, 'due')
  assert.equal(dueItem.clickable, true)
  assert.equal(dueItem.statusText, 'Due now')
})

test('Maths Practice TOC respects readiness locks and Physics includes generator, domains, and problem rungs', () => {
  const linearStrand = strands.find(s => s.id === 'linear')
  const mathModelLocked = buildPracticeModel({
    subject: 'math',
    track: tracks.math,
    events: [],
    now: Date.UTC(2026, 6, 1),
    mathStrand: linearStrand,
    mathReadiness: () => ({ ready: false }),
    mathBooks,
    strands,
    labels
  })
  const lockedApp = mathModelLocked.sections.flatMap(s => s.groups.flatMap(g => g.items))
    .find(i => i.task.kind === 'application')
  assert.equal(lockedApp.state, 'gated')
  assert.equal(lockedApp.clickable, true)
  assert.equal(lockedApp.statusText, 'Readiness needed')
  assert.deepEqual(mathModelLocked.sections.map(s => s.id), ['linear-labs', 'linear-exercises', 'linear-applications'])

  const mathModelOpen = buildPracticeModel({
    subject: 'math',
    track: tracks.math,
    events: [],
    now: Date.UTC(2026, 6, 1),
    mathStrand: linearStrand,
    mathReadiness: () => ({ ready: true }),
    mathBooks,
    strands,
    labels
  })
  const openApp = mathModelOpen.sections.flatMap(s => s.groups.flatMap(g => g.items))
    .find(i => i.task.kind === 'application')
  assert.equal(openApp.state, 'open')

  const mpStrand = strands.find(s => s.id === 'physics-maths')
  const mpModel = buildPracticeModel({
    subject: 'math',
    track: tracks.math,
    events: [],
    now: Date.UTC(2026, 6, 1),
    mathStrand: mpStrand,
    mathReadiness: () => ({ ready: false }),
    mathBooks,
    strands,
    labels
  })
  assert.equal(mpModel.sections.length, 4, 'Maths for physics organizes into 4 coherent pillars')

  const physModel = buildPracticeModel({
    subject: 'physics',
    track: tracks.physics,
    events: [],
    now: Date.UTC(2026, 6, 1),
    physicsTopics,
    labels,
    rungs
  })
  assert.deepEqual(physModel.sections.map(s => s.title), ['Mechanics', 'Wave mechanics', 'Electricity and magnetism'])
  const physHtml = renderPracticeTOC(physModel, { escape: escapeHtml })
  assert.match(physHtml, /Physics problem generator/)
  assert.match(physHtml, /Read a bathroom scale in a lift/)
  assert.match(physHtml, /Transfer check · Warm-up/)
  assert.match(physHtml, /class="ptoc-subfold ptoc-optional"/)
  assert.match(physHtml, /class="ptoc-list ptoc-list-two"/)

  // Finding 1.1 & 1.2: C has a dedicated c-capstone-crc section and core-consistent chapter subtitles
  const cModel = buildPracticeModel({
    subject: 'c',
    track: tracks.c,
    events: [],
    now: Date.UTC(2026, 6, 1),
    schedule: (ev, sk, nw, cfg) => schedule(ev, sk, nw, cfg, tracks.c.bank),
    recommend: () => recommend([], Date.UTC(2026, 6, 1), DEFAULTS, tracks.c.bank, tracks.c.skills),
    labels
  })
  assert.equal(cModel.sections.length, 4)
  const capSec = cModel.sections.find(s => s.id === 'c-capstone-crc')
  assert.ok(capSec && capSec.total === 4)
  const chapterItems = cModel.sections.filter(s => s.id !== 'c-capstone-crc').flatMap(s => s.groups.flatMap(g => g.items))
  assert.equal(chapterItems.some(i => i.task.skill === 'c-capstone-crc'), false, 'no c-capstone-crc task scatters into chapter groups')
  assert.match(cModel.sections[0].subtitle, /^\d+ exercises · \d+ scheduled$/)

  // Finding 2.2: single-item Maths chapters flatten cleanly
  const ntStrand = strands.find(s => s.id === 'number-theory')
  const ntModel = buildPracticeModel({
    subject: 'math',
    track: tracks.math,
    events: [],
    now: Date.UTC(2026, 6, 1),
    mathStrand: ntStrand,
    mathReadiness: () => ({ ready: false }),
    mathBooks,
    strands,
    labels
  })
  const ntHtml = renderPracticeTOC(ntModel, { selectedId: 'number-theory-exercises', escape: escapeHtml })
  assert.match(ntHtml, /class="ptoc-list ptoc-flat-math"/)
  assert.match(ntHtml, /class="ptoc-inline-reading"/)
})

test('renderPracticeTOC escapes hostile strings completely', () => {
  const track = {
    ...tracks.c,
    bank: [{
      ...tracks.c.bank[0],
      title: 'Title "<script>alert(1)</script>'
    }]
  }
  const model = buildPracticeModel({
    subject: 'c',
    track,
    events: [],
    now: Date.UTC(2026, 6, 1),
    recommend: () => ({ task: track.bank[0], reason: 'Check "<img onerror=alert(1)>"' }),
    labels
  })
  const html = renderPracticeTOC(model, { escape: escapeHtml })
  assert.doesNotMatch(html, /<script>/)
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/)
})

test('unitCompletion requires current quiz submissions before marking a unit complete', () => {
  const pyCourse = tracks.python.course
  const fundamentals = pyCourse.units.find(u => u.id === 'fundamentals')
  const fundChapters = fundamentals.members.map(pyCourse.findChapter).filter(Boolean)
  const triedEvents = fundChapters.flatMap(ch => ch.blocks.map(block => ({
    item: contentKey(block.checkpoint), action: 'response', grade: { ok: true }
  })))
  const noQuizzes = unitCompletion(pyCourse, fundamentals, triedEvents, [])
  assert.equal(noQuizzes.tried, noQuizzes.total)
  assert.equal(noQuizzes.complete, false)
  assert.equal(noQuizzes.quizPending, true)

  const chapterOnly = fundChapters.filter(ch => ch.quiz).map(ch => ({
    quiz: ch.quiz.id, version: ch.quiz.version, kind: 'first'
  }))
  const missingUnitQuiz = unitCompletion(pyCourse, fundamentals, triedEvents, chapterOnly)
  assert.equal(missingUnitQuiz.complete, false)
  assert.equal(missingUnitQuiz.quizPending, true)

  const wrongVersion = [...chapterOnly, { quiz: fundamentals.quiz.id, version: fundamentals.quiz.version + 99, kind: 'first' }]
  assert.equal(unitCompletion(pyCourse, fundamentals, triedEvents, wrongVersion).complete, false)

  const allSubmitted = [...chapterOnly, { quiz: fundamentals.quiz.id, version: fundamentals.quiz.version, kind: 'practice' }]
  const done = unitCompletion(pyCourse, fundamentals, triedEvents, allSubmitted)
  assert.equal(done.complete, true)
  assert.equal(done.quizPending, false)

  const physCourse = tracks.physics.course
  const motionUnit = physCourse.units.find(u => u.id === 'physics-motion-unit')
  const motionChapters = motionUnit.members.map(physCourse.findChapter).filter(Boolean)
  const physTried = motionChapters.flatMap(ch => ch.blocks.map(block => ({
    item: contentKey(block.checkpoint), action: 'response', grade: { ok: true }
  })))
  assert.equal(unitCompletion(physCourse, motionUnit, physTried, []).complete, false)
  assert.equal(unitCompletion(physCourse, motionUnit, physTried, []).quizPending, true)
  const physQuizzes = [
    ...motionChapters.filter(ch => ch.quiz).map(ch => ({ quiz: ch.quiz.id, version: ch.quiz.version, kind: 'first' })),
    ...(motionUnit.quiz ? [{ quiz: motionUnit.quiz.id, version: motionUnit.quiz.version, kind: 'first' }] : [])
  ]
  assert.equal(unitCompletion(physCourse, motionUnit, physTried, physQuizzes).complete, true)
})

test('renderPracticeTOC pluralizes multiple drafts and learn.mjs preserves trace tables across courses', async () => {
  const model = buildPracticeModel({
    subject: 'c',
    track: tracks.c,
    events: [],
    drafts: new Map(tracks.c.bank.slice(0, 2).map(task => [taskKey(task), { code: task.starter + '\n/* edit */', editedAt: Date.now() }])),
    now: Date.UTC(2026, 6, 1),
    labels
  })
  const html = renderPracticeTOC(model, { escape: escapeHtml })
  assert.match(html, />2 drafts</)
  assert.doesNotMatch(html, />2 draft</)

  const learnSource = await readFile(new URL('../public/learn.mjs', import.meta.url), 'utf8')
  assert.match(learnSource, /<details class="study-disclosure" data-math-table/)
  assert.doesNotMatch(learnSource, /\$\{mathematics \? ' data-math-table' : ''\}/)
})
