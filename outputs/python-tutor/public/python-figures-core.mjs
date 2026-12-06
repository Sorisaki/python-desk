// Interactive SVG Notional Machine figures for Core Python, Text & Dicts,
// Transform Records, Testable Functions, and Combine Totals.
// Pure model functions are exported alongside `pythonFiguresCore` for exhaustive testing.
import { arrow, dot, escapeText, label, line, path, svg } from './figure-kit.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const group = (legend, controls) => ({ type: 'group', legend, controls })
const rect = (x, y, w, h, cls, extra = '') =>
  `<rect class="${cls}" x="${Number(x.toFixed(2))}" y="${Number(y.toFixed(2))}" width="${Number(w.toFixed(2))}" height="${Number(h.toFixed(2))}" rx="5"${extra}/>`
const clean = n => (n === 0 ? 0 : n)

// ---------- 1. pyBindings (expressions-values, expressions-update) ------------------------------
export function bindingsTrace(mode, delta, step) {
  const base = 8
  const d = Number(delta)
  if (mode === 0) {
    // Snapshot alias: a = 8; b = a; a = a + d
    const lines = [
      'a = 8',
      'b = a',
      `a = a + (${d})`,
      'print(a, b)'
    ]
    const frames = [
      { line: 0, bindings: [], objects: [base], note: 'Before running any assignment, the frame has no bound names.' },
      { line: 1, bindings: [['a', 0]], objects: [base], note: 'a = 8 creates or selects integer object 8 and binds name a to it.' },
      { line: 2, bindings: [['a', 0], ['b', 0]], objects: [base], note: 'b = a reads a (8) and binds b to that same object 8; b is not linked to a.' },
      { line: 3, bindings: [['a', 1], ['b', 0]], objects: [base, clean(base + d)], note: `a = a + (${d}) evaluates ${base} + (${d}) = ${clean(base + d)} first, then rebinds only a. b still points to 8.` }
    ]
    const cur = frames[Math.max(0, Math.min(3, step))]
    const aVal = cur.bindings.find(([k]) => k === 'a') ? cur.objects[cur.bindings.find(([k]) => k === 'a')[1]] : null
    const bVal = cur.bindings.find(([k]) => k === 'b') ? cur.objects[cur.bindings.find(([k]) => k === 'b')[1]] : null
    return {
      modeLabel: 'Snapshot assignment (b = a, then rebind a)',
      lines,
      ...cur,
      targetName: 'b',
      targetValue: bVal ?? base,
      aVal,
      bVal
    }
  }
  // Self-update: points = 8; points = points + d; points = points * 2
  const first = clean(base + d)
  const second = clean(first * 2)
  const lines = [
    'points = 8',
    `points = points + (${d})`,
    'points = points * 2',
    'print(points)'
  ]
  const frames = [
    { line: 0, bindings: [], objects: [base], note: 'Before line 1, points is unbound.' },
    { line: 1, bindings: [['points', 0]], objects: [base], note: 'points = 8 binds points to 8.' },
    { line: 2, bindings: [['points', 1]], objects: [base, first], note: `Reads old points (8), computes ${first}, and moves the arrow for points to ${first}.` },
    { line: 3, bindings: [['points', 2]], objects: [base, first, second], note: `Reads points (${first}), doubles to ${second}, and rebinds points to ${second}.` }
  ]
  const cur = frames[Math.max(0, Math.min(3, step))]
  const pBind = cur.bindings.find(([k]) => k === 'points')
  const pVal = pBind ? cur.objects[pBind[1]] : null
  return {
    modeLabel: 'Self-update (points rebinds step by step)',
    lines,
    ...cur,
    targetName: 'points',
    targetValue: pVal ?? base,
    pVal
  }
}

function drawBindings(s) {
  const t = bindingsTrace(s.mode, s.delta, s.step)
  const revealed = Boolean(s.revealed)
  const showTarget = revealed || s.step === 0
  let body = label(88, 20, 'Frame (names)', 'middle', 'study-tick') + label(274, 20, 'Objects (values)', 'middle', 'study-tick')
  body += rect(20, 28, 136, 128, 'study-open') + rect(200, 28, 148, 128, 'study-open')

  const names = s.mode === 0 ? ['a', 'b'] : ['points']
  const nameY = i => 56 + i * 48
  const objY = i => 46 + i * 36

  t.objects.forEach((val, idx) => {
    const active = t.bindings.some(([, oi]) => oi === idx)
    const isTargetBox = t.bindings.some(([nm, oi]) => oi === idx && nm === t.targetName)
    const shownVal = (!showTarget && isTargetBox) ? '?' : String(val)
    const cls = active ? 'study-below' : 'study-open'
    body += rect(226, objY(idx), 96, 26, cls, active ? '' : ' stroke-dasharray="4 3"')
    body += label(274, objY(idx) + 17, escapeText(shownVal), 'middle')
  })

  names.forEach((nm, idx) => {
    const bind = t.bindings.find(([k]) => k === nm)
    const y = nameY(idx)
    const hidden = !showTarget && nm === t.targetName
    body += rect(34, y, 108, 28, bind ? 'study-state study-current' : 'study-state')
    body += label(88, y + 18, escapeText(nm), 'middle')
    if (bind) {
      const targetY = objY(bind[1]) + 13
      body += arrow([142, y + 14], [224, targetY], hidden ? 'study-second' : idx === 0 ? 'study-first' : 'study-vector')
    }
  })

  if (!t.bindings.length) {
    body += label(88, 125, '(no names yet)', 'middle', 'study-tick')
  }

  const guess = Array.isArray(s.prediction) ? s.prediction[0] : null
  const answer = t.targetValue
  const result = !revealed
    ? `${t.modeLabel} at step ${s.step} (${t.lines[Math.max(0, s.step - 1)] ?? 'start'}). Predict ${t.targetName}, then reveal.`
    : `${t.modeLabel} at step ${s.step}: ${t.note} Target ${t.targetName} is ${answer}.`
  const detail = `<pre class="code"><code>${t.lines.map((ln, idx) => (idx + 1 === s.step ? '▶ ' : '  ') + escapeText(ln)).join('\n')}</code></pre>` +
    (revealed && guess !== null ? `<p class="small">Your prediction (${guess}) ${guess === answer ? 'matches' : `differs from ${answer}`}. Changing a control hides the answer again.</p>` : '')

  return {
    plot: svg(368, 172, `${t.modeLabel} frame and object bindings`, body),
    result,
    detail
  }
}

// ---------- 2. pyPrecedence (expressions-order) -------------------------------------------------
export function precedenceTrace(grouped, a, b, c) {
  const x = Number(a), y = Number(b), z = Number(c)
  if (grouped === 1) {
    const first = clean(x + y)
    const total = clean(first * z)
    return {
      grouped: true,
      expr: `(${x} + ${y}) * ${z}`,
      step1Label: `${x} + ${y}`,
      step1Val: first,
      step2Label: `${first} * ${z}`,
      total,
      altExpr: `${x} + ${y} * ${z}`,
      altTotal: clean(x + y * z),
      orderNote: 'Parentheses force addition first to form one complete unit before multiplying by sets.'
    }
  }
  const first = clean(y * z)
  const total = clean(x + first)
  return {
    grouped: false,
    expr: `${x} + ${y} * ${z}`,
    step1Label: `${y} * ${z}`,
    step1Val: first,
    step2Label: `${x} + ${first}`,
    total,
    altExpr: `(${x} + ${y}) * ${z}`,
    altTotal: clean((x + y) * z),
    orderNote: 'Without parentheses, * has higher precedence than +, so multiplication runs first.'
  }
}

function drawPrecedence(s) {
  const t = precedenceTrace(s.grouped, s.a, s.b, s.c)
  let body = ''
  if (t.grouped) {
    // Tree: (+ a b) -> (* _ c)
    body += line(115, 78, 65, 128, 'study-axis') + line(115, 78, 165, 128, 'study-axis')
    body += line(185, 34, 115, 78, 'study-axis') + line(185, 34, 275, 128, 'study-axis')
    body += rect(35, 126, 60, 28, 'study-open') + label(65, 145, String(s.a))
    body += rect(135, 126, 60, 28, 'study-open') + label(165, 145, String(s.b))
    body += rect(245, 126, 60, 28, 'study-open') + label(275, 145, String(s.c))
    body += rect(62, 62, 106, 28, 'study-below study-probe') + label(115, 81, escapeText(`1st: + → ${t.step1Val}`))
    body += rect(126, 18, 118, 28, 'study-carried') + label(185, 37, escapeText(`2nd: * → ${t.total}`))
  } else {
    // Tree: (+ a (* b c))
    body += line(235, 78, 185, 128, 'study-axis') + line(235, 78, 285, 128, 'study-axis')
    body += line(165, 34, 75, 128, 'study-axis') + line(165, 34, 235, 78, 'study-axis')
    body += rect(45, 126, 60, 28, 'study-open') + label(75, 145, String(s.a))
    body += rect(155, 126, 60, 28, 'study-open') + label(185, 145, String(s.b))
    body += rect(255, 126, 60, 28, 'study-open') + label(285, 145, String(s.c))
    body += rect(182, 62, 106, 28, 'study-below study-probe') + label(235, 81, escapeText(`1st: * → ${t.step1Val}`))
    body += rect(106, 18, 118, 28, 'study-carried') + label(165, 37, escapeText(`2nd: + → ${t.total}`))
  }
  const diff = Math.abs(t.total - t.altTotal)
  return {
    plot: svg(340, 170, `Evaluation tree for ${t.expr}`, body),
    result: `${t.expr}: Step 1 computes ${t.step1Label} = ${t.step1Val}; Step 2 computes ${t.step2Label} = ${t.total}. (${t.altExpr} gives ${t.altTotal}, difference ${diff}.)`,
    detail: `<p class="small">${escapeText(t.orderNote)} Contrast with <code>${escapeText(t.altExpr)} = ${t.altTotal}</code>.</p>`
  }
}

