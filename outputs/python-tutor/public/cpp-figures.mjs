// C++ Notional Machine interactive figures. Every model function is pure and exported so tests can
// check state transitions and invariants independently of DOM rendering.
import { arrow, escapeText, label, line, number, svg } from './figure-kit.mjs'

const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })

const box = (x, y, w, h, cls, title, val, sub = '', dashed = false) =>
  '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"' +
  (dashed ? ' stroke-dasharray="4 3"' : '') + '/>' +
  (title ? label(x + w / 2, y - 6, escapeText(title), 'middle', 'study-tick') : '') +
  label(x + w / 2, y + h / 2 + 4, escapeText(val), 'middle') +
  (sub ? label(x + w / 2, y + h + 15, escapeText(sub), 'middle', 'study-tick') : '')

// ---------- 1. Typed storage boxes & division timing -------------------------------------------
export const typedBoxScenarios = [
  { id: 'int-int', label: 'int q = a / 2;', targetType: 'int', opType: 'int / int', exprLabel: 'a / 2' },
  { id: 'int-to-double', label: 'double q = a / 2; (truncates first!)', targetType: 'double', opType: 'int / int', exprLabel: 'a / 2' },
  { id: 'cast-double', label: 'double q = static_cast<double>(a) / 2;', targetType: 'double', opType: 'double / int', exprLabel: 'static_cast<double>(a) / 2' },
  { id: 'copy-update', label: 'int b = a; a += 4;', targetType: 'int', opType: 'independent copy', exprLabel: 'a += 4' }
]

export function typedBoxesTrace(scenario, a, step) {
  const spec = typedBoxScenarios[scenario] ?? typedBoxScenarios[0]
  if (spec.id === 'copy-update') {
    const aAfter = step >= 2 ? a + 4 : a
    const bVal = a
    return {
      spec, lhsName: 'a', rhsName: 'b', lhsType: 'int', rhsType: 'int',
      lhsVal: String(aAfter), rhsVal: String(bVal), exprVal: step >= 1 ? String(a + 4) : 'pending',
      truncated: false, independent: true
    }
  }
  const intQuotient = Math.trunc(a / 2)
  const floatQuotient = a / 2
  const exprRes = spec.id === 'cast-double' ? floatQuotient : intQuotient
  const qVal = step < 2 ? '?' : spec.targetType === 'double' ? exprRes.toFixed(1) : String(exprRes)
  return {
    spec, lhsName: 'a', rhsName: 'q', lhsType: 'int', rhsType: spec.targetType,
    lhsVal: String(a), rhsVal: qVal,
    exprVal: step >= 1 ? (spec.id === 'cast-double' ? floatQuotient.toFixed(1) : String(intQuotient)) : 'pending',
    truncated: spec.id === 'int-to-double' && a % 2 !== 0, independent: false
  }
}

function drawTypedBoxes(s) {
  const t = typedBoxesTrace(s.scenario, s.a, s.step)
  const stepNames = ['Before expression', 'After evaluating right side', 'After storing into box']
  let body = box(22, 40, 88, 44, s.step >= 2 && t.independent ? 'study-below' : 'study-open', 'int a', t.lhsVal, '4 bytes')
  if (t.independent) {
    body += box(240, 40, 88, 44, 'study-open', 'int b', t.rhsVal, 'independent copy')
    body += label(175, 22, escapeText('int b = a;  a += 4;'), 'middle', 'study-tick')
    body += arrow([114, 62], [236, 62], 'study-edge')
    if (s.step >= 1) body += box(122, 108, 106, 32, 'study-below', 'a += 4 computes', t.exprVal, s.step === 1 ? 'not stored yet' : 'stored into a only')
  } else {
    body += box(126, 42, 108, 40, s.step >= 1 ? 'study-below' : 'study-open', t.spec.opType, t.exprVal, t.spec.id === 'cast-double' ? 'cast before /' : t.spec.exprLabel)
    body += box(252, 40, 96, 44, s.step >= 2 ? (t.truncated ? 'study-above' : 'study-below') : 'study-open', t.rhsType + ' q', t.rhsVal, t.truncated ? 'fraction lost!' : 'stored value', s.step < 2)
    body += arrow([112, 62], [124, 62], 'study-edge') + arrow([236, 62], [250, 62], s.step >= 2 ? 'study-rule' : 'study-edge')
  }
  const result = t.independent
    ? (s.step === 0
      ? 'Before a += 4: int b copied ' + s.a + ' into its own typed box (a = ' + t.lhsVal + ', b = ' + t.rhsVal + ').'
      : s.step === 1
      ? 'After evaluating right side of a += 4: computes ' + s.a + ' + 4 = ' + t.exprVal + '; a holds ' + t.lhsVal + ' and b stays ' + t.rhsVal + ' until stored.'
      : 'After storing into box: a updates to ' + t.lhsVal + ' while independent copy b stays ' + t.rhsVal + '.')
    : stepNames[s.step] + ': ' + t.spec.label + ' with a = ' + s.a + ' evaluates ' + t.spec.opType + ' -> ' + t.exprVal + ', leaving q = ' + t.rhsVal + '.' +
      (t.truncated && s.step >= 2 ? ' Both / operands were int, so the 0.5 was discarded before storing into double q.' : '')
  return {
    plot: svg(364, 168, 'Typed storage boxes for ' + t.spec.label + ' with a = ' + s.a, body),
    result,
    detail: '<p class="small">C++ selects integer or floating-point division from the operand types on the right-hand side before assigning to the target box.</p>'
  }
}

// ---------- 2. Branch chain order and short-circuit logic --------------------------------------
export const branchCases = [
  { score: 86, worker: true, badge: false, escort: true },
  { score: 80, worker: true, badge: true, escort: false },
  { score: 50, worker: false, badge: true, escort: true },
  { score: 35, worker: true, badge: false, escort: false }
]

