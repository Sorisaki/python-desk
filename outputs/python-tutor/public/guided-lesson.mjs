// Guided lessons: a long-form lesson drawn from data, with checks between the ideas, worked examples that
// hand over more of the work each time, and problems with hints. GUIDED-LESSONS.md describes the format.
//
// Answers here are practice. They are saved as one unscored draft for each lesson, so they return after a
// reload and travel with an export, and they never count as evidence. The scored checkpoint that follows
// the lesson in learn.mjs keeps its own identity and record.
import { equationLine, proseWithMath } from './math-typeset.mjs'
import { inline } from './lesson-notes.mjs'
import { studyFigure } from './study-figures.mjs'
import { amount, evaluateCheck, readAnswer, readNumber } from './guided-answers.mjs'
import { drawn, nudge, paintSketch, sketchMarkup, sketchPoint, sketchResult, stroke } from './guided-sketch.mjs'
import { relaxationLesson } from './math-lesson-relaxation.mjs'

export { evaluateCheck, readNumber }

export const guidedLessons = Object.fromEntries([relaxationLesson].map(lesson => [lesson.block, lesson]))

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
// Keep a number and its unit on one line.
const unit = /(\d) (?=(?:%|°C|µF|µm|kΩ|m\/s²|m\/s|km\/h|kg\/s|kg|cm|mm|ms|min|bar|g|N|V|J|A|m|s)(?![\p{L}\d]))/gu
// A thin space sets off a differential, as in −k dt.
const differentials = source => source.replace(/(?<=[\p{L}\d²³₀)]) (?=d[A-Za-z](?![A-Za-z/]))/gu, '\u2009')
// Keep a comma or full stop on the same line as the formula before it.
const prose = text => inline(text, part => proseWithMath(part.replace(unit, '$1\u00a0').replace(/\$[^$]+\$/g, differentials))
  .replace(/(<math class="prose-math"(?:(?!<\/math>).)*<\/math>)([,.;:?!)’”]+)/gs, '<span class="gl-keep">$1$2</span>'))

// Every check of a lesson in reading order, with its label and the section and problem it belongs to.
export function lessonChecks(lesson) {
  const found = []
  let number = 0, question = 0
  const visit = (parts, place) => {
    for (const part of parts ?? []) {
      if (part.check) {
        const label = part.check.label ?? (place.example ? 'Your turn ' + ++place.turn
          : place.later ? 'Question ' + ++question : 'Check ' + ++number)
        found.push({ ...part.check, ...place, label })
      }
      visit(part.parts, place)
      visit(part.split, place)
      visit(part.aside?.parts, place)
      visit(part.later?.parts, { ...place, later: true })
      if (part.example) {
        const example = { ...place, example: part.example.title, turn: 0 }
        for (const step of part.example.steps) visit(step.parts, example)
      }
      part.problem?.parts.forEach((check, i) => found.push({ ...check, ...place, problem: part.problem.id, label: 'Part ' + 'abcdef'[i] }))
    }
  }
  for (const section of [...lesson.opening, ...lesson.closing]) visit(section.parts, { section: section.id })
  return found
}

// A drill makes a new set of questions from a round number, so a reload brings back the same ones.
export function drillChecks(drill, round) {
  const set = drill.make(round)
  return { story: set.story, parts: set.parts.map((check, i) => ({ ...check, id: drill.id + '-' + check.id, drill: drill.id, label: 'Question ' + (i + 1) })) }
}

// ---------- Markup -----------------------------------------------------------------------------------
const came = result => result.came === undefined ? '' : 'That comes to ' + Number(result.came.toPrecision(4)).toString().replace('-', '−') + '. '
const bySlot = (value, i) => Array.isArray(value) ? value[i] ?? '' : ''

const currentGrade = saved => saved?.graded !== undefined && JSON.stringify(saved.graded) === JSON.stringify(saved.answer)

function resultMarkup(check, saved) {
  if (saved?.shown) {
    const answer = check.kind === 'choice' ? check.options[check.correct] : null
    return '<p class="gl-verdict gl-shown"><strong>The working.</strong> ' +
      (answer ? prose(answer[0]) + '. ' + prose(answer[1]) : check.kind === 'match' ? 'Each row now shows its kind and the reason.' : prose(check.right)) + '</p>'
  }
  if (!currentGrade(saved)) return ''
  const result = evaluateCheck(check, saved.graded)
  if (result.missing) return '<p class="gl-verdict gl-missing">' + escape(result.missing) + '</p>'
  return '<p class="gl-verdict ' + (result.ok ? 'gl-right' : 'gl-wrong') + '"><strong>' + (result.ok ? 'Right.' : 'Not yet.') + '</strong> ' + came(result) + prose(result.say) + '</p>' +
    (result.ok ? '' : '<button type="button" class="quiet" data-gl-show="' + check.id + '">Show the working</button>')
}