// ---------- 3. pyBoundary (conditionals-boundary, conditionals-branches) -------------------------
export const boundaryValues = [14, 15, 21, 29, 30, 35]
export function boundaryTrace(orderMode, valIdx) {
  const wait = boundaryValues[valIdx] ?? 21
  const rules = [
    {
      name: 'Correct: >= 30 then >= 15',
      branches: [
        { cond: 'wait >= 30', label: '"long"', test: v => v >= 30 },
        { cond: 'wait >= 15', label: '"medium"', test: v => v >= 15 },
        { cond: 'else', label: '"short"', test: () => true }
      ]
    },
    {
      name: 'Swapped bug: >= 15 then >= 30',
      branches: [
        { cond: 'wait >= 15', label: '"medium"', test: v => v >= 15 },
        { cond: 'wait >= 30', label: '"long"', test: v => v >= 30 },
        { cond: 'else', label: '"short"', test: () => true }
      ]
    },
    {
      name: 'Strict bug: > 30 then > 15',
      branches: [
        { cond: 'wait > 30', label: '"long"', test: v => v > 30 },
        { cond: 'wait > 15', label: '"medium"', test: v => v > 15 },
        { cond: 'else', label: '"short"', test: () => true }
      ]
    }
  ][orderMode]

  let matchedIndex = -1
  const states = rules.branches.map((b, i) => {
    const condTrue = b.test(wait)
    if (matchedIndex === -1 && condTrue) {
      matchedIndex = i
      return { ...b, condTrue, status: 'matched' }
    }
    if (matchedIndex !== -1) {
      return { ...b, condTrue, status: condTrue ? 'shadowed' : 'skipped' }
    }
    return { ...b, condTrue, status: 'false' }
  })
  const printed = rules.branches[matchedIndex].label.replace(/"/g, '')
  const strict = orderMode === 2
  return { wait, modeName: rules.name, states, printed, strict, shadowed: states.some(st => st.status === 'shadowed') }
}

function drawBoundary(s) {
  const t = boundaryTrace(s.order, s.val)
  const px = v => 30 + ((v - 10) / 30) * 320
  let body = line(30, 44, 350, 44, 'study-axis')
  ;[10, 15, 20, 25, 30, 35, 40].forEach(tick => {
    body += line(px(tick), 39, px(tick), 49, 'study-axis') + label(px(tick), 62, String(tick), 'middle', 'study-tick')
  })
  // Threshold markers at 15 and 30 (closed if >=, open if >)
  ;[15, 30].forEach(edge => {
    body += `<circle class="${t.strict ? 'study-open' : 'study-dot'}" cx="${Number(px(edge).toFixed(2))}" cy="44" r="5"/>`
  })
  body += arrow([px(t.wait), 21], [px(t.wait), 37], 'study-vector') + label(px(t.wait), 14, `wait = ${t.wait}`, 'middle')

  t.states.forEach((st, idx) => {
    const y = 76 + idx * 34
    const cls = st.status === 'matched' ? 'study-below study-probe' : st.status === 'shadowed' ? 'study-above' : 'study-open'
    const prefix = idx === 0 ? 'if ' : idx === 1 ? 'elif ' : ''
    const tag = st.status === 'matched' ? 'MATCHED -> ' + st.label
      : st.status === 'shadowed' ? 'TRUE but shadowed!'
        : st.status === 'skipped' ? 'skipped' : 'False -> next'
    body += rect(26, y, 328, 28, cls)
    body += label(38, y + 18, escapeText(prefix + st.cond), 'start')
    body += label(344, y + 18, escapeText(tag), 'end', st.status === 'matched' ? '' : 'study-tick')
  })

  return {
    plot: svg(380, 186, `Branch funnel for wait = ${t.wait} under ${t.modeName}`, body),
    result: `With wait = ${t.wait} (${t.modeName}), Python takes branch ${t.states.findIndex(x => x.status === 'matched') + 1} and prints "${t.printed}".` +
      (t.shadowed ? ' Notice a later branch is ALSO True, but Python stopped at the first match!' : ''),
    detail: `<p class="small">${t.strict ? 'Open circles at 15 and 30 show strict &gt; excludes the exact threshold.' : 'Filled circles at 15 and 30 show &gt;= includes the exact threshold.'}</p>`
  }
}

// ---------- 4. pyLogicGate (conditionals-logic) -------------------------------------------------
export function logicGateTrace(parens, signed, verified, manager) {
  const s = Boolean(signed), v = Boolean(verified), m = Boolean(manager)
  if (parens === 0) {
    // signed and (verified or manager)
    if (!s) {
      return {
        expr: 'signed and (verified or manager)',
        output: false,
        shortCircuited: true,
        evalSigned: true,
        evalVerified: false,
        evalManager: false,
        correctChoice: 1,
        why: 'Left side of and is False, so Python short-circuits and never inspects verified or manager.'
      }
    }
    if (v) {
      return {
        expr: 'signed and (verified or manager)',
        output: true,
        shortCircuited: true,
        evalSigned: true,
        evalVerified: true,
        evalManager: false,
        correctChoice: 0,
        why: 'signed is True and verified is True, so verified or manager short-circuits to True without checking manager.'
      }
    }
    return {
      expr: 'signed and (verified or manager)',
      output: m,
      shortCircuited: false,
      evalSigned: true,
      evalVerified: true,
      evalManager: true,
      correctChoice: m ? 0 : 2,
      why: m
        ? 'signed is True, verified is False, so Python checks manager (True) and outputs True ("send").'
        : 'signed is True, verified is False, and manager is False, so Python checks all three and outputs False ("hold").'
    }
  }
  // Missing parens: (signed and verified) or manager
  const leftAnd = s && v
  const evalVerified = s
  const evalManager = !leftAnd
  const output = leftAnd || m
  const shortCircuited = leftAnd // leftAnd True short-circuits the `or`
  const correctChoice = output ? 0 : 2
  return {
    expr: 'signed and verified or manager  ->  (signed and verified) or manager',
    output,
    shortCircuited,
    evalSigned: true,
    evalVerified,
    evalManager,
    correctChoice,
    why: !s && m
      ? 'Bug exposed! and binds tighter than or, so (False and verified) is False, and False or True leaks True ("send") even though signed is False!'
      : leftAnd
        ? '(signed and verified) is True, so or short-circuits before inspecting manager.'
        : '(signed and verified) is False, so Python checks manager at the or gate.'
  }
}

function drawLogicGate(s) {
  const t = logicGateTrace(s.parens, s.signed, s.verified, s.manager)
  const revealed = Boolean(s.revealed)
  const box = (x, y, w, h, title, val, evaluated) => {
    const shownEval = !revealed || evaluated
    const cls = shownEval ? (val ? 'study-below' : 'study-open') : 'study-above'
    const text = `${title}: ${shownEval ? (val ? 'True' : 'False') : 'skipped'}`
    return rect(x, y, w, h, cls) + label(x + w / 2, y + 17, escapeText(text), 'middle', shownEval ? '' : 'study-tick')
  }

  let body = label(216, 16, escapeText(t.expr), 'middle', 'study-tick')
  body += box(14, 34, 118, 26, 'signed', s.signed, t.evalSigned)
  body += box(14, 76, 118, 26, 'verified', s.verified, t.evalVerified)
  body += box(14, 118, 118, 26, 'manager', s.manager, t.evalManager)

  if (s.parens === 0) {
    const orGroupEval = !revealed || t.evalVerified || t.evalManager
    body += rect(154, 66, 98, 86, 'study-set') + label(203, 60, '(verified or manager)', 'middle', 'study-tick')
    body += line(132, 89, 166, 98, (!revealed || t.evalVerified) ? 'study-rule' : 'study-leg')
    body += line(132, 131, 166, 114, (!revealed || t.evalManager) ? 'study-rule' : 'study-leg')
    body += rect(166, 92, 74, 28, 'study-open') + label(203, 110, 'OR', 'middle')
    body += line(132, 47, 274, 78, 'study-rule') + line(240, 106, 274, 86, orGroupEval ? 'study-rule' : 'study-leg')
    body += rect(274, 66, 54, 30, 'study-open') + label(301, 85, 'AND', 'middle')
    body += line(328, 81, 346, 89, 'study-rule')
  } else {
    body += rect(154, 28, 98, 82, 'study-set') + label(203, 126, '(signed and verified)', 'middle', 'study-tick')
    body += line(132, 47, 166, 62, 'study-rule') + line(132, 89, 166, 74, (!revealed || t.evalVerified) ? 'study-rule' : 'study-leg')
    body += rect(166, 54, 74, 28, 'study-open') + label(203, 72, 'AND', 'middle')
    body += line(240, 68, 274, 92, 'study-rule') + line(132, 131, 274, 100, (!revealed || t.evalManager) ? 'study-rule' : 'study-leg')
    body += rect(274, 80, 54, 30, 'study-open') + label(301, 99, 'OR', 'middle')
    body += line(328, 95, 346, 89, 'study-rule')
  }

  const outText = revealed ? (t.output ? '"send"' : '"hold"') : '?'
  body += rect(346, 72, 68, 34, revealed ? (t.output ? 'study-below study-probe' : 'study-open study-probe') : 'study-open')
  body += label(380, 93, outText, 'middle')

  const optLabels = ['True (send)', 'False (hold) without checking further', 'False (hold) after checking remaining branch']
  const guess = s.prediction
  const result = !revealed
    ? `Predict whether ${t.expr} outputs "send" or "hold" when signed=${Boolean(s.signed)}, verified=${Boolean(s.verified)}, manager=${Boolean(s.manager)}.`
    : `${t.expr} evaluates to ${t.output ? 'True ("send")' : 'False ("hold")'}. ${t.why}`
  const detail = revealed && guess !== null && guess !== undefined
    ? `<p class="small">Your prediction (${escapeText(optLabels[guess] ?? String(guess))}) ${guess === t.correctChoice ? 'matches' : `differs — actual: ${escapeText(optLabels[t.correctChoice])}`}.</p>`
    : ''

  return {
    plot: svg(430, 166, `Logic gate diagram for ${t.expr}`, body),
    result,
    detail
  }
}

// ---------- 5. pyRangeTrack (loops-range, loops-filter) -----------------------------------------
export function rangeTrackTrace(start, stop, stepIdx, modIdx) {
  const step = [1, 2, 3][stepIdx] ?? 1
  const visited = []
  for (let n = start; n < stop; n += step) visited.push(n)
  const kept = visited.filter(n => (modIdx === 0 ? true : modIdx === 1 ? n % 2 === 0 : n % 3 === 0))
  const modLabel = ['all visited', 'n % 2 == 0', 'n % 3 == 0'][modIdx] ?? 'all'
  return { start, stop, step, visited, kept, modIdx, modLabel, empty: visited.length === 0 }
}

function drawRangeTrack(s) {
  const t = rangeTrackTrace(s.start, s.stop, s.step, s.mod)
  const px = n => 24 + n * 32
  let body = ''
  if (t.stop > t.start) {
    body += rect(px(t.start), 52, px(t.stop) - px(t.start), 20, 'study-region')
  }
  body += line(20, 62, 354, 62, 'study-axis')
  for (let n = 0; n <= 10; n++) {
    body += line(px(n), 56, px(n), 68, 'study-axis') + label(px(n), 84, String(n), 'middle', 'study-tick')
  }
  // Exclusive stop ring
  body += `<circle class="study-open study-probe" cx="${px(t.stop)}" cy="62" r="6"/>`
  body += label(px(t.stop), 102, `stop=${t.stop} (excl.)`, 'middle', 'study-tick')

  // Jump arcs
  for (let i = 0; i + 1 < t.visited.length; i++) {
    const x1 = px(t.visited[i]), x2 = px(t.visited[i + 1]), mx = (x1 + x2) / 2
    body += path([[x1, 56], [mx, 30], [x2, 56]], 'study-rule')
  }
  // Visited & kept markers
  for (const n of t.visited) {
    const isKept = t.kept.includes(n)
    body += dot(px(n), 62, isKept ? 'study-dot' : 'study-open', 5.5)
    body += label(px(n), 24, String(n), 'middle', isKept ? '' : 'study-tick')
  }

  const expr = `range(${t.start}, ${t.stop}, ${t.step})`
  const result = t.empty
    ? `${expr} visits 0 numbers because start (${t.start}) >= stop (${t.stop}); count = 0.`
    : `${expr} visits [${t.visited.join(', ')}] (stopping before ${t.stop}). Under "${t.modLabel}", kept = [${t.kept.join(', ')}] (count = ${t.kept.length}).`
  return {
    plot: svg(368, 114, `Number track for ${expr} with filter ${t.modLabel}`, body),
    result,
    detail: `<p class="small">Filled dots pass the filter; hollow dots are visited by the loop and skipped by <code>if</code>; the open ring at <code>${t.stop}</code> marks the excluded stop.</p>`
  }
}

// ---------- 6. pyCallStack (functions-inputs, functions-return, functions-guard) ----------------
export const callStackArgs = [-2, 0, 5, 7]
export function callStackTrace(mode, argIdx, step) {
  const arg = callStackArgs[argIdx] ?? 7
  const modeName = ['return value', 'print-instead-of-return bug', 'early-return guard'][mode]
  if (mode === 0) {
    const firstRet = arg + 2
    const secondRet = firstRet + 2
    const frames = [
      { caller: 'subtotal = ?', callee: null, stdout: '', note: 'Module starts; no function call active yet.' },
      { caller: 'add_fee(' + arg + ')', callee: { name: 'add_fee', param: `amount = ${arg}`, line: `return ${arg} + 2`, ret: String(firstRet) }, stdout: '', note: `Call frame opens with parameter amount bound to ${arg}.` },
      { caller: `subtotal = ${firstRet}`, callee: { name: 'add_fee', param: `amount = ${firstRet}`, line: `return ${firstRet} + 2`, ret: String(secondRet) }, stdout: '', note: `First call returned ${firstRet} to subtotal; outer call receives ${firstRet}.` },
      { caller: `subtotal = ${firstRet}`, callee: null, stdout: String(secondRet), note: `Outer call returned ${secondRet} to print(), which writes ${secondRet} to stdout.` }
    ]
    return { modeName, arg, ...frames[Math.max(0, Math.min(3, step))] }
  }
  if (mode === 1) {
    const shown = arg + 2
    const frames = [
      { caller: 'subtotal = ?', callee: null, stdout: '', note: 'Module starts; add_fee uses print(...) and has no return.' },
      { caller: 'add_fee(' + arg + ')', callee: { name: 'add_fee', param: `amount = ${arg}`, line: `print(${arg} + 2)`, ret: 'None' }, stdout: String(shown), note: `print writes ${shown} to stdout, NOT back to caller.` },
      { caller: 'subtotal = None', callee: { name: 'add_fee', param: 'amount = None', line: 'None + 2 -> TypeError', ret: 'ERROR' }, stdout: String(shown), note: 'Because add_fee fell off the end, subtotal became None! Second call fails on None + 2.' },
      { caller: 'subtotal = None', callee: null, stdout: `${shown}\nTypeError`, note: 'Stdout shows a number, yet caller received None and crashed.' }
    ]
    return { modeName, arg, ...frames[Math.max(0, Math.min(3, step))] }
  }
  const guarded = arg < 0
  const retVal = guarded ? 0 : arg
  const frames = [
    { caller: 'res = ?', callee: null, stdout: '', note: 'Module prepares to call billable(minutes).' },
    { caller: `billable(${arg})`, callee: { name: 'billable', param: `minutes = ${arg}`, line: guarded ? `${arg} < 0 -> True` : `${arg} < 0 -> False`, ret: '...' }, stdout: '', note: guarded ? `Guard ${arg} < 0 is True.` : `Guard ${arg} < 0 is False; moves to line 4.` },
    { caller: `res = ${retVal}`, callee: { name: 'billable', param: `minutes = ${arg}`, line: guarded ? 'return 0 (early!)' : `return ${arg} (normal)`, ret: String(retVal) }, stdout: '', note: guarded ? 'Early return 0 ends the call immediately; line 4 never runs.' : `Normal return delivers ${arg}.` },
    { caller: `res = ${retVal}`, callee: null, stdout: String(retVal), note: `Caller prints returned value ${retVal}.` }
  ]
  return { modeName, arg, ...frames[Math.max(0, Math.min(3, step))] }
}

function drawCallStack(s) {
  const t = callStackTrace(s.mode, s.arg, s.step)
  let body = label(82, 18, 'Caller (<module>)', 'middle', 'study-tick') +
    label(248, 18, 'Active call frame', 'middle', 'study-tick') +
    label(396, 18, 'Stdout whiteboard', 'middle', 'study-tick')

  body += rect(14, 28, 136, 118, 'study-open')
  body += label(82, 72, escapeText(t.caller), 'middle')

  body += rect(166, 28, 164, 118, t.callee ? 'study-below' : 'study-open')
  if (t.callee) {
    body += label(248, 48, escapeText(t.callee.name), 'middle')
    body += label(248, 68, escapeText(t.callee.param), 'middle', 'study-tick')
    body += label(248, 92, escapeText(t.callee.line), 'middle', 'study-tick')
    body += label(248, 124, escapeText('returns: ' + t.callee.ret), 'middle')
    if (t.callee.ret !== '...') {
      body += arrow([166, 120], [150, 96], t.callee.ret === 'None' || t.callee.ret === 'ERROR' ? 'study-second' : 'study-first')
    }
  } else {
    body += label(248, 86, '(no active call)', 'middle', 'study-tick')
  }

  body += rect(344, 28, 104, 118, 'study-carried')
  const outLines = t.stdout ? t.stdout.split('\n') : ['(empty)']
  outLines.forEach((ln, idx) => {
    body += label(396, 68 + idx * 20, escapeText(ln), 'middle', t.stdout ? '' : 'study-tick')
  })

  return {
    plot: svg(460, 160, `Call stack and stdout for ${t.modeName} with arg ${t.arg}`, body),
    result: `${t.modeName} (arg=${t.arg}, step ${s.step}): ${t.note}`,
    detail: `<p class="small">Frames store parameters and return a value across the arrow to the caller. <code>print</code> writes only to the stdout whiteboard on the right.</p>`
  }
}

// ---------- 7. pyListHeap (lists-index, lists-shared-state, lists-build, lists-empty) ----------
export function listHeapTrace(mode, step) {
  const st = Math.max(0, Math.min(3, step))
  if (mode === 0) {
    // Alias vs copy vs rebind
    const frames = [
      { code: 'schedule = [4, 8]', names: [['schedule', 0]], heap: ['[4, 8]'], shared: true, correctChoice: 1, note: 'One list object in the heap; schedule points to it.' },
      { code: 'view = schedule; draft = schedule.copy()', names: [['schedule', 0], ['view', 0], ['draft', 1]], heap: ['[4, 8]', '[4, 8]'], shared: true, correctChoice: 0, note: 'view shares List A with schedule; draft gets its own outer List B.' },
      { code: 'view[0] = 6', names: [['schedule', 0], ['view', 0], ['draft', 1]], heap: ['[6, 8]', '[4, 8]'], shared: true, correctChoice: 0, note: 'Mutating view[0] edits List A, so schedule sees [6, 8] while draft stays [4, 8].' },
      { code: 'view = [2]', names: [['schedule', 0], ['view', 2], ['draft', 1]], heap: ['[6, 8]', '[4, 8]', '[2]'], shared: false, correctChoice: 1, note: 'Rebinding view = [2] creates List C and moves only view; schedule keeps [6, 8].' }
    ]
    return { title: 'Alias vs .copy() vs rebind', ...frames[st] }
  }
  if (mode === 1) {
    // Nested trap: grid = [[0, 0]] * 2
    const frames = [
      { code: 'row = [0, 0]', names: [['row', 0]], heap: ['[0, 0]'], shared: true, correctChoice: 1, note: 'Inner row [0, 0] lives at List A.' },
      { code: 'grid = [row, row]  # same as [[0, 0]] * 2', names: [['grid', 0], ['grid[0]', 1], ['grid[1]', 1]], heap: ['[ref, ref]', '[0, 0]'], shared: true, correctChoice: 0, note: 'Both slots of grid hold references to the same inner List B.' },
      { code: 'grid[0][0] = 9', names: [['grid[0]', 1], ['grid[1]', 1]], heap: ['[ref, ref]', '[9, 0]'], shared: true, correctChoice: 0, note: 'Writing grid[0][0] = 9 mutates the shared inner list, so grid[1][0] also becomes 9!' },
      { code: 'fixed = [[0, 0] for _ in range(2)]; fixed[0][0] = 9', names: [['fixed[0]', 0], ['fixed[1]', 1]], heap: ['[9, 0]', '[0, 0]'], shared: false, correctChoice: 1, note: 'A comprehension builds a fresh inner list on each pass, isolating row edits.' }
    ]
    return { title: 'Shared inner list trap', ...frames[st] }
  }
  if (mode === 2) {
    // Filter / build fresh list: keep_odd([5, 2, 5, 3])
    const frames = [
      { code: 'counts = [5, 2, 5, 3]; kept = []', names: [['kept', 0], ['counts', 1]], heap: ['[]', '[5, 2, 5, 3]'], shared: false, correctChoice: 1, note: 'Initialize kept as its own fresh list before scanning counts.' },
      { code: 'visit 5 -> append', names: [['kept', 0], ['counts', 1]], heap: ['[5]', '[5, 2, 5, 3]'], shared: false, correctChoice: 1, note: '5 % 2 != 0, so kept grows to [5].' },
      { code: 'visit 2 (skip), visit 5 (append)', names: [['kept', 0], ['counts', 1]], heap: ['[5, 5]', '[5, 2, 5, 3]'], shared: false, correctChoice: 1, note: '2 is skipped without resetting kept; second 5 appends another 5.' },
      { code: 'visit 3 -> return kept', names: [['kept', 0], ['counts', 1]], heap: ['[5, 5, 3]', '[5, 2, 5, 3]'], shared: false, correctChoice: 1, note: 'Separate result list preserves order and repeats without mutating counts.' }
    ]
    return { title: 'Filter and build fresh list', ...frames[st] }
  }
  // Empty guard before [0]
  const frames = [
    { code: 'values = []', names: [['values', 0]], heap: ['[]'], shared: false, correctChoice: 2, note: 'values points to an empty list of length 0; index 0 does not exist.' },
    { code: 'if not values: return 0', names: [['values', 0]], heap: ['[]'], shared: false, correctChoice: 2, note: 'Empty guard catches [] before any indexing, preventing IndexError.' },
    { code: 'values = [8, 6]', names: [['values', 0]], heap: ['[8, 6]'], shared: false, correctChoice: 1, note: 'Nonempty list has valid indexes 0 and 1 (-1).' },
    { code: 'return values[0] -> 8', names: [['values', 0]], heap: ['[8, 6]'], shared: false, correctChoice: 1, note: 'Guard passes; values[0] safely returns 8.' }
  ]
  return { title: 'Empty list guard before indexing', ...frames[st] }
}

function drawListHeap(s) {
  const t = listHeapTrace(s.mode, s.step)
  const revealed = Boolean(s.revealed)
  let body = label(82, 18, 'Frame (names)', 'middle', 'study-tick') + label(276, 18, 'Heap (list boxes)', 'middle', 'study-tick')

  if (!revealed) {
    body += rect(188, 32, 178, 122, 'study-open', ' stroke-dasharray="4 3"')
    body += label(277, 86, '?  Predict heap layout', 'middle', 'study-tick')
    body += label(277, 106, 'then click Reveal heap', 'middle', 'study-tick')
    t.names.forEach(([nm], idx) => {
      const y = 32 + idx * 42
      body += rect(16, y, 128, 30, 'study-state') + label(80, y + 19, escapeText(nm), 'middle')
      body += arrow([144, y + 15], [182, y + 15], 'study-second')
    })
  } else {
    t.heap.forEach((txt, idx) => {
      const y = 32 + idx * 42
      body += rect(188, y, 178, 30, idx === 0 ? 'study-below' : 'study-open')
      body += label(277, y + 19, escapeText(txt), 'middle')
    })

    t.names.forEach(([nm, hi]) => {
      const idx = t.names.findIndex(([name]) => name === nm)
      const y = 32 + idx * 42
      body += rect(16, y, 128, 30, 'study-state') + label(80, y + 19, escapeText(nm), 'middle')
      const targetY = 47 + hi * 42
      const arrowCls = hi === 0 ? 'study-first' : 'study-vector'
      body += arrow([144, y + 15], [186, targetY], arrowCls)
    })
  }

  const optLabels = [
    'Both names/rows share one list box (mutating one changes both)',
    'Independent list box (copy, rebind, or fresh list isolates edits)',
    'Empty list (0 items — guard needed before indexing)'
  ]
  const guess = s.prediction
  const result = !revealed
    ? `${t.title} — ${t.code}. Predict which heap layout holds before revealing.`
    : `${t.title} — ${t.code}: ${t.note}`
  const detail = revealed && guess !== null && guess !== undefined
    ? `<p class="small">Your prediction (${escapeText(optLabels[guess] ?? String(guess))}) ${guess === t.correctChoice ? 'matches' : `differs — actual: ${escapeText(optLabels[t.correctChoice])}`}.</p>`
    : ''

  return {
    plot: svg(382, 170, `${t.title} heap diagram`, body),
    result,
    detail
  }
}

// ---------- 8. pyDebugDiff (debugging-errors, debugging-trace, debugging-cases) ------------------
export function debugDiffTrace(bug, step, fixed) {
  const isFixed = Boolean(fixed)
  const st = Math.max(0, Math.min(2, step))
  if (bug === 0) {
    const rows = [
      { label: 'value = 2', expected: 'total = 2', actual: isFixed ? 'total = 2' : 'total = 2', diverge: false },
      { label: 'value = 3', expected: 'total = 5', actual: isFixed ? 'total = 5' : 'total = 3 (reset!)', diverge: !isFixed },
      { label: 'value = 4', expected: 'total = 9', actual: isFixed ? 'total = 9' : 'total = 4 (reset!)', diverge: !isFixed }
    ]
    return {
      title: 'Reset inside loop (for value in range(2, 5))',
      rows,
      current: st,
      summary: isFixed
        ? 'With total = 0 before the loop, observed matches intended (2, 5, 9).'
        : 'Step 1 agrees by coincidence (0 + 2 = 2). Divergence begins at value = 3 when total = 0 erases 2.'
    }
  }
  if (bug === 1) {
    const rows = [
      { label: 'labels[0]', expected: '"a"', actual: '"a"', diverge: false },
      { label: 'labels[1]', expected: '"b"', actual: '"b"', diverge: false },
      { label: isFixed ? 'labels[-1]' : 'labels[len(labels)]', expected: '"b"', actual: isFixed ? '"b"' : 'IndexError (idx 2)', diverge: !isFixed }
    ]
    return {
      title: 'Off-by-one index on ["a", "b"]',
      rows,
      current: st,
      summary: isFixed
        ? 'Valid indexes are 0 and 1 (-1); labels[-1] reads "b".'
        : 'len(labels) is 2, which is one past the last valid index (1), raising IndexError.'
    }
  }
  const rows = [
    { label: 'check 4', expected: 'continue scan', actual: isFixed ? 'continue scan' : 'return False!', diverge: !isFixed },
    { label: 'check -1', expected: 'return True', actual: isFixed ? 'return True' : '(never reached)', diverge: !isFixed },
    { label: 'input []', expected: 'return False', actual: isFixed ? 'return False' : 'None (fall-through)', diverge: !isFixed }
  ]
  return {
    title: 'Early return on first miss in has_negative([4, -1])',
    rows,
    current: st,
    summary: isFixed
      ? 'Returning only on a match lets the scan reach -1 and handles [] after the loop.'
      : 'Returning value < 0 on the first item exits with False at 4 before ever inspecting -1.'
  }
}

function drawDebugDiff(s) {
  const t = debugDiffTrace(s.bug, s.step, s.fixed)
  let body = label(16, 22, 'Intended trace', 'start', 'study-tick') + label(16, 92, 'Observed execution', 'start', 'study-tick')
  t.rows.forEach((row, idx) => {
    const x = 14 + idx * 130
    const active = idx === t.current
    body += rect(x, 30, 120, 40, active ? 'study-below' : 'study-open')
    body += label(x + 60, 47, escapeText(row.label), 'middle', 'study-tick')
    body += label(x + 60, 63, escapeText(row.expected), 'middle')

    const obsCls = row.diverge ? 'study-above study-probe' : (active ? 'study-below' : 'study-open')
    body += rect(x, 100, 120, 40, obsCls)
    body += label(x + 60, 117, escapeText(row.label), 'middle', 'study-tick')
    body += label(x + 60, 133, escapeText(row.actual), 'middle')
    if (row.diverge) {
      body += line(x + 60, 70, x + 60, 100, 'study-rule')
    }
  })

  const tableRows = t.rows.map((row, idx) =>
    `<tr${row.diverge ? ' class="study-mismatch"' : ''}><td>${idx + 1}. ${escapeText(row.label)}</td><td>${escapeText(row.expected)}</td><td>${escapeText(row.actual)}</td></tr>`
  ).join('')

  return {
    plot: svg(408, 152, `${t.title} expected vs observed`, body),
    result: `${t.title}: ${t.summary}`,
    detail: `<div class="table-scroll" role="region" aria-label="Expected vs observed steps" tabindex="0"><table><thead><tr><th scope="col">Step</th><th scope="col">Intended</th><th scope="col">Observed</th></tr></thead><tbody>${tableRows}</tbody></table></div>`
  }
}

// ---------- 9. pyDictBuckets (text-normalize, text-dict, text-count) ----------------------------
export const dictRawLabels = ['"A "', '""', '"a"', '"Straße"', '"STRASSE"']
const dictRawValues = ['A ', '', 'a', 'Straße', 'STRASSE']
export function dictBucketsTrace(normMode, skipBlank, step) {
  const n = Math.max(0, Math.min(dictRawValues.length, step))
  const counts = {}
  const trace = []
  for (let i = 0; i < n; i++) {
    const raw = dictRawValues[i]
    const key = normMode === 0 ? raw.trim().replace(/ß/g, 'ss').toLowerCase() // matches Python .strip().casefold()
      : normMode === 1 ? raw.trim().toLowerCase()
        : raw
    const skipped = Boolean(skipBlank === 0 && key === '')
    if (!skipped) counts[key] = (counts[key] ?? 0) + 1
    trace.push({ raw, key, skipped })
  }
  const normLabel = ['strip + casefold', 'strip + lower', 'raw (no cleanup)'][normMode]
  return { n, normLabel, skipBlank: skipBlank === 0, counts, trace }
}

function drawDictBuckets(s) {
  const t = dictBucketsTrace(s.norm, s.skipBlank, s.step)
  let body = label(16, 18, 'Raw input tape', 'start', 'study-tick')
  dictRawLabels.forEach((lbl, idx) => {
    const x = 14 + idx * 72
    const seen = idx < t.n
    const last = idx === t.n - 1
    body += rect(x, 26, 66, 26, last ? 'study-below study-probe' : seen ? 'study-carried' : 'study-open')
    body += label(x + 33, 43, escapeText(lbl), 'middle', seen ? '' : 'study-tick')
  })

  body += label(188, 72, escapeText(`Normalize: ${t.normLabel} · ${t.skipBlank ? 'skip blank' : 'keep blank'}`), 'middle', 'study-tick')
  body += label(16, 94, 'Dictionary buckets (counts)', 'start', 'study-tick')

  const entries = Object.entries(t.counts)
  if (!entries.length) {
    body += rect(14, 104, 160, 32, 'study-open') + label(94, 124, '{} (empty dict)', 'middle', 'study-tick')
  } else {
    entries.forEach(([k, v], idx) => {
      const col = idx % 3, row = Math.floor(idx / 3)
      const x = 14 + col * 120, y = 104 + row * 34
      body += rect(x, y, 112, 28, 'study-below')
      body += label(x + 56, y + 18, escapeText(`"${k}": ${v}`), 'middle')
    })
  }

  const keysSummary = entries.map(([k, v]) => `"${k}": ${v}`).join(', ') || '(none)'
  return {
    plot: svg(382, 178, `Dictionary bucket accumulation under ${t.normLabel}`, body),
    result: `After ${t.n} item(s) (${t.normLabel}, ${t.skipBlank ? 'skipping blanks' : 'keeping blanks'}): ${entries.length} bucket(s) -> {${keysSummary}}.`,
    detail: `<p class="small"><code>"Straße".casefold()</code> and <code>"STRASSE".casefold()</code> both become <code>"strasse"</code>, whereas <code>.lower()</code> leaves <code>"straße"</code> separate.</p>`
  }
}

// ---------- 10. pyRecordPipe (py-record-project, py-record-group, py-record-order) -------------
export function recordPipeTrace(mode, variant, step) {
  const st = Math.max(0, Math.min(3, step))
  const buggy = variant === 1
  if (mode === 0) {
    const rows = [
      { label: 'Oak', count: 2 },
      { label: 'Pine', count: 0 },
      { label: 'Oak', count: 5 }
    ]
    const out = []
    const links = []
    for (let i = 0; i < st; i++) {
      if (rows[i].count > 0) {
        if (buggy) {
          if (!out.includes(rows[i].label)) {
            links.push(out.length)
            out.push(rows[i].label) // accidental dedupe
          } else {
            links.push(null)
          }
        } else {
          links.push(out.length)
          out.push(rows[i].label)
        }
      } else {
        links.push(null)
      }
    }
    return {
      title: 'Project labels where count > 0',
      inputCards: rows.map(r => `${r.label}: ${r.count}`),
      outItems: out.map(x => `"${x}"`),
      links,
      summary: buggy
        ? `Deduplicating bug after ${st} row(s): dropped second "Oak", giving [${out.join(', ')}].`
        : `Projection after ${st} row(s): preserves input order and duplicate "Oak", giving [${out.join(', ')}].`
    }
  }
  if (mode === 1) {
    const rows = [
      { zone: 'North', units: 2 },
      { zone: 'South', units: 4 },
      { zone: 'North', units: 3 }
    ]
    const totals = {}
    const order = []
    const links = []
    for (let i = 0; i < st; i++) {
      const { zone, units } = rows[i]
      if (!(zone in totals)) order.push(zone)
      totals[zone] = buggy ? units : (totals[zone] ?? 0) + units
      links.push(order.indexOf(zone))
    }
    return {
      title: 'Group units by zone',
      inputCards: rows.map(r => `${r.zone}: +${r.units}`),
      outItems: order.map(k => `"${k}": ${totals[k]}`),
      links,
      summary: buggy
        ? `Overwrite bug (totals[k] = units) after ${st} row(s): North loses 2 and ends at ${totals.North ?? 0}.`
        : `Grouping (totals.get(k, 0) + units) after ${st} row(s): {${order.map(k => `${k}: ${totals[k]}`).join(', ')}}.`
    }
  }
  const rows = [
    { name: 'Bea', score: 4 },
    { name: 'Ali', score: 4 },
    { name: 'Cy', score: 6 }
  ]
  const indexed = rows.slice(0, st).map((row, idx) => ({ ...row, idx }))
  const ordered = indexed.sort((a, b) => {
    if (buggy) return b.score - a.score // forgets name tie-break -> Bea stays before Ali
    if (a.score !== b.score) return b.score - a.score
    return a.name.localeCompare(b.name)
  })
  const links = Array.from({ length: st }, (_, idx) => ordered.findIndex(item => item.idx === idx))
  return {
    title: 'Sort by (-score, name)',
    inputCards: rows.map(r => `${r.name} (${r.score})`),
    outItems: ordered.map(r => `${r.name} (${r.score})`),
    links,
    summary: st === 0
      ? 'Ready to sort 3 rows by (-score, name).'
      : buggy
        ? `Score-only key (-score) keeps arrival tie order: [${ordered.map(r => r.name).join(', ')}].`
        : `Tuple key (-score, name) sorts by descending score then ascending name: [${ordered.map(r => r.name).join(', ')}].`
  }
}

function drawRecordPipe(s) {
  const t = recordPipeTrace(s.mode, s.variant, s.step)
  let body = label(68, 18, 'Input records', 'middle', 'study-tick') + label(294, 18, 'Output structure', 'middle', 'study-tick')
  t.inputCards.forEach((txt, idx) => {
    const y = 30 + idx * 38
    const active = idx < s.step
    const dest = t.links[idx]
    body += rect(14, y, 114, 28, idx === s.step - 1 ? 'study-below study-probe' : active ? 'study-carried' : 'study-open')
    body += label(71, y + 18, escapeText(txt), 'middle')
    if (active && dest !== null && dest !== undefined) {
      body += arrow([128, y + 14], [218, 44 + dest * 38], s.variant === 1 ? 'study-second' : 'study-first')
    }
  })

  if (!t.outItems.length) {
    body += rect(220, 30, 148, 32, 'study-open') + label(294, 50, '(empty)', 'middle', 'study-tick')
  } else {
    t.outItems.forEach((txt, idx) => {
      const y = 30 + idx * 38
      body += rect(220, y, 148, 28, s.variant === 1 ? 'study-above' : 'study-below')
      body += label(294, y + 18, escapeText(txt), 'middle')
    })
  }

  return {
    plot: svg(382, 152, `${t.title} pipeline diagram`, body),
    result: `${t.title}: ${t.summary}`,
    detail: `<p class="small">Step ${s.step} of 3. Compare the correct rule with the common bug across identical input records.</p>`
  }
}

// ---------- 11. pyBoundaryMutants (py-test-rule, py-test-boundary, py-test-compose) -------------
export function mutantMatrixTrace(specIdx, probeIdx) {
  const specs = [
    {
      name: 'qualifies(w, 5): w >= 5 vs mutant w > 5',
      cases: [
        { input: 'w = 4', specOut: 'False', mutantOut: 'False', verdict: 1, note: 'Both return False — ordinary interior input lets the off-by-one mutant pass.' },
        { input: 'w = 5', specOut: 'True', mutantOut: 'False', verdict: 0, note: 'Exact boundary w = 5 separates >= from >; the test catches the mutant.' },
        { input: 'w = 6', specOut: 'True', mutantOut: 'True', verdict: 1, note: 'Both return True — above-threshold input cannot detect a strict > bug.' }
      ]
    },
    {
      name: 'average(positive(xs)) vs unguarded division',
      cases: [
        { input: '[4, 6]', specOut: '5.0', mutantOut: '5.0', verdict: 1, note: 'Nonempty positive handoff passes even without an empty guard.' },
        { input: '[0, -2]', specOut: '0', mutantOut: 'ZeroDivisionError', verdict: 2, note: 'Nonempty input produces an empty handoff [] from positive, exposing missing empty guard.' },
        { input: '[0, 4, 9]', specOut: '6.5', mutantOut: '6.5', verdict: 1, note: 'Positive filters to [4, 9], so unguarded division still succeeds.' }
      ]
    },
    {
      name: 'average(xs) vs floor division //',
      cases: [
        { input: '[8, 12]', specOut: '10.0', mutantOut: '10', verdict: 1, note: 'Sum 20 is evenly divisible by 2, so // agrees numerically with /.' },
        { input: '[8, 11]', specOut: '9.5', mutantOut: '9', verdict: 0, note: 'Odd sum 19 exposes // truncation (9 vs 9.5).' },
        { input: '[]', specOut: '0', mutantOut: 'ZeroDivisionError', verdict: 2, note: 'Empty list requires an explicit guard before dividing.' }
      ]
    }
  ]
  const spec = specs[specIdx] ?? specs[0]
  const probe = spec.cases[probeIdx] ?? spec.cases[0]
  return { specName: spec.name, cases: spec.cases, probeIdx, probe }
}

function drawBoundaryMutants(s) {
  const t = mutantMatrixTrace(s.spec, s.probe)
  const revealed = Boolean(s.revealed)
  let body = label(16, 18, escapeText(t.specName), 'start', 'study-tick')
  const headers = ['Test input', 'Spec', 'Mutant']
  const colX = [16, 148, 256]
  headers.forEach((h, i) => { body += label(colX[i] + (i === 2 ? 67 : 50), 42, h, 'middle', 'study-tick') })

  t.cases.forEach((c, idx) => {
    const y = 52 + idx * 34
    const selected = idx === t.probeIdx
    const differs = c.verdict !== 1
    body += rect(14, y, 124, 28, selected ? 'study-below study-probe' : 'study-open')
    body += label(76, y + 18, escapeText(c.input), 'middle')
    body += rect(144, y, 102, 28, 'study-open')
    body += label(195, y + 18, revealed || !selected ? escapeText(c.specOut) : '?', 'middle')
    body += rect(252, y, 134, 28, revealed && differs ? 'study-above' : 'study-open')
    body += label(319, y + 18, revealed || !selected ? escapeText(c.mutantOut) : '?', 'middle')
  })

  const optLabels = [
    'Catches the mutant (outputs differ)',
    'Mutant passes silently (same output as spec)',
    'Raises ZeroDivisionError on unguarded empty handoff'
  ]
  const guess = s.prediction
  const result = !revealed
    ? `Selected case ${t.probe.input} for ${t.specName}. Predict whether it catches the mutant, then reveal.`
    : `${t.probe.input} (${t.specName}): Spec gives ${t.probe.specOut}, Mutant gives ${t.probe.mutantOut}. ${t.probe.note}`
  const detail = revealed && guess !== null && guess !== undefined
    ? `<p class="small">Your prediction (${escapeText(optLabels[guess] ?? String(guess))}) ${guess === t.probe.verdict ? 'matches' : `differs — actual: ${escapeText(optLabels[t.probe.verdict])}`}.</p>`
    : ''

  return {
    plot: svg(402, 162, `Specification vs mutant matrix for ${t.specName}`, body),
    result,
    detail
  }
}

// ---------- 12. pyPairMatcher (py-combine-*) ----------------------------------------------------
export function pairMatcherTrace(algo, fixture) {
  const fixtures = [
    {
      label: '1 order (400) & 1 refund (50) for A',
      orders: [{ c: 'A', cents: 400 }],
      refunds: [{ c: 'A', cents: 50 }]
    },
    {
      label: '2 orders (1000, 250) & 3 refunds (100, 25, 50) for A',
      orders: [{ c: 'A', cents: 1000 }, { c: 'A', cents: 250 }],
      refunds: [{ c: 'A', cents: 100 }, { c: 'A', cents: 25 }, { c: 'A', cents: 50 }]
    },
    {
      label: 'Order-only A (80) & Refund-only B (25)',
      orders: [{ c: 'A', cents: 80 }],
      refunds: [{ c: 'B', cents: 25 }]
    }
  ]
  const fx = fixtures[fixture] ?? fixtures[0]
  const algoName = ['Nested loop (pairs)', 'Order-keys-only loop', 'Separate totals + key union'][algo]
  const pairs = []
  const report = {}

  if (algo === 0) {
    fx.orders.forEach((o, oi) => {
      fx.refunds.forEach((r, ri) => {
        if (o.c === r.c) {
          pairs.push([oi, ri])
          const entry = (report[o.c] ??= [0, 0, 0])
          entry[0] += o.cents
          entry[1] += r.cents
          entry[2] = entry[0] - entry[1]
        }
      })
    })
  } else {
    const ordered = {}, refunded = {}
    for (const o of fx.orders) ordered[o.c] = (ordered[o.c] ?? 0) + o.cents
    for (const r of fx.refunds) refunded[r.c] = (refunded[r.c] ?? 0) + r.cents
    const keys = algo === 1 ? Object.keys(ordered) : [...new Set([...Object.keys(ordered), ...Object.keys(refunded)])]
    for (const k of keys) {
      const ch = ordered[k] ?? 0, cr = refunded[k] ?? 0
      report[k] = [ch, cr, ch - cr]
    }
  }

  // Ground truth for comparison
  const truth = {}
  for (const o of fx.orders) {
    truth[o.c] ??= [0, 0, 0]
    truth[o.c][0] += o.cents
  }
  for (const r of fx.refunds) {
    truth[r.c] ??= [0, 0, 0]
    truth[r.c][1] += r.cents
  }
  for (const k of Object.keys(truth)) truth[k][2] = truth[k][0] - truth[k][1]
  const exact = JSON.stringify(report) === JSON.stringify(truth)
  return { algo, algoName, fixtureLabel: fx.label, orders: fx.orders, refunds: fx.refunds, pairs, report, truth, exact }
}

function drawPairMatcher(s) {
  const t = pairMatcherTrace(s.algo, s.fixture)
  let body = label(66, 18, 'Orders', 'middle', 'study-tick') +
    label(194, 18, 'Refunds', 'middle', 'study-tick') +
    label(336, 18, 'Customer ledger', 'middle', 'study-tick')

  t.orders.forEach((o, i) => {
    const y = 32 + i * 36
    body += rect(14, y, 104, 26, 'study-open') + label(66, y + 17, escapeText(`${o.c}: ${o.cents}`), 'middle')
  })
  t.refunds.forEach((r, i) => {
    const y = 32 + i * 36
    body += rect(142, y, 104, 26, 'study-open') + label(194, y + 17, escapeText(`${r.c}: ${r.cents}`), 'middle')
  })

  if (t.algo === 0) {
    for (const [oi, ri] of t.pairs) {
      body += line(118, 45 + oi * 36, 142, 45 + ri * 36, 'study-rule')
    }
  }

  const keys = Object.keys(t.truth)
  keys.forEach((k, idx) => {
    const y = 32 + idx * 42
    const got = t.report[k]
    const matches = got && got.every((v, i) => v === t.truth[k][i])
    const txt = got ? `${k}: [${got.join(', ')}]` : `${k}: OMITTED!`
    body += rect(260, y, 152, 30, matches ? 'study-below' : 'study-above study-probe')
    body += label(336, y + 19, escapeText(txt), 'middle')
  })

  const ledgSummary = Object.entries(t.report).map(([k, v]) => `${k}=[${v.join(',')}]`).join(' ') || '(empty)'
  const truthSummary = Object.entries(t.truth).map(([k, v]) => `${k}=[${v.join(',')}]`).join(' ')
  return {
    plot: svg(426, 158, `${t.algoName} on ${t.fixtureLabel}`, body),
    result: `${t.algoName} on "${t.fixtureLabel}": output ${ledgSummary} (expected ${truthSummary}).` +
      (t.exact ? ' Exact match with zero inflation or omissions.' : ' Mismatch: compare inflated pairs or omitted one-sided keys.'),
    detail: `<p class="small">${t.algo === 0 ? `Nested loop executes ${t.pairs.length} matching pair(s).` : 'Each side is summed in a single pass without cross-pairing.'}</p>`
  }
}

// ---------- Catalog export ---------------------------------------------------------------------
export const pythonFiguresCore = {
  pyBindings: {
    title: 'Watch bindings and rebinding across lines',
    prompt: 'Switch between snapshot assignment (b = a) and self-updating (points = points + delta). Predict what the target name points to after the chosen step.',
    presets: [
      { label: 'Snapshot keeps b = 8', values: { mode: 0, delta: 4, step: 3 } },
      { label: 'Self-update doubles sum', values: { mode: 1, delta: 4, step: 3 } },
      { label: 'Negative delta', values: { mode: 0, delta: -2, step: 3 } }
    ],
    controls: [
      choice('mode', 'Pattern', ['Snapshot (b = a, then update a)', 'Self-update (points = points + delta, * 2)'], 0),
      slider('delta', 'Delta added', -2, 6, 4, 2),
      slider('step', 'Step', 0, 3, 3)
    ],
    predict: { fields: [{ key: 'val', name: 'Target value at step', min: -20, max: 40 }], button: 'Reveal binding' },
    draw: drawBindings,
    key: 'Names sit in the frame on the left and point to value objects on the right. Rebinding moves only the arrow of the left-hand name.',
    places: { lesson: ['expressions-values', 'expressions-update'] }
  },
  pyPrecedence: {
    title: 'Compare operator precedence with explicit grouping',
    prompt: 'Toggle parentheses around a + b and adjust the numbers to see which sub-expression runs first.',
    presets: [
      { label: 'Lesson sets (2 + 3) * 4', values: { grouped: 1, a: 2, b: 3, c: 4 } },
      { label: 'Unparenthesized 2 + 3 * 4', values: { grouped: 0, a: 2, b: 3, c: 4 } }
    ],
    controls: [
      choice('grouped', 'Grouping', ['Without parens: a + b * c', 'With parens: (a + b) * c'], 1),
      group('Operands', [
        slider('a', 'a', 1, 4, 2),
        slider('b', 'b', 1, 4, 3),
        slider('c', 'c', 2, 5, 4)
      ])
    ],
    draw: drawPrecedence,
    key: 'The highlighted box evaluates first. Multiplication binds tighter than addition unless parentheses override it.',
    places: { lesson: ['expressions-order'] }
  },
  pyBoundary: {
    title: 'Trace threshold boundaries and first-match branch order',
    prompt: 'Test values right beside and on the boundary (14, 15, 29, 30, 35), then swap branch order or switch to strict > to see what breaks.',
    presets: [
      { label: 'Exact boundary 30', values: { order: 0, val: 4 } },
      { label: 'Swapped swallows 35', values: { order: 1, val: 5 } },
      { label: 'Strict > misses 15', values: { order: 2, val: 1 } }
    ],
    controls: [
      choice('order', 'Branch order / operator', ['Correct: >= 30 then >= 15', 'Swapped bug: >= 15 then >= 30', 'Strict bug: > 30 then > 15'], 0),
      choice('val', 'Test value wait', boundaryValues.map(String), 4)
    ],
    draw: drawBoundary,
    key: 'Python tests if / elif top to bottom and stops at the first match. A dashed shadowed box marks a later branch that can never run for that input.',
    places: { lesson: ['conditionals-boundary', 'conditionals-branches'] }
  },
  pyLogicGate: {
    title: 'Trace short-circuiting and parentheses in Boolean logic',
    prompt: 'Set the three flags and compare signed and (verified or manager) against missing parentheses. Predict whether the rule allows sending before revealing.',
    presets: [
      { label: 'Unsigned + manager trap', values: { parens: 1, signed: 0, verified: 0, manager: 1 } },
      { label: 'Short-circuit skips right', values: { parens: 0, signed: 0, verified: 1, manager: 1 } },
      { label: 'Valid approval', values: { parens: 0, signed: 1, verified: 0, manager: 1 } }
    ],
    controls: [
      choice('parens', 'Parentheses', ['Grouped: signed and (verified or manager)', 'Missing parens: signed and verified or manager'], 0),
      group('Inputs', [
        choice('signed', 'signed', ['False', 'True'], 0),
        choice('verified', 'verified', ['False', 'True'], 0),
        choice('manager', 'manager', ['False', 'True'], 1)
      ])
    ],
    predict: {
      kind: 'choice',
      prompt: 'What does the expression return, and how far does Python evaluate?',
      options: ['True (send)', 'False (hold) without checking further', 'False (hold) after checking remaining branch'],
      button: 'Reveal gate'
    },
    draw: drawLogicGate,
    key: 'Dashed boxes are short-circuited and never evaluated. and binds tighter than or, so missing parentheses let manager=True bypass signed=False.',
    places: { lesson: ['conditionals-logic'] }
  },
  pyRangeTrack: {
    title: 'Walk a half-open range and filter on a number track',
    prompt: 'Adjust start, stop, step, and the divisibility rule to see which integers the loop visits and where it stops before stop.',
    presets: [
      { label: 'Lesson range(2, 8, 2)', values: { start: 2, stop: 8, step: 1, mod: 0 } },
      { label: 'Even filter range(1, 7)', values: { start: 1, stop: 7, step: 0, mod: 1 } },
      { label: 'Empty range(4, 3)', values: { start: 4, stop: 3, step: 0, mod: 1 } }
    ],
    controls: [
      group('Range bounds', [
        slider('start', 'start', 0, 4, 1),
        slider('stop', 'stop (excl.)', 3, 9, 7),
        choice('step', 'step', ['+1', '+2', '+3'], 0)
      ]),
      choice('mod', 'Filter condition', ['All visited (no filter)', 'Even only (n % 2 == 0)', 'Multiples of 3 (n % 3 == 0)'], 1)
    ],
    draw: drawRangeTrack,
    key: 'Filled circles pass the filter; open circles are visited and skipped by if; the open ring marks the excluded stop.',
    places: { lesson: ['loops-range', 'loops-filter'] }
  },
  pyCallStack: {
    title: 'Separate call-frame return values from printed output',
    prompt: 'Step through a function call using return vs print, or watch an early-return guard exit before the normal path.',
    presets: [
      { label: 'Nested return add_fee(7)', values: { mode: 0, arg: 3, step: 3 } },
      { label: 'Print bug returns None', values: { mode: 1, arg: 3, step: 3 } },
      { label: 'Guard catches -2', values: { mode: 2, arg: 0, step: 2 } }
    ],
    controls: [
      choice('mode', 'Function design', ['return value to caller', 'print-instead-of-return bug', 'early-return guard'], 0),
      choice('arg', 'Input argument', callStackArgs.map(String), 3),
      slider('step', 'Execution step', 0, 3, 3)
    ],
    draw: drawCallStack,
    key: 'Return arrows hand a value back to the caller frame. print(...) writes only to the stdout whiteboard and hands back None if no return runs.',
    places: { lesson: ['functions-inputs', 'functions-return', 'functions-guard'] }
  },
  pyListHeap: {
    title: 'Follow list aliases, shallow copies, and empty guards in the heap',
    prompt: 'Step through list operations and predict whether names share the same heap list box or refer to separate objects.',
    presets: [
      { label: 'Alias + rebind (schedule vs view)', values: { mode: 0, step: 3 } },
      { label: 'Multiplying inner list trap', values: { mode: 1, step: 2 } },
      { label: 'Empty list guard', values: { mode: 3, step: 1 } }
    ],
    controls: [
      choice('mode', 'Scenario', ['Alias vs .copy() vs rebind', 'Shared inner list ([[]] * 2)', 'Filter/build fresh list', 'Empty guard before [0]'], 0),
      slider('step', 'Step', 0, 3, 3)
    ],
    predict: {
      kind: 'choice',
      prompt: 'Which heap relationship describes this step?',
      options: [
        'Both names/rows share one list box (mutating one changes both)',
        'Independent list box (copy, rebind, or fresh list isolates edits)',
        'Empty list (0 items — guard needed before indexing)'
      ],
      button: 'Reveal heap'
    },
    draw: drawListHeap,
    key: 'Arrows show references from names in the frame to list boxes in the heap. Only .copy() or a new literal builds a separate outer list.',
    places: { lesson: ['lists-index', 'lists-shared-state', 'lists-build', 'lists-empty'] }
  },
  pyDebugDiff: {
    title: 'Pinpoint the first divergence between expected and observed runs',
    prompt: 'Compare the intended trace against observed execution and toggle between the buggy and repaired versions.',
    presets: [
      { label: 'Divergence at step 2 (reset)', values: { bug: 0, step: 1, fixed: 0 } },
      { label: 'Repaired accumulator', values: { bug: 0, step: 2, fixed: 1 } },
      { label: 'Late negative missed', values: { bug: 2, step: 0, fixed: 0 } }
    ],
    controls: [
      choice('bug', 'Bug case', ['Reset inside loop (total = 0)', 'Off-by-one index (labels[len])', 'Early return on first miss'], 0),
      slider('step', 'Highlight step', 0, 2, 2),
      choice('fixed', 'Version', ['Buggy code', 'Repaired code'], 0)
    ],
    draw: drawDebugDiff,
    key: 'Dashed boxes highlight the first step where actual execution diverges from intended state.',
    places: { lesson: ['debugging-errors', 'debugging-trace', 'debugging-cases'] }
  },
  pyDictBuckets: {
    title: 'Normalize labels into dictionary tally buckets',
    prompt: 'Step through messy text inputs and compare .strip().casefold(), .lower(), raw strings, and blank filtering.',
    presets: [
      { label: 'Clean strip + casefold', values: { norm: 0, skipBlank: 0, step: 5 } },
      { label: 'Raw keys split buckets', values: { norm: 2, skipBlank: 1, step: 5 } },
      { label: 'lower() misses ß/SS', values: { norm: 1, skipBlank: 0, step: 5 } }
    ],
    controls: [
      choice('norm', 'Cleanup rule', ['strip + casefold', 'strip + lower', 'raw (no cleanup)'], 0),
      choice('skipBlank', 'Blank handling', ['Skip empty key (if key:)', 'Count empty key'], 0),
      slider('step', 'Items read', 0, 5, 5)
    ],
    draw: drawDictBuckets,
    key: 'Every incoming string is normalized before dictionary lookup so equivalent spellings update the same bucket.',
    places: { lesson: ['text-normalize', 'text-dict', 'text-count'] }
  },
  pyRecordPipe: {
    title: 'Compare projection, grouping, and tie-broken ordering on records',
    prompt: 'Watch three input records pass through projection, dictionary grouping, or tuple-key sorting, and contrast the correct pattern with a common bug.',
    presets: [
      { label: 'Project keeps both Oak', values: { mode: 0, variant: 0, step: 3 } },
      { label: 'Group overwrite bug', values: { mode: 1, variant: 1, step: 3 } },
      { label: 'Tie-break (-score, name)', values: { mode: 2, variant: 0, step: 3 } }
    ],
    controls: [
      choice('mode', 'Operation', ['Project (list keeps duplicates)', 'Group (dict accumulates by key)', 'Order (sort + tie-break)'], 0),
      choice('variant', 'Implementation', ['Correct rule', 'Common bug (overwrite / wrong order)'], 0),
      slider('step', 'Rows processed', 0, 3, 3)
    ],
    draw: drawRecordPipe,
    key: 'Projection yields one item per qualifying row; grouping folds matching keys into one bucket; tuple keys break ties deterministically.',
    places: { lesson: ['py-record-project', 'py-record-group', 'py-record-order'] }
  },
  pyBoundaryMutants: {
    title: 'Test whether a case exposes a plausible mutant',
    prompt: 'Pick a specification and a test probe, then predict whether the probe catches the buggy mutant or passes silently.',
    presets: [
      { label: 'Distinguish >= from > at 5', values: { spec: 0, probe: 1 } },
      { label: 'Ordinary 4 hides off-by-one', values: { spec: 0, probe: 0 } },
      { label: 'Empty handoff [0, -2]', values: { spec: 1, probe: 1 } }
    ],
    controls: [
      choice('spec', 'Contract vs mutant', ['qualifies(w, 5): w >= 5 vs > 5', 'average(positive(xs)) vs unguarded', 'average(xs) vs // floor'], 0),
      choice('probe', 'Test input', ['Ordinary interior case', 'Boundary / empty handoff', 'Secondary / guard case'], 1)
    ],
    predict: {
      kind: 'choice',
      prompt: 'What happens when this test case runs against the mutant?',
      options: [
        'Catches the mutant (outputs differ)',
        'Mutant passes silently (same output as spec)',
        'Raises ZeroDivisionError on unguarded empty handoff'
      ],
      button: 'Run mutant check'
    },
    draw: drawBoundaryMutants,
    key: 'Derive test cases from specification boundaries and empty handoffs, not from imagined happy-path code.',
    places: { lesson: ['py-test-rule', 'py-test-boundary', 'py-test-compose'] }
  },
  pyPairMatcher: {
    title: 'Diagnose nested-pair inflation vs separate collection totals',
    prompt: 'Compare nested pairing, order-keys-only aggregation, and separate aggregation with key union across three diagnostic fixtures.',
    presets: [
      { label: '1×1 hides pairing bug', values: { algo: 0, fixture: 0 } },
      { label: '2×3 exposes inflation', values: { algo: 0, fixture: 1 } },
      { label: 'Refund-only B dropped', values: { algo: 1, fixture: 2 } },
      { label: 'Separate + key union', values: { algo: 2, fixture: 2 } }
    ],
    controls: [
      choice('algo', 'Algorithm', ['Nested loop (pairs)', 'Order-keys-only loop', 'Separate totals + key union'], 0),
      choice('fixture', 'Fixture', ['1 order, 1 refund for A', '2 orders, 3 refunds for A', 'Order-only A + Refund-only B'], 1)
    ],
    draw: drawPairMatcher,
    key: 'Each connecting line in the nested loop adds both records again. Summing each side once and taking ordered.keys() | refunded.keys() avoids both inflation and omissions.',
    places: { lesson: ['py-combine-trace', 'py-combine-witness', 'py-combine-aggregate', 'py-combine-union', 'py-combine-verify'] }
  }
}
