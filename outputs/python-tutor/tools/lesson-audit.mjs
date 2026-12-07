// Authoring CLI. Measure every main lesson block against the quality bar of its course.
//
//   node tools/lesson-audit.mjs                  one line per course: blocks, and how many meet the bar
//   node tools/lesson-audit.mjs --lesson ID      every feature of one block, with what is missing
//   node tools/lesson-audit.mjs --course math    a feature matrix for one course
//   node tools/lesson-audit.mjs --json           all of it, for other tools
//
// A course's bar lists the features every one of its blocks has today. tests/lesson-audit.test.mjs
// holds every block to that bar, so a new block cannot ship below the lessons around it. Raise a bar
// when a quality pass brings every block of a course up to a new feature; never lower one to let a
// block through.
import { pathToFileURL } from 'node:url'
import { lessonNotes } from '../public/lesson-notes.mjs'
import { roadmapInventory } from './roadmap-inventory.mjs'
import { tracks } from '../public/tracks.mjs'
import { figureCatalog } from '../public/study-figures.mjs'
import { lessonStudy, lessonTraces } from '../public/python-study.mjs'

export const features = {
  prose: 'At least two paragraphs of explanation',
  depth: 'At least 120 words of explanation',
  example: 'A runnable example with its observed output',
  checkpoint: 'A versioned checkpoint',
  feedback: 'A choice checkpoint explains every wrong option (mistakes)',
  predict: 'A prediction prompt before the example runs',
  trace: 'A trace table or interactive code walkthrough',
  reflection: 'A reflection question with an answer',
  note: 'A lesson note with a key idea and a common mistake',
  figure: 'An interactive figure placed on the block',
  reading: 'A companion reading (textbook, Maths book or Physics reading)',
  practice: 'At least one Practice task whose objective is this block',
  quiz: 'At least one chapter or unit quiz item measures this block',
  experiment: 'Optional: hypothesis-breaking runnable input experiment',
  subgoals: 'Optional: subgoal labels mapped to worked-example lines',
  sources: 'Optional: scholarly source citations on the lesson note'
}

// What every block of each course has today (2026-12-05). See the header before changing these.
// Maths quizzes are the strands' fresh application checks, one objective each, so quiz is not on its bar.
export const bars = {
  python: ['prose', 'depth', 'example', 'checkpoint', 'predict', 'trace', 'reflection', 'note', 'figure', 'reading', 'practice'],
  cpp: ['prose', 'depth', 'example', 'checkpoint', 'predict', 'trace', 'reflection', 'note', 'figure', 'quiz'],
  c: ['prose', 'depth', 'example', 'checkpoint', 'feedback', 'predict', 'trace', 'reflection', 'note', 'figure', 'practice', 'quiz'],
  math: ['prose', 'depth', 'example', 'checkpoint', 'feedback', 'predict', 'trace', 'reflection', 'note', 'figure', 'reading', 'practice'],
  physics: ['prose', 'depth', 'checkpoint', 'feedback', 'predict', 'reflection', 'note', 'figure', 'reading', 'practice']
}

const words = paragraphs => paragraphs.join(' ').split(/\s+/).filter(Boolean).length

export function measure(block, context) {
  // Resolve teaching the way learn.mjs does: Python keeps some of it in python-study.mjs.
  const { prose = [], example = {}, checkpoint } = block
  const teaching = (block?.teaching || lessonStudy[block?.id])
    ? { ...(lessonStudy[block.id] ?? {}), ...(block.teaching ?? {}) }
    : {}
  const wrong = checkpoint?.kind === 'choice' ? checkpoint.options.map((_, index) => index).filter(index => index !== checkpoint.correct) : []
  const note = lessonNotes[block.id]
  return {
    prose: prose.length >= 2,
    depth: words(prose) >= 120,
    example: Boolean(example.code && example.observed !== undefined),
    checkpoint: Boolean(checkpoint?.id && checkpoint.version),
    feedback: wrong.length > 0 && wrong.every(index => (checkpoint.mistakes ?? teaching.mistakes)?.[index]),
    predict: Boolean(teaching.predict),
    trace: Boolean(teaching.rows?.length || lessonTraces[block.id] || teaching.walkthrough?.steps?.length),
    reflection: Boolean(teaching.reflection?.question && teaching.reflection.answer),
    note: Boolean(note?.key && note.pitfall),
    figure: context.figures.has(block.id),
    reading: context.readings > 0,
    practice: context.practice > 0,
    quiz: context.quizzes > 0,
    experiment: Boolean(teaching.experiment?.inputs?.length),
    subgoals: Boolean(teaching.subgoals?.length),
    sources: Boolean(note?.sources?.length)
  }
}

