import { practice } from './studio-defs.mjs'

export function numericProblem(id, skill, objective, title, answer, fields) {
  return practice(id, skill, 'independent', title, {
    objective, physicsWritten: true, format: 'integer-list', accepted: [JSON.stringify(answer)],
    solution: '[' + answer.join(', ') + ']', ...fields
  })
}

export const openStaxPhysics = (section, slug) =>
  ['OpenStax College Physics 2e · ' + section, 'https://openstax.org/books/college-physics-2e/pages/' + slug]

export const mitElectromagnetism = (section, resource) =>
  ['MIT 8.02T · ' + section, 'https://ocw.mit.edu/courses/8-02t-electricity-and-magnetism-spring-2005/resources/' + resource + '/']

export function waveform(caption, description, xLabel, yLabel, x, y, curves) {
  return { caption, description, xLabel, yLabel, x, y, curves, referenceY: 0 }
}