export function branchFlowTrace(mode, caseIdx) {
  const c = branchCases[caseIdx] ?? branchCases[0]
  if (mode === 2) {
    const firstOk = c.worker
    const secondRan = firstOk
    const secondOk = secondRan && (c.badge || c.escort)
    const outcome = firstOk && secondOk ? 'enter' : 'wait'
    return { mode, input: c, gates: ['worker', 'badge || escort'], passed: [firstOk, secondOk], skipped: !secondRan, outcome }
  }
  const inverted = mode === 1
  const firstLabel = inverted ? 'score >= 50' : 'score >= 80'
  const secondLabel = inverted ? 'score >= 80' : 'score >= 50'
  const firstMatch = inverted ? c.score >= 50 : c.score >= 80
  const secondMatch = !firstMatch && (inverted ? c.score >= 80 : c.score >= 50)
  const outcome = inverted
    ? (c.score >= 50 ? 'mid' : c.score >= 80 ? 'high' : 'low')
    : (c.score >= 80 ? 'high' : c.score >= 50 ? 'mid' : 'low')
  const intended = c.score >= 80 ? 'high' : c.score >= 50 ? 'mid' : 'low'
  return { mode, input: c, gates: [firstLabel, secondLabel], passed: [firstMatch, secondMatch], skipped: firstMatch, outcome, shadowed: inverted && outcome !== intended, intended }
}

function drawBranchFlow(s) {
  const t = branchFlowTrace(s.mode, s.caseIdx)
  let body = ''
  if (t.mode === 2) {
    const c = t.input
    body += box(16, 48, 92, 42, t.passed[0] ? 'study-below' : 'study-above', '1. Mandatory', 'worker=' + c.worker, t.passed[0] ? 'true -> next' : 'short-circuit!')
    body += arrow([110, 69], [142, 69], t.passed[0] ? 'study-rule' : 'study-edge')
    body += box(144, 48, 114, 42, t.skipped ? 'study-open' : t.passed[1] ? 'study-below' : 'study-above', '2. Alternatives', 'badge||escort', t.skipped ? 'skipped!' : String(c.badge || c.escort), t.skipped)
    body += arrow([260, 69], [286, 69], t.outcome === 'enter' ? 'study-rule' : 'study-edge')
    body += box(288, 48, 66, 42, t.outcome === 'enter' ? 'study-below' : 'study-open', 'Outcome', '"' + t.outcome + '"')
  } else {
    const b1 = t.passed[0], b2 = !b1 && t.passed[1], b3 = !b1 && !b2
    body += box(14, 48, 96, 42, b1 ? 'study-below' : 'study-open', 'Test 1', t.gates[0], b1 ? 'MATCH (stops)' : 'false')
    body += arrow([112, 69], [136, 69], b1 ? 'study-edge' : 'study-rule')
    body += box(138, 48, 96, 42, b1 ? 'study-open' : b2 ? 'study-below' : 'study-open', 'Test 2', t.gates[1], b1 ? 'skipped' : b2 ? 'MATCH' : 'false', b1)
    body += arrow([236, 69], [260, 69], b3 ? 'study-rule' : 'study-edge')
    body += box(262, 48, 92, 42, b3 ? 'study-below' : 'study-open', 'Final output', '"' + t.outcome + '"', t.shadowed ? 'wanted "' + t.intended + '"!' : 'taken branch')
  }
  const result = t.mode === 2
    ? 'worker=' + t.input.worker + ', badge=' + t.input.badge + ', escort=' + t.input.escort + ' -> "' + t.outcome + '". ' +
      (t.skipped ? 'Because worker is false, && short-circuits and never evaluates (badge || escort).' : 'Because worker is true, C++ evaluates (badge || escort) = ' + Boolean(t.input.badge || t.input.escort) + '.')
    : 'score=' + t.input.score + ' under ' + (t.mode ? 'inverted' : 'ordered') + ' chain (' + t.gates.join(', then ') + ') prints "' + t.outcome + '".' +
      (t.shadowed ? ' Bug: the broader >= 50 branch matched first and shadowed >= 80 (wanted "' + t.intended + '").' : '')
  return {
    plot: svg(368, 134, 'Branch execution flow for ' + (t.mode === 2 ? 'short-circuit &&' : t.gates.join(' then ')), body),
    result,
    detail: '<p class="small">Only the first matching branch runs in an if / else if / else chain; short-circuit <code>&amp;&amp;</code> skips the right side once the left side is false.</p>'
  }
}

// ---------- 3. for-loop lifecycle & accumulator scope ----------------------------------------
export function forLoopTrace(boundMode, accMode, step) {
  const visits = boundMode === 0 ? [1, 2, 3] : boundMode === 1 ? [1, 2, 3, 4] : []
  const limitText = boundMode === 0 ? 'i < 4' : boundMode === 1 ? 'i <= 4' : 'i < 1'
  const resetInside = accMode === 1
  const history = []
  let outerTotal = 0
  let iVal = 1
  history.push({ phase: 'init', i: iVal, cond: boundMode === 2 ? '1 < 1 (false)' : '1 ' + (boundMode === 1 ? '<=' : '<') + ' 4 (true)', total: outerTotal, note: 'Initializer sets i = 1 once' })
  for (let k = 0; k < visits.length && history.length < 6; k++) {
    iVal = visits[k]
    if (resetInside) outerTotal = 0
    outerTotal += iVal
    history.push({ phase: 'body+update', i: iVal, cond: iVal + ' passes ' + limitText, total: outerTotal, note: resetInside ? 'Reset total=0, then +' + iVal : 'Added ' + iVal + ' -> total ' + outerTotal })
  }
  while (history.length < 6) {
    const doneI = visits.length ? visits.at(-1) + 1 : 1
    history.push({ phase: 'exit', i: doneI, cond: doneI + ' fails ' + limitText, total: outerTotal, note: visits.length ? 'Loop ends after update i=' + doneI : 'Test fails before first visit' })
  }
  const active = history[Math.min(step, history.length - 1)]
  return { boundMode, resetInside, limitText, visits, history, active }
}

