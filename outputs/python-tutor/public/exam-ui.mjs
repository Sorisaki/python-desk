// Exam mode and the mastery panel. Routes: #exam (readiness and history), #exam/<paper id> (a paper, or its
// report once every item is graded). A paper is rebuilt from its id, and answers in progress live in
// sessionStorage for this tab, so exams add no localStorage key. Grades go through recordGrade with the
// session 'exam:<paper id>' and are ordinary Practice evidence.
import { recordGrade, isGradeResult } from './model.mjs'
import { gradeAnswer, taskKey } from './bank.mjs'
import { evidenceFor } from './evidence.mjs'
import { MASTERY, buildExam, examHistory, parsePaperId, readiness } from './mastery.mjs'

const lengths = [8, 12, 16]

export function createExamUI({
  main, heading, escape, prose = escape, status, runner, track, course: courseId, language, codeLanguage,
  locked, history, writeLog, epoch, learnStore, eligible = () => true, review = () => null, explain = () => [],
  storage = globalThis.sessionStorage, now = () => Date.now()
}) {
  const { bank, skills } = track
  const items = () => bank.filter(eligible)
  const evidence = () => evidenceFor({ course: courseId, track, events: history(), checkpoints: learnStore.checkpoints(), quizResults: learnStore.results() })
  const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
  const answersKey = id => 'python-desk.exam.' + courseId + '.' + id
  const answers = id => JSON.parse(storage?.getItem(answersKey(id)) ?? '{}')
  const saveAnswer = (id, key, field, value) => {
    const all = answers(id)
    all[key] = { ...all[key], [field]: value }
    storage?.setItem(answersKey(id), JSON.stringify(all))
  }
  let timer
  let grading
  let confirmUnanswered = false

  const skillTitle = id => skills.find(skill => skill.id === id)?.title ?? id

  function readinessPanel({ compact = false, link = true } = {}) {
    const report = readiness(evidence(), { now: now(), items: items(), skills, review: review(), config: MASTERY })
    const rows = report.skills.map(row => `<tr>
        <th scope="row">${escape(row.title)}</th>
        <td><span class="mastery-status" data-status="${row.status}">${escape(row.label)}</span></td>
        <td>${row.items} of ${row.required}</td>
        <td>${row.attempts ? `${row.passes} of ${row.attempts}` : '—'}</td>
        <td>${row.spaced ? 'Yes' : 'Not yet'}</td>
        <td>${row.transfer.needed ? row.transfer.passed ? 'Passed' : 'Not yet' : 'None set'}</td>
        <td class="small">${escape(row.missing.join('; ') || 'Nothing more needed')}</td>
      </tr>`).join('')
    return `<section class="card mastery-panel" aria-labelledby="mastery-title">
      <h2 id="mastery-title">Mastery and readiness</h2>
      <p class="mastery-summary"><strong>${escape(report.summary)}</strong>
        ${report.lastExam ? ` Last exam ${report.lastExam.percent}% on ${escape(dateTime.format(report.lastExam.at))}.` : ' No exam taken yet.'}</p>
      <details><summary>${compact ? 'How mastery is measured' : 'Skill breakdown and requirements'}</summary>
      <p class="small muted">A skill is mastered after unaided first-try passes on ${MASTERY.minItems} different checks (fewer where a skill has fewer),
        at least ${Math.round(100 * MASTERY.passShare)}% of attempts passed, passes in sessions at least a day apart, and a transfer problem passed where one exists.</p>
      ${compact ? '' : `<div class="table-scroll"><table class="mastery-table">
        <thead><tr><th scope="col">Skill</th><th scope="col">Status</th><th scope="col">Checks</th><th scope="col">Passes</th>
          <th scope="col">Spaced</th><th scope="col">Transfer</th><th scope="col">Still needed</th></tr></thead>
        <tbody>${rows}</tbody></table></div>`}
      </details>
      ${link ? '<div class="actions spaced"><a class="button primary" href="#exam">Mastery and exams</a></div>' : ''}
    </section>`
  }

  function renderHome() {
    const report = readiness(evidence(), { now: now(), items: items(), skills, review: review() })
    const preview = buildExam(history(), evidence(), { seed: 1, startedAt: now(), items: items(), skills, length: 1000 })
    main.innerHTML = heading('Mastery and exams', language) + readinessPanel({ link: false }) + `
      <section class="card exam-start" aria-labelledby="exam-start-title">
        <h2 id="exam-start-title">Take a mixed exam</h2>
        <p>An exam mixes skills, leads with your weakest ones, and gives no hints or solutions until you submit.
          New items count as normal evidence. When those run out, items you last saw at least ${MASTERY.coldDays} days ago fill the paper as memory checks.
          Delayed review items stay with spaced review and are never used here.</p>
        <p class="small muted">${preview.length ? `Up to ${preview.fresh} new and ${preview.cold} rested items are available now.` : escape(preview.note)}</p>
        <form id="exam-form" class="actions spaced">
          <label>Items <select name="length">${lengths.map(value => `<option${value === MASTERY.examLength ? ' selected' : ''}>${value}</option>`).join('')}</select></label>
          <button class="primary" type="submit"${preview.length ? '' : ' disabled'}>Start exam</button>
        </form>
      </section>
      <section class="card" aria-labelledby="exam-history-title"><h2 id="exam-history-title">Past exams</h2>
        ${report.exams.length ? `<ul class="evidence">${report.exams.map(exam => `<li><a href="#exam/${escape(exam.id + '-' + exam.expected)}">${escape(dateTime.format(exam.at))}</a>
          <span class="evidence-meta">${exam.complete ? `${exam.passed} of ${exam.total} · ${exam.percent}% · ${exam.passedPaper ? 'passed' : 'below ' + Math.round(100 * MASTERY.examPass) + '%'}` :
            `unfinished · ${exam.total} of ${exam.expected} graded · open it to finish`}</span></li>`).join('')}</ul>` :
          '<p class="muted">No exams yet.</p>'}
      </section>`
    main.querySelector('#exam-form').addEventListener('submit', event => {
      event.preventDefault()
      const length = Number(new FormData(event.target).get('length')) || MASTERY.examLength
      const seed = crypto.getRandomValues(new Uint32Array(1))[0]
      location.hash = '#exam/' + seed + '-' + now() + '-' + length
    })
  }

  // Paper ids carry the requested length as a third part: <seed>-<startedAt>-<length>. The paper is built once
  // and kept in this tab, so later changes (new lessons, readiness) cannot reshuffle it. Another tab rebuilds
  // it from the seed and the events before it started, which gives the same paper unless the course changed.
  const paperKey = key => answersKey(key) + '.paper'
  function paperFor(key) {
    const [seed, startedAt, length] = (key ?? '').split('-')
    const parsed = parsePaperId(seed + '-' + startedAt)
    if (!parsed) return null
    const kept = JSON.parse(storage?.getItem(paperKey(key)) ?? 'null')
    if (kept) {
      const entries = kept.entries.map(({ key: itemKey, cold }) => ({ task: bank.find(task => taskKey(task) === itemKey), cold })).filter(entry => entry.task)
      const fresh = entries.filter(entry => !entry.cold).length
      return { ...kept, key, entries, tasks: entries.map(entry => entry.task), length: entries.length, fresh, cold: entries.length - fresh,
        skills: [...new Set(entries.map(entry => entry.task.skill))] }
    }
    const paper = buildExam(history(), evidence(), {
      seed: parsed.seed, startedAt: parsed.startedAt, items: items(), skills,
      length: Number.isInteger(Number(length)) && Number(length) > 0 && Number(length) <= 50 ? Number(length) : MASTERY.examLength
    })
    if (paper.length && !history().some(event => event.session === paper.session)) {
      storage?.setItem(paperKey(key), JSON.stringify({ ...paper, entries: paper.entries.map(entry => ({ key: taskKey(entry.task), cold: entry.cold })), tasks: undefined }))
    }
    return { ...paper, key }
  }

  const gradedIn = (paper, events = history()) => new Map(events
    .filter(event => event.type === 'grade' && event.session === paper.session)
    .map(event => [event.exercise + '@' + event.version + '@' + event.variant, event]))

  function itemMarkup(entry, index, saved) {
    const { task } = entry
    const key = taskKey(task)
    const answer = saved[key] ?? {}
    const written = Boolean(task.physicsWritten)
    const id = 'exam-' + index
    return `<li class="card exam-item" data-key="${escape(key)}">
      <h2 class="exam-item-title">Item ${index + 1} · ${escape(task.title)}</h2>
      <p class="small muted">${escape(skillTitle(task.skill))}${entry.cold ? ' · rested item, a memory check' : ''}</p>
      <p class="task-copy">${prose(task.prompt)}</p>
      ${task.source ? `<pre class="code"><code>${escape(task.source)}</code></pre>` : ''}
      ${task.execution?.input ? `<pre class="code"><code>${escape(task.execution.input)}</code></pre>` : ''}
      ${written ? '' : `<label class="field-label" for="${id}-code">${escape(codeLanguage)} code</label>
        <textarea id="${id}-code" data-field="code" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" maxlength="16000">${escape(answer.code ?? task.starter ?? '')}</textarea>`}
      ${written || task.accepted ? `<label class="field-label" for="${id}-answer">Your answer</label>
        <input type="text" id="${id}-answer" data-field="answer" autocomplete="off" maxlength="500" value="${escape(answer.answer ?? '')}">` : ''}
    </li>`
  }

  const answered = (task, answer = {}) => task.physicsWritten || task.accepted ? Boolean(answer.answer?.trim()) :
    Boolean(answer.code?.trim()) && answer.code.trim() !== (task.starter ?? '').trim()

  function renderPaper(paper) {
    const saved = answers(paper.key)
    const missing = paper.tasks.filter(task => !answered(task, saved[taskKey(task)])).length
    main.innerHTML = heading('Exam in progress', `${language} · ${paper.length} items · about ${paper.minutes} minutes`) + `
      <section class="card exam-head" aria-label="Exam details">
        <p>${paper.fresh} new item${paper.fresh === 1 ? '' : 's'}${paper.cold ? ` and ${paper.cold} rested item${paper.cold === 1 ? '' : 's'}` : ''}, mixed across ${paper.skills.length} skill${paper.skills.length === 1 ? '' : 's'}.
          Work from memory: no hints, notes or solutions. The time is a guide and never cuts you off. Answers are kept in this tab until you submit.</p>
        ${paper.note ? `<p class="small">${escape(paper.note)}</p>` : ''}
        <p class="exam-clock" aria-live="off">Elapsed <span id="exam-elapsed">0 min</span> of about ${paper.minutes} min</p>
      </section>
      <ol class="exam-items">${paper.entries.map((entry, index) => itemMarkup(entry, index, saved)).join('')}</ol>
      <section class="card exam-submit" aria-label="Submit">
        <p id="exam-message" role="status">${confirmUnanswered && missing ? `${missing} item${missing === 1 ? ' is' : 's are'} unanswered and will count as missed. Submit again to confirm.` : ''}</p>
        <div class="actions"><button type="button" class="primary" data-exam="submit">${confirmUnanswered && missing ? 'Submit anyway' : 'Submit paper'}</button>
          <a href="#exam">Leave for now</a></div>
      </section>`
    const tick = () => {
      const node = main.querySelector('#exam-elapsed')
      if (!node) return clearInterval(timer)
      node.textContent = Math.max(0, Math.floor((now() - paper.startedAt) / 60000)) + ' min'
    }
    clearInterval(timer)
    tick()
    timer = setInterval(tick, 15000)
    main.querySelectorAll('.exam-item').forEach(item => item.addEventListener('input', event => {
      const field = event.target.dataset.field
      if (field) saveAnswer(paper.key, item.dataset.key, field, event.target.value)
      confirmUnanswered = false
    }))
    main.querySelector('[data-exam="submit"]').addEventListener('click', () => submit(paper))
  }

  async function gradeTask(task, answer = {}) {
    if (!answered(task, answer)) return { results: [{ ok: false, label: 'Unanswered', category: 'unanswered' }] }
    if (task.physicsWritten || task.accepted) return gradeAnswer(task, answer.answer)
    const result = await runner.execute(answer.code, task.tests, task.execution)
    if (result.infrastructure) return { infrastructure: result.infrastructure }
    const feedback = result.error ? { results: [{ ok: false, label: codeLanguage + ' code', category: result.category, error: result.error }] } : result
    return isGradeResult(feedback) ? feedback : { infrastructure: 'The runner returned an incomplete grade.' }
  }

  async function submit(paper) {
    if (grading) return
    const saved = answers(paper.key)
    const missing = paper.tasks.filter(task => !answered(task, saved[taskKey(task)])).length
    if (missing && !confirmUnanswered) {
      confirmUnanswered = true
      return renderPaper(paper)
    }
    confirmUnanswered = false
    const started = epoch()
    grading = paper.key
    const message = main.querySelector('#exam-message')
    const button = main.querySelector('[data-exam="submit"]')
    if (button) button.disabled = true
    try {
      for (const [index, task] of paper.tasks.entries()) {
        if (gradedIn(paper).has(taskKey(task))) continue
        const closed = () => {
          if (message) message.textContent = `Item ${index + 1} can no longer be graded because its prerequisite evidence changed. The paper stays unfinished and does not count.`
          if (button) button.disabled = false
        }
        if (!eligible(task)) return closed()
        if (message) message.textContent = `Checking item ${index + 1} of ${paper.length}…`
        const feedback = await gradeTask(task, saved[taskKey(task)])
        if (feedback.infrastructure) {
          if (message) message.textContent = `${feedback.infrastructure} Item ${index + 1} was not graded. Your answers are kept; submit again to finish.`
          if (button) button.disabled = false
          return
        }
        let reset = false
        let ineligible = false
        await locked(() => {
          if (epoch() !== started) { reset = true; return }
          // Same gate as Practice: a Maths application whose readiness lapsed mid-paper is not recorded.
          if (!eligible(task)) { ineligible = true; return }
          writeLog(recordGrade(history(), task, paper.session, 'exam/' + paper.id + '/' + taskKey(task), feedback, new Date(now())))
        })
        if (reset) return status('Progress was reset while grading. The exam was not recorded.')
        if (ineligible) return closed()
      }
      storage?.removeItem(answersKey(paper.key))
      storage?.removeItem(paperKey(paper.key))
      status('Exam graded.')
      // The learner may have moved on while a slow paper was graded; only redraw the paper they are still on.
      if (location.hash === '#exam/' + paper.key) {
        render(paper.key)
        main.querySelector('h1')?.focus()
      }
    } finally {
      grading = undefined
    }
  }

  // A single wrong answer is never a diagnosis: say what the answer fits and how far the pattern has got.
  function fitNote(fit) {
    if (!fit) return ''
    const lead = fit.status === 'named' ? 'Your recent answers point to this idea' :
      fit.status === 'cleared' ? 'This answer fits an idea you had cleared' : 'This one answer fits an idea, not yet a pattern'
    return `<p class="small muted exam-fit">${lead}: ${escape(fit.belief)}</p>`
  }

  function renderReport(paper) {
    const exam = examHistory(evidence()).find(entry => entry.session === paper.session)
    const report = readiness(evidence(), { now: now(), items: items(), skills, review: review() })
    const byKey = new Map(bank.map(task => [taskKey(task), task]))
    const fits = new Map(explain(exam.misses).filter(entry => entry.misconception).map(entry => [entry.item, entry]))
    main.innerHTML = heading('Exam report', `${language} · ${dateTime.format(exam.at)}`) + `
      <section class="card exam-score" aria-labelledby="exam-score-title">
        <h2 id="exam-score-title">${exam.passed} of ${exam.total} · ${exam.percent}%</h2>
        <p><strong>${exam.passedPaper ? 'Passed.' : `Below the ${Math.round(100 * MASTERY.examPass)}% pass mark.`}</strong>
          On ${exam.total} items, a score like this fits a true level anywhere from about ${exam.low}% to ${exam.high}% (90% interval), so one paper is a check, not a verdict.
          Readiness also needs the per-skill evidence below.</p>
        <div class="table-scroll"><table class="mastery-table"><thead><tr><th scope="col">Skill</th><th scope="col">On this paper</th></tr></thead>
          <tbody>${Object.entries(exam.bySkill).map(([skill, row]) => `<tr><th scope="row">${escape(skillTitle(skill))}</th><td>${row.passed} of ${row.total}</td></tr>`).join('')}</tbody></table></div>
      </section>
      ${exam.misses.length ? `<section class="card" aria-labelledby="exam-misses-title"><h2 id="exam-misses-title">Missed items</h2>
        <p class="small muted">Open an item in Practice to see feedback, hints and the worked solution. Its grade is already saved, so new submissions there count as retries.</p>
        <ul class="evidence">${exam.misses.map(row => {
          const task = byKey.get(row.item)
          return task ? `<li><a href="#practice/${escape(taskKey(task))}">${escape(task.title)}</a><span class="evidence-meta">${escape(skillTitle(task.skill))}${row.category && row.category !== 'unanswered' ? ' · ' + escape(row.category) : row.category === 'unanswered' ? ' · unanswered' : ''}</span>${fitNote(fits.get(row.item))}</li>` : ''
        }).join('')}</ul></section>` : ''}
      <section class="card"><h2>Readiness now</h2><p>${escape(report.summary)}</p><div class="actions"><a class="button" href="#exam">Back to mastery and exams</a></div></section>`
  }

  function render(key) {
    clearInterval(timer)
    if (!key) return renderHome()
    const paper = paperFor(key)
    const graded = paper ? gradedIn(paper) : new Map()
    if (paper && paper.length && paper.tasks.every(task => graded.has(taskKey(task)))) return renderReport(paper)
    if (!paper || !paper.length) {
      main.innerHTML = heading('Exam not found', language) + `<section class="card"><p>This exam address is not valid on this browser.</p><p><a href="#exam">Back to mastery and exams</a></p></section>`
      return
    }
    renderPaper(paper)
  }

  return { render, readinessPanel, busy: () => Boolean(grading) }
}
