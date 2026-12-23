import { pathToFileURL } from 'node:url'
import { taskKey, tasksFor } from '../public/bank.mjs'
import { contentKey } from '../public/course.mjs'
import { tracks } from '../public/tracks.mjs'
import { chapters, sections, sources, terms, sectionHeadings, forwardReadings } from '../public/python-textbook-data.mjs'
import { deepening } from '../public/python-textbook-deepening.mjs'
import { searchInvestigation } from '../public/python-algorithms.mjs'
import { extraPracticeModes } from '../public/python-practice-pilot.mjs'
import { strands, mathBooks } from '../public/math-model.mjs'
import { mathCodeNotes, mathGuides, mathNavigation } from '../public/math-guides.mjs'
import { physicsBook } from '../public/physics-course.mjs'
import { physicsModelNotes } from '../public/physics-model-notes.mjs'
import { bridgeMathChapter, physicsBridges } from '../public/physics-routes.mjs'
import { graphDiagnostics } from '../public/roadmap-graph.mjs'

const textbook = { chapters, sections, sources, terms, forwardReadings, deepening }

export function checkMathBooks(track = tracks.math, books = mathBooks) {
  const errors = []
  const stable = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value ?? '')
  const source = entry => entry?.[0] && URL.canParse(entry[1]) && new URL(entry[1]).protocol === 'https:'
  for (const strand of strands) {
    const book = books[strand.id]
    const chapters = book?.chapters ?? []
    const fail = message => errors.push('math textbook ' + strand.id + ': ' + message)
    if (!book?.start || chapters.length !== strand.blocks.length + 1) fail('incomplete contents')
    for (const block of strand.blocks)
      if (!chapters.some(chapter => chapter.id === block.id && chapter.lesson === block.id)) fail('missing companion reading ' + block.id)
    if (new Set(chapters.map(chapter => chapter.id)).size !== chapters.length) fail('duplicate chapter IDs')
    for (const chapter of chapters) {
      const ids = new Set(['practice'])
      const target = track.course.objectiveFor(chapter.lesson)
      const task = track.bank.find(item => item.id === chapter.practice && item.skill === strand.skill)
      const supplement = !strand.blocks.some(block => block.id === chapter.id)
      if (!stable(chapter.id) || !chapter.title || !chapter.intro || !chapter.before || target?.chapter.id !== strand.skill ||
          !task || (supplement && (!task.optional || task.kind !== 'independent' ||
            !chapter.parts.some(part => part.check) || !chapter.parts.some(part => part.margin)))) fail('incomplete chapter ' + chapter.id)
      if (chapter.parts.length < 2 || !chapter.parts.some(part => part.example) ||
          !chapter.parts.some(part => part.questions?.length)) fail('missing investigation in ' + chapter.id)
      for (const part of chapter.parts) {
        const { example, check, margin, table, graph } = part
        if (!stable(part.id) || ids.has(part.id) || !part.title || !part.prose.length ||
            (part.source && !source(part.source)) || (margin && (!margin.title || !margin.text || !source(margin.source))) ||
            (example && (!example.code || !example.observed || !example.label)) ||
            (check && (!check.prompt || !check.explain || !Number.isInteger(check.correct) ||
              !check.choices[check.correct])) ||
            (table && (!table.caption || !table.rows.every(row => row.length === table.columns.length))) ||
            (graph && (!graph.description || !graph.caption || graph.x.length < 2 || graph.y.length < 2 ||
              !graph.curves.every(curve => curve.points.length > 1 &&
                curve.points.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))))))
          fail('invalid or duplicate section ' + chapter.id + '/' + part.id)
        ids.add(part.id)
      }
    }
  }
  return errors
}

