import { contentKey, lessonLink } from './course.mjs'
import { pythonLiteral } from './python-study.mjs'
import { projectCall, projectPlans, projectURL } from './python-projects.mjs'

export function createProjectUI({ main, heading, breadcrumbs, escape, runner, runLabel, storage, prefix, course }) {
  const base = prefix + 'project.'
  const get = id => JSON.parse(storage.getItem(base + id) ?? 'null')
  const exportData = () => Object.fromEntries(Object.keys(projectPlans)
    .map(id => [id, get(id)]).filter(([, value]) => value !== null))
  function resume() {
    const [id] = Object.entries(exportData()).filter(([, draft]) => draft.editedAt)
      .sort(([,a], [,b]) => b.editedAt - a.editedAt)[0] ?? []
    return id ? { url: projectURL(id), title: projectPlans[id].title } : null
  }
  let current
  function cancel() {
    if (!current) return
    current = undefined
    runner.cancel()
  }
  function render(id) {
    const plan = Object.hasOwn(projectPlans, id) && projectPlans[id]
    const unit = plan && course.units.find(item => item.id === plan.unit)
    if (!unit) {
      main.innerHTML = heading('Project unavailable') + '<p><a href="#learn">Back to the course book</a></p>'
      return
    }
    const lesson = course.objectiveFor(plan.objective)
    const back = '#learn/' + contentKey(unit) + '/project'
    const draft = {
      code: plan.starter, scenario: '0', custom: JSON.stringify(plan.cases[0][1], null, 2), notes: '',
      ...get(id)
    }
    function save(edited) {
      if (edited) draft.editedAt = Date.now()
      storage.setItem(base + id, JSON.stringify(draft))
    }
    main.innerHTML = heading(plan.title, 'Python project workspace', breadcrumbs([
      ['Course book', '#learn'], [unit.title, back], ['Project']
    ])) + `
      <div class="project-layout">
        <aside class="card project-brief" aria-label="Project brief">
          <h2>Build this</h2><p>${escape(plan.contract)}</p>
          ${plan.rules ? '<ol>' + plan.rules.map(rule => '<li>' + escape(rule) + '</li>').join('') + '</ol>' : ''}
          <pre class="code"><code>${escape(plan.signature)}</code></pre>
          <h3>Plan your approach</h3><p>${escape(plan.steps)}</p>
          <div class="project-references">
            <a href="${lessonLink(lesson.chapter, lesson.block)}/project~${id}">Review · ${escape(lesson.block.objective)}</a>
            ${plan.onward ? '<a href="' + escape(plan.onward[0] + '/project~' + id) + '">' + escape(plan.onward[1]) + '</a>' : ''}
          </div>
          ${plan.hints?.map((hint, index) => `<details class="study-disclosure"><summary>Hint ${index + 1}</summary><p>${escape(hint)}</p></details>`).join('') ?? ''}
          ${plan.reference ? `<details class="study-disclosure"><summary>Compare a reference solution</summary>
            <pre class="code"><code>${escape(plan.reference)}</code></pre><p>${escape(plan.reflection)}</p></details>` : ''}
        </aside>
        <article class="card project-workspace">
          <div class="editor"><label for="project-code">Your Python function</label>
            <textarea id="project-code" spellcheck="false" autocomplete="off" autocapitalize="off" wrap="off" maxlength="16000">${escape(draft.code)}</textarea>
          </div>
          <div class="project-experiment">
            <div><label class="field-label" for="project-case">Input case</label>
              <select id="project-case">${plan.cases.map(([label], index) => '<option value="' + index + '">' + escape(label) + '</option>').join('')}
              <option value="custom">My own input</option></select>
              <pre class="code project-call"><code id="project-call"></code></pre>
              <div id="project-custom-field" hidden>
                <label class="field-label" for="project-custom">Arguments as JSON</label>
                <textarea id="project-custom" spellcheck="false" maxlength="8000" aria-describedby="project-json-help" rows="4">${escape(draft.custom)}</textarea>
                <p class="small muted" id="project-json-help">Keep one outer list of arguments. Use null for None, double quotes for text, and true or false for flags.</p>
              </div>
              <div class="actions spaced">
                <button type="button" class="primary" id="project-run">Run case</button>
                <button type="button" id="project-stop" hidden>Stop</button>
                <a href="#today">Pause project</a>
              </div>
              <p id="project-input-error" class="small spaced" role="status"></p>
            </div>
            <section class="project-result" aria-labelledby="project-result-title">
              <h2 id="project-result-title">Result</h2>
              <p class="small muted" id="project-output-label" role="status">Run your function to see what it returns.</p>
              <pre class="output" id="project-output" role="status" aria-labelledby="project-output-label" hidden></pre>
              <details id="project-expect" class="study-disclosure">
                <summary>Reveal sample result</summary><pre class="code"><code id="project-expected"></code></pre>
              </details>
            </section>
          </div>
          <label class="field-label" for="project-notes">Predictions and test notes</label>
          <p class="small muted" id="project-notes-help">What do you expect? Which changed input would catch a mistake?</p>
          <textarea id="project-notes" aria-describedby="project-notes-help" maxlength="4000" rows="3">${escape(draft.notes)}</textarea>
          <p class="small muted spaced">Your draft and notes save in this browser. Project runs are unscored.</p>
        </article>
      </div>`
    const element = id => main.querySelector('#' + id)
    const code = element('project-code')
    const selector = element('project-case')
    const custom = element('project-custom')
    const expected = element('project-expect')
    const output = element('project-output')
    const outputLabel = element('project-output-label')
    const error = element('project-input-error')
    const run = element('project-run')
    const stop = element('project-stop')
    let completedRun
    selector.value = draft.scenario
    function clearResult() {
      completedRun = undefined
      output.hidden = true
      output.textContent = ''
      outputLabel.textContent = 'Run your function to see what it returns.'
      error.textContent = ''
      custom.removeAttribute('aria-invalid')
    }
    function updateResultLabel() {
      if (!completedRun) return
      const edited = completedRun.code !== code.value ||
        (completedRun.custom !== null && completedRun.custom !== custom.value)
      const label = edited ? 'Output from before your latest edit' : 'Output from this run'
      if (outputLabel.textContent !== label) outputLabel.textContent = label
    }
    function showCase() {
      const isCustom = draft.scenario === 'custom'
      const sample = plan.cases[Number(draft.scenario)]
      element('project-custom-field').hidden = !isCustom
      element('project-call').closest('pre').hidden = isCustom
      expected.hidden = isCustom
      expected.open = false
      if (sample) {
        element('project-call').textContent = projectCall(plan, sample[1])
        element('project-expected').textContent = pythonLiteral(sample[2])
      }
      clearResult()
    }
    function setRunning(busy) {
      run.disabled = busy
      stop.hidden = !busy
    }
    function update(field, value) {
      draft[field] = value
      save(true)
    }
    code.oninput = () => {
      update('code', code.value)
      updateResultLabel()
    }
    custom.oninput = () => {
      update('custom', custom.value)
      updateResultLabel()
      error.textContent = ''
      custom.removeAttribute('aria-invalid')
    }
    element('project-notes').oninput = event => update('notes', event.target.value)
    selector.onchange = () => { cancel(); setRunning(false); draft.scenario = selector.value; save(false); showCase() }
    run.onclick = async () => {
      if (current) return
      let call
      clearResult()
      if (draft.scenario === 'custom') {
        try {
          call = projectCall(plan, JSON.parse(custom.value))
        } catch (problem) {
          error.textContent = problem instanceof SyntaxError ? 'Check the JSON syntax. The outer brackets hold the function arguments.' : problem.message
          custom.setAttribute('aria-invalid','true')
          custom.focus()
          return
        }
      } else {
        call = projectCall(plan, plan.cases[Number(draft.scenario)][1])
      }
      const job = { code: code.value, custom: draft.scenario === 'custom' ? custom.value : null }
      current = job
      setRunning(true)
      outputLabel.textContent = 'Running the selected case…'
      output.hidden = false
      const result = await runner.execute(job.code + '\n\nprint(' + call + ')')
      if (current !== job || !run.isConnected) return
      current = undefined
      setRunning(false)
      completedRun = job
      updateResultLabel()
      output.textContent = runLabel(result)
    }
    stop.onclick = () => {
      cancel()
      setRunning(false)
      outputLabel.textContent = 'Run stopped. Your draft is saved.'
      run.focus()
    }
    code.onkeydown = event => {
      if (event.altKey && event.key === 'Enter') { event.preventDefault(); run.click() }
    }
    showCase()
  }
  return { render, cancel, exportData, resume, draftFor: get }
}