function drawForLoop(s) {
  const t = forLoopTrace(s.bound, s.acc, s.step)
  const a = t.active
  const p = a.phase
  let body = box(14, 34, 78, 38, p === 'init' ? 'study-below' : 'study-open', '1. Init', 'int i = 1', 'runs once')
  body += arrow([94, 53], [116, 53], 'study-rule')
  body += box(118, 34, 102, 38, p === 'exit' ? 'study-above' : 'study-open', '2. Test', t.limitText, p === 'exit' ? 'false -> exit' : 'true -> body')
  body += arrow([222, 53], [244, 53], p === 'exit' ? 'study-edge' : 'study-rule')
  body += box(246, 34, 136, 38, p === 'body+update' ? 'study-below' : 'study-open', '3. Body & 4. Update', 'total += i; ++i', p === 'body+update' ? 'body then ++i' : 'idle')
  body += box(14, 102, 174, 44, t.resetInside ? 'study-open' : 'study-below', 'main scope', 'total = ' + a.total, t.resetInside ? 'reset inside body!' : 'persists across visits')
  body += box(208, 102, 174, 44, 'study-open', 'for scope', 'i = ' + a.i, p === 'exit' ? 'i exited scope' : 'active inside loop')
  body += label(198, 178, escapeText(a.note + ' (' + a.cond + ')'), 'middle', 'study-tick')
  const result = 'Step ' + s.step + ' (' + a.phase + '): i = ' + a.i + ', condition "' + a.cond + '", total = ' + a.total + '. ' + a.note + '.'
  return {
    plot: svg(396, 192, 'For loop lifecycle and scope with ' + t.limitText + ', i=' + a.i + ', total=' + a.total, body),
    result,
    detail: '<p class="small">The initializer runs once; the condition runs before every visit; variables declared inside the loop body do not survive past the closing brace.</p>'
  }
}

// ---------- 4. Call stack frames & return vs std::cout -----------------------------------------
export function callFrameTrace(kind, argIdx, stage) {
  const pairs = [[3, 7], [7, 3], [0, 5]]
  const hoursList = [2, 0, -1]
  const [a, b] = pairs[argIdx] ?? pairs[0]
  const h = hoursList[argIdx] ?? 2
  if (kind === 0) {
    const out = b - a
    return { kind, callerVars: 'x=' + a + ', y=' + b, paramLabel: 'delta(int oldV, int newV)', paramVals: 'oldV=' + a + ', newV=' + b,
      ret: stage === 2 ? String(out) : '?', stdout: stage === 2 ? String(out) : '', trappedVoid: false,
      summary: stage === 0 ? 'main holds arguments (' + a + ', ' + b + ') ready for positional binding.'
        : stage === 1 ? 'Callee frame binds oldV = ' + a + ', newV = ' + b + ' and computes ' + b + ' - ' + a + ' = ' + out + '.'
        : 'return sends ' + out + ' back to main; caller prints ' + out + '.' }
  }
  if (kind === 1) {
    const early = h <= 0
    const res = early ? 0 : 3 + 5 * h
    return { kind, callerVars: 'hours=' + h, paramLabel: 'bill(int hours)', paramVals: 'hours=' + h,
      ret: stage === 2 ? String(res) : '?', stdout: stage === 2 ? String(res) : '', trappedVoid: false,
      summary: stage === 0 ? 'main() prepares to call bill(' + h + '), binding argument ' + h + ' to parameter hours.'
        : stage === 1 ? (early ? 'Guard if (hours <= 0) fires immediately; 3 + 5 * hours never runs.' : 'Guard skipped; computes 3 + 5 * ' + h + ' = ' + res + '.')
        : 'bill(' + h + ') returned ' + res + ' to main.' }
  }
  return { kind, callerVars: 'subtotal = (none)', paramLabel: 'void show(int n)', paramVals: 'n = ' + a + ' -> ' + (a * 2),
    ret: 'void (none)', stdout: stage >= 1 ? String(a * 2) : '', trappedVoid: true,
    summary: stage === 0 ? 'show(' + a + ') prints to std::cout instead of returning an int to the caller.'
      : stage === 1 ? 'Inside show, std::cout writes ' + (a * 2) + ' to stdout, but nothing is handed back.'
      : 'Caller cannot write int subtotal = show(' + a + '); because void produces no value.' }
}

function drawCallFrame(s) {
  const t = callFrameTrace(s.kind, s.arg, s.stage)
  let body = box(14, 34, 154, 56, s.stage === 0 ? 'study-below' : 'study-open', 'main() caller frame', t.callerVars, s.stage === 2 && !t.trappedVoid ? 'received: ' + t.ret : 'waiting for callee')
  body += arrow([170, 52], [200, 52], s.stage === 1 ? 'study-rule' : 'study-edge')
  body += box(202, 34, 168, 56, s.stage === 1 ? 'study-below' : 'study-open', t.paramLabel, t.paramVals, s.stage === 2 ? 'frame popped' : 'active parameters', s.stage === 2)
  if (s.stage === 2 && !t.trappedVoid) body += arrow([200, 74], [170, 74], 'study-rule')
  body += box(14, 114, 356, 36, t.trappedVoid ? 'study-above' : 'study-open', 'stdout whiteboard (separate from return)', t.stdout || '(empty)', t.trappedVoid ? 'printed text does not fill caller variable' : 'printed by caller after return')
  return {
    plot: svg(384, 174, 'Caller frame, callee frame, and stdout', body),
    result: t.summary,
    detail: '<p class="small">Arguments bind to callee parameters strictly by position; return transfers a value back to the caller, whereas std::cout writes only to stdout.</p>'
  }
}

// ---------- 5. Vector contiguous memory & empty/bounds guard ----------------------------------
export const vectorScenarios = [
  { label: '{5, 7, 9}', data: [5, 7, 9] },
  { label: '{5, 3, 9, 8}', data: [5, 3, 9, 8] },
  { label: '{} (empty)', data: [] }
]

export function vectorMemoryTrace(scenario, idx) {
  const spec = vectorScenarios[scenario] ?? vectorScenarios[0]
  const size = spec.data.length
  const safe = idx >= 0 && idx < size
  const underflow = size === 0 ? 'SIZE_MAX (size() - 1 wraps!)' : String(size - 1)
  return {
    data: spec.data, size, empty: size === 0, idx, safe,
    value: safe ? String(spec.data[idx]) : 'out of bounds',
    lastValid: underflow
  }
}

