import { studyText } from './math-typeset.mjs'
import { physicsDiagnostics, physicsMisconceptions } from './misconceptions-physics.mjs'
import { physicsBook } from './physics-course.mjs'

// Chapter diagnostics for Physics (rework batch 1). The `pre` set opens a chapter before any teaching,
// and the `post` set rechecks the same misconceptions in new situations after the chapter's last block.
// Answers are unscored and never enter Practice evidence. They are kept under one storage key so a
// rerender, a later visit, or the post-check can show what the learner chose before.

// Inside the Physics subject namespace, so the course's "Reset local data" clears it with everything else.
export const DIAGNOSTIC_KEY = 'python-desk.physics.v1.diagnostics'
export const confidenceLevels = [['guess', 'Guessing'], ['fairly', 'Fairly sure'], ['certain', 'Certain']]
const stages = { pre: 'Before you start', post: 'Recheck the same ideas in new situations' }

export const diagnosticStage = (chapter, block) => {
  if (!physicsDiagnostics[chapter.id]) return
  const ids = chapter.parts.map(part => part.id)
  if (block.id === ids[0]) return 'pre'
  if (block.id === ids.at(-1)) return 'post'
}

const partIndex = Object.fromEntries(physicsBook.chapters.flatMap(chapter => chapter.parts.map(part => [part.id, [chapter.id, part.title]])))

// What the learner sees after answering one item. Pure, so tests can check every branch.
// The post-check compares with the learner's first answer before the chapter. A retry of the opening
// check moves that first answer into `history`, so look there before the current `pre`.
export const firstPre = record => record?.history?.find(entry => entry.stage === 'pre') ?? record?.pre

export function diagnosticFeedback(item, stage, { choice, sure }, before) {
  const question = item[stage]
  const right = choice === question.correct
  const tag = question.misconceptions[choice]
  const entry = tag && physicsMisconceptions[tag]
  const verdict = right
    ? (sure === 'guess' ? 'Right, though you were guessing. ' + (stage === 'pre' ? 'The recheck at the end of this chapter asks again in a new situation.' : 'Read the reason below until you could have said it yourself.')
      : 'Right.')
    : sure === 'certain' ? 'Not quite, and you were certain. A confident wrong answer usually marks a settled idea rather than a slip, so it is the most useful thing this check can find.'
    : sure === 'guess' ? 'Not quite. You were guessing, so this is a gap to fill rather than a belief to undo.'
    : 'Not quite.'
  const change = stage === 'post' && before ? (before.right && right ? 'You held this idea in both situations.'
    : !before.right && right ? 'You missed this before the chapter and got it now, in a new situation. That is the change the chapter is for.'
    : before.right && !right ? 'You had this before the chapter but not in this new situation. The idea may be tied to the first context; compare the two.'
    : 'You missed this both times. Reread the lesson that repairs it, then try its Practice problem.') : ''
  return { right, verdict, change, why: question.why, misconception: right ? undefined : entry && { id: tag, ...entry } }
}

// The same card the diagnostics show, for a Practice answer that matches a known misconception.
export function misconceptionCard(id, escape, lessonURL) {
  const m = physicsMisconceptions[id]
  if (!m) return ''
  const [chapterId, title] = partIndex[m.confront] ?? []
  return '<div class="misconception-card"><p class="small muted">Your answer matches a common idea, and here is why it fails</p>' +
    '<p><strong>' + studyText(m.belief) + '</strong></p>' +
    '<p><em>Why it is reasonable:</em> ' + studyText(m.appeal) + '</p>' +
    '<p><em>What breaks it:</em> ' + studyText(m.breaker) + '</p>' +
    '<p><em>The expert idea:</em> ' + studyText(m.model) + '</p>' +
    (chapterId ? '<p class="small">Repaired in <a href="' + escape(lessonURL(chapterId, m.confront)) + '">' + escape(title) + '</a></p>' : '') + '</div>'
}

