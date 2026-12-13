// Each choice keeps its feedback next to it, including the correct argument.
export function predict(prompt, correct, ...answers) {
  return {
    prompt, correct, choices: answers.map(([label]) => label),
    explain: answers[correct][1],
    mistakes: Object.fromEntries(answers.map(([, why], i) => [i, why]).filter(([i]) => i !== correct))
  }
}

// Bibliographic pointers to the human-written examples behind the investigations.
// All cases, numbers, explanations and solutions here are original.
export const university = (volume, slug, example) => [
  'Ling, Sanny & Moebs, University Physics ' + volume + ' · ' + example,
  'https://openstax.org/books/university-physics-volume-' + volume + '/pages/' + slug
]

// Sample in the horizontal coordinate named on the graph. Exact corners and
// shared points remain vertices, so a comparison never bridges a discontinuity.
export const curve = (label, end, value, intervals = 120) => ({
  label,
  points: Array.from({ length: intervals + 1 }, (_, i) => {
    const x = end * i / intervals
    return [x, value(x)]
  })
})

export function expandChapter({ transition, parts, ...chapter }, study, extensions = []) {
  const [first, ...rest] = parts
  const { topic, intro, opening, check, source, model, reasoning, worked, problem, setting, questions, reading } = study
  return {
    ...chapter, topic, intro,
    parts: [
      { id: chapter.id + '-predict', title: opening[0], prose: opening.slice(1), check,
        ...(study.aside ? { margin: { title: study.aside[0], text: study.aside[1], source } } : { source }) },
      { id: chapter.id + '-model', title: model, prose: reasoning, worked, graph: study.graph, prediction: study.prediction },
      { ...first, prose: [transition, ...first.prose] }, ...rest, ...extensions,
      { id: chapter.id + '-problems', title: problem, prose: setting, questions, source: reading }
    ]
  }
}
