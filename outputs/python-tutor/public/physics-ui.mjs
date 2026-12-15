import { createFieldwork, generatorLink } from './physics-fieldwork-ui.mjs'
import { mechanicsGuide } from './mechanics-bridges.mjs'
import { bindFieldLab, fieldLab } from './mechanics-labs.mjs'
import { courseArt } from './course-art.mjs'
import { partFigures } from './study-figures.mjs'
import { labels, taskKey } from './bank.mjs'
import { createMathTextbook } from './math-textbook.mjs'
import { bookChapter, mathReadingURL, pythonLessonURL, strands } from './math-model.mjs'
import { physicsBook, physicsTopics, physicsTrack } from './physics-course.mjs'
import { physicsModelNotes } from './physics-model-notes.mjs'
import { torqueSign, turningLabel } from './physics-equilibrium.mjs'
import { createPhysicsVisuals } from './physics-visual-ui.mjs'
import { physicsBookURL, physicsBridges, physicsSourceReturn } from './physics-routes.mjs'
import { createPhysicsDiagnostics, diagnosticStage, misconceptionCard } from './physics-diagnostic-ui.mjs'
import { rungs } from './physics-problems-mechanics.mjs'
import { physicsStages } from './physics-stages.mjs'
import { bindStage, stageMarkup } from './physics-stage.mjs'
import { bindOpener, openerMarkup } from './physics-stage-opener.mjs'
import { historyMarkup } from './physics-history.mjs'
import { physicsSimsByPart } from './physics-sims.mjs'
import { bindSim, simById, simMarkup } from './physics-sim-ui.mjs'
import { physicsMathPaths, physicsMathBridges } from './physics-math-paths.mjs'
import { mathsPanel, bindMathLab } from './physics-math-labs.mjs'
import { lessonIllustration } from './physics-lesson-illustrations.mjs'
import { equationLine, studyText } from './math-typeset.mjs'

const strand = { id: 'physics', title: 'Physics' }
const findChapter = id => physicsBook.chapters.find(chapter => chapter.id === id)
const lessonURL = (id, part) => '/physics#learn/' + id + '@1/' + part
const practiceURL = (task, origin) => '/physics#practice/' + taskKey(task) + (origin ? '//' + origin : '')