function drawVectorMemory(s) {
  const t = vectorMemoryTrace(s.scenario, s.idx)
  let body = box(14, 36, 108, 44, t.empty ? 'study-above' : 'study-open', 'std::vector<int>', 'size = ' + t.size, 'empty() = ' + t.empty)
  const cells = Math.max(t.size + 1, s.idx + 1, 2)
  for (let k = 0; k < cells; k++) {
    const x = 142 + k * 44
    const inRange = k < t.size
    const marked = k === s.idx
    const cls = marked ? (inRange ? 'study-below study-probe' : 'study-above study-probe') : 'study-open'
    body += box(x, 38, 38, 40, cls, '[' + k + ']', inRange ? String(t.data[k]) : '?', inRange ? 'valid' : 'past end', !inRange)
  }
  const ax = 142 + s.idx * 44 + 19
  body += arrow([ax, 128], [ax, 102], t.safe ? 'study-rule' : 'study-edge')
  const result = 'Vector has size() = ' + t.size + ' (empty() is ' + t.empty + '). Index ' + s.idx + ' is ' +
    (t.safe ? 'valid and holds ' + t.value + '.' : 'out of bounds (at(' + s.idx + ') throws; [' + s.idx + '] is UB).') +
    (t.empty ? ' Guard with empty() before reading [0] or subtracting 1 from size().' : ' Last valid index is size() - 1 = ' + t.lastValid + '.')
  return {
    plot: svg(Math.max(368, 152 + cells * 44), 140, 'Vector memory cells and bounds check at index ' + s.idx, body),
    result,
    detail: '<p class="small">Valid indices occupy [0, size() - 1]. On an empty vector, size() - 1 wraps modulo 2^32 (or 2^64) instead of becoming -1.</p>'
  }
}

// ---------- 6. Debug error phases (with choice predict) --------------------------------------
export const errorPhaseCases = [
  { label: 'Misspelled name: std::cout << tota1;', phase: 0, phaseName: 'Compile time', detail: 'Clang rejects tota1 as undeclared before generating an executable.' },
  { label: 'Checked out-of-bounds: empty_vec.at(0)', phase: 1, phaseName: 'Run time', detail: 'Compiles cleanly, then .at(0) detects 0 >= size() and aborts during execution.' },
  { label: 'Overwrite accumulator: total = n;', phase: 2, phaseName: 'Logic / silent wrong output', detail: 'Compiles and exits 0, but loses earlier visits on the second iteration.' },
  { label: 'Wrong boundary: score > 30 for >= 30', phase: 2, phaseName: 'Logic / silent wrong output', detail: 'Passes ordinary inputs (29, 31) and fails silently only at score == 30.' }
]

export function errorPhaseTrace(bug) {
  return errorPhaseCases[bug] ?? errorPhaseCases[0]
}

function drawErrorPhases(s) {
  const t = errorPhaseTrace(s.bug)
  const revealed = Boolean(s.revealed)
  const phases = ['1. Compile (Clang)', '2. Run (WASI)', '3. Spec Check']
  let body = ''
  phases.forEach((name, idx) => {
    const x = 14 + idx * 120
    let cls = 'study-open'
    let status = '?'
    if (revealed) {
      if (idx < t.phase) { cls = 'study-below'; status = 'passes' }
      else if (idx === t.phase) { cls = 'study-above study-probe'; status = 'FAILS here' }
      else { cls = 'study-open'; status = 'not reached' }
    }
    body += box(x, 40, 104, 46, cls, name, status, '', !revealed)
    if (idx < 2) body += arrow([x + 106, 63], [x + 118, 63], revealed && idx < t.phase ? 'study-rule' : 'study-edge')
  })
  if (!revealed) {
    return {
      plot: svg(368, 118, 'Three error phases before prediction is revealed', body),
      result: 'Predict which phase first catches "' + t.label + '", then choose Check phase.'
    }
  }
  const hasPred = s.prediction !== null && s.prediction !== undefined
  const agree = hasPred && s.prediction === t.phase
  return {
    plot: svg(368, 118, 'Three error phases revealing ' + t.phaseName + ' for ' + t.label, body),
    result: 'Phase: ' + t.phaseName + '. ' + t.detail + (hasPred ? (agree ? ' Your prediction matches.' : ' Compare your prediction with where execution halted.') : ''),
    detail: '<p class="small">A clean compile never rules out runtime aborts or silent logic bugs; boundary tests expose logic defects.</p>'
  }
}

// ---------- 7. Stream reading buffer & >> vs getline -----------------------------------------
export const streamModes = [
  { id: 'extract', label: 'std::cin >> label', tokens: ['"West"', 'stops at space!'], reads: ['"" (ready at byte 0)', '"West" (stops at space)', '"West" (" Bench\\n" unread)', '"West" (" Bench\\n" unread)'] },
  { id: 'getline', label: 'std::getline(std::cin, label)', tokens: ['"West Bench"', 'consumes \\n'], reads: ['"" (ready at byte 0)', '"West " (keeps space)', '"West Bench" (at \\n)', '"West Bench" (consumed \\n)'] },
  { id: 'mixed-trap', label: '>> count then getline (trap)', tokens: ['count=2', 'label=""!'], reads: ['count=2 (read "2")', 'cursor stopped at \\n', 'getline reads "" (took \\n)', 'missed "West Bench"'] },
  { id: 'mixed-fixed', label: '>> count >> std::ws + getline', tokens: ['count=2', 'label="West Bench"'], reads: ['count=2 (read "2")', 'std::ws skipped \\n', 'getline reads "West Bench"', 'Entry{"West Bench", 2}'] }
]

export function streamReadTrace(mode, step) {
  const m = streamModes[mode] ?? streamModes[0]
  const clamped = Math.max(0, Math.min(3, step))
  return { mode: m, step: clamped, stored: m.reads[clamped] }
}

