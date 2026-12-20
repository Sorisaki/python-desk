// Guided lessons: a long-form lesson drawn from data, with checks between the ideas, worked examples that
// hand over more of the work each time, and problems with hints. GUIDED-LESSONS.md describes the format.
//
// Answers here are practice. They are saved as one unscored draft for each lesson, so they return after a
// reload and travel with an export, and they never count as evidence. The scored checkpoint that follows
// the lesson in learn.mjs keeps its own identity and record.
import { equationLine, proseWithMath } from './math-typeset.mjs'
import { inline } from './lesson-notes.mjs'
import { studyFigure } from './study-figures.mjs'
import { relaxationLesson } from './math-lesson-relaxation.mjs'

export const guidedLessons = Object.fromEntries([relaxationLesson].map(lesson => [lesson.block, lesson]))

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
// Keep a number and its unit on one line.
const unit = /(\d) (?=(?:%|°C|µF|kΩ|m\/s²|m\/s|km\/h|kg\/s|kg|cm|mm|ms|N|V|J|A|m|s)(?![\p{L}\d]))/gu
// A thin space sets off a differential, as in −k dt.
const differentials = source => source.replace(/(?<=[\p{L}\d²³₀)]) (?=d[A-Za-z](?![A-Za-z/]))/gu, '\u2009')
// Keep a comma or full stop on the same line as the formula before it.
const prose = text => inline(text, part => proseWithMath(part.replace(unit, '$1\u00a0').replace(/\$[^$]+\$/g, differentials))
  .replace(/(<math class="prose-math"(?:(?!<\/math>).)*<\/math>)([,.;:?!)’”]+)/gs, '<span class="gl-keep">$1$2</span>'))

// ---------- Answers ----------------------------------------------------------------------------------
// Accept the ways people write a number: −3, .75, 1,52, 3/4, 2e-3 and "1.52 m/s".
export function readNumber(text) {
  const found = String(text ?? '').trim().replace(/[−–]/g, '-')
    .match(/^([-+]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[-+]?\d+)?)(?:\s*\/\s*(\d+(?:[.,]\d+)?))?\s*([^\d]*²?)$/iu)
  if (!found) return null
  const [top, bottom = 1] = found.slice(1, 3).map(part => part && Number(part.replace(',', '.')))
  const value = top / bottom
  return Number.isFinite(value) ? value : null
}

export function evaluateCheck(check, answer) {
  if (check.kind === 'choice') {
    const option = /^\d+$/.test(answer ?? '') && check.options[Number(answer)]
    return option ? { ok: Number(answer) === check.correct, say: option[1] } : { missing: 'Choose an answer first.' }
  }
  if (check.kind === 'match') {
    if (!check.rows.every((_, i) => /^\d+$/.test(answer?.[i] ?? ''))) return { missing: 'Choose a kind for every equation first.' }
    const rows = check.rows.map(([, kind, why], i) => Number(answer[i]) === kind ? { ok: true, say: why } : { ok: false, say: 'Look at this one again.' })
    const right = rows.filter(row => row.ok).length
    return { ok: right === rows.length, rows, say: right === rows.length ? 'All of them are sorted.' : right + ' of ' + rows.length + ' are right.' }
  }
  const value = readNumber(answer)
  if (value === null) return { missing: 'Type a number, such as 1.5 or −3.' }
  const near = (target, tol) => Math.abs(value - target) <= tol + 1e-9
  if (near(check.answer, check.tol)) return { ok: true, say: check.right }
  const slip = check.wrong?.find(([target, , tol = check.tol]) => near(target, tol))
  return { ok: false, say: slip?.[1] ?? check.hint, diagnosed: Boolean(slip) }
}