function rowNotes(check, saved) {
  if (saved?.shown) return check.rows.map(([, kind, why]) => '<strong>' + escape(check.options[kind]) + '.</strong> ' + prose(why))
  if (!saved?.graded) return check.rows.map(() => '')
  return evaluateCheck(check, saved.graded).rows?.map((row, i) => bySlot(saved.graded, i) !== bySlot(saved.answer, i) ? '' : (row.ok ? '<strong>Right.</strong> ' : '') + prose(row.say)) ?? check.rows.map(() => '')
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
    '" data-gl-answer="' + check.id + '" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" value="' + escape(saved?.answer) + '"' +
    (check.unit ? ' aria-describedby="' + id + '-unit"' : '') + '>' +
    (check.unit ? '<span class="gl-entry-unit" id="' + id + '-unit">' + escape(check.unit) + '</span>' : '') + submit + '</div>'
}

const checkMarkup = (check, state) => '<section class="gl-check" data-gl-check="' + check.id + '" aria-label="' + escape(check.label) + '">' +
  '<p class="gl-tag">' + escape(check.label) + '</p>' + answerMarkup(check, state.checks[check.id]) +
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

function predictionError(predict, saved) {
  if (saved?.choice === undefined) return 'Choose one of the descriptions first.'
  if (!saved.number?.trim()) return ''
  const speed = amount(readAnswer(saved.number), predict.unit)
  if (speed === null) return 'Enter a speed in ' + predict.unit + ' or an equivalent unit such as km/h, or leave the number blank.'
  return speed < 0 ? 'Speed is a magnitude. Give a non-negative number, or leave it blank.' : ''
}

function predictMarkup(predict, state) {
  const saved = state.predict ?? {}
  const message = saved.kept ? predictionError(predict, saved) || predict.kept : ''
  return '<section class="gl-check gl-predict" aria-label="Your prediction"><p class="gl-tag">Predict</p><fieldset class="gl-choice"><legend>' + prose(predict.prompt) +
    '</legend><div class="learn-options">' + predict.options.map((option, i) => '<label><input type="radio" name="gl-predict" value="' + i + '" data-gl-predict="choice"' +
      (saved.choice === String(i) ? ' checked' : '') + '> <span>' + prose(option) + '</span></label>').join('') + '</div></fieldset>' +
    (predict.sketch ? '<p class="gl-prompt" id="gl-sketch-prompt">' + prose(predict.sketch.prompt) + '</p>' + sketchMarkup(predict.sketch, saved.curve) +
      '<p class="gl-sketch-tools"><button type="button" class="quiet" data-gl-sketch-clear' + (drawn(saved.curve) ? '' : ' hidden') + '>Clear the sketch</button></p>' : '') +
    '<label class="gl-prompt" for="gl-predict-number">' + prose(predict.number) + ' (optional)</label><div class="gl-entry"><input type="text" id="gl-predict-number" data-gl-predict="number" autocomplete="off" maxlength="80" aria-describedby="gl-predict-unit" value="' +
    escape(saved.number) + '"><span class="gl-entry-unit" id="gl-predict-unit">' + escape(predict.unit) + '</span><button type="button" data-gl-keep>Keep my guess</button></div>' +
    '<div class="gl-result" role="status">' + (message ? '<p class="gl-verdict">' + prose(message) + '</p>' : '') + '</div></section>'
}