function drawStreamRead(s) {
  const t = streamReadTrace(s.mode, s.step)
  const chars = s.mode <= 1 ? ['W', 'e', 's', 't', ' ', 'B', 'e', 'n', 'c', 'h', '\\n'] : ['2', '\\n', 'W', 'e', 's', 't', ' ', 'B', 'e', 'n', 'c', 'h']
  const cursor = s.mode === 0 ? [0, 4, 4, 4][t.step]
    : s.mode === 1 ? [0, 5, 10, 11][t.step]
    : s.mode === 2 ? [1, 1, 2, 2][t.step]
    : [1, 2, 12, 12][t.step]
  let body = ''
  chars.forEach((ch, i) => {
    const x = 10 + i * 28
    const read = i < cursor
    body += box(x, 30, 25, 30, read ? 'study-below' : 'study-open', String(i), ch)
  })
  const cx = Math.min(10 + cursor * 28, 340)
  body += arrow([cx, 82], [cx, 62], 'study-rule')
  body += box(10, 96, 336, 40, s.mode === 2 && t.step >= 2 ? 'study-above' : 'study-below', t.mode.label, t.stored, t.mode.tokens.join(' · '))
  const result = t.mode.label + ' at step ' + t.step + ': cursor at byte ' + cursor + ', state is ' + t.stored + '.'
  return {
    plot: svg(360, 162, 'Input stream buffer and destination for ' + t.mode.label, body),
    result,
    detail: '<p class="small">Formatted extraction (<code>&gt;&gt;</code>) leaves the trailing newline in the buffer; <code>std::getline</code> immediately consumes up to that newline unless whitespace is skipped first.</p>'
  }
}

// ---------- 8. Ordered std::map lookup & insertion (with choice predict) ----------------------
export const mapKeys = ['Ash', 'Elm', 'Oak']

export function mapLookupTrace(op, keyIdx, mapConst) {
  const key = mapKeys[keyIdx] ?? 'Ash'
  const base = [['Elm', 1], ['Oak', 2]]
  const present = key !== 'Ash'
  if (op === 0 && mapConst === 1) {
    return { op, key, mapConst, outcomeIndex: 2, compileError: true, inserted: false, entries: base, size: 2, returnText: 'compile error' }
  }
  if (op === 0 && !present) {
    return { op, key, mapConst, outcomeIndex: 1, compileError: false, inserted: true, entries: [['Ash', 0], ...base], size: 3, returnText: '0 (inserted!)' }
  }
  const foundVal = key === 'Elm' ? 1 : key === 'Oak' ? 2 : null
  const returnText = op === 0 ? String(foundVal) : op === 1 ? (present ? 'it->second=' + foundVal : 'counts.end()') : (present ? '1' : '0')
  return { op, key, mapConst, outcomeIndex: 0, compileError: false, inserted: false, entries: base, size: 2, returnText }
}

function drawMapLookup(s) {
  const t = mapLookupTrace(s.op, s.key, s.mapConst)
  const revealed = Boolean(s.revealed)
  const opNames = ['counts["' + t.key + '"]', 'counts.find("' + t.key + '")', 'counts.count("' + t.key + '")']
  let body = label(184, 18, escapeText((t.mapConst ? 'const ' : '') + 'std::map<string, int> counts  |  ' + opNames[t.op]), 'middle', 'study-tick')
  const showEntries = revealed ? t.entries : [['Elm', 1], ['Oak', 2]]
  showEntries.forEach(([k, v], i) => {
    const x = 16 + i * 116
    const highlight = revealed && k === t.key
    const cls = highlight ? (t.inserted ? 'study-above study-probe' : 'study-below study-probe') : 'study-open'
    body += box(x, 42, 102, 42, cls, 'sorted node ' + i, k + ': ' + v, highlight && t.inserted ? 'inserted 0!' : '')
  })
  if (revealed) {
    body += box(16, 108, 334, 34, t.compileError ? 'study-above' : t.inserted ? 'study-above' : 'study-below', 'Result',
      'size() = ' + t.size + '  |  ' + t.returnText)
  } else {
    body += box(16, 108, 334, 34, 'study-open', 'Result before reveal', 'Predict what happens to size() and compilation', '', true)
  }
  if (!revealed) {
    return {
      plot: svg(368, 162, 'Ordered map nodes before revealing ' + opNames[t.op], body),
      result: 'Starting size is 2 (Elm:1, Oak:2). Predict what ' + opNames[t.op] + ' does on a ' + (t.mapConst ? 'const' : 'mutable') + ' map.'
    }
  }
  const msg = t.compileError
    ? 'Compile error: operator[] cannot be called on a const std::map because it may insert a missing key.'
    : t.inserted
    ? 'Size grew to 3: counts["Ash"] inserted ("Ash", 0) in sorted position before "Elm".'
    : 'Size stayed 2: returned ' + t.returnText + ' without inserting.'
  const hasPred = s.prediction !== null && s.prediction !== undefined
  return {
    plot: svg(368, 162, 'Ordered map nodes showing ' + msg, body),
    result: msg + (hasPred ? (s.prediction === t.outcomeIndex ? ' Your prediction matches.' : ' Compare your prediction with the map state.') : ''),
    detail: '<p class="small">std::map keeps keys in sorted ascending order. Use .find() or .count() for read-only and const-map lookups.</p>'
  }
}

// ---------- 9. Parameter modes & dual-reference mutation (with choice predict) ----------------
export function paramModeTrace(sig, loopMode, callerConst) {
  // sig: 0 = T (value), 1 = const T&, 2 = T&
  // loopMode: 0 = auto& row, 1 = auto row
  // callerConst: 0 = mutable, 1 = const
  if ((sig === 2 && callerConst === 1) || (sig === 1 && loopMode === 0)) {
    const why = sig === 1
      ? 'Compile error: const std::vector<Entry>& binds auto& row as const Entry&, forbidding row.priority += 2.'
      : 'Compile error: mutable reference std::vector<Entry>& cannot bind to a const caller vector.'
    return { sig, loopMode, callerConst, outcomeIndex: 2, compileError: true, callerChanged: false, why }
  }
  if (sig === 2 && loopMode === 0) {
    return { sig, loopMode, callerConst, outcomeIndex: 0, compileError: false, callerChanged: true,
      why: 'Caller vector changes: both the parameter (vector&) and loop variable (auto&) are mutable aliases to caller memory.' }
  }
  return { sig, loopMode, callerConst, outcomeIndex: 1, compileError: false, callerChanged: false,
    why: sig === 0
      ? (loopMode === 0
        ? 'Caller vector unchanged: value parameter copied the vector, so auto& only updated the helper’s copy.'
        : 'Caller vector unchanged: value parameter copied the vector, and auto row copied each element too.')
      : sig === 1
      ? 'Compiles and runs, caller unchanged: auto row strips const& and copies each element, mutating only the temporary copy!'
      : 'Compiles and runs, caller unchanged: vector& aliased the vector, but auto row copied each element before += 2!' }
}

