import { transferFor } from './math-book-physics-transfer.mjs'
import { dynamics } from './math-book-physics-dynamics.mjs'
import { withEarlierReading } from './math-dynamics-connections.mjs'
import { labs } from './math-dynamics-labs.mjs'
import { dynamicsFigures } from './math-figures-dynamics.mjs'
import { codingTask, mathBlock } from './math-linear.mjs'

export const dynamicsPart = { blocks: [], notes: {}, reading: {}, guides: {}, starts: [], figures: dynamicsFigures }
export const dynamicsBook = { chapters: [], practice: [] }

for (const study of dynamics) {
  const { slug, title, before, intro, history, source, opening, model, reasoning, worked, sections, problem, setting, questions } = study
  const id = 'mp-dyn-' + slug
  const guide = 'python-dyn-' + slug
  const lab = labs[slug]
  const { fn, args, name, task, solution, cases, hints, takeaway, key, terms, contrast,
    code, observed, predict, columns, checkpoint, mistakes, experiments, trace, scene } = lab
  const [question, answer] = lab.reflection
  const rows = observed.split('\n').map(line => line.split(' '))
  const def = (solution.includes('math.') ? 'import math\n\n' : '') + 'def ' + fn + '(' + args + '):\n    '
  const practice = codingTask('math-book-' + id, 'math-physics', id, 'independent', name, task,
    def + 'pass', def + solution, cases.map(row => [fn, ...row]), hints, takeaway)
  dynamicsBook.practice.push({ ...practice, optional: true })
  dynamicsPart.blocks.push(mathBlock(id, title, [...opening.slice(1), scene, key], code, observed, checkpoint, {
    predict, columns, rows, mistakes, reflection: { question, answer },
    experiment: {
      prompt: 'Change one condition. Before running either case, predict which feature of the original reading will survive and explain why.',
      inputs: experiments.map(([label, code, observed, explanation], i) =>
        ({ id: slug + '-' + i, label, code, observed, explanation }))
    },
    subgoals: [
      { lines: [1, 2], label: 'Set the conditions', note: predict },
      { lines: [3, code.split('\n').length], label: 'Read across one row', note: trace }
    ]
  }))
  dynamicsPart.notes[id] = { key, terms, contrast, pitfall: takeaway, sources: [source[0], history.source[0]] }
  dynamicsPart.reading[id] = { heading: title, prose: [key, history.text], prompt: question, answer, source }
  dynamicsPart.starts.push([before, guide])
  dynamicsPart.guides[guide] = {
    heading: name, label: 'Trace the Python calculation', lesson: 'loops-range', objective: id,
    goal: predict, prose: [scene, takeaway], example: { code, observed }, prompt: predict,
    answer: trace, trace: { columns, rows }, practice: practice.id
  }
  dynamicsBook.chapters.push({
    id, title, topic: title, lesson: id, before, intro, practice: practice.id,
    parts: [
      { id: id + '-predict', title: opening[0], prose: opening.slice(1), check: study.check, margin: history },
      { id: id + '-model', title: model, prose: reasoning, worked, source },
      ...sections.map(withEarlierReading),
      ...transferFor(id),
      { id: id + '-lab', title: lab.title, prose: [predict],
        example: { code, observed, label: 'Run the measurement', prediction: columns.join(' · ') },
        questions: [['Explain the readings', trace], lab.reflection] },
      { id: id + '-problems', title: problem, prose: setting, questions }
    ]
  })
}
