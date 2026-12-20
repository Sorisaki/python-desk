// How a guided lesson reads and marks an answer (GUIDED-LESSONS.md).
// A learner may type a number, a number with its unit, or the calculation itself, such as 2.2 ln 3 or
// 1.96(1 − e^−1.5). The text is parsed here. It is never run as code.

const functions = { ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, tanh: Math.tanh, sin: Math.sin, cos: Math.cos, tan: Math.tan }
const constants = { e: Math.E, pi: Math.PI }
const word = /(?<![a-z])(?:ln|log|exp|sqrt|tanh|sin|cos|tan|pi|e)(?![a-z])/
const units = /(?<=[\d)\s])(%|°c|bar|µf|μf|µm|μm|um|kω|ω|km\/h|cm\/s|m\/s\^2|m\/s|kg\/s|kg|cm|mm|ms|min|g|h|n|v|j|a|m|s)$/

const tidy = text => String(text ?? '').trim().toLowerCase()
  .replace(/[−–—]/g, '-').replace(/\*\*/g, '^').replace(/[×·⋅]/g, '*').replace(/÷/g, '/')
  .replace(/√/g, 'sqrt ').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/½/g, '(1/2)')
  .replace(/\[/g, '(').replace(/\]/g, ')').replace(/(\d),(\d)/g, '$1.$2')

// Ordinary precedence, with a missing × allowed: 2 ln 3, 4(1 − 0.5), 6e^−2.
function calculate(source) {
  const tokens = source.match(/(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+(?![\d.]))?|[a-z]+|[-+*/^()]|\S/g) ?? []
  let at = 0
  const take = token => tokens[at] === token && ++at
  const fail = () => { throw Error('not a calculation') }
  function sum() {
    let value = product()
    for (;;) {
      if (take('+')) value += product()
      else if (take('-')) value -= product()
      else return value
    }
  }
  function product() {
    let value = signed()
    for (;;) {
      if (take('*')) value *= signed()
      else if (take('/')) value /= signed()
      // Two numbers side by side are a typing slip, so only a name or a bracket may follow without a sign.
      else if (tokens[at] && /^[a-z(]/.test(tokens[at])) value *= power()
      else return value
    }
  }
  const signed = () => take('-') ? -signed() : take('+') ? signed() : power()
  function power() {
    const base = atom()
    return take('^') ? base ** signed() : base
  }
  function atom() {
    const token = tokens[at++]
    if (token === '(') {
      const value = sum()
      return take(')') ? value : fail()
    }
    if (Object.hasOwn(constants, token ?? '')) return constants[token]
    if (Object.hasOwn(functions, token ?? '')) return functions[token](signed())
    return /^[\d.]/.test(token ?? '') ? Number(token) : fail()
  }
  const value = sum()
  return at === tokens.length ? value : fail()
}

// `worked` is true when the learner typed a calculation, so that the reply can say what it came to.
export function readAnswer(text) {
  const source = tidy(text)
  if (!source || source.length > 120) return null
  const plain = source.match(/^([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+(?![\d.]))?)\s*([^\d().+*-]*(?:\^2)?)$/)
  if (plain && !word.test(plain[2]) && !/^[\^/]/.test(plain[2])) return { value: Number(plain[1]), unit: plain[2].trim(), worked: false }
  const unit = source.match(units)?.[1] ?? ''
  try {
    const value = calculate(source.slice(0, source.length - unit.length))
    return Number.isFinite(value) ? { value, unit, worked: !/^[-+]?[\d.]+\s*\/\s*[\d.]+\s*$/.test(source) } : null
  } catch {
    return null
  }
}
export const readNumber = text => readAnswer(text)?.value ?? null

// An answer in another unit of the same kind is still the answer.
const rescale = {
  s: { ms: 1e-3, min: 60, h: 3600 }, min: { s: 1 / 60, h: 60 }, m: { cm: 1e-2, mm: 1e-3, µm: 1e-6, μm: 1e-6, um: 1e-6 },
  'µm': { m: 1e6, cm: 1e4, mm: 1e3, µm: 1, μm: 1, um: 1 },
  'm/s': { 'km/h': 1 / 3.6, 'cm/s': 1e-2 }, 'kΩ': { 'ω': 1e-3 }
}
function amount(answer, unit) {
  if (answer.unit === '%' && unit !== '%') return answer.value / 100
  return answer.value * (rescale[unit]?.[answer.unit] ?? 1)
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
  const read = readAnswer(answer)
  if (!read) return { missing: 'Type a number, such as 1.5 or −3, or a calculation, such as 2 ln 3.' }
  if (check.unit === 'µm' && read.unit && !Object.hasOwn(rescale['µm'], read.unit))
    return { missing: 'Give the radius as a length, for example in µm or mm.' }
  const value = amount(read, check.unit)
  const came = read.worked ? { came: value } : {}
  const near = (target, tol) => Math.abs(value - target) <= tol + 1e-9
  if (near(check.answer, check.tol)) return { ok: true, say: check.right, ...came }
  const slip = check.wrong?.find(([target, , tol = check.tol]) => near(target, tol))
  return { ok: false, say: slip?.[1] ?? check.hint, diagnosed: Boolean(slip), ...came }
}