function drawParamModes(s) {
  const t = paramModeTrace(s.sig, s.loop, s.callerConst)
  const revealed = Boolean(s.revealed)
  const sigLabels = ['vector<Entry> rows', 'const vector& rows', 'vector<Entry>& rows']
  const fullSigLabels = ['std::vector<Entry> rows', 'const std::vector<Entry>& rows', 'std::vector<Entry>& rows']
  const loopLabels = ['auto& row', 'auto row']
  const loopRole = s.loop === 1 ? 'element copy' : s.sig === 1 ? 'const elem ref' : 'element ref'
  let body = box(12, 40, 98, 48, revealed && t.callerChanged ? 'study-below' : 'study-open',
    (s.callerConst ? 'const ' : '') + 'caller rows', revealed ? (t.callerChanged ? 'Lamp: 5' : 'Lamp: 3') : 'Lamp: 3')
  body += arrow([112, 64], [134, 64], s.sig === 0 ? 'study-edge' : 'study-rule')
  body += box(136, 40, 120, 48, revealed && s.sig === 2 && !t.compileError ? 'study-below' : 'study-open',
    sigLabels[s.sig], s.sig === 0 ? 'copied vector' : 'alias to caller')
  body += arrow([258, 64], [276, 64], s.loop === 0 ? 'study-rule' : 'study-edge')
  body += box(278, 40, 82, 48, revealed && t.compileError ? 'study-above' : 'study-open',
    loopLabels[s.loop], loopRole)
  if (!revealed) {
    return {
      plot: svg(372, 128, 'Parameter mode and loop binding diagram before prediction', body),
      result: 'Predict what row.priority += 2 does with ' + fullSigLabels[s.sig] + ' and ' + loopLabels[s.loop] + '.'
    }
  }
  const hasPred = s.prediction !== null && s.prediction !== undefined
  return {
    plot: svg(372, 128, 'Parameter mode and loop binding diagram: ' + t.why, body),
    result: t.why + (hasPred ? (s.prediction === t.outcomeIndex ? ' Your prediction matches.' : ' Compare your prediction with the copy/alias chain.') : ''),
    detail: '<p class="small">In-place element mutation requires &amp; at both links: the function parameter (T&amp;) and the range-for loop variable (auto&amp;). Note that <code>auto row</code> copies elements even from a <code>const&amp;</code> vector.</p>'
  }
}

// ---------- 10. STL algorithms: find_if, comparator strict weak order, compose ----------------
export function stlAlgoTrace(algo, step) {
  const s = Math.max(0, Math.min(3, step))
  if (algo === 0) {
    const rows = ['Bench:2', 'Lathe:5', 'Press:8']
    const matchAt = s >= 2 ? 1 : -1
    return { algo, step: s, rows, matchAt, endAt: false, compBad: false,
      summary: s === 0 ? 'find_if starts iterator at begin() ("Bench:2").'
        : s === 1 ? 'Bench:2 fails >= 5; iterator advances to index 1.'
        : 'Lathe:5 >= 5 matches first! Check match != end(), then read match->name ("Lathe").' }
  }
  if (algo === 1) {
    const rows = ['Bench:2', 'Lathe:3', 'Press:4']
    const endAt = s >= 3
    return { algo, step: s, rows, matchAt: -1, endAt, compBad: false,
      summary: endAt ? 'No row satisfies >= 5, so find_if returns rows.end() (one past the end — never dereference match->name!).'
        : 'Scanning index ' + s + ' (' + rows[s] + '): fails predicate >= 5.' }
  }
  if (algo === 2) {
    const bad = s >= 2
    return { algo, step: s, rows: ['Ada:4', 'Ada:4'], matchAt: -1, endAt: false, compBad: bad,
      summary: bad ? 'comp(Ada:4, Ada:4) with <= returns true! Violates strict weak ordering (irreflexivity fails).'
        : 'With strict <, comp(Ada:4, Ada:4) returns false as required for equal keys.' }
  }
  const orig = ['Zoe:5', 'Ari:2', 'Kai:4']
  const sorted = ['Ari:2', 'Kai:4', 'Zoe:5']
  return { algo, step: s, rows: s >= 1 ? sorted : orig, matchAt: s >= 3 ? 1 : -1, endAt: false, compBad: false,
    summary: s === 0 ? 'Value parameter copies {"Zoe:5", "Ari:2", "Kai:4"} so caller order stays intact.'
      : s === 1 ? 'std::sort reorders the copy by name: {"Ari:2", "Kai:4", "Zoe:5"}.'
      : s === 2 ? 'find_if skips Ari:2 (< 4) and probes Kai:4.'
      : 'Returns "Kai" while caller rows.front().name remains "Zoe".' }
}

function drawStlAlgo(s) {
  const t = stlAlgoTrace(s.algo, s.step)
  let body = ''
  if (t.algo === 2) {
    body += box(22, 42, 136, 44, 'study-open', 'Equal elements', 'a = Ada:4, b = Ada:4')
    body += box(188, 42, 160, 44, t.compBad ? 'study-above study-probe' : 'study-below',
      t.compBad ? 'a.name <= b.name' : 'a.name < b.name',
      t.compBad ? 'returns true (INVALID!)' : 'returns false (valid)')
  } else {
    t.rows.forEach((txt, i) => {
      const cls = i === t.matchAt ? 'study-below study-probe' : 'study-open'
      body += box(16 + i * 86, 42, 78, 42, cls, '[' + i + ']', txt)
    })
    const endX = 16 + t.rows.length * 86
    body += box(endX, 42, 68, 42, t.endAt ? 'study-above study-probe' : 'study-open', 'end()', 'sentinel', t.endAt ? 'DO NOT READ' : '', true)
    const ptrIdx = t.algo === 3 ? (t.step >= 3 ? 1 : Math.max(0, t.step - 1)) : (t.matchAt >= 0 ? t.matchAt : Math.min(t.step, t.rows.length))
    const px = 16 + ptrIdx * 86 + 38
    body += arrow([px, 128], [px, 104], t.endAt ? 'study-edge' : 'study-rule')
  }
  return {
    plot: svg(368, 140, 'STL iterator and comparator trace', body),
    result: t.summary,
    detail: '<p class="small">Always verify <code>match != rows.end()</code> before reading <code>-&gt;</code>, and keep sort comparators strictly irreflexive (<code>&lt;</code> or <code>&gt;</code>, never <code>&lt;=</code> or <code>&gt;=</code>).</p>'
  }
}

