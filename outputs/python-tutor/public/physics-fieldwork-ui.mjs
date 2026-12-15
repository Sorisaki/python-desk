import { catalogue, levels, duration, keys, generate, matchingStudies, parseQuantity, gradeFieldwork } from './physics-fieldwork.mjs'
import { physicsBook } from './physics-course.mjs'

const base = '#practice/generator'
const prefix = 'python-desk.physics.v1.fieldwork.'
const topics = [...new Set(catalogue.flatMap(s => s.topics))].sort()
const settings = [...new Set(catalogue.map(s => s.setting))].sort()
const letter = i => 'ABC'[i]
const minutes = study => Math.max(10, Math.round(duration(study) * 0.8)) + '–' + Math.round(duration(study) * 1.25) + ' min'
const done = (records, study) => keys(study).filter(key => records[key]?.submitted).length

// Small line illustrations on the index. Problem statements supply all measurements.
const illustrations = {
  hall: 'M5 47h46M9 47V20h38v27M4 20 28 6l24 14M14 25h7v9h-7zM35 25h7v9h-7zM24 47V36h8v11',
  echo: 'M4 10h48M4 19h48M5 42l15-3 17 6 14-2M13 10l10 30 12-30M30 10l7 9 7-9',
  snow: 'M28 6v44M9 17l38 22M9 39l38-22M21 10l7 7 7-7M21 46l7-7 7 7M9 25l9-3-2-9M40 43l-2-9 9-3M9 31l9 3-2 9M40 13l-2 9 9 3',
  landing: 'M6 7v40h44M8 46l19-36 18 26h5M8 36h4m5 0h5m5 0h5M27 18v5m0 5v6m0 5v6',
  elbow: 'M10 12v26h36M11 14l12 24M40 38V27h11v11zM10 34a4 4 0 1 0 .1 0M33 10v19m-4-5 4 5 4-5',
  isotopes: 'M5 32h46M9 48V30a18 18 0 0 1 36 0M9 30a12 12 0 0 1 24 0M9 30a7 7 0 0 1 14 0M20 37h6m4 0h6m6 0h6',
  cup: 'M20 7h16M23 7v14L10 43q-2 5 4 5h28q6 0 4-5L33 21V7M18 30q5-3 10 0t10 0M22 38h1m8 4h1m1-7h1',
  binary: 'M18 19a9 9 0 1 0 .1 0M40 23a5 5 0 1 0 .1 0M18 13a15 15 0 0 1 15 15M40 43a15 15 0 0 1-15-15M5 10h7m-3-3v6M44 45h6m-3-3v6',
  muons: 'M29 5l-7 11 12 10-6 10 4 14M22 16l-13 6m25 4 11-8m-17 18-14 8M4 12h13m21 0h14M4 48h18m18 0h12',
  dock: 'M30 14a18 18 0 1 0 .1 0M7 8h12m-4-4 4 4-4 4M25 4h10v10H25zM30 23v9h9m-5-4 5 4-5 4',
  transfer: 'M28 6a22 22 0 1 0 .1 0M28 18a10 10 0 1 0 .1 0M18 28a16 14 0 0 1 32 0M28 26a2 2 0 1 0 .1 0M33 10l5 4-6 3',
  ascent: 'M6 46h44M9 46Q15 30 27 18T49 12M6 7v39M27 23v4m0 4v4m0 4v4M43 6l6 6-8 4',
  modes: 'M5 14v28M51 14v28M5 28h3l2-5 2 10 2-5h2m0-5h8v10h-8zM24 28h2l2-5 2 10 2-5m0-5h8v10h-8zM40 28h2l2-5 2 10 2-5h3M16 16h24M16 40h24'
}
const art = s => `<svg class="fw-art" aria-hidden="true" viewBox="0 0 56 56"><path d="${illustrations[s.id]}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>`

export const generatorLink = `<a class="fw-entry card" href="${base}">${art(catalogue.find(s => s.id === 'transfer'))}
  <span><strong>Physics problem generator</strong><span>Mix topics in ${catalogue.length} real-world scenarios, from foundations to expert.</span></span><span aria-hidden="true">→</span></a>`

