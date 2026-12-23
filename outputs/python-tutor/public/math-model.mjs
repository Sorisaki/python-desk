import { crcMathBank } from './capstone-crc.mjs'
import { circuitMathBank } from './capstone-circuit.mjs'
import { taskKey } from './bank.mjs'
import { physicsReturn } from './physics-routes.mjs'
import { contentKey, makeCourse, lessonLink } from './course.mjs'
import { isFresh, keyOfEvent } from './model.mjs'
import { unit, versioned } from './studio-defs.mjs'
import { linear } from './math-linear.mjs'
import { calculus } from './math-calculus.mjs'
import { discrete } from './math-discrete.mjs'
import { numberTheory } from './math-number-theory.mjs'
import { physicsMaths } from './math-physics.mjs'
import { mathCodeNotes } from './math-guides.mjs'
import { linearBook, systemsPractice, areaPractice, undoPractice, eliminatePractice, eigenPractice, fitPractice } from './math-book-linear.mjs'
import { calculusBook, approximationPractice, tangentPractice, eulerPractice, accumulatePractice, newtonPractice } from './math-book-calculus.mjs'
import { discreteBook, windowPractice, probesPractice, countingPractice, inductionPractice,
  choosePractice, checkDigitPractice, unrollPractice, layersPractice, topoPractice, fixedWidthPractice, bitFieldPractice, outlierPractice, primeDivisorPractice } from './math-book-discrete.mjs'
import { numberTheoryBook, divisorPairsPractice, euclidStepsPractice, bezoutPractice, linearEquationPractice, primesUpToPractice, factorPractice,
  crackShiftPractice, inversePractice, crtPractice } from './math-book-number-theory.mjs'
import { powerPractice, phiPractice, millerRabinPractice } from './math-book-number-theory-powers.mjs'
import { physicsMathBook, physicsMathPractice } from './math-book-physics.mjs'
import { handItems } from './math-hand.mjs'

export const strands = [linear, calculus, discrete, numberTheory, physicsMaths]
export const mathBooks = { linear: linearBook, calculus: calculusBook, discrete: discreteBook, 'number-theory': numberTheoryBook, 'physics-maths': physicsMathBook }
export const PYTHON_PREFIX = 'python-desk.v1.'
export const MATH_PREFIX = 'python-desk.math.v1.'

export const mathTrack = {
  language: 'Mathematics',
  bank: [...strands.flatMap(strand => [strand.openingLab, strand.lab, ...strand.diagnostics, strand.application]),
    systemsPractice, approximationPractice, windowPractice, probesPractice,
    areaPractice, undoPractice, tangentPractice, eulerPractice, countingPractice, inductionPractice,
    choosePractice, checkDigitPractice, unrollPractice, layersPractice, topoPractice, fixedWidthPractice, bitFieldPractice, outlierPractice, primeDivisorPractice,
    eliminatePractice, eigenPractice, fitPractice, accumulatePractice, newtonPractice,
    divisorPairsPractice, euclidStepsPractice, bezoutPractice, linearEquationPractice, primesUpToPractice, factorPractice,
    crackShiftPractice, inversePractice, crtPractice, powerPractice, phiPractice, millerRabinPractice, ...physicsMathPractice, ...crcMathBank, ...circuitMathBank],
  skills: strands.map(({ skill, title, summary }) => ({ id: skill, title, summary, requires: [] })),
  course: makeCourse(strands.map(strand => versioned(strand.skill, {
    title: strand.title + ' foundations', blocks: strand.blocks, quiz: strand.checks[0]
  })), strands.map(strand => unit('math-unit-' + strand.id, strand.title, [strand.skill])))
}
mathTrack.course.quizzes.push(...strands.flatMap(strand => strand.checks.slice(1)))
// Questions that only Review asks (review-session.mjs).
mathTrack.course.reviewItems = strands.flatMap(strand => strand.blocks).flatMap(block => handItems(block.id))

export const strandFor = task => strands.find(strand => strand.skill === task?.skill)
function pythonOriginTask(strand, origin, pythonBank) {
  if (!origin?.startsWith('python:')) return
  return pythonBank.find(task => taskKey(task) === origin.slice(7) && strand.pythonObjectives.includes(task.objective))
}

const validLessonOrPythonOrigin = (strand, origin, pythonBank) =>
  strand.pythonObjectives.includes(origin) || strand.blocks.some(block => block.id === origin) ||
  Boolean(pythonOriginTask(strand, origin, pythonBank)) || Boolean(physicsReturn(origin, strand.id))

export const validMathOrigin = (strand, origin, pythonBank = []) =>
  validLessonOrPythonOrigin(strand, origin, pythonBank) || Boolean(resolveBookOrigin(strand, origin, pythonBank))

export const mathPracticeURL = (task, origin) => '/math#practice/' + taskKey(task) + (origin ? '//' + origin : '')
export const mathBookURL = strand => '/math#math-book/' + strand.id
export const mathReadingURL = (strand, block, origin, part) => '/math#math-reading/' + strand.id + '/' + block +
  (origin || part ? '/' + (origin || '') : '') + (part ? '/' + part : '')
export const bookChapter = (strand, id) => mathBooks[strand?.id]?.chapters.find(chapter => chapter.id === id)
export const bookOrigin = (chapter, part = 'practice', parent) => ['book', chapter.id, part].join(':') + (parent ? '!' + parent : '')