// Every check of a lesson in reading order, with the section and the problem it belongs to.
export function lessonChecks(lesson) {
  const found = []
  const visit = (parts, place) => {
    for (const part of parts ?? []) {
      if (part.check) found.push({ ...part.check, ...place })
      visit(part.parts, place)
      visit(part.split, place)
      visit(part.aside?.parts, place)
      for (const step of part.example?.steps ?? []) visit(step.parts, { ...place, example: part.example.id })
      for (const check of part.problem?.parts ?? []) found.push({ ...check, ...place, problem: part.problem.id })
    }
  }
  for (const section of [...lesson.opening, ...lesson.closing]) visit(section.parts, { section: section.id })
  return found
}

// ---------- Markup -----------------------------------------------------------------------------------
const bySlot = (value, i) => Array.isArray(value) ? value[i] ?? '' : ''

function resultMarkup(check, saved) {
  if (saved?.shown) {
    const answer = check.kind === 'choice' ? check.options[check.correct] : null
    return '<p class="gl-verdict gl-shown"><strong>The working.</strong> ' +
      (answer ? prose(answer[0]) + '. ' + prose(answer[1]) : check.kind === 'match' ? 'Each row now shows its kind and the reason.' : prose(check.right)) + '</p>'
  }
  if (saved?.graded === undefined || JSON.stringify(saved.graded) !== JSON.stringify(saved.answer)) return ''
  const result = evaluateCheck(check, saved.graded)
  if (result.missing) return '<p class="gl-verdict gl-missing">' + escape(result.missing) + '</p>'
  return '<p class="gl-verdict ' + (result.ok ? 'gl-right' : 'gl-wrong') + '"><strong>' + (result.ok ? 'Right.' : 'Not yet.') + '</strong> ' + prose(result.say) + '</p>' +
    (result.ok ? '' : '<button type="button" class="quiet" data-gl-show="' + check.id + '">Show the working</button>')
}

function rowNotes(check, saved) {
  if (saved?.shown) return check.rows.map(([, kind, why]) => '<strong>' + escape(check.options[kind]) + '.</strong> ' + prose(why))
  if (!saved?.graded || JSON.stringify(saved.graded) !== JSON.stringify(saved.answer)) return check.rows.map(() => '')
  return evaluateCheck(check, saved.graded).rows?.map(row => (row.ok ? '<strong>Right.</strong> ' : '') + prose(row.say)) ?? check.rows.map(() => '')
}

function answerMarkup(check, saved) {
  const id = 'gl-' + check.id
  const submit = '<button type="button" data-gl-submit="' + check.id + '">Check</button>'
  if (check.kind === 'choice') return '<fieldset class="gl-choice"><legend>' + prose(check.prompt) + '</legend><div class="learn-options">' +
    check.options.map(([option], i) => '<label><input type="radio" name="' + id + '" value="' + i + '" data-gl-answer="' + check.id + '"' +
      (saved?.answer === String(i) ? ' checked' : '') + '> <span>' + prose(option) + '</span></label>').join('') + '</div></fieldset>' + submit
  if (check.kind === 'match') {
    const notes = rowNotes(check, saved)
    return '<p class="gl-prompt">' + prose(check.prompt) + '</p><ul class="gl-match">' + check.rows.map(([equation], i) =>
      '<li><label for="' + id + '-' + i + '">' + prose(equation) + '</label><select id="' + id + '-' + i + '" data-gl-answer="' + check.id + '" data-gl-row="' + i + '">' +
      '<option value="">Choose a kind</option>' + check.options.map((option, n) =>
        '<option value="' + n + '"' + (bySlot(saved?.answer, i) === String(n) ? ' selected' : '') + '>' + escape(option) + '</option>').join('') +
      '</select><p data-gl-note="' + i + '">' + notes[i] + '</p></li>').join('') + '</ul>' + submit
  }
  return '<label class="gl-prompt" for="' + id + '">' + prose(check.prompt) + '</label><div class="gl-entry"><input type="text" id="' + id +
    '" data-gl-answer="' + check.id + '" autocomplete="off" spellcheck="false" maxlength="40" value="' + escape(saved?.answer) + '"' +
    (check.unit ? ' aria-describedby="' + id + '-unit"' : '') + '>' +
    (check.unit ? '<span class="gl-entry-unit" id="' + id + '-unit">' + escape(check.unit) + '</span>' : '') + submit + '</div>'
}