function revisitMarkup(revisit, state, sketch) {
  const { choice, number, curve } = state.predict ?? {}
  const guess = amount(readAnswer(number), 'm/s')
  return '<section class="gl-revisit" data-gl-revisit><h4>' + escape(revisit.title) + '</h4><p>' + prose(revisit.replies[choice] ?? revisit.none) + '</p><p>' +
    prose((guess === null || guess < 0 ? '' : revisit.number(Number(guess.toPrecision(4))) + ' ') + revisit.answer) + '</p>' + (sketch ? sketchResult(sketch, curve) : '') + '</section>'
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

const untried = (problem, state) => problem.parts.filter(part => !state.checks[part.id]?.tries && !state.checks[part.id]?.shown)
function lockMarkup(problem, remaining) {
  if (!remaining.length) return ''
  const next = remaining[0], letter = 'abcdef'[problem.parts.indexOf(next)]
  return 'Try ' + (remaining.length === 1 ? 'one more part' : remaining.length + ' more parts') + ' to unlock the full solution. ' +
    '<button type="button" class="quiet" data-gl-to="' + next.id + '">Go to part ' + letter + '</button>'
}
const hintButton = (problem, shown) => shown < problem.hints.length ? 'Show hint ' + (shown + 1) + ' of ' + problem.hints.length : ''

function problemMarkup(problem, state, draw, number, indexed) {
  const shown = state.hints[problem.id] ?? 0, remaining = untried(problem, state), open = !remaining.length
  return '<section class="gl-problem" data-gl-problem="' + problem.id + '" aria-labelledby="gl-problem-' + problem.id + '"><p class="gl-tag">Problem ' + number + (problem.tag ? ' · ' + escape(problem.tag) : '') + '</p>' +
    '<h4 tabindex="-1" id="gl-problem-' + problem.id + '">' + escape(problem.title) + '</h4>' + (problem.art ? '<div class="gl-story">' : '') + '<p class="gl-question">' + prose(problem.story) + '</p>' +
    (problem.art ? draw([{ art: problem.art }]) + '</div>' : '') + draw(problem.parts.map(check => ({ check }))) +
    '<div class="gl-help"><ol class="gl-hints" aria-label="Hints">' + problem.hints.map((hint, i) => '<li' + (i < shown ? '' : ' hidden') + ' tabindex="-1">' + prose(hint) + '</li>').join('') + '</ol>' +
    '<button type="button" class="quiet" data-gl-hint="' + problem.id + '"' + (hintButton(problem, shown) ? '' : ' hidden') + '>' + hintButton(problem, shown) + '</button>' +
    '<p class="gl-locked"' + (open ? ' hidden' : '') + '>' + lockMarkup(problem, remaining) + '</p>' +
    '<details class="study-disclosure gl-solution"' + (open ? '' : ' hidden') + '><summary>Full solution</summary>' + draw(problem.solution) + '</details></div>' +
    (indexed ? '<button type="button" class="quiet gl-back" data-gl-jump="gl-problem-list">Back to the problem list</button>' : '') + '</section>'
}

const explainMarkup = ({ id, prompt, ...model }, state) => '<section class="gl-check gl-explain" aria-label="Explain it back"><p class="gl-tag">Explain it back</p>' +
  '<label class="gl-prompt" for="gl-' + id + '">' + prose(prompt) + '</label><textarea id="gl-' + id + '" data-gl-explain rows="5" maxlength="3000">' + escape(state.explain) + '</textarea>' +
  '<button type="button" data-gl-compare>Compare with a model answer</button><div class="gl-result" role="status">' +
  (state.compared ? compareMarkup(model, state) : '') + '</div></section>'
// Comparing is easier with the ideas listed one at a time. A missing idea leads back to its section.
const compareMarkup = ({ answer, points }, state) => '<p class="gl-verdict"><strong>One way to say it.</strong> ' + prose(answer) + '</p>' +
  (points ? '<fieldset class="gl-points"><legend>Tick what yours said as well.</legend>' + points.map(([point, section], i) => '<div><label><input type="checkbox" data-gl-point="' + i + '"' +
    (state.points?.[i] ? ' checked' : '') + '> <span>' + prose(point) + '</span></label><button type="button" class="quiet" data-gl-jump="gl-' + section + '">Read it again</button></div>').join('') + '</fieldset>' : '')

const roundState = (state, drill) => ({ round: 1, done: 0, clean: 0, ...state.drills?.[drill.id] })
const tally = ({ done, clean }) => done ? 'Sets finished: ' + done + '. Finished with no mistakes: ' + clean + '.' : ''
function drillMarkup(drill, state, draw) {
  const own = roundState(state, drill), set = drillChecks(drill, own.round)
  return '<section class="gl-drill" data-gl-drill="' + drill.id + '" aria-labelledby="gl-drill-' + drill.id + '"><p class="gl-tag">Fresh questions · as many as you like</p><h4 id="gl-drill-' + drill.id + '" tabindex="-1">' +
    escape(drill.title) + '</h4><p class="gl-question">' + prose(set.story) + '</p>' + draw(set.parts.map(check => ({ check }))) +
    '<div class="gl-drill-foot"><button type="button" data-gl-another="' + drill.id + '">Give me another</button><p role="status">' + tally(own) + '</p></div></section>'
}

const day = 24 * 60 * 60 * 1000
const symbolMarkup = symbols => symbols ? '<details class="gl-symbols learn-blocks" data-folded><summary>Symbols</summary><dl>' +
  symbols.map(([symbol, meaning]) => '<div><dt>' + prose('$' + symbol + '$') + '</dt><dd>' + prose(meaning) + '</dd></div>').join('') + '</dl></details>' : ''

const blank = () => ({ checks: {}, steps: {}, hints: {} })

export function createGuidedLessons({ main, store, rerender }) {
  let lesson, checks, state, observer, dragging, playing, workspace
  const key = () => ({ id: 'guided-' + lesson.block, version: lesson.version })
  const save = () => store.saveCheckpoint(key(), state)
  const find = selector => main.querySelector(selector)
  const sections = () => [...lesson.opening, ...lesson.closing]
  const parts = () => sections().flatMap(section => section.parts)
  const drills = () => parts().filter(part => part.drill).map(part => part.drill)
  const lookup = id => checks.find(check => check.id === id) ?? drills().flatMap(drill => drillChecks(drill, roundState(state, drill).round).parts).find(check => check.id === id)
  const right = check => {
    const saved = state.checks[check.id]
    return currentGrade(saved) && !saved.shown && evaluateCheck(check, saved.graded).ok === true
  }

  // One renderer walks the parts of every section, step, solution and aside.
  function painter() {
    let problemNumber = 0
    const indexed = parts().some(part => part.problemIndex)
    const sketch = lesson.opening.flatMap(section => section.parts).find(part => part.predict)?.predict.sketch
    const draw = parts => parts.map(part => {
      const gloss = part.gloss ? '<aside class="gl-gloss" aria-label="Margin note">' + prose(part.gloss) + '</aside>' : ''
      if (part.text) return '<p>' + prose(part.text) + (part.link ? ' <a href="' + escape(part.link[0]) + '">' + escape(part.link[1]) + '</a>' : '') + '</p>' + gloss
      if (part.ask) return '<p class="gl-ask">' + prose(part.ask) + '</p>'
      if (part.small) return '<p class="gl-small">' + prose(part.small) + '</p>'
      if (part.eq) return '<div class="gl-eq' + (part.key ? ' gl-key' : '') + '">' + equation(part.eq, part.unit) + '</div>' + gloss
      if (part.list) return (part.ordered ? '<ol' : '<ul') + ' class="gl-list">' + part.list.map(item => '<li>' + prose(item) + '</li>').join('') + (part.ordered ? '</ol>' : '</ul>')
      if (part.beside) return '<div class="gl-beside"><div>' + draw(part.parts) + '</div><figure class="gl-art gl-art-' + part.beside + '">' + lesson.art[part.beside]() + '</figure></div>'
      if (part.split) return '<div class="gl-split">' + draw(part.split) + '</div>'
      if (part.art) return '<figure class="gl-art gl-art-' + part.art + '">' + lesson.art[part.art]() + (part.caption ? '<figcaption>' + prose(part.caption) + '</figcaption>' : '') + '</figure>'
      if (part.table) return tableMarkup(part.table)
      if (part.figure) return '<div class="gl-figure">' + studyFigure(part.figure) +
        (part.play ? '<p class="gl-play"><button type="button" data-gl-play="' + part.play.key + '">' + escape(part.play.label) + '</button></p>' : '') + '</div>'
      if (part.derive) return deriveMarkup(part.derive)
      if (part.experiment) return '<button type="button" data-gl-experiment="' + escape(part.experiment) + '">' + escape(part.label) + '</button>'
      if (part.aside) return '<details class="study-disclosure gl-aside"><summary>' + escape(part.aside.title) + '</summary>' + draw(part.aside.parts) + '</details>'
      if (part.after) return '<div class="gl-after" data-gl-after="' + part.after + '"' + (state.checks[part.after]?.shown || right(checks.find(check => check.id === part.after)) ? '' : ' hidden') + '>' + draw(part.parts) + '</div>'
      if (part.predict) return predictMarkup(part.predict, state)
      if (part.check) return checkMarkup(part.check.label ? part.check : checks.find(check => check.id === part.check.id), state)
      if (part.drill) return drillMarkup(part.drill, state, draw)
      if (part.later) return laterMarkup(part.later, draw)
      if (part.loose) return '<section class="gl-loose" data-gl-loose>' + looseMarkup(part.loose) + '</section>'
      if (part.example) return exampleMarkup(part.example, state, draw)
      if (part.problemIndex) return problemIndex()
      if (part.problem) return problemMarkup(part.problem, state, draw, ++problemNumber, indexed)
      if (part.revisit) return revisitMarkup(part.revisit, state, sketch)
      if (part.explain) return explainMarkup(part.explain, state)
      throw Error('Unknown part of a guided lesson: ' + Object.keys(part).join(', '))
    }).join('')
    return draw
  }

  // The questions for another day stay folded until the learner asks for them or a night has passed.
  const laterChecks = () => checks.filter(check => check.later)
  const elapsed = () => state.since ? Date.now() - state.since : 0
  const due = () => elapsed() >= day * .75 && !laterChecks().some(check => state.checks[check.id]?.tries)
  function laterMarkup(later, draw) {
    const open = state.later || due() || laterChecks().some(check => state.checks[check.id]?.tries)
    return '<div class="gl-later" data-gl-later>' + (open ? '' : '<p>' + prose(later.wait) + '</p><button type="button" data-gl-open>' + escape(later.button) + '</button>') +
      '<div class="gl-later-questions" tabindex="-1"' + (open ? '' : ' hidden') + '>' + draw(later.parts) + '</div></div>'
  }

  function checkName(check) {
    const problem = check.problem && parts().find(part => part.problem?.id === check.problem).problem
    const prefix = problem?.title ?? check.example ?? sections().find(section => section.id === check.section).title
    return prefix + ', ' + check.label.toLowerCase()
  }

  // Answers that were wrong, or whose working was opened, with a way back to each.
  function looseMarkup(loose) {
    const open = checks.filter(check => !right(check) && (state.checks[check.id]?.tries || state.checks[check.id]?.shown))
    return '<h4 id="gl-loose-title" tabindex="-1">' + escape(loose.title) + '</h4>' + (open.length ? '<p>' + prose(loose.some) + '</p><ul>' + open.map(check =>
      '<li><button type="button" class="quiet" data-gl-to="' + check.id + '">' + escape(checkName(check)) + '</button></li>').join('') + '</ul>' :
      '<p>' + prose(checks.some(check => state.checks[check.id]?.tries) ? loose.none : loose.blank) + '</p>')
  }

  const sectionMarkup = (section, number, draw) => '<div class="gl-section' + (number === 1 ? ' gl-first' : '') + '" data-gl-section="' + section.id + '">' +
    '<h3 id="gl-' + section.id + '" tabindex="-1"><span class="gl-number">' + number + '</span> ' + escape(section.title) + '</h3>' + draw(section.parts) + '</div>'

  function countMarkup(own) {
    if (!own.length) return ''
    const n = own.filter(right).length, done = n === own.length
    return '<span class="gl-count' + (done ? ' gl-done' : '') + '"><span aria-hidden="true">' + (done ? '✓' : n + '/' + own.length) +
      '</span><span class="visually-hidden">' + n + ' of ' + own.length + ' answers right</span></span>'
  }
  function problemIndex() {
    return '<nav class="gl-problem-index" id="gl-problem-list" tabindex="-1" aria-label="Problems in this lesson">' +
      parts().filter(part => part.problem).map(({ problem }, i) =>
        '<button type="button" data-gl-jump="gl-problem-' + problem.id + '"><span class="gl-number">' + (i + 1) + '</span><span>' +
        escape(problem.title) + '</span>' + countMarkup(problem.parts) + '</button>').join('') + '</nav>'
  }
  function mapRows() {
    return sections().map((section, i) => {
      return '<li><button type="button" data-gl-jump="gl-' + section.id + '"><span class="gl-number">' + (i + 1) + '</span><span>' + escape(section.title) + '</span>' +
        countMarkup(checks.filter(check => check.section === section.id)) + '</button></li>'
    }).join('') + '<li><button type="button" data-jump-checkpoint><span class="gl-number">' + (sections().length + 1) + '</span><span>Checkpoint</span></button></li>'
  }

  // The Python runner redraws the whole page when an input changes or a job
  // finishes. Carry the controls and disclosures through that redraw only.
  const panels = '.gl-aside, .gl-solution, .gl-symbols, .gl-map'
  function workspaceSnapshot() {
    const controls = new Map()
    for (const panel of main.querySelectorAll('.gl-figure [data-study-figure]')) {
      controls.set(panel.dataset.studyFigure, new Map([...panel.querySelectorAll('[data-key]')].map(input => [input.dataset.key, input.value])))
    }
    return { controls, open: [...main.querySelectorAll(panels)].map(panel => panel.open) }
  }

  function view(block) {
    workspace = lesson && lesson.block === block.id ? workspaceSnapshot() : null
    // Every page of the course passes through here, so stop following the sections of the last one.
    observer?.abort()
    lesson = guidedLessons[block.id]
    if (!lesson) return null
    checks = lessonChecks(lesson)
    state = { ...blank(), ...store.checkpointDraft(key()) }
    playing = undefined
    const draw = painter(), last = checks.find(check => check.id === state.last)
    const place = last && sections().find(section => section.id === last.section), later = parts().some(part => part.later) && due() && sections().find(section => section.parts.some(part => part.later))
    const days = Math.max(1, Math.round(elapsed() / day))
    return {
      map: symbolMarkup(lesson.symbols) + '<details class="gl-map learn-blocks"><summary>In this lesson</summary><nav aria-label="Sections of this lesson"><ol data-gl-map>' + mapRows() + '</ol></nav></details>',
      opening: (place || later ? '<p class="gl-resume">' + (place ? '<button type="button" data-gl-jump="gl-' + place.id + '">Continue at ' + (sections().indexOf(place) + 1) + '. ' + escape(place.title) + '</button>' : '') +
        (last ? '<button type="button" class="quiet" data-gl-to="' + last.id + '">Last question · ' + escape(last.problem || last.example ? checkName(last) : last.label) + '</button>' : '') +
        (later ? '<button type="button" data-gl-jump="gl-' + later.id + '">Try ' + laterChecks().length + ' questions from memory</button><span>You started this lesson ' + (days === 1 ? 'yesterday' : days + ' days ago') + '.</span>' : '') + '</p>' : '') +
        lesson.opening.map((section, i) => sectionMarkup(section, i + 1, draw)).join(''),
      closing: lesson.closing.map((section, i) => sectionMarkup(section, lesson.opening.length + i + 1, draw)).join('') +
        '<p class="gl-reset small muted"><span>Answers in this lesson are saved in this browser for your own use. Only the checkpoint below is scored.</span> <button type="button" class="quiet" data-gl-reset>Clear my practice answers</button></p>'
    }
  }

  // Mark the section being read in the map.
  function bind() {
    // The figure kit reads these controls when it draws the initial frame.
    if (workspace) {
      for (const panel of main.querySelectorAll('.gl-figure [data-study-figure]')) {
        const saved = workspace.controls.get(panel.dataset.studyFigure)
        for (const input of panel.querySelectorAll('[data-key]')) {
          if (saved?.has(input.dataset.key)) input.value = saved.get(input.dataset.key)
        }
      }
      main.querySelectorAll(panels).forEach((panel, i) => {
        if (workspace.open[i] !== undefined && !panel.hidden) panel.open = workspace.open[i]
      })
      workspace = null
    }
    // Keep playback next to the clock, in reach when the pictures stack on a phone.
    for (const play of main.querySelectorAll('.gl-play')) {
      play.closest('.gl-figure').querySelector('.study-inputs').append(play)
    }
    const map = find('[data-gl-map]')
    if (!map) return
    // Move only the sticky rail. scrollIntoView here would also move the lesson.
    const rail = map.closest('.gl-rail'), summary = map.closest('details').querySelector('summary')
    const revealRow = row => {
      if (!rail || !row?.offsetHeight || rail.scrollHeight <= rail.clientHeight || rail.contains(document.activeElement)) return
      const bounds = rail.getBoundingClientRect(), item = row.getBoundingClientRect()
      const top = bounds.top + summary.offsetHeight
      if (item.bottom > bounds.bottom) rail.scrollTop += item.bottom - bounds.bottom + 4
      else if (item.top < top) rail.scrollTop -= top - item.top + 4
    }
    // Follow headings, including the whole stretch of runnable content between
    // the last opening section and the first closing section.
    const heads = [...main.querySelectorAll('.gl-section > h3, #checkpoint-title')]
    observer = new AbortController()
    const mark = () => {
      const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const here = atEnd ? heads.at(-1) : heads.findLast(h => h.getBoundingClientRect().top <= innerHeight * 0.32) ?? heads[0]
      const current = map.querySelector('[aria-current]')
      const next = map.querySelector(here.id === 'checkpoint-title' ? '[data-jump-checkpoint]' : '[data-gl-jump="' + here.id + '"]')
      if (current !== next) {
        current?.removeAttribute('aria-current')
        next?.setAttribute('aria-current', 'true')
        revealRow(next)
      }
    }
    window.addEventListener('scroll', mark, { passive: true, signal: observer.signal })
    window.addEventListener('resize', () => {
      mark()
      revealRow(map.querySelector('[aria-current]'))
    }, { signal: observer.signal })
    mark()
  }

  // Change only the parts of the page that depend on one answer, so the reader keeps their place.
  function refresh(id) {
    const check = lookup(id), saved = state.checks[id]
    const panel = find('[data-gl-check="' + id + '"]')
    panel.querySelector('.gl-result').innerHTML = resultMarkup(check, saved)
    if (check.kind === 'match') rowNotes(check, saved).forEach((note, i) => { panel.querySelector('[data-gl-note="' + i + '"]').innerHTML = note })
    const after = find('[data-gl-after="' + id + '"]')
    if (after) after.hidden = !(saved.shown || right(check))
    if (check.drill) finishSet(check.drill)
    const loose = find('[data-gl-loose]')
    if (loose) loose.innerHTML = looseMarkup(parts().find(part => part.loose).loose)
    const problem = check.problem && parts().find(part => part.problem?.id === check.problem)?.problem
    if (problem) {
      const panel = find('[data-gl-problem="' + problem.id + '"]')
      const lock = panel.querySelector('.gl-locked'), remaining = untried(problem, state)
      lock.hidden = !remaining.length
      lock.innerHTML = lockMarkup(problem, remaining)
      panel.querySelector('.gl-solution').hidden = Boolean(remaining.length)
      const count = find('[data-gl-jump="gl-problem-' + problem.id + '"] .gl-count')
      if (count) count.outerHTML = countMarkup(problem.parts)
    }
    const count = find('[data-gl-map] [data-gl-jump="gl-' + check.section + '"] .gl-count')
    if (count) count.outerHTML = countMarkup(checks.filter(item => item.section === check.section))
  }

  // Count a set once, when its last question is right.
  function finishSet(id) {
    const drill = drills().find(entry => entry.id === id), own = roundState(state, drill)
    const saved = drillChecks(drill, own.round).parts.map(check => ({ ok: right(check), tries: state.checks[check.id]?.tries }))
    if (own.finished || !saved.every(entry => entry.ok)) return
    state.drills = { ...state.drills, [id]: { ...own, finished: true, done: own.done + 1, clean: own.clean + (saved.every(entry => entry.tries === 1) ? 1 : 0) } }
    save()
    find('[data-gl-drill="' + id + '"] [role="status"]:not(.gl-result)').textContent = 'All right. ' + tally(state.drills[id])
  }

  function submit(id) {
    const saved = state.checks[id] ??= {}
    saved.answer ??= ''
    const check = lookup(id), result = evaluateCheck(check, saved.answer)
    saved.graded = structuredClone(saved.answer)
    if (!result.missing) {
      saved.tries = (saved.tries ?? 0) + 1
      state.since ??= Date.now()
      if (!check.drill) state.last = id
      delete saved.shown
    }
    save()
    refresh(id)
  }

  const predict = () => parts().find(part => part.predict)?.predict
  function editPrediction() {
    delete state.predict.kept
    const feedback = find('.gl-predict .gl-result')
    if (feedback) feedback.textContent = ''
  }
  function revisitGuess() {
    const place = find('[data-gl-revisit]')
    if (place) place.outerHTML = revisitMarkup(parts().find(part => part.revisit).revisit, state, predict()?.sketch)
  }

  // ---------- The sketch ----------
  function keepCurve(element, curve) {
    state.predict = { ...state.predict, curve }
    paintSketch(element, predict().sketch, curve)
    find('[data-gl-sketch-clear]').hidden = !drawn(curve)
  }
  function settleCurve() {
    editPrediction()
    save()
    revisitGuess()
  }
  main.addEventListener('pointerdown', event => {
    if (playing && event.target.closest?.('[data-scrub]')) playing()
    const element = event.target.closest?.('[data-gl-sketch]')
    if (!element || !active(element) || dragging || !event.isPrimary || event.button !== 0) return
    const { sketch } = predict(), held = event.target.closest('[data-gl-handle]')?.dataset.glHandle, at = sketchPoint(element, sketch, event)
    dragging = { element, id: event.pointerId, at, held: held === undefined ? undefined : Number(held) }
    element.setPointerCapture(event.pointerId)
    if (held === undefined || event.target.closest('.gl-undrawn')) keepCurve(element, stroke(sketch, state.predict?.curve, at, at, dragging.held))
  })
  main.addEventListener('pointermove', event => {
    if (event.pointerId !== dragging?.id) return
    const { sketch } = predict(), at = sketchPoint(dragging.element, sketch, event)
    keepCurve(dragging.element, stroke(sketch, state.predict?.curve, dragging.at, at, dragging.held))
    dragging.at = at
  })
  main.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== dragging?.id) return
    dragging = undefined
    settleCurve()
  })

  // ---------- Play a figure ----------
  // Move the figure's own slider in real time, so that the picture and the readout stay one thing.
  function play(button) {
    const panel = button.closest('.gl-figure'), slider = panel.querySelector('[data-key="' + button.dataset.glPlay + '"]'), words = panel.querySelector('.study-readout')
    const label = button.textContent, end = Number(slider.max), still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const stop = () => {
      playing = undefined
      words.removeAttribute('aria-live')
      button.textContent = label
    }
    if (playing) return playing()
    playing = stop
    button.textContent = 'Pause'
    // A screen reader hears the last line instead of every frame.
    words.setAttribute('aria-live', 'off')
    const from = Number(slider.value) >= end ? 0 : Number(slider.value)
    let start, last
    const tick = now => {
      if (playing !== stop || !slider.isConnected) return
      start ??= now
      const time = Math.min(end, from + (now - start) / 1000), shown = still ? Math.floor(time * 2) / 2 : time
      slider.value = String(time >= end ? end : shown)
      const finished = Number(slider.value) >= end
      if (finished) stop()
      if (slider.value !== last) {
        last = slider.value
        slider.dispatchEvent(new Event('input', { bubbles: true }))
      }
      if (!finished) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }

  const active = target => lesson && target.closest?.('.gl-section, .gl-map, .gl-resume, .gl-reset')

  main.addEventListener('input', ({ target, isTrusted }) => {
    if (!active(target)) return
    if (playing && isTrusted && target.closest('.gl-figure')) playing()
    const id = target.dataset.glAnswer
    if (id) {
      const saved = state.checks[id] ??= {}
      if (target.dataset.glRow !== undefined) {
        const answers = lookup(id).rows.map((_, i) => bySlot(saved.answer, i))
        answers[target.dataset.glRow] = target.value
        saved.answer = answers
      } else saved.answer = target.value
      // A half-typed calculation should be resumable without counting as an attempt.
      if (!lookup(id).drill) state.last = id
      delete saved.shown
      save()
      refresh(id)
    } else if (target.dataset.glPredict) {
      state.predict = { ...state.predict, [target.dataset.glPredict]: target.value }
      editPrediction()
      save()
      revisitGuess()
    } else if (target.dataset.glPoint) {
      state.points = Object.assign([], state.points, { [target.dataset.glPoint]: target.checked })
      save()
    } else if (target.hasAttribute('data-gl-explain')) {
      state.explain = target.value
      save()
    }
  })

  main.addEventListener('keydown', event => {
    const handle = event.target.closest?.('[data-gl-handle]')
    if (handle && active(handle)) {
      const next = nudge(predict().sketch, state.predict?.curve, Number(handle.dataset.glHandle), event.key)
      if (!next) return
      event.preventDefault()
      keepCurve(handle.closest('[data-gl-sketch]'), next)
      return settleCurve()
    }
    if (event.key !== 'Enter' || event.isComposing || !active(event.target) || event.target.type !== 'text') return
    event.preventDefault()
    event.target.closest('.gl-entry').querySelector('button').click()
  })

  main.addEventListener('click', ({ target }) => {
    const button = target.closest('button')
    if (!button || !active(button)) return
    if (playing && button.hasAttribute('data-preset')) playing()
    const { glSubmit, glShow, glJump, glUncover, glHint, glAnother, glTo } = button.dataset
    if (button.dataset.glExperiment) {
      const input = find('#math-input')
      if (!input || input.disabled) return
      input.value = button.dataset.glExperiment
      // Use the same save, redraw and focus path as choosing the option by hand.
      input.dispatchEvent(new Event('input', { bubbles: true }))
      return
    }
    if (glSubmit) return submit(glSubmit)
    if (glShow) {
      state.checks[glShow].shown = true
      if (!lookup(glShow).drill) state.last = glShow
      save()
      refresh(glShow)
      return find('[data-gl-check="' + glShow + '"] .gl-result').focus()
    }
    if (glJump) {
      const heading = find('#' + glJump)
      heading.focus({ preventScroll: true })
      return heading.scrollIntoView({ block: 'start' })
    }
    if (glTo) {
      const panel = find('[data-gl-check="' + glTo + '"]')
      if (button.closest('[data-gl-loose]')) {
        find('[data-gl-return]')?.remove()
        panel.insertAdjacentHTML('beforeend', '<button type="button" class="quiet" data-gl-return data-gl-jump="gl-loose-title">Back to Loose ends</button>')
      }
      for (let node = panel.parentElement; node && node !== main; node = node.parentElement)
        if (node.tagName === 'DETAILS') node.open = true
      const field = panel.querySelector('input:checked') ?? panel.querySelector('input, select')
      field.focus({ preventScroll: true })
      return panel.scrollIntoView({ block: 'center' })
    }
    if (glAnother) {
      const drill = drills().find(entry => entry.id === glAnother), { finished, ...own } = roundState(state, drill)
      for (const check of drillChecks(drill, own.round).parts) delete state.checks[check.id]
      state.drills = { ...state.drills, [glAnother]: { ...own, round: own.round + 1 } }
      save()
      find('[data-gl-drill="' + glAnother + '"]').outerHTML = drillMarkup(drill, state, painter())
      return find('#gl-drill-' + glAnother).focus()
    }
    if (button.dataset.glPlay) return play(button)
    if (button.hasAttribute('data-gl-open')) {
      state.later = true
      save()
      const questions = find('.gl-later-questions')
      questions.hidden = false
      while (questions.previousElementSibling) questions.previousElementSibling.remove()
      return questions.focus()
    }
    if (button.hasAttribute('data-gl-sketch-clear')) {
      const element = find('[data-gl-sketch]')
      delete state.predict.curve
      paintSketch(element, predict().sketch)
      button.hidden = true
      settleCurve()
      return element.querySelector('[data-gl-handle]').focus()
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
      const { problem } = parts().find(part => part.problem?.id === glHint)
      const shown = state.hints[glHint] = (state.hints[glHint] ?? 0) + 1
      save()
      const hint = find('[data-gl-problem="' + glHint + '"]').querySelectorAll('.gl-hints li')[shown - 1]
      hint.hidden = false
      button.textContent = hintButton(problem, shown)
      button.hidden = !button.textContent
      return hint.focus()
    }
    if (button.hasAttribute('data-gl-keep')) {
      const panel = button.closest('.gl-predict'), error = predictionError(predict(), state.predict)
      if (!error) { state.predict.kept = true; save() }
      panel.querySelector('.gl-result').innerHTML = '<p class="gl-verdict">' + prose(error || predict().kept) + '</p>'
      return
    }
    if (button.hasAttribute('data-gl-compare')) {
      const ready = Boolean(state.explain?.trim())
      if (ready) { state.compared = true; save() }
      const { explain } = parts().find(part => part.explain)
      button.closest('.gl-explain').querySelector('.gl-result').innerHTML = ready ? compareMarkup(explain, state) : '<p class="gl-verdict gl-missing">Write your own version first.</p>'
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
      const first = sections()[0].id
      lesson = undefined
      rerender('#gl-' + first)
    }
  })

  return { view, bind }
}
