// How a guided lesson reads and marks an answer (GUIDED-LESSONS.md).
// A learner may type a number, a number with its unit, or the calculation itself, such as 2.2 ln 3 or
// 1.96(1 − e^−1.5). The text is parsed here. It is never run as code.

const functions = { ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, tanh: Math.tanh, sin: Math.sin, cos: Math.cos, tan: Math.tan }
const constants = { e: Math.E, pi: Math.PI }
// Each row is a dimension, with scales measured in its first unit.
const scales = [
  { s: 1, sec: 1, secs: 1, second: 1, seconds: 1, ms: 0.001, min: 60, mins: 60, minute: 60, minutes: 60, h: 3600 },
  { m: 1, km: 1000, cm: 0.01, mm: 0.001, μm: 1e-6, um: 1e-6, nm: 1e-9 },
  { 'm/s': 1, 'km/h': 1 / 3.6, 'cm/s': 0.01, 'mm/s': 0.001, 'μm/s': 1e-6, 'um/s': 1e-6 },
  { 'kg/s': 1, 'n/(m/s)': 1, 'n*s/m': 1, 'g/s': 0.001 },
  { 'm/s^2': 1 }, { '°c': 1, c: 1 }, { g: 1, kg: 1000 }, { bar: 1, pa: 1e-5 },
  { ω: 1, ohm: 1, ohms: 1, kω: 1000, kohm: 1000, kohms: 1000 },
  { a: 1, ma: 0.001 }, { v: 1, mv: 0.001 }, { '%': 1 }
]
const units = /(?<=[\d)\s])(%|°?[a-zωμµ]+(?:\/[a-z]+(?:\^2)?)?|n\s*\/\s*\(m\/s\)|n(?:\s*\*\s*|\s+)s\/m)$/
// A name at the end may also be a constant in a calculation.
const normalize = unit => unit.toLowerCase().replace(/µ/g, 'μ').replace(/^n\s+s\/m$/, 'n*s/m').replace(/\s/g, '')

const tidy = text => String(text ?? '').trim().toLowerCase()
  .replace(/[−–—]/g, '-').replace(/\*\*/g, '^').replace(/[×·⋅]/g, '*').replace(/÷/g, '/')
  .replace(/√/g, 'sqrt ').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/½/g, '(1/2)')
  .replace(/\[/g, '(').replace(/\]/g, ')')
  .replace(/\d+(?:,\d+)+/g, n => /^[1-9]\d{0,2}(,\d{3})+$/.test(n) ? n.replaceAll(',', '') : n.replace(',', '.'))
  .replace(/\s*([/^])\s*/g, '$1')
  .replace(/(?<![a-z])log10(?=\s*\()/g, 'log')

// Ordinary precedence, with a missing × allowed: 2 ln 3, 4(1 − 0.5), 6e^−2.
function calculate(source) {
  const tokens = source.match(/(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+(?![\d.]))?|[a-z]+|[-+*/^()]|\S/g) ?? []
  let at = 0
  const take = token => tokens[at] === token && ++at
  const fail = () => { throw Error('not a calculation') }
  // Reject a bad intermediate even if a later operation could hide it (e.g. 1/(1/0)).
  const finite = value => Number.isFinite(value) ? value : fail()
  function sum() {
    let value = product()
    for (;;) {
      if (take('+')) value = finite(value + product())
      else if (take('-')) value = finite(value - product())
      else return value
    }
  }
  function product() {
    let value = signed()
    for (;;) {
      if (take('*')) value = finite(value * signed())
      else if (take('/')) value = finite(value / signed())
      // Two numbers side by side are a typing slip, so only a name or a bracket may follow without a sign.
      else if (tokens[at] && /^[a-z(]/.test(tokens[at])) value = finite(value * power())
      else return value
    }
  }
  const signed = () => take('-') ? -signed() : take('+') ? signed() : power()
  function power() {
    const base = atom()
    return take('^') ? finite(base ** signed()) : base
  }
  function atom() {
    const token = tokens[at++]
    if (token === '(') {
      const value = sum()
      return take(')') ? value : fail()
    }
    if (Object.hasOwn(constants, token ?? '')) return constants[token]
    // Parentheses close the call. ln(3)^2 squares the result, while ln 3^2 takes ln(9).
    if (Object.hasOwn(functions, token ?? '')) return finite(functions[token](tokens[at] === '(' ? atom() : signed()))
    return /^[\d.]/.test(token ?? '') ? finite(Number(token)) : fail()
  }
  const value = sum()
  return at === tokens.length ? value : fail()
}

// `worked` is true when the learner typed a calculation, so that the reply can say what it came to.
export function readAnswer(text) {
  const source = tidy(text)
  if (!source || source.length > 120) return null
  const suffix = source.match(units)?.[1] ?? ''
  const unit = Object.hasOwn(constants, suffix) ? '' : suffix
  const expression = source.slice(0, source.length - unit.length).trim()
  try {
    const value = calculate(expression)
    const worked = !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+|\s*\/\s*[\d.]+)?$/.test(expression)
    return Number.isFinite(value) ? { value, unit: normalize(unit), worked } : null
  } catch {
    return null
  }
}
export const readNumber = text => readAnswer(text)?.value ?? null

export function amount(answer, unit) {
  if (!answer) return null
  if (!answer.unit) return answer.value
  if (!unit) return answer.unit === '%' ? answer.value / 100 : null
  const target = normalize(unit.replace('²', '^2'))
  const scale = scales.find(row => Object.hasOwn(row, target))
  if (!scale || !Object.hasOwn(scale, answer.unit)) return null
  const converted = answer.value * scale[answer.unit] / scale[target]
  return Number.isFinite(converted) ? converted : null
}

export function evaluateCheck(check, answer) {
  if (check.kind === 'choice') {
    const option = /^\d+$/.test(answer ?? '') && check.options[Number(answer)]
    return option ? { ok: Number(answer) === check.correct, say: option[1] } : { missing: 'Choose an answer first.' }
  }
  if (check.kind === 'match') {
    if (!check.rows.every((_, i) => /^\d+$/.test(answer?.[i] ?? ''))) return { missing: 'Choose a kind for every equation first.' }
    const rows = check.rows.map(([, kind, why, hint], i) => Number(answer[i]) === kind ? { ok: true, say: why } : { ok: false, say: hint ?? check.hint })
    const right = rows.filter(row => row.ok).length
    return { ok: right === rows.length, rows, say: right === rows.length ? 'All of them are sorted.' : right + ' of ' + rows.length + ' are right.' }
  }
  const read = readAnswer(answer)
  if (!read) return { missing: 'Type a number, such as 1.5 or −3, or a calculation, such as 2 ln 3.' }
  const value = amount(read, check.unit)
  if (value === null) return { missing: check.unit ? 'Use ' + check.unit + ' or an equivalent unit.' : 'Give a number without units.' }
  const came = read.worked ? { came: value } : {}
  const near = (target, tol) => Math.abs(value - target) <= tol + 1e-9
  if (near(check.answer, check.tol) || (check.roundUp && near(Math.ceil(check.answer), 0))) return { ok: true, say: check.right, ...came }
  const slip = check.wrong?.find(([target, , tol = check.tol]) => near(target, tol))
  // A specific misconception takes precedence over a rounding suggestion.
  if (!slip && !read.worked && value !== 0 && [Number(check.answer.toPrecision(2)), Number(check.answer.toFixed(1))].some(n => near(n, 0)))
    return { ok: false, say: 'Close. Keep one more decimal place or type the calculation.', ...came }
  return { ok: false, say: slip?.[1] ?? check.hint, diagnosed: Boolean(slip), ...came }
}