const checkMarkup = (check, state, tag) => '<section class="gl-check" data-gl-check="' + check.id + '" aria-label="' + escape(tag) + '">' +
  '<p class="gl-tag">' + escape(tag) + '</p>' + answerMarkup(check, state.checks[check.id]) +
  '<div class="gl-result" role="status" tabindex="-1">' + resultMarkup(check, state.checks[check.id]) + '</div>' +
  (check.repair ? '<p class="gl-repair"><a href="' + escape(check.repair[0]) + '">' + escape(check.repair[1]) + '</a></p>' : '') + '</section>'

const tableMarkup = ({ caption, columns, rows, mark }) => '<div class="table-scroll" role="region" aria-label="' + escape(caption.replaceAll('$', '')) +
  '" tabindex="0"><table class="gl-table"><caption>' + prose(caption) + '</caption><thead><tr>' + columns.map(name => '<th scope="col">' + prose(name) + '</th>').join('') +
  '</tr></thead><tbody>' + rows.map((row, r) => '<tr' + (r === mark ? ' class="gl-marked"' : '') + '>' + row.map((cell, i) =>
    i ? '<td>' + prose(cell) + '</td>' : '<th scope="row">' + prose(cell) + '</th>').join('') + '</tr>').join('') + '</tbody></table></div>'

const equation = (source, units) => {
  const line = equationLine(differentials(source))
  return units ? line.replace(/<\/p>$/, ' <span class="gl-unit">' + escape(units) + '</span></p>') : line
}

const deriveMarkup = ({ title, lines, key, numbered }) => '<figure class="gl-derive' + (numbered ? ' gl-derive-bare' : '') + '"><figcaption>' + prose(title) + '</figcaption><ol>' +
  lines.map(([source, why], i) => '<li' + (i === key ? ' class="gl-key"' : '') + '>' + equation(source) + (why ? '<p class="gl-why">' + prose(why) + '</p>' : '') + '</li>').join('') + '</ol></figure>'

function predictMarkup(predict, state) {
  const saved = state.predict ?? {}
  return '<section class="gl-check gl-predict" aria-label="Your prediction"><p class="gl-tag">Predict</p><fieldset class="gl-choice"><legend>' + prose(predict.prompt) +
    '</legend><div class="learn-options">' + predict.options.map((option, i) => '<label><input type="radio" name="gl-predict" value="' + i + '" data-gl-predict="choice"' +
      (saved.choice === String(i) ? ' checked' : '') + '> <span>' + prose(option) + '</span></label>').join('') + '</div></fieldset>' +
    '<label class="gl-prompt" for="gl-predict-number">' + prose(predict.number) + '</label><div class="gl-entry"><input type="text" id="gl-predict-number" data-gl-predict="number" autocomplete="off" maxlength="20" aria-describedby="gl-predict-unit" value="' +
    escape(saved.number) + '"><span class="gl-entry-unit" id="gl-predict-unit">' + escape(predict.unit) + '</span><button type="button" data-gl-keep>Keep my guess</button></div>' +
    '<div class="gl-result" role="status">' + (saved.kept ? '<p class="gl-verdict">' + prose(predict.kept) + '</p>' : '') + '</div></section>'
}

function revisitMarkup(revisit, state) {
  const { choice, number } = state.predict ?? {}
  const guess = readNumber(number)
  return '<section class="gl-revisit" data-gl-revisit><h4>' + escape(revisit.title) + '</h4><p>' + prose(revisit.replies[choice] ?? revisit.none) + '</p><p>' +
    prose((guess === null ? '' : revisit.number(number.trim().replace(/\s*m\/s$/, '')) + ' ') + revisit.answer) + '</p></section>'
}

