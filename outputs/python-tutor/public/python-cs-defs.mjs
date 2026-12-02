import { block, exercise, practice, unit, versioned } from './studio-defs.mjs'

export function lesson(id, objective, prose, code, observed, checkpoint, predict, trace) {
  return { ...block(id, objective, prose, { code, observed }, checkpoint), teaching: { predict, ...trace } }
}

export function coding(id, objective, prompt, signature, body, cases, explanation, starter = 'pass') {
  const fn = signature.split('(')[0]
  const source = text => 'def ' + signature + ':\n' + text.split('\n').map(line => line ? '    ' + line : '').join('\n')
  return exercise(id, objective, prompt, source(starter), source(body),
    cases.map(([args, want, label]) => ({ fn, args, want, label, category: 'return' })), explanation)
}

export const activity = (skill, kind, title, item, hints = [item.explanation]) =>
  practice(item.id, skill.id, kind, title, { ...item, kind, hints })

export const worked = (skill, lesson, why, reasoning) =>
  practice(skill.id + '-example', skill.id, 'worked', lesson.objective, {
    objective: lesson.id, difficulty: 'intro', prompt: lesson.teaching.predict, example: { code: lesson.example.code, why, reasoning }
  })

export const assessedUnit = (id, title, chapters, items) => ({
  ...unit(id, title, chapters.map(chapter => chapter.id)),
  quiz: versioned(id + '-quiz', { title: title + ' quiz', items })
})