export function createFieldwork({ main, escape, heading, breadcrumbs, storage, lessonURL }) {
  const temporary = new Map()
  function read(key) {
    if (temporary.has(key)) return temporary.get(key)
    try { return JSON.parse(storage.getItem(prefix + key)) } catch { return null }
  }
  function save(key, value) {
    try {
      storage.setItem(prefix + key, JSON.stringify(value))
      temporary.delete(key)
    } catch {
      temporary.set(key, value)
      main.querySelector('.fw-storage').textContent = 'Storage unavailable. Edits will be lost when you leave.'
    }
  }
  const records = () => Object.fromEntries(catalogue.flatMap(keys).map(key => [key, read(key)]).filter(([, value]) => value))
  const trail = title => breadcrumbs([['Practice', '#practice/index'], ...(title ? [['Problem generator', base], [title]] : [['Problem generator']])])
  const choose = (name, label, empty, items, selected) => `<label>${label}<select name="${name}">
    <option value="">${empty}</option>${items.map(t => `<option${t === selected ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`

  function index() {
    const log = records()
    const filters = read('filters') ?? {}
    main.innerHTML = heading('Physics problem generator', 'Choose a scenario or generate one from your selection. Each has three data sets and a worked solution.', trail()) +
      `<div class="fw fw-index"><form class="card fw-controls">
        <div class="fw-line"><h2>Build a problem</h2><button type="button" class="quiet" data-clear>Clear filters</button></div>
        ${choose('level', 'Difficulty', 'All levels', levels, filters.level)}
        ${choose('setting', 'Setting', 'All settings', settings, filters.setting)}
        <fieldset><legend>Physics topics</legend>
          <select name="match" aria-label="Combine topics"><option value="all">Include all selected</option>
            <option value="any"${filters.match === 'any' ? ' selected' : ''}>Include any selected</option></select>
          <div class="fw-chips">${topics.map(t => `<label><input type="checkbox" name="topic" value="${t}"${filters.topics?.includes(t) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>
        </fieldset>
        <label class="fw-shuffle"><input type="checkbox" name="shuffle"${filters.shuffle ? ' checked' : ''}> Shuffle difficulty</label>
        <button class="primary" type="submit">Generate problem</button>
        <p class="small muted" role="status" data-count></p>
        <p class="fw-storage small" role="status"></p>
      </form>
      <section><div class="fw-line"><h2>Problem library</h2><span class="small muted">Easiest first</span></div>
        <div class="fw-list"></div>
        <p class="small muted">Time ranges assume a first attempt with a calculator and written reasoning. They are planning estimates. Record your own time to compare.</p>
      </section></div>`
    const form = main.querySelector('.fw-controls')
    let pool
    function update() {
      const data = new FormData(form)
      const state = { shuffle: data.has('shuffle'), level: data.get('level'), setting: data.get('setting'), match: data.get('match'), topics: data.getAll('topic') }
      save('filters', state)
      pool = matchingStudies(state)
      const variants = pool.flatMap(keys)
      const unseen = variants.filter(key => !log[key]).length
      form.querySelector('[data-count]').textContent = pool.length ?
        `${pool.length} scenario${pool.length === 1 ? '' : 's'} · ${unseen} of ${variants.length} data sets unseen` : 'No matches. Remove a filter or match any selected topic.'
      form.querySelector('[type="submit"]').disabled = !pool.length
      main.querySelector('.fw-list').innerHTML = pool.length ? levels.map((level, i) => {
        const group = pool.filter(s => s.level === level)
        if (!group.length) return ''
        return `<section class="fw-group"><h3>0${i + 1} &nbsp; ${level}</h3>${group.map(s => {
          const draft = keys(s).find(key => log[key] && !log[key].submitted)
          const target = draft ?? keys(s).find(key => !log[key]) ?? keys(s)[0]
          const count = done(log, s)
          const times = keys(s).map(k => log[k]?.firstTime).filter(Boolean)
          return `<a class="fw-item" href="${base}/${target}">${art(s)}
            <span><small>${s.setting}${draft ? ' · Resume' : count ? ' · ' + count + ' of 3 graded' : ''}</small>
              <strong>${s.title}</strong><span>${s.topics.join(' · ')}</span></span>
            <span class="fw-time">${minutes(s)}${times.length ? '<span>Your time · ' + escape(times.join(', ')) + ' min</span>' : ''}</span></a>`
        }).join('')}</section>`
      }).join('') : '<p class="card">No scenario fits this combination. Try a broader setting or remove a topic.</p>'
    }
    form.onchange = update
    form.querySelector('[data-clear]').onclick = () => {
      for (const el of form.querySelectorAll('select')) el.selectedIndex = 0
      for (const el of form.querySelectorAll('input')) el.checked = false
      update()
    }
    form.onsubmit = event => {
      event.preventDefault()
      if (pool.length) location.hash = base + '/' + generate(pool, log, form.elements.shuffle.checked)
    }
    update()
  }

  function solution(problem, response, study, next, log) {
    const grade = gradeFieldwork(problem, response)
    const { choices } = problem.model
    const correct = yes => yes ? '<b class="fw-pass">Correct</b>' : '<b class="fw-miss">Review</b>'
    const chapter = physicsBook.chapters.find(c => c.parts.some(part => part.id === study.lesson))
    const lesson = chapter.parts.find(part => part.id === study.lesson)
    const newData = keys(study).find(k => !log[k])
    const nextKey = next && (keys(next).find(key => !log[key]?.submitted) ?? keys(next)[0])
    return `<section class="card fw-review">
      <h2 tabindex="-1">${grade.score} of ${grade.total} correct</h2>
      <p>${response.minutes ? 'Your time was ' + escape(response.minutes) + ' min. ' : ''}Each answer is worth one point. This practice stays separate from mastery checks.</p>
      <h3>Choosing the model · ${correct(grade.modelCorrect)}</h3>
      ${grade.modelCorrect ? '' : `<p>${choices[response.model]?.[1] ?? ''}</p>`}
      <p><strong>${choices[0][0]}.</strong> ${choices[0][1]}</p>
      <h3>Worked solution</h3>
      <ol>${problem.parts.map((p, i) => {
        const result = grade.results[i]
        return `<li><div>${correct(result.correct)} · ${p.label}</div>
          ${result.correct ? '' : `<p>You entered ${escape(response['p' + i])} ${p.unit}. ${result.feedback}</p>`}
          <p>${p.work}</p><strong class="fw-answer">${Number(p.value.toPrecision(5))} ${p.unit}</strong></li>`
      }).join('')}</ol>
      <h3>Check the physics</h3><p>${problem.check}</p>
      <h3>In context</h3><p>${problem.context}</p>
      <p><a href="${lessonURL(chapter.id, lesson.id)}">Review · ${escape(lesson.title)}</a></p>
      <div class="actions">${nextKey ? `<a class="button primary" href="${base}/${nextKey}">Next · ${next.title}</a>` : ''}
        ${newData ? `<a class="button" href="${base}/${newData}">Try new data</a>` : ''}
        <button type="button" data-retry>Retry this set</button>
        <a href="${base}">Problem library</a></div>
    </section>`
  }

  function render(id, set) {
    const study = catalogue.find(s => s.id === id)
    const key = id + '/' + set
    if (!study || !keys(study).includes(key)) return index()
    const indexOfSet = Number(set) - 1
    const problem = study.build(study.data[indexOfSet])
    const log = records()
    const saved = log[key] ?? {}
    const response = saved.response ?? {}
    const locked = saved.submitted
    const pool = matchingStudies(read('filters') ?? {})
    const progression = pool.includes(study) ? pool : catalogue
    const next = progression[progression.indexOf(study) + 1]
    const [plan, calculate, check] = study.minutes
    const validOrder = Array.isArray(saved.order) && saved.order.length === 3 && [0, 1, 2].every(i => saved.order.includes(i))
    const order = validOrder ? saved.order : [0, 1, 2]
    if (!validOrder) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[order[i], order[j]] = [order[j], order[i]]
      }
    }
    main.innerHTML = heading(study.title, [study.level, study.setting, minutes(study)].join(' · '), trail('Set ' + letter(indexOfSet))) +
      `<div class="fw">
        <div class="fw-line fw-toolbar"><a href="${base}">← Problem library</a>
          <nav aria-label="Data set">Data set ${keys(study).map((k, i) => `<a href="${base}/${k}" ${k === key ? 'aria-current="page"' : ''}>${letter(i)}${log[k]?.submitted ? ' ✓' : ''}</a>`).join('')}</nav></div>
        <form class="fw-work">
          <section class="card fw-brief">
            <p class="fw-tag">${study.topics.join(' · ')}</p>
            <p class="fw-story">${problem.story}</p>
            <p>${problem.assumptions}</p>
            <details><summary>Time plan · ${minutes(study)}</summary>
              <p class="small">For a first written solution, allow about ${plan} min to sketch and choose a model, ${calculate} min for the calculation and ${check} min to check signs, units and limits. This estimate assumes you know the underlying laws.</p></details>
            <fieldset ${locked ? 'disabled' : ''}><legend>${problem.model.question}</legend>
              ${order.map(i => `<label class="fw-choice"><input required type="radio" name="model" value="${i}"${response.model === String(i) ? ' checked' : ''}>${problem.model.choices[i][0]}</label>`).join('')}
            </fieldset>
            <details><summary>Get a hint</summary><p>${problem.hint}</p></details>
            <label class="fw-notes">Working notes <small>Optional · ungraded</small>
              <textarea class="why-answer" rows="4" name="notes" maxlength="8000" ${locked ? 'readonly' : ''} placeholder="Sketch your assumptions, equations and checks here or on paper.">${escape(response.notes)}</textarea></label>
          </section>
          <section class="card fw-fields">
            <h2>Your solution</h2>
            <p class="small muted" id="fw-format">Use the units shown and at least 3 significant figures. Keep extra digits between steps. Scientific notation like 1.2e3 works. Tolerance ±0.5%.</p>
            ${problem.parts.map((p, i) => `<label><span>${i + 1}. ${p.label}</span>
              <span class="fw-value"><input type="text" required name="p${i}" maxlength="40" aria-describedby="fw-format" autocomplete="off"
                value="${escape(response['p' + i])}" ${locked ? 'readonly' : ''}><span>${p.unit}</span></span></label>`).join('')}
            <label>Time spent in minutes <small>Optional</small>
              <input type="number" name="minutes" min="1" max="1440" value="${escape(response.minutes)}" ${locked ? 'readonly' : ''}></label>
            ${locked ? '<button class="primary" type="button" data-result>See grade and solution</button>' :
              '<button class="primary" type="submit">Submit solution</button>'}
            <p class="small muted fw-storage" role="status">Saved on this device · separate from mastery</p>
          </section>
        </form>
        ${locked ? solution(problem, response, study, next, log) : ''}
      </div>`
    const form = main.querySelector('.fw-work')
    const focus = selector => {
      const target = main.querySelector(selector)
      target.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
    if (temporary.has(key)) main.querySelector('.fw-storage').textContent = 'Storage unavailable. This attempt lasts until reload.'
    if (locked) {
      main.querySelector('[data-result]').onclick = event => {
        event.preventDefault()
        focus('.fw-review h2')
      }
      main.querySelector('[data-retry]').onclick = () => {
        save(key, { order, firstTime: saved.firstTime, response: { notes: response.notes } })
        render(id, set)
        focus('.page-head h1')
      }
      return
    }
    const persist = submitted => {
      const response = Object.fromEntries(new FormData(form))
      const firstTime = saved.firstTime || (submitted ? response.minutes : undefined)
      save(key, { order, response, submitted, firstTime })
    }
    form.oninput = event => {
      event.target.setCustomValidity('')
      persist(false)
    }
    form.onsubmit = event => {
      event.preventDefault()
      for (const field of form.querySelectorAll('input[type="text"]')) {
        if (parseQuantity(field.value) === null) {
          field.setCustomValidity('Enter a number without units, for example −2.75 or 1.2e3.')
          field.reportValidity()
          return
        }
      }
      persist(true)
      render(id, set)
      if (main.querySelector('.fw-review')) focus('.fw-review h2')
    }
    if (!log[key]) persist(false)
  }

  return { render, records }
}