function exampleMarkup(example, state, draw) {
  const open = example.uncover ? state.steps[example.id] ?? 0 : example.steps.length
  return '<section class="gl-example" aria-labelledby="gl-example-' + example.id + '"><p class="gl-tag">' + escape(example.tag) + '</p>' +
    '<h4 id="gl-example-' + example.id + '">' + escape(example.title) + '</h4><p class="gl-question">' + prose(example.question) + '</p><ol class="gl-steps">' +
    example.steps.map((step, i) => '<li data-gl-step="' + example.id + '-' + i + '"' + (i > open ? ' hidden' : '') + '>' +
      (step.ask ? '<p class="gl-ask-step">' + prose(step.ask) + '</p>' : '') +
      (example.uncover ? '<button type="button" data-gl-uncover="' + example.id + '-' + i + '"' + (i < open ? ' hidden' : '') + '>Uncover step ' + (i + 1) + '</button>' : '') +
      '<div class="gl-step"' + (i < open ? '' : ' hidden') + '><h5 tabindex="-1">' + escape(step.title) + '</h5><div class="gl-step-body">' + draw(step.parts) + '</div></div></li>').join('') +
    '</ol>' + (example.remark ? '<p class="gl-remark"><strong>Remark.</strong> ' + prose(example.remark) + '</p>' : '') + '</section>'
}

const tried = (problem, state) => problem.parts.every(part => state.checks[part.id]?.tries || state.checks[part.id]?.shown)
const hintButton = (problem, shown) => shown < problem.hints.length ? 'Show hint ' + (shown + 1) + ' of ' + problem.hints.length : ''

function problemMarkup(problem, state, draw, number) {
  const shown = state.hints[problem.id] ?? 0, open = tried(problem, state)
  return '<section class="gl-problem" data-gl-problem="' + problem.id + '" aria-labelledby="gl-problem-' + problem.id + '"><p class="gl-tag">Problem ' + number + (problem.tag ? ' · ' + escape(problem.tag) : '') + '</p>' +
    '<h4 id="gl-problem-' + problem.id + '">' + escape(problem.title) + '</h4><p class="gl-question">' + prose(problem.story) + '</p>' +
    problem.parts.map((part, i) => checkMarkup(part, state, 'Part ' + 'abcdef'[i])).join('') +
    '<div class="gl-help"><ol class="gl-hints" aria-label="Hints">' + problem.hints.map((hint, i) => '<li' + (i < shown ? '' : ' hidden') + ' tabindex="-1">' + prose(hint) + '</li>').join('') + '</ol>' +
    '<button type="button" class="quiet" data-gl-hint="' + problem.id + '"' + (hintButton(problem, shown) ? '' : ' hidden') + '>' + hintButton(problem, shown) + '</button>' +
    '<p class="gl-locked"' + (open ? ' hidden' : '') + '>The full solution opens when you have tried every part.</p>' +
    '<details class="study-disclosure gl-solution"' + (open ? '' : ' hidden') + '><summary>Full solution</summary>' + draw(problem.solution) + '</details></div></section>'
}

const explainMarkup = ({ id, prompt, answer }, state) => '<section class="gl-check gl-explain" aria-label="Explain it back"><p class="gl-tag">Explain it back</p>' +
  '<label class="gl-prompt" for="gl-' + id + '">' + prose(prompt) + '</label><textarea id="gl-' + id + '" data-gl-explain rows="5" maxlength="3000">' + escape(state.explain) + '</textarea>' +
  '<button type="button" data-gl-compare>Compare with a model answer</button><div class="gl-result" role="status">' +
  (state.compared ? compareMarkup(answer) : '') + '</div></section>'
const compareMarkup = answer => '<p class="gl-verdict"><strong>One way to say it.</strong> ' + prose(answer) + '</p>'

const blank = () => ({ checks: {}, steps: {}, hints: {} })

