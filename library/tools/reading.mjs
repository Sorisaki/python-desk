// Exact topic and purpose only. No vault scan, excerpts or ranked fallback.
import { parseArgs } from 'node:util'
import { resources } from '../catalog.mjs'

const catalog = new Map(resources.map(r => [r.id, r]))
const feynman = 'Feynman, Leighton & Sands — The Feynman Lectures on Physics'
const apostol = 'Apostol — Calculus, Vol. II'
const abbott = 'Abbott — Understanding Analysis'
const routes = {
  physics: {
    primary: 'Young & Freedman — University Physics with Modern Physics',
    intuition: feynman, advanced: 'Berkeley Physics Course (relevant volume)'
  },
  mechanics: {
    primary: 'Kleppner & Kolenkow — An Introduction to Mechanics',
    intuition: '@taylor-classical-mechanics', problems: 'Morin — Introduction to Classical Mechanics'
  },
  electromagnetism: {
    primary: 'Purcell & Morin — Electricity and Magnetism',
    intuition: feynman, advanced: '@griffiths-electrodynamics-5e'
  },
  waves: { primary: 'Georgi — The Physics of Waves' },
  optics: { primary: 'Hecht — Optics' },
  relativity: { primary: 'Taylor & Wheeler — Spacetime Physics' },
  thermal: { primary: 'Schroeder — An Introduction to Thermal Physics' },
  quantum: {
    primary: 'Griffiths & Schroeter — Introduction to Quantum Mechanics',
    advanced: 'Shankar — Principles of Quantum Mechanics'
  },
  experiments: { primary: 'Taylor — An Introduction to Error Analysis' },
  'mathematical-physics': {
    primary: 'Riley, Hobson & Bence — Mathematical Methods for Physics and Engineering',
    intuition: 'Boas — Mathematical Methods in the Physical Sciences',
    advanced: 'Stone & Goldbart — Mathematics for Physics',
    methods: 'Arfken, Weber & Harris — Mathematical Methods for Physicists'
  },
  'linear-algebra': {
    primary: '@strang-linear-algebra-6e', applications: '@boyd-vandenberghe-vmls',
    proof: 'Axler — Linear Algebra Done Right', numerical: 'Trefethen & Bau — Numerical Linear Algebra'
  },
  calculus: {
    primary: 'Apostol — Calculus, Vol. I',
    intuition: 'Courant & John — Introduction to Calculus and Analysis, Vol. I',
    proof: 'Spivak — Calculus'
  },
  multivariable: {
    primary: 'Hubbard & Hubbard — Vector Calculus, Linear Algebra, and Differential Forms',
    intuition: 'Schey — Div, Grad, Curl, and All That', advanced: apostol
  },
  'differential-equations': {
    primary: 'Boyce, DiPrima & Meade — Elementary Differential Equations and Boundary Value Problems',
    dynamics: 'Strogatz — Nonlinear Dynamics and Chaos',
    hamiltonian: 'Arnold — Mathematical Methods of Classical Mechanics'
  },
  numerical: {
    primary: '@driscoll-braun-fnc', physics: 'Newman — Computational Physics',
    matrices: 'Trefethen & Bau — Numerical Linear Algebra',
    computing: 'Van Loan — A First Course in Scientific Computing'
  },
  'number-theory': {
    primary: 'Niven, Zuckerman & Montgomery — An Introduction to the Theory of Numbers',
    intuition: '@silverman-friendly-nt-4e', advanced: 'Hardy & Wright — An Introduction to the Theory of Numbers',
    analytic: 'Apostol — Introduction to Analytic Number Theory'
  },
  proofs: { primary: 'Velleman — How to Prove It', intuition: '@book-of-proof', analysis: abbott },
  discrete: { primary: '@mit-6.042j', advanced: 'Graham, Knuth & Patashnik — Concrete Mathematics' },
  analysis: { primary: abbott, advanced: 'Tao — Analysis I & II', proof: 'Rudin — Principles of Mathematical Analysis' },
  complex: { primary: 'Needham — Visual Complex Analysis' },
  geometry: { primary: 'Needham — Visual Differential Geometry and Forms' },
  algebra: { primary: 'Pinter — A Book of Abstract Algebra' },
  probability: { primary: 'Blitzstein & Hwang — Introduction to Probability' },
  optimization: { primary: 'Boyd & Vandenberghe — Convex Optimization' }
}

function describe (ref) {
  if (!ref.startsWith('@')) return ref
  const record = catalog.get(ref.slice(1))
  if (!record) throw new Error('Unknown catalog ID ' + ref)
  return [record.id, record.creators.join(', '), record.title, record.url].join(' · ')
}

const { positionals: [topic, purpose = 'primary', ...extra] } = parseArgs({ allowPositionals: true })
if (!topic) {
  console.log('reading.mjs <topic> [purpose]\n' + Object.keys(routes).join(' '))
} else if (!Object.hasOwn(routes, topic) || extra.length || !Object.hasOwn(routes[topic], purpose)) {
  console.error('Unknown topic or purpose. Run reading.mjs without arguments for topics or with one topic for purposes.')
  process.exitCode = 1
} else {
  const route = routes[topic]
  console.log('Required · ' + describe(route.primary))
  if (purpose !== 'primary') console.log(purpose + ' · ' + describe(route[purpose]))
  else if (Object.keys(route).length > 1) console.log('Optional purposes · ' + Object.keys(route).slice(1).join(' '))
  console.log('Inspect only the section matching the objective. Record edition, locator and what it supports. If unavailable, hold that content.')
}
