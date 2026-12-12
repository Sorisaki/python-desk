export const versioned = (id, fields) => ({ id, version: 1, ...fields })
export const block = (id, objective, prose, example, checkpoint) => versioned(id, { objective, prose, example, checkpoint })
export const lesson = (id, objective, prose, example, checkpoint, teaching) => ({
  ...block(id, objective, prose, example, checkpoint), teaching
})
export const short = (id, objective, prompt, answer, explanation) =>
  versioned(id, { kind: 'short', objective, prompt, solution: String(answer), accepted: [String(answer).toLowerCase()], explanation })
export const choice = (id, objective, prompt, options, correct, explanation) =>
  versioned(id, { kind: 'choice', objective, prompt, options, correct, explanation })
export const exercise = (id, objective, prompt, starter, solution, tests, explanation, execution) =>
  versioned(id, { kind: 'code', objective, prompt, starter, solution, tests, explanation, execution })
export const proseCheck = (id, objective, prompt, explanation) =>
  versioned(id, { kind: 'explain', objective, prompt, explanation })
export const practice = (id, skill, kind, title, fields) =>
  versioned(id, { variant: 'original', difficulty: kind === 'transfer' ? 'stretch' : 'core', skill, kind, title, starter: '', hints: [], ...fields })
export const activity = (skill, kind, title, item, hints = [item.explanation]) =>
  practice(item.id, skill.id, kind, title, { ...item, kind, hints })
export const worked = (skill, lesson, why, reasoning, prompt = lesson.prose[0]) =>
  practice(skill.id + '-example', skill.id, 'worked', lesson.objective, {
    objective: lesson.id, difficulty: 'intro', prompt, example: { code: lesson.example.code, why, reasoning }
  })
export function chapter(skill, blocks, bank, questions) {
  const first = bank.find(item => item.kind === 'independent')
  const guided = bank.find(item => item.kind === 'guided')
  return versioned(skill.id, { title: skill.title, blocks, practice: first.id, ...(guided && { guided: guided.id }),
    quiz: questions ? versioned(skill.id + '-quiz', { title: skill.title + ' quiz', chapter: skill.id, items: questions }) : null })
}
export const unit = (id, title, members) => versioned(id, { title, members })