export function createGuidedLessons({ main, store, rerender }) {
  let lesson, checks, state, observer
  const key = () => ({ id: 'guided-' + lesson.block, version: lesson.version })
  const save = () => store.saveCheckpoint(key(), state)
  const find = selector => main.querySelector(selector)
  const sections = () => [...lesson.opening, ...lesson.closing]
  const right = check => {
    const saved = state.checks[check.id]
    return saved?.graded !== undefined && !saved.shown && evaluateCheck(check, saved.graded).ok === true
  }

  // One renderer walks the parts of every section, step, solution and aside.
  function painter() {
    let checkNumber = 0, problemNumber = 0
    const draw = (parts, inExample = false) => parts.map(part => {
      const gloss = part.gloss ? '<aside class="gl-gloss" aria-label="Margin note">' + prose(part.gloss) + '</aside>' : ''
      if (part.text) return '<p>' + prose(part.text) + '</p>' + gloss
      if (part.ask) return '<p class="gl-ask">' + prose(part.ask) + '</p>'
      if (part.small) return '<p class="gl-small">' + prose(part.small) + '</p>'
      if (part.eq) return '<div class="gl-eq' + (part.key ? ' gl-key' : '') + '">' + equation(part.eq, part.unit) + '</div>' + gloss
      if (part.list) return (part.ordered ? '<ol' : '<ul') + ' class="gl-list">' + part.list.map(item => '<li>' + prose(item) + '</li>').join('') + (part.ordered ? '</ol>' : '</ul>')
      if (part.beside) return '<div class="gl-beside"><div>' + draw(part.parts) + '</div><figure class="gl-art gl-art-' + part.beside + '">' + lesson.art[part.beside]() + '</figure></div>'
      if (part.split) return '<div class="gl-split">' + draw(part.split) + '</div>'
      if (part.art) return '<figure class="gl-art gl-art-' + part.art + '">' + lesson.art[part.art]() + (part.caption ? '<figcaption>' + prose(part.caption) + '</figcaption>' : '') + '</figure>'
      if (part.table) return tableMarkup(part.table)
      if (part.figure) return '<div class="gl-figure">' + studyFigure(part.figure) + '</div>'
      if (part.derive) return deriveMarkup(part.derive)
      if (part.aside) return '<details class="study-disclosure gl-aside"><summary>' + escape(part.aside.title) + '</summary>' + draw(part.aside.parts) + '</details>'
      if (part.after) return '<div class="gl-after" data-gl-after="' + part.after + '"' + (state.checks[part.after]?.shown || right(checks.find(check => check.id === part.after)) ? '' : ' hidden') + '>' + draw(part.parts) + '</div>'
      if (part.predict) return predictMarkup(part.predict, state)
      if (part.check) return checkMarkup(part.check, state, inExample ? 'Your turn' : 'Check ' + ++checkNumber)
      if (part.example) return exampleMarkup(part.example, state, step => draw(step, true))
      if (part.problem) return problemMarkup(part.problem, state, draw, ++problemNumber)
      if (part.revisit) return revisitMarkup(part.revisit, state)
      if (part.explain) return explainMarkup(part.explain, state)
      throw Error('Unknown part of a guided lesson: ' + Object.keys(part).join(', '))
    }).join('')
    return draw
  }

  const sectionMarkup = (section, number, draw) => '<div class="gl-section' + (number === 1 ? ' gl-first' : '') + '" data-gl-section="' + section.id + '">' +
    '<h3 id="gl-' + section.id + '" tabindex="-1"><span class="gl-number">' + number + '</span> ' + escape(section.title) + '</h3>' + draw(section.parts) + '</div>'

  function tally(section) {
    const own = checks.filter(check => check.section === section.id)
    return { total: own.length, right: own.filter(right).length }
  }
  function mapRows() {
    return sections().map((section, i) => {
      const { total, right } = tally(section)
      return '<li><button type="button" data-gl-jump="gl-' + section.id + '"><span class="gl-number">' + (i + 1) + '</span><span>' + escape(section.title) + '</span>' +
        (total ? '<span class="gl-count' + (right === total ? ' gl-done' : '') + '"><span aria-hidden="true">' + (right === total ? '✓' : right + '/' + total) + '</span><span class="visually-hidden">' +
          right + ' of ' + total + ' answers right</span></span>' : '') + '</button></li>'
    }).join('') + '<li><button type="button" data-jump-checkpoint><span class="gl-number">' + (sections().length + 1) + '</span><span>Checkpoint</span></button></li>'
  }

  function view(block) {
    // Every page of the course passes through here, so stop following the sections of the last one.
    observer?.disconnect()
    lesson = guidedLessons[block.id]
    if (!lesson) return null
    checks = lessonChecks(lesson)
    state = { ...blank(), ...store.checkpointDraft(key()) }
    const draw = painter(), last = checks.find(check => check.id === state.last)
    const place = last && sections().find(section => section.id === last.section)
    return {
      map: '<details class="gl-map learn-blocks"><summary>In this lesson</summary><nav aria-label="Sections of this lesson"><ol data-gl-map>' + mapRows() + '</ol></nav></details>',
      opening: (place ? '<p class="gl-resume"><button type="button" data-gl-jump="gl-' + place.id + '">Continue at ' + (sections().indexOf(place) + 1) + '. ' + escape(place.title) + '</button></p>' : '') +
        lesson.opening.map((section, i) => sectionMarkup(section, i + 1, draw)).join(''),
      closing: lesson.closing.map((section, i) => sectionMarkup(section, lesson.opening.length + i + 1, draw)).join('') +
        '<p class="gl-reset small muted"><span>Answers in this lesson are saved in this browser for your own use. Only the checkpoint below is scored.</span> <button type="button" class="quiet" data-gl-reset>Clear my practice answers</button></p>'
    }
  }

  // Mark the section being read in the map.
  function bind() {
    const map = find('[data-gl-map]')
    if (!map || !globalThis.IntersectionObserver) return
    const seen = new Set()
    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) seen[isIntersecting ? 'add' : 'delete'](target.dataset.glSection)
      const here = sections().findLast(section => seen.has(section.id))
      if (!here) return
      for (const button of map.querySelectorAll('[data-gl-jump]')) {
        if (button.dataset.glJump === 'gl-' + here.id) button.setAttribute('aria-current', 'true')
        else button.removeAttribute('aria-current')
      }
    }, { rootMargin: '0px 0px -65% 0px' })
    for (const section of main.querySelectorAll('[data-gl-section]')) observer.observe(section)
  }

  // Change only the parts of the page that depend on one answer, so the reader keeps their place.
  function refresh(id) {
    const check = checks.find(entry => entry.id === id), saved = state.checks[id]
    const panel = find('[data-gl-check="' + id + '"]')
    panel.querySelector('.gl-result').innerHTML = resultMarkup(check, saved)
    if (check.kind === 'match') rowNotes(check, saved).forEach((note, i) => { panel.querySelector('[data-gl-note="' + i + '"]').innerHTML = note })
    const after = find('[data-gl-after="' + id + '"]')
    if (after && (saved.shown || right(check))) after.hidden = false
    const problem = check.problem && sections().flatMap(section => section.parts).find(part => part.problem?.id === check.problem)?.problem
    if (problem && tried(problem, state)) {
      const panel = find('[data-gl-problem="' + problem.id + '"]')
      panel.querySelector('.gl-locked').hidden = true
      panel.querySelector('.gl-solution').hidden = false
    }
    const map = find('[data-gl-map]'), current = map?.querySelector('[aria-current]')?.dataset.glJump
    if (map) map.innerHTML = mapRows()
    if (current) map.querySelector('[data-gl-jump="' + current + '"]')?.setAttribute('aria-current', 'true')
  }

  function submit(id) {
    const saved = state.checks[id] ??= {}
    saved.answer ??= ''
    const check = checks.find(entry => entry.id === id), result = evaluateCheck(check, saved.answer)
    saved.graded = structuredClone(saved.answer)
    if (!result.missing) {
      saved.tries = (saved.tries ?? 0) + 1
      state.last = id
      delete saved.shown
    }
    save()
    refresh(id)
  }

  const active = target => lesson && target.closest?.('.gl-section, .gl-map, .gl-resume, .gl-reset')

  main.addEventListener('input', ({ target }) => {
    if (!active(target)) return
    const id = target.dataset.glAnswer
    if (id) {
      const saved = state.checks[id] ??= {}
      if (target.dataset.glRow !== undefined) {
        const answers = checks.find(check => check.id === id).rows.map((_, i) => bySlot(saved.answer, i))
        answers[target.dataset.glRow] = target.value
        saved.answer = answers
      } else saved.answer = target.value
      delete saved.shown
      save()
      refresh(id)
    } else if (target.dataset.glPredict) {
      state.predict = { ...state.predict, [target.dataset.glPredict]: target.value }
      save()
      const place = find('[data-gl-revisit]')
      if (place) place.outerHTML = revisitMarkup(sections().flatMap(section => section.parts).find(part => part.revisit).revisit, state)
    } else if (target.hasAttribute('data-gl-explain')) {
      state.explain = target.value
      save()
    }
  })

  main.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !active(event.target) || event.target.type !== 'text') return
    event.preventDefault()
    event.target.closest('.gl-entry').querySelector('button').click()
  })

  main.addEventListener('click', ({ target }) => {
    const button = target.closest('button')
    if (!button || !active(button)) return
    const { glSubmit, glShow, glJump, glUncover, glHint } = button.dataset
    if (glSubmit) return submit(glSubmit)
    if (glShow) {
      state.checks[glShow].shown = true
      state.last = glShow
      save()
      refresh(glShow)
      return find('[data-gl-check="' + glShow + '"] .gl-result').focus()
    }
    if (glJump) {
      const heading = find('#' + glJump)
      heading.focus({ preventScroll: true })
      return heading.scrollIntoView({ block: 'start' })
    }
    if (glUncover) {
      const [, id, index] = glUncover.match(/^(.+)-(\d+)$/)
      state.steps[id] = Math.max(state.steps[id] ?? 0, Number(index) + 1)
      save()
      const step = find('[data-gl-step="' + glUncover + '"]'), next = find('[data-gl-step="' + id + '-' + (Number(index) + 1) + '"]')
      button.hidden = true
      step.querySelector('.gl-step').hidden = false
      if (next) next.hidden = false
      return step.querySelector('h5').focus()
    }
    if (glHint) {
      const { problem } = sections().flatMap(section => section.parts).find(part => part.problem?.id === glHint)
      const shown = state.hints[glHint] = (state.hints[glHint] ?? 0) + 1
      save()
      const hint = find('[data-gl-problem="' + glHint + '"]').querySelectorAll('.gl-hints li')[shown - 1]
      hint.hidden = false
      button.textContent = hintButton(problem, shown)
      button.hidden = !button.textContent
      return hint.focus()
    }
    if (button.hasAttribute('data-gl-keep')) {
      const panel = button.closest('.gl-predict'), ready = state.predict?.choice !== undefined
      if (ready) { state.predict.kept = true; save() }
      const { predict } = lesson.opening.flatMap(section => section.parts).find(part => part.predict)
      panel.querySelector('.gl-result').innerHTML = '<p class="gl-verdict">' + (ready ? prose(predict.kept) : 'Choose one of the descriptions first.') + '</p>'
      return
    }
    if (button.hasAttribute('data-gl-compare')) {
      const ready = Boolean(state.explain?.trim())
      if (ready) { state.compared = true; save() }
      const { explain } = lesson.closing.flatMap(section => section.parts).find(part => part.explain)
      button.closest('.gl-explain').querySelector('.gl-result').innerHTML = ready ? compareMarkup(explain.answer) : '<p class="gl-verdict gl-missing">Write your own version first.</p>'
      return
    }
    if (button.hasAttribute('data-gl-reset')) {
      // Ask once more in place, because the answers cannot be brought back.
      if (button.dataset.glReset !== 'sure') {
        button.dataset.glReset = 'sure'
        button.textContent = 'Press again to clear them all'
        return
      }
      state = blank()
      save()
      rerender('#gl-' + sections()[0].id)
    }
  })

  return { view, bind }
}