function validBookParent(strand, parent, pythonBank) {
  if (validLessonOrPythonOrigin(strand, parent, pythonBank)) return true
  const [key, context] = parent.split('~')
  return mathTrack.bank.some(task => task.skill === strand.skill && taskKey(task) === key) &&
    (!context || validLessonOrPythonOrigin(strand, context, pythonBank)) &&
    parent === (context ? key + '~' + context : key)
}

function mathExerciseOrigin(strand, origin) {
  const [key, ...rest] = (origin ?? '').split('~')
  const task = mathTrack.bank.find(entry => taskKey(entry) === key && entry.skill === strand.skill)
  return { task, context: rest.join('~') }
}

export function validMathReadingOrigin(strand, origin, pythonBank = []) {
  if (validMathOrigin(strand, origin, pythonBank)) return true
  const { task, context } = mathExerciseOrigin(strand, origin)
  return Boolean(task && (origin === taskKey(task) || validMathOrigin(strand, context, pythonBank)))
}

export function bookPracticeOrigin(strand, chapter, parent, pythonBank) {
  return bookOrigin(chapter, 'practice', parent && validBookParent(strand, parent, pythonBank) ? parent : undefined)
}

function resolveBookOrigin(strand, origin, pythonBank) {
  const [destination, parent] = (origin ?? '').split('!')
  const [kind, id, part] = destination.split(':')
  if (kind !== 'book') return
  const chapter = bookChapter(strand, id)
  if (chapter && (part === 'practice' || chapter.parts.some(entry => entry.id === part)) &&
      origin === bookOrigin(chapter, part, parent) && (!parent || validBookParent(strand, parent, pythonBank)))
    return { chapter, part, parent }
}

export function pythonLessonURL(course, objective) {
  const entry = course.objectiveFor(objective)
  return entry && '/' + lessonLink(entry.chapter, entry.block)
}

export function mathReturn(strand, origin, pythonCourse, pythonBank = []) {
  const physics = physicsReturn(origin, strand.id)
  if (physics) return physics
  const fromBook = resolveBookOrigin(strand, origin, pythonBank)
  if (fromBook) return [mathReadingURL(strand, fromBook.chapter.id, fromBook.parent, fromBook.part), 'Back to ' + (fromBook.chapter.topic ?? fromBook.chapter.title)]
  const pythonTask = pythonOriginTask(strand, origin, pythonBank)
  if (pythonTask) return ['/#practice/' + taskKey(pythonTask), 'Back to ' + pythonTask.title]
  if (strand.pythonObjectives.includes(origin))
    return [pythonLessonURL(pythonCourse, origin), 'Back to ' + pythonCourse.objectiveFor(origin).block.objective]
  const block = strand.blocks.find(block => block.id === origin)
  if (block) return [lessonLink(mathTrack.course.findChapter(strand.skill), block), 'Back to ' + block.objective]
  const { task, context } = mathExerciseOrigin(strand, origin)
  if (task) return [mathPracticeURL(task, validMathOrigin(strand, context, pythonBank) ? context : undefined), 'Back to ' + task.title]
  return ['/math#applications', 'Back to Math applications']
}

export function mathCodeDestination(source, origin, pythonBank = []) {
  const task = mathTrack.bank.find(entry => entry.kind === 'lab' && taskKey(entry) === source)
  const strand = task ? strandFor(task) : strands.find(entry => entry.blocks.some(block => block.id === source))
  if (!strand) return
  const id = task?.id ?? source
  const note = Object.hasOwn(mathCodeNotes, id) && mathCodeNotes[id]
  if (!note) return
  const context = task && validMathOrigin(strand, origin, pythonBank) ? origin : ''
  const { chapter, block } = mathTrack.course.objectiveFor(task?.objective ?? source)
  return {
    note, strand, block,
    token: ['math-code', source, context].filter(Boolean).join('~'),
    url: task ? mathPracticeURL(task, context) + (context ? '/' : '///') + 'code-help' :
      '/math' + lessonLink(chapter, block) + '/code-help',
    title: task?.title ?? block.objective
  }
}

export function mathCodeReturn(token, pythonObjective, pythonBank) {
  const [kind, source, origin] = (token ?? '').split('~')
  if (kind !== 'math-code') return
  const destination = mathCodeDestination(source, origin, pythonBank)
  if (destination?.token === token && destination.note.python && destination.note.python[0] === pythonObjective) return destination
}

function passingEvent(events, candidates, activity) {
  const keys = new Set(candidates)
  return events.findLast(event => event.type === 'grade' && event.activity === activity &&
    event.evidence === 'independent' && event.outcome === 'pass' && !event.revealed &&
    !event.assistance?.length && keys.has(keyOfEvent(event)))
}

export function applicationReadiness(strand, mathResults, mathEvents, pythonEvents) {
  const math = mathResults.find(result => result.kind === 'first' && strand.checks.some(check => {
    const [item] = check.items
    return contentKey({ id: result.quiz, version: result.version }) === contentKey(check) &&
      result.items?.length === 1 && result.items.some(row => row.id === item.id && row.version === item.version &&
        row.objective === strand.mathObjective && row.ok === true)
  }))
  const previous = passingEvent(pythonEvents, strand.pythonEvidence.map(entry => entry.key), 'independent')
  const diagnostic = passingEvent(mathEvents, strand.diagnostics.map(taskKey), 'diagnostic')
  return {
    ready: Boolean(math && (previous || diagnostic)), math, python: previous ?? diagnostic,
    pythonSource: previous ? 'python' : diagnostic ? 'math' : undefined,
    nextMath: strand.checks.find(check => !mathResults.some(result => result.quiz === check.id)),
    nextPython: strand.diagnostics.find(task => isFresh(mathEvents, task))
  }
}