export function createPhysicsDiagnostics({ escape, storage, lessonURL }) {
  const read = () => {
    try { return JSON.parse(storage.getItem(DIAGNOSTIC_KEY) ?? 'null') ?? {} } catch { return {} }
  }
  const save = value => storage.setItem(DIAGNOSTIC_KEY, JSON.stringify(value))

  const repairLink = id => {
    const [chapterId, title] = partIndex[id] ?? []
    return chapterId ? '<a href="' + escape(lessonURL(chapterId, id)) + '">' + escape(title) + '</a>' : ''
  }

  function feedbackMarkup(item, stage, answer, before) {
    const result = diagnosticFeedback(item, stage, answer, before)
    const m = result.misconception
    return '<div class="diagnostic-feedback ' + (result.right ? 'is-right' : 'is-wrong') + '" role="group" aria-label="Feedback">' +
      '<p><strong>' + escape(result.verdict) + '</strong></p>' +
      (result.change ? '<p>' + escape(result.change) + '</p>' : '') +
      (m ? '<div class="misconception-card"><p class="small muted">A common idea, and why it fails</p>' +
        '<p><strong>' + studyText(m.belief) + '</strong></p>' +
        '<p><em>Why it is reasonable:</em> ' + studyText(m.appeal) + '</p>' +
        '<p><em>What breaks it:</em> ' + studyText(m.breaker) + '</p>' +
        '<p><em>The expert idea:</em> ' + studyText(m.model) + '</p>' +
        (repairLink(m.confront) ? '<p class="small">Repaired in ' + repairLink(m.confront) + '</p>' : '') + '</div>' : '') +
      '<p>' + studyText(result.why) + '</p></div>'
  }

  function markup(chapter, stage) {
    const items = physicsDiagnostics[chapter.id]
    if (!items || !stage) return ''
    const saved = read()
    const done = items.every(item => saved[item.id]?.[stage])
    const pre = items.filter(item => firstPre(saved[item.id]))
    const intro = stage === 'pre'
      ? 'Answer these three before reading. They are unscored. Each wrong option is an idea many careful people hold, so a wrong answer here tells you exactly what this chapter needs to change.'
      : 'These test the same three ideas as the check at the start of the chapter, in situations you have not seen. A belief that survives a change of setting is the one that has really changed.'
    const score = done ? items.filter(item => saved[item.id][stage].choice === item[stage].correct).length : 0
    return '<section class="lesson-checkpoint physics-diagnostic" data-physics-diagnostic="' + escape(chapter.id) + '" data-stage="' + stage + '" aria-labelledby="diagnostic-' + stage + '">' +
      '<h3 id="diagnostic-' + stage + '">' + escape(stages[stage]) + '</h3><p class="small muted">' + escape(intro) + '</p>' +
      (stage === 'post' && !pre.length ? '<p class="small">You skipped the check at the start of the chapter, so there is nothing to compare with. These still work on their own.</p>' : '') +
      '<form data-diagnostic-form>' + items.map((item, n) => {
        const question = item[stage]
        const answer = saved[item.id]?.[stage]
        const before = stage === 'post' && firstPre(saved[item.id])
        const name = 'diag-' + item.id
        return '<fieldset class="diagnostic-item"' + (answer ? ' disabled' : '') + '><legend>' + (n + 1) + '. ' + studyText(question.prompt) + '</legend>' +
          question.choices.map((text, i) => '<label><input type="radio" name="' + escape(name) + '" value="' + i + '"' +
            (answer?.choice === i ? ' checked' : '') + (answer ? '' : ' required') + '> <span>' + studyText(text) + '</span></label>').join('') +
          '<label class="field-label">How sure are you? <select name="' + escape(name) + '-sure"' + (answer ? '' : ' required') + '><option value="">Choose one</option>' + confidenceLevels.map(([value, label]) =>
            '<option value="' + value + '"' + (answer?.sure === value ? ' selected' : '') + '>' + label + '</option>').join('') + '</select></label>' +
          (answer ? feedbackMarkup(item, stage, answer, before && { right: before.choice === item.pre.correct }) : '') + '</fieldset>'
      }).join('') +
      (done ? '<p class="diagnostic-summary"><strong>' + score + ' of ' + items.length + ' matched the expert view.</strong> ' +
        (stage === 'pre' ? 'Keep your answers in mind as you read; each lesson names the idea it repairs.' : 'Your answers from both checks are saved with your Physics progress.') +
        ' <button type="button" class="quiet" data-diagnostic-reset>Answer again</button></p>'
        : '<div class="actions"><button type="submit" class="primary">Check my answers</button></div>') + '</form></section>'
  }

  function attach(main) {
    main.addEventListener('submit', event => {
      const form = event.target.closest?.('[data-diagnostic-form]')
      if (!form) return
      event.preventDefault()
      const section = form.closest('[data-physics-diagnostic]')
      const chapterId = section.dataset.physicsDiagnostic
      const stage = section.dataset.stage
      const items = physicsDiagnostics[chapterId]
      const saved = read()
      const at = new Date().toISOString()
      for (const item of items) {
        const raw = form.elements['diag-' + item.id]?.value ?? ''
        const choice = raw === '' ? NaN : Number(raw)
        const sure = form.elements['diag-' + item.id + '-sure']?.value
        if (!Number.isInteger(choice) || choice < 0 || choice >= item[stage].choices.length || !confidenceLevels.some(([value]) => value === sure)) return
        saved[item.id] = { ...saved[item.id], [stage]: { choice, sure, at } }
      }
      save(saved)
      section.outerHTML = markup({ id: chapterId }, stage)
      main.querySelector('[data-physics-diagnostic="' + chapterId + '"] .diagnostic-feedback')?.closest('fieldset')?.focus?.()
    })
    main.addEventListener('click', event => {
      const reset = event.target.closest?.('[data-diagnostic-reset]')
      if (!reset) return
      const section = reset.closest('[data-physics-diagnostic]')
      const { physicsDiagnostic: chapterId, stage } = section.dataset
      const saved = read()
      for (const item of physicsDiagnostics[chapterId]) if (saved[item.id]) {
        // Keep the earlier answer as history so a retry never erases the first attempt.
        saved[item.id] = { ...saved[item.id], history: [...(saved[item.id].history ?? []), { stage, ...saved[item.id][stage] }] }
        delete saved[item.id][stage]
      }
      save(saved)
      section.outerHTML = markup({ id: chapterId }, stage)
    })
  }

  return { markup, attach, exportData: read }
}
