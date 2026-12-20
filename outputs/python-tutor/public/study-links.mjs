// A single, explicit move between two copies of the same experiment. Only canonical
// lesson-to-lesson and reading-to-reading routes participate. Leave contextual returns alone.
import { controlList } from './figure-kit.mjs'

const pairs = [
  ['cart', 'math-signed-accumulation', 'physics-samples'],
  ['secant', 'math-secant-refinement', 'physics-graphs']
]
const routes = pairs.flatMap(([id, maths, physics]) => [
  { id, maths: '/math#learn/math-calculus@1/' + maths, physics: '/physics#learn/physics-motion@1/' + physics },
  { id, maths: '/math#math-reading/calculus/' + maths, physics: '/physics#textbook/physics-motion/' + physics }
])

export const comparisonKey = 'python-desk:comparison-in-transit'
export function comparisonRoute(path) {
  const pair = routes.find(p => path === p.maths || path === p.physics)
  if (!pair) return
  const toPhysics = path === pair.maths
  return { id: pair.id, target: toPhysics ? pair.physics : pair.maths, course: toPhysics ? 'Physics' : 'Maths' }
}

function validControls(figure, state) {
  const controls = controlList(figure)
  if (!state || Object.keys(state).length !== controls.length) return false
  return controls.every(c => {
    const v = state[c.key]
    if (!Number.isFinite(v)) return false
    if (c.type === 'select') return Number.isInteger(v) && v >= 0 && v < c.options.length
    const steps = (v - c.min) / (c.step ?? 1)
    return v >= c.min && v <= c.max && Math.abs(steps - Math.round(steps)) < 1e-8
  })
}

// Consume first, including on a different route, a broken write or a stale build.
// Only restore numeric settings and a choice index. Never use stored data to navigate.
export function takeComparison(storage, path, figure, now) {
  try {
    const raw = storage.getItem(comparisonKey)
    if (!raw) return
    storage.removeItem(comparisonKey)
    const { destination, sent, values, reference, prediction } = JSON.parse(raw)
    if (!figure || destination !== path || !Number.isFinite(sent) || now < sent || now - sent > 60000) return
    if (!validControls(figure, values) || !validControls(figure, reference)) return
    if (figure.predict ? !Number.isInteger(prediction) || !figure.predict.options[prediction] : prediction !== null) return
    return { values, reference, prediction }
  } catch { /* A normal lesson still works without tab storage. */ }
}

export function studyLink(catalog) {
  const path = location.pathname + location.hash
  const route = comparisonRoute(path)
  let storage
  try { storage = sessionStorage } catch { return }
  const incoming = takeComparison(storage, path, route && catalog[route.id], Date.now())
  if (!route) return
  const inMaths = route.course === 'Physics'
  const question = route.id === 'cart'
    ? (inMaths ? 'Which signed areas account for the gap between the carts?' : 'Where would you put one extra sensor reading to distinguish the two motions?')
    : (inMaths ? 'Which two slopes have to agree in the limit?' : 'Could a real cart change velocity that abruptly? Compare the two turns.')
  return { ...route, incoming, question, send(values, reference, prediction) {
    try {
      storage.setItem(comparisonKey, JSON.stringify({ destination: route.target, sent: Date.now(), values, reference, prediction }))
    } catch { return false }
    location.assign(route.target)
    return true
  } }
}