export function lessonAudit(scopes = tracks) {
  const inventory = roadmapInventory(undefined, scopes)
  const figures = new Set(Object.values(figureCatalog).flatMap(figure => figure.places?.lesson ?? []))
  const lessons = []
  for (const [scope, track] of Object.entries(scopes)) {
    const course = track.course
    const quizItems = course.quizzes.flatMap(quiz => quiz.items)
    const units = inventory.units.filter(unit => unit.scope === scope)
    for (const unit of units) {
      for (const entry of unit.lessons) {
        const chapter = course.chapters.find(item => entry.chapter === item.id + '@' + item.version)
        const block = chapter.blocks.find(item => item.id === entry.id)
        const context = {
          figures,
          readings: entry.readings.length,
          practice: track.bank.filter(task => task.objective === block.id).length,
          quizzes: quizItems.filter(item => item.objective === block.id).length
        }
        const has = measure(block, context)
        const bar = bars[scope] ?? []
        lessons.push({ scope, unit: unit.unitId, chapter: chapter.id, id: block.id, title: block.objective, href: entry.href,
          words: words(block.prose ?? []), practice: context.practice, has, missing: bar.filter(name => !has[name]) })
      }
    }
  }
  return { version: 1, bars, features, lessons }
}

// Features some blocks of a course have and others lack: candidates for the next quality pass.
export function backlogFor(rows, scope) {
  return Object.keys(features).filter(name => !bars[scope].includes(name))
    .map(name => [name, rows.filter(row => row.has[name]).length]).filter(([, count]) => count > 0 && count < rows.length)
}

const mark = value => value ? 'yes' : '—'

function run(args) {
  const report = lessonAudit()
  if (args.length === 1 && args[0] === '--json') return console.log(JSON.stringify(report, null, 2))
  if (args.length === 2 && args[0] === '--lesson') {
    const lesson = report.lessons.find(entry => entry.id === args[1])
    if (!lesson) throw Error('No main lesson with ID ' + args[1] + '. Add the block to its chapter first.')
    console.log(lesson.title + ' (' + lesson.scope + ', ' + lesson.href + ')')
    console.log(lesson.words + ' words of prose, ' + lesson.practice + ' Practice tasks')
    for (const [name, description] of Object.entries(features)) {
      const required = bars[lesson.scope].includes(name)
      console.log((lesson.has[name] ? '  ok      ' : required ? '  MISSING ' : '  —       ') + name.padEnd(11) + description + (required ? '' : ' (optional for ' + lesson.scope + ')'))
    }
    if (lesson.missing.length) process.exitCode = 1
    return
  }
  if (args.length === 2 && args[0] === '--course') {
    const names = Object.keys(features)
    const rows = report.lessons.filter(entry => entry.scope === args[1])
    if (!rows.length) throw Error('No course ' + args[1] + '. Use one of ' + Object.keys(bars).join(', '))
    console.log(['block'.padEnd(32), ...names.map(name => name.slice(0, 5).padEnd(6))].join(''))
    for (const row of rows) console.log([row.id.slice(0, 31).padEnd(32), ...names.map(name => mark(row.has[name]).padEnd(6))].join(''))
    return
  }
  if (args.length) throw Error('Usage: node tools/lesson-audit.mjs [--json | --lesson BLOCK_ID | --course SCOPE]')
  for (const scope of Object.keys(bars)) {
    const rows = report.lessons.filter(entry => entry.scope === scope)
    const below = rows.filter(row => row.missing.length)
    console.log(scope + ': ' + rows.length + ' blocks, ' + (rows.length - below.length) + ' meet the bar (' + bars[scope].join(', ') + ')')
    for (const row of below) console.log('  ' + row.id + ' is missing ' + row.missing.join(', '))
    const backlog = backlogFor(rows, scope)
    if (backlog.length) console.log('  quality backlog: ' + backlog.map(([name, count]) => name + ' ' + count + '/' + rows.length).join(', '))
  }
  if (report.lessons.some(row => row.missing.length)) process.exitCode = 1
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    run(process.argv.slice(2))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