export function checkPhysics(track = tracks.physics, book = physicsBook, bridges = physicsBridges, notes = physicsModelNotes) {
  const errors = []
  const fail = message => errors.push('physics textbook: ' + message)
  if (!book.chapters.length || book.chapters.length !== track.course.chapters.length ||
      new Set(book.chapters.map(chapter => chapter.id)).size !== book.chapters.length)
    fail('incomplete or duplicate chapters')
  if (!book.groups?.every(group => group.title && group.chapters.length) ||
      book.groups.flatMap(group => group.chapters).join() !== book.chapters.map(chapter => chapter.id).join())
    fail('invalid topic order')
  const axis = values => Array.isArray(values) && values.length > 1 &&
    values.every((value, index) => Number.isFinite(value) && (!index || value > values[index - 1]))
  const between = (value, ticks) => Number.isFinite(value) && value >= ticks[0] && value <= ticks.at(-1)
  const validGraph = graph => {
    if (!graph.caption || !graph.description || !graph.xLabel || !graph.yLabel || !axis(graph.x) || !axis(graph.y)) return false
    const point = ([x, y]) => between(x, graph.x) && between(y, graph.y)
    return graph.curves?.length && graph.curves.every(curve => curve.label && curve.points.length > 1 &&
      curve.points.every(point) && (!graph.separateSegments || (curve.points.length === 2 && curve.points[0][1] === curve.points[1][1]))) &&
      (graph.dots ?? []).every(point) && (graph.guides ?? []).every(guide => between(guide.x, graph.x))
  }
  for (const chapter of book.chapters) {
    const lesson = track.course.findChapter(chapter.id)
    const task = track.bank.find(item => item.id === chapter.practice)
    if (task?.skill !== chapter.id || task.kind !== 'independent' || !task.physicsWritten) fail('missing fresh problem for ' + chapter.id)
    if (!chapter.before || !chapter.parts.some(part => part.margin) || !lesson?.quiz?.items.length ||
        lesson.blocks.map(block => block.id).join() !== chapter.parts.map(part => part.id).join())
      fail('incomplete lesson or reading for ' + chapter.id)
    for (const part of chapter.parts) {
      if (!part.worked?.every(Boolean) || !part.prose?.length || !part.source?.[0] || !URL.canParse(part.source[1]) ||
          !part.check?.choices?.[part.check.correct] || !part.check.explain ||
          (part.example && (!part.example.code || !part.example.observed)) ||
          (part.graph && (!validGraph(part.graph) || !part.prediction)) ||
          (part.investigation && (!part.investigation.prompt || !part.investigation.label || !part.investigation.action ||
            (part.investigation.choices?.length ?? 0) < 2 ||
            new Set(part.investigation.choices.map(choice => choice.id)).size !== part.investigation.choices.length ||
            part.investigation.choices.some(choice => !choice.id || !choice.label || !choice.explanation ||
              (choice.graph && !validGraph(choice.graph)) ||
              (choice.secondaryGraph && (!choice.graph || !validGraph(choice.secondaryGraph))) ||
              (choice.table && (!choice.table.caption || !choice.table.rows?.length ||
                choice.table.rows.some(row => row.length !== choice.table.columns.length)))))) ||
          (part.margin && (!part.margin.title || !part.margin.text || !URL.canParse(part.margin.source?.[1]))))
        fail('incomplete section ' + part.id)
      if (part.bridge && (bridges[part.bridge]?.chapter !== chapter.id || bridges[part.bridge]?.part !== part.id))
        fail('invalid origin for ' + part.bridge)
    }
  }
  for (const chapter of book.chapters)
    if (!chapter.parts.some(part => notes[part.id])) fail('missing model comparison in ' + chapter.id)
  for (const [id, note] of Object.entries(notes)) {
    const { comparison, example, related } = note
    if (!track.course.objectiveFor(id) || !note.title || !note.model || !note.predict || !note.reason || !note.check ||
        !comparison?.caption || comparison.columns?.length < 2 || comparison.rows?.length < 2 ||
        !comparison.rows?.every(row => row.length === comparison.columns.length && row.every(Boolean)) ||
        (example && (!example.code || !example.observed || !example.caption))) fail('incomplete model comparison ' + id)
    if (related && (!related[2] || track.course.objectiveFor(related[1])?.chapter.id !== related[0]))
      fail('missing model comparison link ' + id)
  }
  for (const [id, entry] of Object.entries(bridges)) {
    if (!book.chapters.find(chapter => chapter.id === entry.chapter)?.parts.some(part => part.id === entry.part))
      fail('a bridge has no reading origin: ' + id)
    if ([entry.strand, entry.python, entry.cpp].filter(Boolean).length !== 1 || !entry.label || !entry.text)
      fail('invalid destination for ' + id)
    if (entry.strand && !mathBooks[entry.strand]?.chapters.find(reading =>
      reading.id === entry.reading)?.parts.some(heading => heading.id === entry.heading))
      fail('unknown Maths heading for ' + id)
    if (entry.mathLesson && !tracks.math.course.findChapter(bridgeMathChapter(entry))?.blocks.some(block => block.id === entry.mathLesson))
      fail('unknown Maths lesson for ' + id)
    for (const subject of ['python', 'cpp']) {
      if (!entry[subject]) continue
      const destination = tracks[subject].course.objectiveFor(entry[subject])
      if (!destination || ((entry.apply || entry.codeChapter) &&
        (!entry.codeChapter || destination.chapter.id !== entry.codeChapter || destination.chapter.version !== 1)))
        fail('unknown ' + subject + ' objective or course route ' + entry[subject])
    }
    if (entry.task && !track.bank.some(task => task.id === entry.task && task.skill === entry.chapter && task.objective === entry.part))
      fail('unknown Practice destination ' + entry.task)
  }
  for (const task of track.bank.filter(task => task.tests))
    if (!task.optional || !task.solution || !task.tests?.[task.study?.sample] || task.tests.length < 3 ||
        !task.study.feedback?.every(Boolean)) fail('incomplete optional Python activity ' + task.id)
  return errors
}

