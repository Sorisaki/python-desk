// The Review page (#review): one due lesson at a time, asked through one of its own checkpoint or quiz
// questions, with the answer and the way back to the lesson straight after. It writes only the review log.
import { contentKey, lessonLink } from './course.mjs'
import { createLearnStore, evaluateItem, hasAnswer } from './learn-model.mjs'
import { evidenceFor } from './evidence.mjs'
import { createReviewLog, optionOrder, reviewPlan } from './review-session.mjs'

export function createReviewUI({ main, escape, prose = escape, heading, status, storage, prefix, course, events, locked, rerender, courseName, track, courseId }) {
  const store = createLearnStore(storage, prefix)
  const log = createReviewLog(storage, prefix)
  const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  let answer = ''
  let shown
  let feedback
  let done = 0
  let checking = false

  const code = value => `<pre class="code"><code>${escape(value)}</code></pre>`
  // Today, Practice and the Review page all ask for the schedule while one page renders. Replaying is cheap,
  // but parsing every log for each question is not, so the schedule is kept until a log or the minute changes.
  const sources = ['learn.checkpoints', 'learn.results', 'events', 'learn.reviews'].map(suffix => prefix + suffix)
  let cached
  function plan(now = Date.now()) {
    const raw = sources.map(key => storage.getItem(key))
    if (cached && cached.raw.every((value, index) => value === raw[index]) && Math.abs(cached.now - now) < 6e4) return cached.plan
    const reviews = log.entries()
    const evidence = evidenceFor({ course: courseId, track, events: events(), checkpoints: store.checkpoints(), quizResults: store.results(), reviews })
    cached = { raw, now, plan: reviewPlan({ course, evidence, reviews, now }) }
    return cached.plan
  }
  const lessonFor = objective => course.objectiveFor(objective)
  const lessonAnchor = (objective, label) => {
    const entry = lessonFor(objective)
    return entry ? `<a href="${escape(lessonLink(entry.chapter, entry.block))}">${escape(label ?? entry.block.objective)}</a>` : ''
  }

  function editor(item) {
    if (item.kind === 'choice') {
      const order = optionOrder(item, String(log.entries().length))
      return `<fieldset class="learn-options"><legend class="visually-hidden">Choose one answer</legend>
        ${order.map(index => `<label><input type="radio" name="review-choice" data-review-answer value="${index}"
          ${String(index) === answer ? 'checked' : ''}> <span>${prose(item.options[index])}</span></label>`).join('')}</fieldset>`
    }
    return `<label class="field-label" for="review-answer">${item.format === 'number' ? 'Your answer, as a number without units' : 'Your answer'}</label>
      <input type="text" id="review-answer" data-review-answer autocomplete="off" maxlength="500" value="${escape(answer)}">`
  }

  function feedbackMarkup(current) {
    const { item, entry, grade } = feedback
    const solution = item.kind === 'choice' ? item.options[item.correct] : item.solution
    const given = item.kind === 'choice' ? item.options[Number(entry.answer)] : entry.answer
    return `<section class="card review-sheet" aria-labelledby="review-result">
      <h2 id="review-result" tabindex="-1">${grade.ok ? 'Recalled' : 'Not this time'}</h2>
      <p class="muted">${escape(lessonFor(item.objective)?.block.objective ?? item.objective)}</p>
      <p class="task-copy">${prose(item.prompt)}</p>${item.snippet ? code(item.snippet) : ''}
      <p>Your answer · <strong>${item.kind === 'choice' ? prose(given) : escape(given)}</strong></p>
      ${grade.ok ? '' : `<p>Answer · <strong>${prose(solution)}</strong></p>`}
      ${grade.detail ? `<p>${prose(grade.detail)}</p>` : ''}
      <p>${prose(item.explanation ?? '')}</p>
      <p class="small muted">${grade.ok ? 'This lesson’s next review moves further out.' :
        'This lesson comes back sooner. Rereading it now helps before the next try.'}</p>
      <div class="actions">${current ? '<button type="button" class="primary" data-review-action="next">Next question</button>' :
        '<a class="button primary" href="#today">Back to dashboard</a>'}
        ${grade.ok ? '' : lessonAnchor(item.objective, 'Reread the lesson')}</div>
    </section>`
  }

  function render() {
    const now = Date.now()
    const { due, queue, next } = plan(now)
    const current = queue[0]
    const intro = heading('Review', courseName() + ' · spaced review')
    const nextLine = next ? `<p>Next review · ${lessonAnchor(next.objective)} ·
      <time datetime="${new Date(next.due).toISOString()}">${escape(dateTime.format(next.due))}</time></p>` : ''
    if (feedback) {
      main.innerHTML = intro + `<div class="lesson-content stack">${feedbackMarkup(current)}
        ${current ? '' : `<section class="card"><h2>Review finished</h2><p>${done} ${done === 1 ? 'question' : 'questions'} answered. Nothing else is due.</p>${nextLine}</section>`}</div>`
      return
    }
    if (!current) {
      shown = undefined
      main.innerHTML = intro + `<div class="lesson-content stack"><section class="card review-sheet">
        <h2 id="review-empty" tabindex="-1">Nothing is due for review</h2>
        ${done ? `<p>${done} ${done === 1 ? 'question' : 'questions'} answered this visit.</p>` : ''}
        ${nextLine || '<p>Lessons join the review schedule once you answer their checkpoint.</p>'}
        <p class="small muted">Each lesson comes back when you are predicted to recall it nine times in ten. Passing pushes the next review further out; a miss brings it back sooner.</p>
        </section></div>`
      return
    }
    if (shown !== contentKey(current.item) + '|' + current.state.objective) {
      shown = contentKey(current.item) + '|' + current.state.objective
      answer = ''
    }
    const { item, state } = current
    const sinceDays = Math.max(1, Math.round((now - state.last) / 864e5))
    main.innerHTML = intro + `<div class="lesson-content stack">
      <form class="card review-sheet" id="review-form" aria-labelledby="review-question" novalidate>
        <div class="quiz-position"><strong>${due} ${due === 1 ? 'lesson' : 'lessons'} due</strong>
          ${done ? `<span class="muted">${done} answered this visit</span>` : ''}</div>
        <p class="muted">${escape(lessonFor(item.objective)?.block.objective ?? item.objective)} · last answered ${sinceDays} ${sinceDays === 1 ? 'day' : 'days'} ago</p>
        <h2 id="review-question" tabindex="-1">${prose(item.prompt)}</h2>
        ${item.snippet ? `<div class="spaced">${code(item.snippet)}</div>` : ''}
        <div class="spaced">${editor(item)}</div>
        <p id="review-message" class="hint-box" hidden></p>
        <div class="actions"><button type="submit" class="primary">Check</button></div>
        <p class="small muted">Answer from memory. Reviews are kept apart from Practice evidence and quiz scores.</p>
      </form></div>`
  }

  async function check(form) {
    const current = plan().queue[0]
    if (!current || shown !== contentKey(current.item) + '|' + current.state.objective) return rerender('h1')
    const { item } = current
    if (!hasAnswer(item, answer)) {
      const message = form.querySelector('#review-message')
      message.textContent = item.kind === 'choice' ? 'Choose an answer first.' :
        item.format === 'number' ? 'Enter one number, without units or working.' : 'Enter your answer first.'
      message.hidden = false
      return message.focus?.()
    }
    if (checking) return
    checking = true
    let entry
    let grade
    try {
      grade = await evaluateItem(item, answer, () => ({ infrastructure: 'Code is not reviewed here.' }))
      if (typeof grade.ok !== 'boolean') return status(grade.infrastructure ?? 'This question cannot be checked here.')
      const given = answer
      // Another tab may have answered this question while this one waited, so check it is still due first.
      entry = await locked(() => {
        const still = plan().queue[0]
        if (!still || contentKey(still.item) + '|' + still.state.objective !== shown) return null
        return log.add(item, given, grade)
      })
    } finally {
      checking = false
    }
    if (!entry) {
      status('This question was already answered in another tab.')
      return rerender('h1')
    }
    feedback = { item, entry, grade }
    done += 1
    status(grade.ok ? 'Recalled.' : 'Not recalled. The answer is shown.')
    rerender('#review-result')
  }

  main.addEventListener('input', ({ target }) => {
    if (target.matches?.('[data-review-answer]')) answer = target.value
  })
  main.addEventListener('change', ({ target }) => {
    if (target.matches?.('[data-review-answer]')) answer = target.value
  })
  main.addEventListener('submit', event => {
    if (event.target.id !== 'review-form') return
    event.preventDefault()
    check(event.target)
  })
  main.addEventListener('click', event => {
    if (event.target.closest('[data-review-action="next"]')) {
      feedback = undefined
      rerender('#review-question')
    }
  })

  return {
    render,
    // Leaving the page drops the shown answer, so a return starts on the current due question.
    leave() { feedback = undefined },
    summary: (now = Date.now()) => {
      const { due, next } = plan(now)
      return { due, next }
    },
    // Per-objective memory state, for Practice's review pick and the constellation.
    states: (now = Date.now()) => plan(now).states,
    exportData: () => log.entries()
  }
}