export const cppFigures = {
  cppTypedBoxes: {
    title: 'Trace typed storage boxes and division timing',
    prompt: 'Switch between integer division, explicit static_cast<double>, and copying an int. Predict the stored values before stepping through.',
    presets: [
      { label: 'Integer truncation trap (a=7)', values: { scenario: 1, a: 7, step: 2 } },
      { label: 'Even a=6 hides truncation', values: { scenario: 1, a: 6, step: 2 } },
      { label: 'Cast before /', values: { scenario: 2, a: 7, step: 2 } },
      { label: 'Independent int copy', values: { scenario: 3, a: 7, step: 2 } }
    ],
    controls: [
      choice('scenario', 'Operation', typedBoxScenarios.map(s => s.label)),
      slider('a', 'Value of a', 4, 11, 7, 1),
      choice('step', 'Trace step', ['Before expression', 'After evaluating right side', 'After storing into box'])
    ],
    draw: drawTypedBoxes,
    key: 'Each box has a fixed compile-time type and independent storage. C++ performs / using operand types before assigning.',
    places: { lesson: ['cpp-values-input', 'cpp-values-divide', 'cpp-values-state'] }
  },
  cppBranchFlow: {
    title: 'Trace branch chains and short-circuit gates',
    prompt: 'Compare an ordered threshold chain against an inverted chain, or test when && skips its second condition.',
    presets: [
      { label: '86 in inverted chain (bug!)', values: { mode: 1, caseIdx: 0 } },
      { label: 'Exact boundary 80', values: { mode: 0, caseIdx: 1 } },
      { label: 'Short-circuit skips inner check', values: { mode: 2, caseIdx: 2 } }
    ],
    controls: [
      choice('mode', 'Rule shape', ['Ordered chain (>= 80 then >= 50)', 'Inverted chain (>= 50 then >= 80)', 'Short-circuit: worker && (badge || escort)']),
      choice('caseIdx', 'Input case', ['86 / worker=true, badge=false, escort=true', '80 / worker=true, badge=true, escort=false', '50 / worker=false, badge=true, escort=true', '35 / worker=true, badge=false, escort=false'])
    ],
    draw: drawBranchFlow,
    key: 'The first matching branch ends an if / else if chain; false on the left of && skips the right operand.',
    places: { lesson: ['cpp-branches-compare', 'cpp-branches-order', 'cpp-branches-logic'] }
  },
  cppForLoop: {
    title: 'Follow a for-loop lifecycle and accumulator scope',
    prompt: 'Step through initialization, condition check, body, and update, and test what happens if total is reset inside the loop.',
    presets: [
      { label: 'Inclusive bound i <= 4', values: { bound: 1, acc: 0, step: 4 } },
      { label: 'Zero-visit loop', values: { bound: 2, acc: 0, step: 1 } },
      { label: 'Inner reset bug', values: { bound: 0, acc: 1, step: 3 } }
    ],
    controls: [
      choice('bound', 'Loop bound', ['i < 4 (visits 1, 2, 3)', 'i <= 4 (visits 1, 2, 3, 4)', 'i < 1 (0 visits)']),
      choice('acc', 'Accumulator placement', ['Declared before loop', 'Reset inside body (trap)']),
      slider('step', 'Trace step', 0, 5, 3)
    ],
    draw: drawForLoop,
    key: 'Init runs once; test runs before every pass; a variable inside braces resets or disappears each iteration.',
    places: { lesson: ['cpp-loops-bounds', 'cpp-loops-total', 'cpp-loops-filter'] }
  },
  cppCallFrame: {
    title: 'Trace caller and callee frames vs stdout',
    prompt: 'Watch positional parameter binding, early guard returns, and why printing to stdout does not return a value to the caller.',
    presets: [
      { label: 'Swapped arguments', values: { kind: 0, arg: 1, stage: 1 } },
      { label: 'Early guard at 0', values: { kind: 1, arg: 1, stage: 2 } },
      { label: 'void prints without returning', values: { kind: 2, arg: 0, stage: 2 } }
    ],
    controls: [
      choice('kind', 'Function design', ['Positional bind + return', 'Early guard return (hours <= 0)', 'void printing instead of return']),
      choice('arg', 'Arguments', ['(3, 7) / hours=2', '(7, 3) / hours=0', '(0, 5) / hours=-1']),
      choice('stage', 'Execution stage', ['Before call', 'Inside callee frame', 'After call returns'])
    ],
    draw: drawCallFrame,
    key: 'Parameters receive copies by position; return populates the caller expression, while std::cout only writes text.',
    places: { lesson: ['cpp-functions-parameters', 'cpp-functions-return', 'cpp-functions-guard'] }
  },
  cppVectorMemory: {
    title: 'Inspect contiguous std::vector storage and bounds',
    prompt: 'Slide the requested index from 0 past size() and inspect what happens on an empty vector.',
    presets: [
      { label: 'Last valid index (size - 1)', values: { scenario: 0, idx: 2 } },
      { label: 'Out-of-bounds idx == size', values: { scenario: 0, idx: 3 } },
      { label: 'Empty vector guard', values: { scenario: 2, idx: 0 } }
    ],
    controls: [
      choice('scenario', 'Vector state', vectorScenarios.map(v => v.label)),
      slider('idx', 'Requested index i', 0, 4, 2)
    ],
    draw: drawVectorMemory,
    key: 'Valid indices run from 0 to size() - 1. Always check empty() before indexing or subtracting 1 from unsigned size().',
    places: { lesson: ['cpp-vectors-index', 'cpp-vectors-collect', 'cpp-vectors-stop'] }
  },
  cppErrorPhases: {
    title: 'Classify compile, runtime, and logic failures',
    prompt: 'Choose a defect and predict which phase catches it first before revealing the pipeline trace.',
    presets: [
      { label: 'Misspelled identifier', values: { bug: 0 } },
      { label: 'Checked .at(0) on empty vector', values: { bug: 1 } },
      { label: 'Silent boundary defect', values: { bug: 3 } }
    ],
    controls: [choice('bug', 'Program defect', errorPhaseCases.map(c => c.label))],
    predict: {
      kind: 'choice',
      prompt: 'Which phase first catches this defect?',
      options: ['Compile time (Clang stops build)', 'Run time (builds, then aborts)', 'Logic / silent wrong output (builds & exits 0)'],
      button: 'Check phase'
    },
    draw: drawErrorPhases,
    key: 'Fix the first compiler diagnostic, guard runtime bounds, and trace/test boundaries to catch silent logic errors.',
    places: { lesson: ['cpp-debug-phase', 'cpp-debug-trace', 'cpp-debug-cases'] }
  },
  cppStreamRead: {
    title: 'Follow the stream cursor across >> and std::getline',
    prompt: 'Step through the input buffer to see where >> stops and why a leftover newline breaks the next getline.',
    presets: [
      { label: 'Space breaks >>', values: { mode: 0, step: 2 } },
      { label: 'Leftover newline trap', values: { mode: 2, step: 2 } },
      { label: 'Fixed count + full line', values: { mode: 3, step: 3 } }
    ],
    controls: [
      choice('mode', 'Input pattern', streamModes.map(m => m.label)),
      slider('step', 'Read step', 0, 3, 2)
    ],
    draw: drawStreamRead,
    key: 'std::cin >> stops at whitespace and leaves \\n waiting; std::getline reads through \\n and discards it.',
    places: { lesson: ['records-string', 'records-lines', 'records-scan'] }
  },
  cppMapLookup: {
    title: 'Compare std::map operator[] vs find and count',
    prompt: 'Choose an operation, key, and map constness, then predict what happens to size() and compilation.',
    presets: [
      { label: 'Auto-insert "Ash": 0!', values: { op: 0, key: 0, mapConst: 0 } },
      { label: 'Safe find on const map', values: { op: 1, key: 0, mapConst: 1 } },
      { label: 'const map[] compile error', values: { op: 0, key: 1, mapConst: 1 } }
    ],
    controls: [
      choice('op', 'Lookup operation', ['counts[key]', 'counts.find(key)', 'counts.count(key)']),
      choice('key', 'Queried key', ['"Ash" (missing)', '"Elm" (present: 1)', '"Oak" (present: 2)']),
      choice('mapConst', 'Map declaration', ['Mutable std::map', 'const std::map&'])
    ],
    predict: {
      kind: 'choice',
      prompt: 'Starting map has {"Elm": 1, "Oak": 2} (size 2). What happens?',
      options: ['Size stays 2 (read-only lookup)', 'Size grows to 3 (inserts missing key as 0)', 'Compile error (operator[] cannot mutate const map)'],
      button: 'Check map behavior'
    },
    draw: drawMapLookup,
    key: 'std::map stores keys in ascending order; operator[] inserts missing keys, whereas find/count do not.',
    places: { lesson: ['records-split', 'records-map', 'records-tally'] }
  },
  cppParamModes: {
    title: 'Predict copy vs alias across parameter and loop modes',
    prompt: 'Select a parameter signature, loop variable declaration, and caller constness, then predict whether row.priority += 2 mutates the caller.',
    presets: [
      { label: 'Dual-ref mutation (works)', values: { sig: 2, loop: 0, callerConst: 0 } },
      { label: 'Missing loop & (silent no-op)', values: { sig: 2, loop: 1, callerConst: 0 } },
      { label: 'const& + auto copy (compiles, no-op)', values: { sig: 1, loop: 1, callerConst: 1 } },
      { label: 'const& + auto& (compile error)', values: { sig: 1, loop: 0, callerConst: 1 } }
    ],
    controls: [
      choice('sig', 'Parameter mode', ['std::vector<Entry> rows (value)', 'const std::vector<Entry>& rows', 'std::vector<Entry>& rows (mutable ref)']),
      choice('loop', 'Range-for variable', ['auto& row', 'auto row']),
      choice('callerConst', 'Caller vector', ['Mutable vector', 'const vector'])
    ],
    predict: {
      kind: 'choice',
      prompt: 'If the loop writes row.priority += 2, what happens?',
      options: ['Caller vector changes in place', 'Compiles & runs, caller unchanged', 'Compile error (const conflict)'],
      button: 'Check aliasing'
    },
    draw: drawParamModes,
    key: 'Passing by value copies the whole vector; const& reads without copying; in-place edits need & on both parameter and loop variable.',
    places: { lesson: ['cpp-param-value', 'cpp-param-const', 'cpp-param-mutate'] }
  },
  cppStlAlgo: {
    title: 'Step through [begin, end) iterators and sort comparators',
    prompt: 'Follow find_if to match or end(), test strict weak ordering on equal keys, or compose sort on a value copy with find_if.',
    presets: [
      { label: 'Miss returns end()', values: { algo: 1, step: 3 } },
      { label: '<= breaks strict weak ordering', values: { algo: 2, step: 2 } },
      { label: 'Sort copy preserves original', values: { algo: 3, step: 3 } }
    ],
    controls: [
      choice('algo', 'Algorithm / contract', ['find_if(begin, end, priority >= 5)', 'find_if miss -> returns end()', 'sort comparator: < vs <= on ties', 'Compose: sort value copy then find_if']),
      slider('step', 'Step', 0, 3, 2)
    ],
    draw: drawStlAlgo,
    key: 'Always compare iterators with end() before dereferencing; comparators must return false on equal keys.',
    places: { lesson: ['cpp-algo-find', 'cpp-algo-compare', 'cpp-algo-compose'] }
  }
}
