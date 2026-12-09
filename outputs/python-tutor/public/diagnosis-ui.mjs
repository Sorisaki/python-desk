// The diagnosing tutor's screen parts: the panel on Today and Progress, probe
// questions, and the "That's not it" button.
//
// It reads the shared evidence stream (evidence.mjs) and the rule in
// diagnose.mjs. Probe answers are saved as ordinary Learn checkpoint records,
// so they flow back into the same stream. The only new storage is the
// append-only dismissal list at <prefix>learn.diagnosis-feedback: entries are
// { misconception, at } and never touch grades. Reset local data clears it
// with the rest of the course prefix, and Export includes it.
import { diagnose, explainMisses, routeFor } from './diagnose.mjs'
import { buildIndex, buildRegistry, diagnosticItems, probeSets } from './misconceptions.mjs'
import { evidenceFor, readDiagnostics } from './evidence.mjs'
import { evaluateItem } from './learn-model.mjs'
import { contentKey, lessonLink } from './course.mjs'
import { inline } from './lesson-notes.mjs'

export const FEEDBACK_KEY = 'learn.diagnosis-feedback'
const coursePrefixes = { python: 'py.', cpp: 'cpp.', c: 'c.', math: 'math.', physics: 'phys.' }

export function createDiagnosisUI({
  main, escape, tracks, course: courseId, learnStore, storage, prefix, locked, history, rerender, status, now = () => Date.now()
}) {
  const track = tracks[courseId]
  const idPrefix = coursePrefixes[courseId]
  const index = buildIndex(tracks)
  const registry = buildRegistry(index)
  const items = new Map(diagnosticItems(tracks).map(item => [contentKey(item), item]))
  const probes = (probeSets[courseId] ?? [])
  const enabled = Object.keys(registry).some(id => id.startsWith(idPrefix))
  let feedback = null

  const dismissals = () => JSON.parse(storage.getItem(prefix + FEEDBACK_KEY) ?? 'null') ?? []
  const evidence = () => evidenceFor({ course: courseId, track, events: history(), checkpoints: learnStore.checkpoints(), quizResults: learnStore.results(), diagnostics: readDiagnostics(storage, courseId) })
  const answered = probe => learnStore.checkpoints().some(event => event.item === contentKey(probe) && event.action === 'response')
  const nextProbe = id => probes.find(probe => Object.values(probe.misconceptions).includes(id) && !answered(probe))

  function rows() {
    if (!enabled) return []
    return diagnose(evidence(), { index, registry, dismissals: dismissals() })
      .filter(row => row.misconception.startsWith(idPrefix))
  }

  function place(blockId) {
    const found = track.course.objectiveFor(blockId)
    if (!found) return null
    // Blocks carry no titles of their own; name them by chapter and position.
    const part = found.chapter.blocks.indexOf(found.block) + 1
    return { title: `${found.chapter.title}, part ${part}`, url: lessonLink(found.chapter, found.block) }
  }

  function chosen(hit) {
    const item = items.get(hit.item)
    if (!item) return escape(String(hit.response))
    const text = item.kind === 'choice' ? item.options[Number(hit.response)] : hit.response
    return escape(String(text))
  }

  function evidenceList(row) {
    return `<ul class="diagnosis-evidence">${row.hits.map(hit => {
      const where = place(hit.objective ?? items.get(hit.item)?.objective)
      const verb = items.get(hit.item)?.mutant ? 'your code gave' : 'you chose'
      return `<li>${where ? escape(where.title) : 'A check'} · ${verb} <q>${chosen(hit)}</q></li>`
    }).join('')}</ul>`
  }

  function probeForm(probe, legend) {
    const key = contentKey(probe)
    return `<form class="diagnosis-probe" data-probe="${escape(key)}">
      <fieldset><legend>${escape(legend)}</legend>
        <p>${inline(probe.prompt)}</p>
        ${probe.snippet ? `<pre class="code"><code>${escape(probe.snippet)}</code></pre>` : ''}
        ${probe.options.map((option, n) => `<label><input type="radio" name="answer" value="${n}" required> ${escape(option)}</label>`).join('')}
      </fieldset>
      <div class="actions"><button class="primary" type="submit">Check answer</button></div>
    </form>`
  }

  function feedbackNote() {
    if (!feedback) return ''
    const note = `<div class="diagnosis-feedback hint-box" role="status" tabindex="-1" id="diagnosis-feedback">
      <strong>${feedback.ok ? 'Correct.' : 'Not quite.'}</strong> ${feedback.detail ? inline(feedback.detail) + ' ' : ''}${inline(feedback.explanation)}</div>`
    feedback = null
    return note
  }

  // `here` is the lesson block the card is shown in; a Revisit link to that same block would go nowhere.
  function namedCard(row, here) {
    const entry = registry[row.misconception]
    const route = routeFor(row, evidence())
    const target = route === here ? null : place(route)
    const probe = nextProbe(row.misconception)
    const gap = row.kind === 'gap'
    return `<article class="diagnosis-card" aria-labelledby="diagnosis-${escape(row.misconception)}">
      <h3 id="diagnosis-${escape(row.misconception)}">${gap ? 'An earlier idea needs another look' : 'Your answers fit a common idea'}</h3>
      <p class="diagnosis-belief">${inline(entry.belief)}</p>
      <p><strong>What actually happens:</strong> ${inline(entry.model)}</p>
      <details><summary>The ${row.hits.length} answers behind this</summary>${evidenceList(row)}</details>
      ${probe ? probeForm(probe, 'Predict before you look') : ''}
      <div class="actions spaced">
        ${target ? `<a class="button" href="${escape(target.url)}">Revisit: ${escape(target.title)}</a>` : ''}
        <button type="button" class="quiet" data-action="diagnosis-dismiss" data-id="${escape(row.misconception)}">That’s not it</button>
      </div>
    </article>`
  }

  // Today shows named beliefs and, for a first suspicion, one unlabelled probe.
  // Progress adds the cleared list. Nothing renders when there is nothing to say.
  function panel(where = 'today') {
    const all = rows()
    const named = all.filter(row => row.status === 'named')
    const suspected = where === 'today' && !named.length ?
      all.filter(row => row.status === 'suspected' && nextProbe(row.misconception)).slice(0, 1) : []
    const cleared = where === 'progress' ? all.filter(row => row.status === 'cleared') : []
    const note = feedbackNote()
    if (!named.length && !suspected.length && !cleared.length && !note) return ''
    return `<section class="card diagnosis-panel" aria-labelledby="diagnosis-title">
      <h2 id="diagnosis-title">${named.length ? 'A pattern in your answers' : 'A quick check'}</h2>
      ${note}
      ${named.length ? `<p class="small muted">This appears only after several first answers, on different questions, point the same way. It is a likely explanation, not a verdict.</p>` : ''}
      ${named.map(namedCard).join('')}
      ${suspected.map(row => probeForm(nextProbe(row.misconception), 'One more question on this idea')).join('')}
      ${cleared.length ? `<h3>Cleared</h3><ul class="diagnosis-cleared">${cleared.map(row =>
        `<li>${inline(registry[row.misconception].belief)} <span class="evidence-meta">cleared ${escape(new Date(row.clearedAt).toLocaleDateString())}</span></li>`).join('')}</ul>` : ''}
    </section>`
  }

  // The same named card inside the lesson block it concerns: the block that confronts the belief, or one
  // where an answer fitting it was given. Only named beliefs show here; a suspicion stays on Today.
  function lessonPanel(blockId) {
    if (!enabled || !blockId) return ''
    const proof = evidence()
    const named = rows().filter(row => row.status === 'named' &&
      (routeFor(row, proof) === blockId || row.confront === blockId || row.hits.some(hit => (hit.objective ?? items.get(hit.item)?.objective) === blockId)))
    const note = feedbackNote()
    if (!named.length && !note) return ''
    return `<section class="diagnosis-panel diagnosis-in-lesson" aria-labelledby="diagnosis-lesson-title">
      <h3 id="diagnosis-lesson-title">A pattern in your answers, about this lesson</h3>
      ${note}
      <p class="small muted">Several first answers on different questions point the same way. It is a likely explanation, not a verdict.</p>
      ${named.map(row => namedCard(row, blockId)).join('')}
    </section>`
  }

  // Exam report: which tagged belief each missed answer fits. Only text, never a verdict from one miss.
  function explain(misses) {
    if (!enabled) return []
    return explainMisses(misses, { index, rows: rows() })
      .filter(entry => entry.misconception?.startsWith(idPrefix))
      .map(entry => ({ ...entry, belief: registry[entry.misconception].belief.replace(/[`*]/g, '') }))
  }

  async function answer(form) {
    const item = items.get(form.dataset.probe)
    const value = new FormData(form).get('answer')
    if (!item || value === null) return
    const grade = await evaluateItem(item, String(value))
    await locked(async () => {
      learnStore.saveCheckpoint(item, String(value))
      learnStore.checkpoint(item, 'response', grade)
    })
    feedback = { ok: grade.ok, detail: grade.detail, explanation: item.explanation }
    rerender('#diagnosis-feedback')
    status(grade.ok ? 'Correct.' : 'Not quite. The explanation is shown.')
  }

  async function dismiss(id) {
    await locked(async () => {
      storage.setItem(prefix + FEEDBACK_KEY, JSON.stringify([...dismissals(), { misconception: id, at: new Date(now()).toISOString() }]))
    })
    rerender('h1')
    status('Hidden. Only answers you give from now on can bring it back.')
  }

  main.addEventListener('submit', event => {
    if (!event.target.matches?.('form.diagnosis-probe')) return
    event.preventDefault()
    answer(event.target)
  })
  main.addEventListener('click', event => {
    const control = event.target.closest?.('[data-action="diagnosis-dismiss"]')
    if (control) dismiss(control.dataset.id)
  })

  return { panel, lessonPanel, rows, explain, enabled, exportData: () => dismissals() }
}