export function checkTextbook(track = tracks.python, book = textbook) {
  const errors = []
  const fail = message => errors.push('python textbook: ' + message)
  const filled = value => typeof value === 'string' && value.trim().length > 0
  const isWebLink = value => typeof value === 'string' && URL.canParse(value) && new URL(value).protocol === 'https:'
  function idsOf(entries, kind, reserved = []) {
    const ids = new Set(reserved)
    for (const { id } of entries) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id ?? '')) fail('invalid ' + kind + ' ID ' + id)
      if (ids.has(id)) fail('duplicate or reserved ' + kind + ' ID ' + id)
      ids.add(id)
    }
    return ids
  }

  const sectionIds = idsOf(book.sections, 'section', ['contents', 'glossary', 'sources'])
  const chapterIds = idsOf(book.chapters ?? [], 'chapter overview')
  const termIds = idsOf(book.terms, 'glossary')
  const sourceIds = idsOf(book.sources, 'source')
  const covered = new Set()
  const coveredChapters = new Set()
  const referenced = (ids, allowed, label) => {
    for (const id of ids) if (!allowed.has(id)) fail(label + ' ' + id)
  }
  if (book.deepening) {
    const linkedChapters = new Set()
    const linkedBlocks = new Set()
    for (const topic of book.deepening) {
      const section = book.sections.find(section => section.id === topic.section)
      const origin = track.course.objectiveFor(topic.lesson)
      if (!section?.topics?.some(candidate => candidate.id === topic.id)) fail(topic.id + ' references missing textbook heading')
      if (!origin || origin.chapter.id !== section?.chapter) fail(topic.id + ' references missing or unrelated lesson block ' + topic.lesson)
      else linkedChapters.add(origin.chapter.id)
      if (linkedBlocks.has(topic.lesson)) fail('multiple worked comparison links for ' + topic.lesson)
      linkedBlocks.add(topic.lesson)
      if (!topic.comparison || !filled(topic.prediction?.question) || !filled(topic.prediction?.answer)) {
        fail(topic.id + ' has no worked comparison or transfer explanation')
      }
    }
    for (const chapter of track.course.chapters) if (!linkedChapters.has(chapter.id)) fail('missing worked comparison link for ' + chapter.id)
  }
  for (const overview of book.chapters ?? []) {
    if (!track.course.findChapter(overview.id)) fail('unknown chapter overview ' + overview.id)
    if (!filled(overview.summary) || !filled(overview.synthesis) ||
        !filled(overview.transfer?.question) || !filled(overview.transfer?.answer) || !overview.related?.length) {
      fail(overview.id + ' has an incomplete orientation, synthesis, transfer, or reading path')
    }
    for (const id of overview.related ?? []) {
      if (!book.sections.some(section => section.id === id)) fail(overview.id + ' references missing section ' + id)
    }
  }
  const comparisons = new Set()
  for (const entry of book.sections) {
    const { id, chapter, blocks } = entry
    const owner = track.course.findChapter(chapter)
    if (!owner || !track.course.unitFor(owner)) fail(id + ' references missing chapter ' + chapter)
    else coveredChapters.add(chapter)
    if (!blocks?.length) fail(id + ' has no lesson block')
    for (const block of blocks ?? []) {
      if (!owner?.blocks.some(candidate => candidate.id === block)) fail(id + ' references missing lesson block ' + block)
      if (covered.has(block)) fail('lesson block linked by multiple sections ' + block)
      covered.add(block)
    }
    if (!filled(entry.title) || !entry.reading?.length || !entry.reading.every(filled) ||
        !filled(entry.example?.code) || !filled(entry.example?.output) || !entry.example.trace?.length ||
        !filled(entry.boundary) || !filled(entry.use) || !filled(entry.prediction?.question) ||
        !filled(entry.prediction?.answer) || !entry.takeaways?.length || !entry.practice?.length) {
      fail(id + ' has incomplete reading, example, prediction, takeaways, or practice')
    }
    idsOf(sectionHeadings(entry), id + ' subsection')
    if (!entry.topics?.length) fail(id + ' has no expanded subsections')
    for (const topic of entry.topics ?? []) {
      const label = id + '/' + topic.id
      if (!filled(topic.title) || !topic.paragraphs?.length || !topic.paragraphs.every(filled)) {
        fail(label + ' has incomplete explanation')
      }
      if (topic.comparison) {
        comparisons.add(chapter)
        if (!filled(topic.comparison.code) || !filled(topic.comparison.output)) fail(label + ' has incomplete comparison code or expected output')
      }
      referenced(topic.sources ?? [], sourceIds, label + ' references missing source')
      if (topic.trace && (!filled(topic.trace.caption) || !topic.trace.columns?.length ||
          !topic.trace.columns.every(filled) || !topic.trace.rows?.length ||
          !topic.trace.rows.every(row => row.length === topic.trace.columns.length && row.every(filled)))) {
        fail(label + ' has a malformed trace table')
      }
    }
    referenced(entry.terms ?? [], termIds, id + ' references missing glossary term')
    referenced(entry.related ?? [], sectionIds, id + ' references missing section')
    for (const related of entry.related ?? []) {
      if (related === id || !book.sections.some(section => section.id === related)) {
        if (sectionIds.has(related)) fail(id + ' has invalid related section ' + related)
      }
    }
    referenced([...(entry.sources ?? []), ...(entry.depth?.sources ?? [])], sourceIds, id + ' references missing source')
    for (const taskId of entry.practice ?? []) {
      if (!track.bank.some(task => task.id === taskId && task.skill === chapter)) fail(id + ' references missing practice task ' + taskId)
    }
    if (entry.adapted && !entry.adaptations?.length) fail(id + ' is marked adapted with no attribution')
    for (const credit of entry.adaptations ?? []) {
      if (!['prose', 'code'].includes(credit.material) ||
          !['author', 'title', 'edition', 'section', 'license', 'changes'].every(field => filled(credit[field])) ||
          !isWebLink(credit.url) || !isWebLink(credit.licenseUrl)) {
        fail(id + ' has incomplete attribution for adapted material')
      }
    }
  }
  for (const chapter of track.course.chapters) {
    if (!coveredChapters.has(chapter.id)) fail('missing chapter coverage ' + chapter.id)
    if (!chapterIds.has(chapter.id)) fail('missing chapter overview ' + chapter.id)
    if (book.sections.filter(section => section.chapter === chapter.id).length < 2) fail('fewer than two sections for ' + chapter.id)
    if (!comparisons.has(chapter.id)) fail('missing runnable comparison for ' + chapter.id)
    for (const block of chapter.blocks) if (!covered.has(block.id)) fail('missing lesson block coverage ' + block.id)
  }
  for (const term of book.terms) {
    const destination = book.sections.find(section => section.id === term.section)
    if (!destination) fail(term.id + ' links to missing section ' + term.section)
    else if (!destination.terms.includes(term.id)) fail(term.id + ' links to a section that does not introduce the term')
    else if (term.subsection && !sectionHeadings(destination).some(heading => heading.id === term.subsection)) {
      fail(term.id + ' links to missing subsection ' + term.section + '/' + term.subsection)
    }
    if (!filled(term.name) || !filled(term.meaning)) fail(term.id + ' has an incomplete glossary entry')
  }
  for (const [block, id] of Object.entries(book.forwardReadings ?? {})) {
    if (!track.course.objectiveFor(block)) fail('forward link references missing lesson block ' + block)
    if (!book.sections.some(section => section.id === id)) fail('forward link references missing section ' + id)
  }
  for (const source of book.sources) {
    if (!['author', 'title', 'edition', 'section'].every(field => filled(source[field])) || !isWebLink(source.url))
      fail(source.id + ' has an incomplete source record')
  }
  return errors
}