export function createPhysicsUI({ main, escape, heading, breadcrumbs, findPractice, pythonCourse, runner, status, busy }) {
  const link = (url, label, css) => `<a href="${escape(url)}"${css ? ' class="' + css + '"' : ''}>${escape(label)}</a>`
  const diagnostics = createPhysicsDiagnostics({ escape, storage: localStorage, lessonURL })
  diagnostics.attach(main)
  const fieldwork = createFieldwork({ main, escape, heading, breadcrumbs, storage: localStorage, lessonURL })
  const applications = part => physicsTrack.bank.filter(task => task.objective === part.id && (task.optional || task.kind === 'transfer'))
  const bridge = (key, surface) => {
    if (!key) return ''
    const entry = physicsBridges[key]
    const origin = 'physics:' + key + ':' + surface
    const mathStrand = strands.find(strand => strand.id === entry.strand)
    const url = mathStrand ? mathReadingURL(mathStrand, entry.reading, origin, entry.heading) : entry.cpp ?
      '/cpp#learn/' + entry.codeChapter + '@1/' + entry.cpp + '/' + origin :
      pythonLessonURL(pythonCourse, entry.python) + '/' + origin
    return '<li>' + link(url, entry.label) + '<p class="small muted">' + escape(entry.text) + '</p></li>'
  }

  function mathsFor(id, surface, origin) {
    const path = physicsMathPaths[id]
    if (!path) return ''
    const links = path.keys.map(key => {
      const entry = physicsMathBridges[key]
      const strand = { id: entry.strand }
      const section = bookChapter(strand, entry.reading).parts.find(part => part.id === entry.heading)
      const url = mathReadingURL(strand, entry.reading, 'physics:' + key + ':' + surface, entry.heading)
      return '<details class="study-disclosure"><summary>' + escape(entry.label) + '</summary><p>' +
        studyText(section.prose[0]) + '</p>' + link(url, 'Open the Maths reading · ' + section.title) + '</details>'
    })
    const task = physicsTrack.bank.find(task => task.mathsLab && task.objective === id)
    const challenge = task ? link(practiceURL(task, origin), 'Try with Python · ' + task.title) : ''
    return mathsPanel(id, path, links, challenge)
  }

  const refresherList = (entries, surface) => entries.length
    ? '<aside class="related-paths"><h3>Optional refreshers</h3><ul>' +
      entries.map(([key]) => bridge(key, surface)).join('') + '</ul></aside>' : ''

  const diagram = ({ caption, description, arrows }) =>
    '<figure class="math-book-graph physics-diagram"><figcaption>' + escape(caption) + '</figcaption>' +
    '<svg viewBox="0 0 400 170" role="img" aria-label="' + escape(description) + '">' +
    '<circle cx="200" cy="83" r="5"/>' + arrows.map(({ end: [x, y], label, at: [tx, ty], anchor = 'start' }) => {
      const length = Math.hypot(x, y)
      const ux = x / length, uy = y / length
      const baseX = 200 + x - 10 * ux, baseY = 83 + y - 10 * uy
      return '<path d="M200,83 L' + (200 + x) + ',' + (83 + y) +
        ' M' + (baseX - 4 * uy) + ',' + (baseY + 4 * ux) +
        ' L' + (200 + x) + ',' + (83 + y) + ' L' + (baseX + 4 * uy) + ',' + (baseY - 4 * ux) + '"/>' +
        '<text x="' + (200 + tx) + '" y="' + (83 + ty) + '" text-anchor="' + anchor + '">' + escape(label) + '</text>'
    }).join('') + '</svg><p class="small">' + escape(description) + '</p></figure>'

  function beamFigure({ pivot, loads }) {
    const x = metres => 200 + metres * 39
    const pin = x(pivot)
    const description = loads.map(load => load.side + ' is ' + Math.abs(load.force) +
      ' newtons down at ' + torqueSign(load.x) + ' metres').join('. ') + '. The pivot is at zero.'
    return `<figure class="math-book-graph physics-diagram physics-visual"><figcaption>Horizontal beam before release</figcaption>
      <svg viewBox="0 0 400 151" role="img" aria-label="Beam with the right load at ${loads[1].x} metres">
      <path class="physics-beam-bar" d="M24 54H376"/><path d="M${pin - 14} 88L${pin} 55L${pin + 14} 88Z"/>
      <text x="${pin}" y="22" text-anchor="middle">Pivot · 0 m</text>
      ${loads.map(({ side, x: offset, force }) => {
        const position = x(offset)
        const tip = 54 + Math.abs(force) * 3
        return `<g data-beam-load="${side === 'Left load' ? 'left' : 'right'}" transform="translate(${position} 0)">
          <circle cx="0" cy="54" r="4"/><text x="0" y="34" text-anchor="middle">${Math.abs(force)} N</text>
          <path class="physics-vector" d="M0 54V${tip}l-6 -8m6 8l6 -8"/></g>
          <path class="physics-dimension" d="M${pin},112H${position}m0,-5v10"/><text x="${(pin + position) / 2}" y="132" text-anchor="middle">${Math.abs(offset)} m</text>`
      }).join('')}<path class="physics-dimension" d="M${pin},107v10"/></svg>
      <p class="small physics-caption">${escape(description)} Look at the horizontal span from the pivot to each downward force. Distance is drawn to scale. Arrow lengths use a separate force scale. The two forces through the pivot have zero arm and are omitted here.</p></figure>`
  }

  function balanceModel(experiment) {
    return `<form class="physics-experiment physics-investigator" data-physics-experiment aria-label="Beam investigation">
      <p>${escape(experiment.prompt)}</p>
      <label class="field-label" for="physics-arm">${escape(experiment.label)}</label>
      <select id="physics-arm" name="arm">${experiment.choices.map(n => `<option value="${n}">${n} m</option>`).join('')}</select>
      <div data-physics-beam>${beamFigure(experiment.state(experiment.choices[0]))}</div>
      <label class="field-label" for="physics-turn">Your prediction</label>
      <div class="actions"><select id="physics-turn" name="prediction" required><option value="">Choose a direction</option>
      ${Object.entries(turningLabel).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}</select>
      <button type="submit">Reveal the signed torques</button><button type="button" data-physics-reset>Reset</button></div>
      <p role="status" data-physics-moment></p><div data-physics-torques></div></form>`
  }

  function schematic({ caption, description, box, paths, labels, dots }) {
    return '<figure class="math-book-graph physics-diagram"><figcaption>' + escape(caption) + '</figcaption>' +
      '<svg viewBox="0 0 ' + box.join(' ') + '" role="img" aria-label="' + escape(description) + '">' +
      paths.map(path => '<path d="' + escape(path) + '"/>').join('') +
      labels.map(([x, y, label]) => '<text x="' + x + '" y="' + y + '">' + escape(label) + '</text>').join('') +
      dots.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3"/>').join('') +
      '</svg><p class="small">' + escape(description) + '</p></figure>'
  }

  function investigation(part) {
    const { prompt, label, action, choices, caption } = part.investigation
    const control = 'physics-choice-' + part.id
    const setup = choices[0].circuit ? '<div data-physics-setup>' + visuals.circuitDrawing(choices[0].circuit, false) + '</div>' : ''
    const figures = choice => {
      if (choice.circuit) return visuals.circuitDrawing(choice.circuit, true)
      if (choice.secondaryGraph) return visuals.pair(reader.graph(choice.graph), reader.graph(choice.secondaryGraph))
      return choice.graph ? reader.graph(choice.graph) : ''
    }
    return '<form class="physics-experiment physics-investigator" data-physics-investigation aria-label="' + escape(part.title) +
      ' investigation"><p>' + escape(prompt) + '</p><label class="field-label" for="' + escape(control) + '">' + escape(label) +
      '</label><div class="actions"><select id="' + escape(control) + '" name="scenario">' +
      choices.map(choice => '<option value="' + escape(choice.id) + '">' + escape(choice.label) + '</option>').join('') +
      '</select><button type="submit">' + escape(action) + '</button><button type="button" data-physics-reset>Reset</button></div>' +
      setup + '<p role="status" data-physics-prediction></p><div data-physics-figure></div>' +
      choices.map(choice => '<template data-choice="' + escape(choice.id) + '"><p>' + escape(choice.explanation) +
        '</p>' + figures(choice) + (caption ? visuals.caption(caption) : '') + (choice.table ? reader.table(choice.table) : '') +
        '</template>' + (choice.circuit ? '<template data-setup="' + escape(choice.id) + '">' +
          visuals.circuitDrawing(choice.circuit, false) + '</template>' : '')).join('') + '</form>'
  }

  function modelNote(part) {
    const note = physicsModelNotes[part.id]
    if (!note) return ''
    return '<section class="lesson-trace physics-model" aria-label="Test the model"><span class="small muted">Unscored model comparison</span><h3>' + escape(note.title) + '</h3>' +
      '<p>' + studyText(note.model) + '</p><p class="study-prediction"><strong>Predict.</strong> ' + studyText(note.predict) + '</p>' +
      '<details class="study-disclosure"><summary>Compare and check</summary>' + reader.table(note.comparison) +
      '<p>' + studyText(note.reason) + '</p><p><strong>Check.</strong> ' + studyText(note.check) + '</p></details>' +
      (note.example ? '<details class="study-disclosure"><summary>Inspect the Python experiment</summary>' +
        '<pre class="code"><code>' + escape(note.example.code) + '</code></pre><button type="button" data-physics-model-run="' +
        escape(part.id) + '">' + escape(note.example.caption) + '</button><pre class="output" tabindex="-1" aria-label="Physics experiment output" data-physics-model-output hidden></pre></details>' : '') +
      (note.related ? '<p>' + link(physicsBookURL(note.related[0], note.related[1]), note.related[2]) + '</p>' : '') +
      (note.source ? '<p class="small">' + link(note.source[1], note.source[0] + ' (online)') + '</p>' : '') + '</section>'
  }

  const primaryFigure = part => part.graph && part.investigation ? investigation(part) : visuals.pairedGraphs(part)

  function extraPart(part, chapter, surface, context) {
    const id = chapter.id
    const origin = [surface, id, part.id].join(':') + (context && physicsSourceReturn(context, id, part.id) ? '!' + context : '')
    const physicalSetup = visuals.concept(part) ?? ((part.diagram ? diagram(part.diagram) : '') + (part.schematic ? schematic(part.schematic) : ''))
    const refreshers = Object.entries(physicsBridges).filter(([key, entry]) => !physicsMathBridges[key] && entry.chapter === id && entry.part === part.id)
    const figures = partFigures(part.id)
    const staged = surface === 'lesson' && physicsStages[part.id] && figures
    return (surface === 'book' ? mathsFor(part.id, surface, origin) : '') + physicalSetup + (staged ? '<details class="study-disclosure physics-explore"><summary>Explore further with another figure</summary>' + figures + '</details>' : figures) + (part.experiment ? balanceModel(part.experiment) : '') +
      (part.investigation && !part.graph ? investigation(part) : '') +
      modelNote(part) + (surface === 'lesson' && physicsSimsByPart[part.id] ? simMarkup(physicsSimsByPart[part.id]) : '') + refresherList(refreshers, surface) + applications(part).filter(task => !task.mathsLab).map(task => '<p>' +
        link(practiceURL(task, origin),
          (task.kind === 'lab' ? 'Guided Python · ' : task.optional ? 'Fresh Python · ' : (task.id === 'physics-check-support-reactions' ? 'Apply both balance equations · ' : 'Transfer · ')) + task.title) +
        '</p>').join('')
  }

  // On a wide screen the stage sits beside the lesson; on a narrow one it moves into the lesson text, after
  // the opening, so the reading order stays: question, idea, then the stage that explores it.
  const wide = globalThis.matchMedia?.('(min-width: 72rem)')
  function placeStage(element) {
    const slot = main.querySelector('[data-stage-slot]')
    const layout = main.querySelector('.physics-bench')
    if (!slot || !layout) return
    const move = () => {
      if (!element.isConnected && !slot.isConnected) return wide?.removeEventListener('change', move)
      if (wide?.matches) layout.querySelector('.lesson-content').before(element)
      else slot.append(element)
    }
    move()
    wide?.addEventListener('change', move)
  }

  let pending
  async function runExample(button, code) {
    if (pending || busy()) return status('A run is already in progress.')
    const job = { button, label: button.textContent }
    pending = job
    button.setAttribute('aria-disabled', 'true')
    status('Running the Physics example.')
    button.textContent = 'Running example…'
    try {
      const result = await runner.execute(code)
      if (pending === job) {
        status(result.error || result.infrastructure ? 'The Physics example could not run.' : 'Physics example output is ready.')
        return result
      }
    } finally {
      if (pending === job) {
        pending = undefined
        button.removeAttribute('aria-disabled')
        button.textContent = job.label
      }
    }
  }

  const reader = createMathTextbook({ main, escape, heading, breadcrumbs, findPractice,
    relatedLesson: (_, part, chapter) => lessonURL(chapter.id, part),
    publication: {
      book: () => physicsBook, contents: () => physicsBookURL(), reading: (_, id, origin, part) => physicsBookURL(id, part,
        physicsSourceReturn(origin, id, part) ? origin : undefined),
      study: () => '/physics#learn', practice: practiceURL,
      partGraph: primaryFigure,
      extraPart: (part, chapter, context) => extraPart(part, chapter, 'book', context)
    },
    run: runExample
  })

  const visuals = createPhysicsVisuals({ escape, graph: reader.graph, table: reader.table, diagram })

  function origin(token, task) {
    const [destination, context, ...tail] = (token ?? '').split('!')
    const [surface, id, part, ...extra] = destination.split(':')
    if (tail.length || (context !== undefined && !physicsSourceReturn(context, id, part))) return
    const chapter = findChapter(id)
    const lesson = chapter?.parts.find(item => item.id === part)
    if (extra.length || !chapter || chapter.id !== task.skill ||
        !(chapter.practice === task.id || lesson?.id === task.objective)) return
    if (surface === 'lesson' && lesson) return [lessonURL(id, part), 'Back to ' + lesson.title]
    if (surface === 'book' && (lesson || part === 'practice'))
      return [physicsBookURL(id, part, context), 'Back to ' + (lesson?.title ?? chapter.title)]
  }

  return {
    render(chapterId, part, context) {
      const chapter = findChapter(chapterId)
      if (!chapter) return reader.contents(strand)
      const block = chapter.parts.find(item => item.id === part)
      const connected = physicsSourceReturn(context, chapterId, part)
      reader.section(strand, chapter, {
        origin: connected ? context : block?.id, returnLink: connected ?? (block && [lessonURL(chapter.id, block.id), 'Back to ' + block.title]),
        readinessLink: '', practiceOrigin: 'book:' + chapterId + ':' + (block?.id ?? 'practice') + (connected ? '!' + context : ''),
        partContext: connected ? context : undefined, lessonPart: block?.id, returnPart: connected ? part : undefined
      })
    },
    learnLinks(selected) {
      return '<div class="book-entry actions">' + link(physicsBookURL(), 'Physics Textbook', 'button') +
        link('#practice/generator', 'Problem generator', 'button') +
        (selected ? '' : physicsTopics.slice(1).map(topic => link(lessonURL(topic.units[0].id, topic.units[0].parts[0].id),
          'Start ' + topic.title.toLowerCase())).join('')) + '</div>'
    },
    fieldwork,
    practiceIndex() {
      main.innerHTML = heading('Practice', 'Try a fresh problem or choose an optional Python lab.') + generatorLink +
        '<div class="learn-units">' + physicsBook.chapters.map(chapter => '<section class="card learn-unit"><header class="unit-heading">' +
          courseArt(chapter.id + '-unit') + '<h2>' + escape(chapter.title) + '</h2></header><ul class="library">' + physicsTrack.bank.filter(task => task.skill === chapter.id)
            .sort((a, b) => (a.level === 'foundation') - (b.level === 'foundation'))
            .map(task => '<li>' + link(practiceURL(task), task.title) + ' <span class="small muted">· ' +
              escape(labels[task.kind] + (task.rung ? ' · ' + rungs[task.rung] : '') + (task.gateway ? ' · Gateway' : '') + (task.level === 'foundation' ? ' · Foundation' : '') + (task.optional && task.level !== 'core' ? ' · Optional Python' : '')) + '</span></li>').join('') +
          '</ul></section>').join('') + '</div>'
    },
    focusBook: reader.focus,
    graph: reader.graph,
    opener(chapter, block) {
      const book = findChapter(chapter.id)
      return book?.parts[0]?.id === block.id ? openerMarkup(chapter.id) : ''
    },
    illustration: id => mechanicsGuide(id) ?? lessonIllustration(id),
    stage(chapter, block) {
      const def = physicsStages[block.id]
      return def && findChapter(chapter.id)?.parts.some(part => part.id === block.id) ? stageMarkup(def) : ''
    },
    bind() {
      for (const element of main.querySelectorAll('[data-math-investigation]')) bindMathLab(element)
      for (const lab of main.querySelectorAll('[data-field-lab]')) bindFieldLab(lab)
      for (const element of main.querySelectorAll('[data-physics-opener]')) bindOpener(element)
      for (const element of main.querySelectorAll('[data-physics-stage]')) {
        const def = physicsStages[element.dataset.physicsStage]
        if (def) bindStage(element, def, { run: runExample })
        placeStage(element)
      }
      for (const element of main.querySelectorAll('[data-physics-sim]')) bindSim(element, simById(element.dataset.physicsSim), { run: runExample })
      for (const button of main.querySelectorAll('[data-physics-model-run]')) {
        button.onclick = async () => {
          const example = physicsModelNotes[button.dataset.physicsModelRun].example
          const result = await runExample(button, example.code)
          if (!result || !button.isConnected) return
          const output = button.parentElement.querySelector('[data-physics-model-output]')
          output.textContent = result.infrastructure ?? result.error ?? (result.output || 'No output.')
          output.hidden = false
          if (document.activeElement === button) output.focus()
        }
      }
      for (const model of main.querySelectorAll('[data-physics-investigation]')) {
        const result = model.querySelector('[data-physics-prediction]')
        const figure = model.querySelector('[data-physics-figure]')
        const setup = model.querySelector('[data-physics-setup]')
        const value = () => model.elements.scenario.value
        const clear = () => {
          result.textContent = ''
          figure.replaceChildren()
          if (setup) {
            const panel = [...model.querySelectorAll('[data-setup]')].find(template => template.dataset.setup === value())
            setup.replaceChildren(panel.content.cloneNode(true))
            setup.hidden = false
          }
        }
        model.onchange = clear
        model.querySelector('[data-physics-reset]').onclick = () => { model.reset(); clear() }
        model.onsubmit = event => {
          event.preventDefault()
          const panel = [...model.querySelectorAll('[data-choice]')].find(template => template.dataset.choice === value())
          if (!panel) return
          const content = panel.content.cloneNode(true)
          result.textContent = content.firstElementChild.textContent
          content.firstElementChild.remove()
          figure.replaceChildren(content)
          if (setup) setup.hidden = true
        }
      }
      const form = main.querySelector('[data-physics-experiment]')
      if (!form) return
      const experiment = physicsBook.chapters.flatMap(chapter => chapter.parts).find(part => part.experiment).experiment
      const result = form.querySelector('[data-physics-moment]')
      const torques = form.querySelector('[data-physics-torques]')
      const arm = form.elements.arm
      const prediction = form.elements.prediction
      const showSetup = () => {
        form.querySelector('[data-physics-beam]').innerHTML = beamFigure(experiment.state(Number(arm.value)))
        prediction.value = ''
      }
      const clearResult = () => {
        result.textContent = ''
        torques.replaceChildren()
      }
      form.onchange = event => {
        if (event.target === arm) showSetup()
        clearResult()
      }
      form.querySelector('[data-physics-reset]').onclick = () => {
        form.reset()
        showSetup()
        clearResult()
      }
      form.onsubmit = event => {
        event.preventDefault()
        if (!experiment.choices.includes(Number(arm.value)) || !Object.hasOwn(turningLabel, prediction.value)) return
        const state = experiment.state(Number(arm.value))
        result.textContent = (state.turn === prediction.value ? 'Your prediction matches. ' : 'Compare with your prediction. ') + experiment.values(Number(arm.value))
        torques.innerHTML = reader.table({ caption: 'Torques about the pivot at 0 m', columns: ['Force', 'Offset (m)', 'Vertical force (N)', 'Torque (N·m)'],
          rows: [...state.loads.map(load => [load.side, torqueSign(load.x), torqueSign(load.force), torqueSign(load.torque)]),
            ['Beam weight and pin reaction', '0', 'Act through pivot', '0'], ['Net torque', '—', '—', torqueSign(state.net)]] })
      }
    },
    story(chapter, block) {
      return findChapter(chapter.id)?.parts.some(part => part.id === block.id) ? historyMarkup(block.id) : ''
    },
    beforeLesson(chapter, block) {
      const stage = diagnosticStage(findChapter(chapter.id), block)
      return (stage === 'pre' ? diagnostics.markup(findChapter(chapter.id), stage) : '') + mathsFor(block.id, 'lesson', 'lesson:' + chapter.id + ':' + block.id)
    },
    exportDiagnostics: diagnostics.exportData,
    lesson(chapter, block) {
      const stage = diagnosticStage(findChapter(chapter.id), block)
      const part = findChapter(chapter.id).parts.find(item => item.id === block.id)
      const exercise = chapter.practice && physicsTrack.bank.find(task => task.id === chapter.practice && task.objective === block.id)
      return fieldLab(block.id) + (physicsStages[block.id] ? '<div data-stage-slot></div>' : '') + '<section class="physics-example" aria-label="Worked example">' +
        (part.math ? '<div class="math-book-equations">' + part.math.map(equationLine).join('') + '</div>' : '') +
        (part.prediction ? '<p class="study-prediction">' + studyText(part.prediction) + '</p>' : '') +
        (physicsStages[block.id]?.keepInvestigation && part.graph && part.investigation ?
          '<details class="study-disclosure"><summary>Check one interval with the original readings</summary>' + investigation(part) + '</details>' : '') +
        (physicsStages[block.id] ? (part.table ? '<details class="study-disclosure"><summary>The same numbers as a table</summary>' + reader.table(part.table) + '</details>' : '') : primaryFigure(part) ?? (part.graph ? '<details class="study-disclosure"><summary>Reveal the graph</summary>' +
          reader.graph(part.graph) + (part.table ? reader.table(part.table) : '') + '</details>' : '')) +
        '<p class="study-prediction"><strong>Predict first.</strong> ' + studyText(part.worked[0]) + '</p>' +
        '<details class="study-disclosure"><summary>Show worked reasoning</summary><p>' + studyText(part.worked[1]) + '</p></details>' +
        '<p>' + link(physicsBookURL(chapter.id, block.id), 'Textbook · ' + part.title) + '</p>' +
        extraPart(part, chapter, 'lesson') + (exercise ? '<p>' + link(practiceURL(exercise, 'lesson:' + chapter.id + ':' + block.id),
          'Fresh problem · ' + exercise.title) + '</p>' : '') + '</section>' +
        (stage === 'post' ? diagnostics.markup(findChapter(chapter.id), stage) : '')
    },
    afterPractice(task, passed, grade) {
      const chapter = findChapter(task.skill)
      const named = grade?.feedback?.results?.find(result => result.misconception)?.misconception
      if (!passed) return (named ? misconceptionCard(named, escape, lessonURL) : '') +
        link(physicsBookURL(task.skill, task.objective), 'Review this idea in the textbook')
      const next = physicsBook.chapters[physicsBook.chapters.indexOf(chapter) + 1]
      if (task.id === chapter.practice && next) return link(lessonURL(next.id, next.lesson), 'Next chapter · ' + next.title)
      if (task.id === 'physics-torque-directions') return link(practiceURL(physicsTrack.bank.find(item =>
        item.id === 'physics-signed-torques'), 'book:physics-equilibrium:physics-moments'), 'Try the fresh torque calculator')
      return link('/physics#progress', 'See your Physics evidence')
    },
    practiceLink: (task, chapter, block) => practiceURL(task, 'lesson:' + chapter.id + ':' + block.id),
    origin,
    practiceLinks(task, token, gated) {
      const chapter = findChapter(task.skill)
      const back = origin(token, task) ?? [lessonURL(task.skill, task.objective), 'Back to ' +
        chapter.parts.find(part => part.id === task.objective).title]
      const related = Object.entries(physicsBridges).filter(([, entry]) => entry.task === task.id)
      const codingGuide = task.id === 'physics-torque-directions' ? '<p>In the starter, load[2] is the horizontal force and load[3] the vertical force. The two offset lines measure from the pivot rather than the origin.</p>' : ''
      return '<p class="return-link">' + link(...back) + ' · ' + link('#practice/generator', 'Problem generator') + '</p>' + codingGuide + (gated ? '' : refresherList(related, 'practice'))
    },
    busy: () => Boolean(pending),
    cancel() {
      if (!pending) return
      pending.button.removeAttribute('aria-disabled')
      pending.button.textContent = pending.label
      pending = undefined
      runner.cancel()
    }
  }
}
