import { lesson as taughtBlock, exercise, worked as workedExample, unit, versioned } from './studio-defs.mjs'

export function lesson(id, objective, prose, code, observed, checkpoint, predict, trace) {
  return taughtBlock(id, objective, prose, { code, observed }, checkpoint, { predict, ...trace })
}

export function coding(id, objective, prompt, signature, body, cases, explanation, starter = 'pass') {
  const fn = signature.split('(')[0]
  const source = text => 'def ' + signature + ':\n' + text.split('\n').map(line => line ? '    ' + line : '').join('\n')
  return exercise(id, objective, prompt, source(starter), source(body),
    cases.map(([args, want, label]) => ({ fn, args, want, label, category: 'return' })), explanation)
}

export { activity } from './studio-defs.mjs'
export const worked = (skill, lesson, why, reasoning) =>
  workedExample(skill, lesson, why, reasoning, lesson.teaching.predict)

export const assessedUnit = (id, title, chapters, items) => ({
  ...unit(id, title, chapters.map(chapter => chapter.id)),
  quiz: versioned(id + '-quiz', { title: title + ' quiz', items })
})