export function checkContent(subjects = tracks) {
  const errors = []
  for (const [subject, { bank, skills, course, capstone }] of Object.entries(subjects)) {
    const fail = message => errors.push(`${subject}: ${message}`)
    function unique(items, key, namespace) {
      const seen = new Set()
      for (const item of items) {
        const id = key(item)
        if (seen.has(id)) fail(`duplicate ${namespace} ${id}`)
        seen.add(id)
      }
    }

    unique(skills, skill => skill.id, 'skill')
    unique(bank, taskKey, 'task')
    unique(course.chapters, contentKey, 'chapter')
    unique(course.units, contentKey, 'unit')
    unique(course.quizzes, contentKey, 'quiz')
    const skillIds = new Set(skills.map(skill => skill.id))
    const chapterIds = new Set(course.chapters.map(chapter => chapter.id))
    const objectives = new Map()
    const checkpoints = []
    for (const chapter of course.chapters) {
      const blocks = [...chapter.blocks, ...[chapter.extension, chapter.study].filter(Boolean)]
      unique(blocks, block => block.id, `block in ${contentKey(chapter)}`)
      const required = new Set(chapter.blocks.map(block => block.id))
      for (const block of blocks) {
        if (block.checkpoint) checkpoints.push(block.checkpoint)
        if (block.relatedObjective && !required.has(block.relatedObjective))
          fail(`${block.id} references missing lesson block ${block.relatedObjective} in ${chapter.id}`)
      }
      for (const { id } of chapter.blocks) {
        if (objectives.has(id) && objectives.get(id) !== chapter.id) fail(`duplicate objective ${id}`)
        objectives.set(id, chapter.id)
      }
      for (const field of ['practice', 'guided']) {
        const target = chapter[field]
        if (target && !bank.some(task => task.id === target && task.skill === chapter.id))
          fail(`${chapter.id} references missing ${field} task ${target}`)
      }
      if (!skillIds.has(chapter.id)) fail(`${chapter.id} references missing skill ${chapter.id}`)
    }
    unique(checkpoints, contentKey, 'checkpoint')
    for (const skill of skills) {
      for (const prerequisite of skill.requires) {
        if (!skillIds.has(prerequisite)) fail(`${skill.id} references missing prerequisite ${prerequisite}`)
      }
    }
    // A requirement cycle would keep its skills out of every recommendation. Missing
    // prerequisites are reported above and skipped here.
    const requires = new Map(skills.map(skill => [skill.id, skill.requires]))
    const finished = new Set(), visiting = new Set(), stack = []
    const visit = id => {
      if (finished.has(id) || !requires.has(id)) return
      if (visiting.has(id)) {
        fail(`skill requirement cycle ${[...stack.slice(stack.indexOf(id)), id].join(' -> ')}`)
        return
      }
      visiting.add(id)
      stack.push(id)
      for (const prerequisite of requires.get(id)) visit(prerequisite)
      stack.pop()
      visiting.delete(id)
      finished.add(id)
    }
    for (const skill of skills) visit(skill.id)
    const owners = new Map([...chapterIds].map(id => [id, []]))
    for (const unit of course.units) {
      const listed = new Set()
      for (const member of unit.members) {
        if (!chapterIds.has(member)) fail(`${unit.id} references missing lesson chapter ${member}`)
        else if (listed.has(member)) fail(`${unit.id} lists lesson chapter ${member} more than once`)
        else owners.get(member).push(unit.id)
        listed.add(member)
      }
    }
    // Every declared chapter belongs to exactly one unit, so search and the map can place it.
    for (const [id, units] of owners) {
      if (!units.length) fail(`lesson chapter ${id} belongs to no unit`)
      else if (units.length > 1) fail(`lesson chapter ${id} belongs to several units: ${units.join(', ')}`)
    }
    for (const quiz of course.quizzes) {
      unique(quiz.items, item => item.id, `item in ${contentKey(quiz)}`)
      if (quiz.chapter && !chapterIds.has(quiz.chapter)) fail(`${quiz.id} references missing lesson chapter ${quiz.chapter}`)
    }
    unique(course.reviewItems ?? [], contentKey, 'review question')
    for (const item of [...bank, ...checkpoints, ...(course.reviewItems ?? []), ...course.quizzes.flatMap(quiz => quiz.items)]) {
      if (item.skill && !skillIds.has(item.skill)) fail(`${item.id} references missing skill ${item.skill}`)
      if (item.objective && !objectives.has(item.objective)) fail(`${item.id} references missing objective ${item.objective}`)
    }
    if (capstone) {
      if (!course.units.some(unit => unit.id === capstone.afterUnit)) fail('capstone references missing course unit ' + capstone.afterUnit)
      if (!skills.some(skill => skill.id === capstone.skill.id && skill.optional)) fail('capstone is missing its optional skill')
      for (const task of capstone.bank) {
        if (!bank.some(item => taskKey(item) === taskKey(task) && item.optional && item.skill === capstone.skill.id)) {
          fail('unregistered capstone activity ' + task.id)
        }
      }
      for (const { section, heading } of capstone.reading) {
        const target = sections.find(entry => entry.id === section)
        if (!target || !sectionHeadings(target).some(entry => entry.id === heading)) {
          fail('capstone references missing textbook heading ' + section + '/' + heading)
        }
      }
    }
    if (subject === 'python') {
      const extras = bank.filter(task => task.kind === 'extra')
      for (const chapter of course.chapters) {
        const practice = tasksFor(chapter.id, 'extra', bank)
        if (practice.length < 2) fail(chapter.id + ' needs at least two extra coding tasks')
        for (const mode of extraPracticeModes) {
          if (!practice.some(task => task.mode === mode)) fail(chapter.id + ' has no extra ' + mode + ' task')
        }
        if (practice.some((task, i) => i && extraPracticeModes.indexOf(task.mode) < extraPracticeModes.indexOf(practice[i - 1].mode)))
          fail(chapter.id + ' extra tasks should progress from modification to debugging to building')
        for (const block of chapter.blocks) {
          if (!practice.some(task => task.objective === block.id)) fail(block.id + ' has no immediate extra coding task')
        }
      }
      for (const task of extras) {
        if (!task.objective || (objectives.has(task.objective) && objectives.get(task.objective) !== task.skill))
          fail(task.id + ' needs an objective in its own chapter')
        if (!extraPracticeModes.includes(task.mode) || !task.starter || !task.solution || (task.tests?.length ?? 0) < 2 ||
            !task.tests?.[task.study?.sample] || (task.hints?.length ?? 0) < 2 ||
            !task.study?.takeaway || task.study.feedback?.length !== task.tests?.length ||
            !task.study.feedback.every(Boolean)) fail(task.id + ' needs runnable examples, checks, and help')
      }
      const { lesson, textbook, practice } = searchInvestigation
      if (!course.objectiveFor(lesson) || !bank.some(task => task.id === practice && task.objective === lesson)) {
        fail('search investigation references a missing lesson or practice activity')
      }
      const section = sections.find(entry => entry.id === textbook.section)
      if (!section?.blocks.includes(lesson) || !sectionHeadings(section).some(heading => heading.id === textbook.heading)) {
        fail('search investigation references a missing textbook heading')
      }
    }
  }
  if (subjects.math && subjects.python) {
    const { course, bank } = subjects.math
    errors.push(...checkMathBooks(subjects.math))
    for (const strand of strands) {
      const fail = message => errors.push('math ' + strand.id + ': ' + message)
      const math = course.objectiveFor(strand.mathObjective)
      if (!math || math.chapter.id !== strand.skill) fail('missing prerequisite math objective ' + strand.mathObjective)
      for (const block of course.findChapter(strand.skill)?.blocks ?? []) {
        const reading = strand.reading[block.id]
        if (!reading?.heading || !reading.prose?.length || !reading.prompt || !reading.answer)
          fail('missing reading or self-check for ' + block.id)
      }
      for (const objective of strand.pythonObjectives) {
        if (!subjects.python.course.objectiveFor(objective)) fail('missing Python lesson ' + objective)
      }
      for (const entry of strand.pythonEvidence) {
        const task = subjects.python.bank.find(task => taskKey(task) === entry.key && task.kind === 'independent')
        if (!task || task.objective !== entry.objective || !strand.pythonObjectives.includes(entry.objective))
          fail('invalid legacy evidence mapping ' + entry.key)
      }
      for (const quiz of strand.checks) {
        const form = course.findQuiz(contentKey(quiz))
        if (form?.items.length !== 1 || form.items[0].objective !== strand.mathObjective)
          fail('invalid targeted check ' + quiz.id)
      }
      for (const task of [strand.openingLab, strand.lab, ...strand.diagnostics, strand.application]) {
        const registered = bank.find(candidate => taskKey(candidate) === taskKey(task))
        if (!registered || registered.kind !== task.kind || !task.solution || !task.tests?.[task.study?.sample])
          fail('missing runnable activity ' + task.id)
      }
      const first = course.findChapter(strand.skill)?.blocks[0]
      if (first?.id !== strand.openingLab.objective || !first?.teaching?.rows?.length ||
          (first.teaching.experiment?.inputs?.length ?? 0) < 2 ||
          !first.teaching.experiment.inputs.every(input => input.code && input.observed && input.explanation))
        fail('opening lesson needs a trace, input variations, and exact practice')
      if (!strand.pythonBridge?.example?.code || !strand.pythonBridge.answer) fail('missing Python bridge')
      const guides = mathGuides[strand.id]
      const navigation = mathNavigation[strand.id]
      if (navigation.starts.length !== strand.blocks.length || navigation.starts.some(([context, guide]) => !context || !guides[guide]) ||
          !guides[navigation.readinessGuide]) fail('invalid code explainer in the study path')
      for (const guide of Object.values(guides)) {
        if (!strand.reading[guide.objective] || !subjects.python.course.objectiveFor(guide.lesson) ||
            !bank.some(task => task.id === guide.practice && task.objective === guide.objective) ||
            !guide.example?.code || !guide.example.observed) fail('incomplete code explainer or broken lesson link ' + guide.heading)
      }
    }
    for (const [id, note] of Object.entries(mathCodeNotes)) {
      const task = bank.find(candidate => candidate.id === id && candidate.kind === 'lab')
      const match = course.objectiveFor(task?.objective ?? id)
      const strand = strands.find(entry => entry.skill === match?.chapter.id)
      if (!strand || !note.label || !note.cue?.every(Boolean) ||
          (note.python && !subjects.python.course.objectiveFor(note.python[0])) ||
          (note.reading && !Object.hasOwn(strand.reading, note.reading[0])) ||
          (note.highlight && !match.block.example.code.includes(note.highlight)) ||
          [note.run, note.loop].some(example => example && (!example.code || !example.observed)))
        errors.push('invalid Maths code note ' + id)
    }
  }
  if (subjects.physics) errors.push(...checkPhysics(subjects.physics))
  return subjects.python ? [...errors, ...checkTextbook(subjects.python)] : errors
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Roadmap declarations are checked against the full registry, so only the shipped CLI runs them.
  const errors = [...checkContent(), ...graphDiagnostics()]
  if (errors.length) {
    console.error(errors.join('\n'))
    process.exitCode = 1
  } else {
    console.log(`Content checks passed for ${Object.keys(tracks).length} subjects.`)
  }
}
