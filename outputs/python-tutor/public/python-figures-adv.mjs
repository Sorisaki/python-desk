// Interactive SVG laboratories for the advanced Python CS units:
// Search, Insertion Sort, Stacks & Queues, Graph BFS/DFS, and Text Streams.
// All models are pure and exported for independent verification.
import { arrow, escapeText, label, line, svg } from './figure-kit.mjs'

const slider = (key, name, min, max, value, step = 1) => ({ type: 'range', key, name, min, max, value, step })
const select = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const clean = n => (n === 0 ? 0 : n)

// ---------- 1. Search window: linear scan vs half-open [lo, hi) binary narrowing --------------
export const searchDatasets = [
  { name: 'Duplicate ties [2, 5, 5, 5, 9, 12, 15, 20]', values: [2, 5, 5, 5, 9, 12, 15, 20], sorted: true },
  { name: 'Distinct sorted [3, 8, 12, 15, 21, 30, 42, 55]', values: [3, 8, 12, 15, 21, 30, 42, 55], sorted: true },
  { name: 'Unsorted trap [20, 5, 12, 30, 8, 42, 15, 3]', values: [20, 5, 12, 30, 8, 42, 15, 3], sorted: false }
]
export const searchTargets = [5, 12, 25, 60]

export function searchWindowTrace(values, target) {
  let lo = 0
  let hi = values.length
  const steps = []
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    const value = values[mid]
    const smaller = value < target
    steps.push({ lo, hi, mid, value, decision: smaller ? 'smaller' : 'at-least' })
    if (smaller) lo = mid + 1
    else hi = mid
  }
  steps.push({ lo, hi, mid: null, value: null, decision: 'done' })

  let exactLo = 0
  let exactHi = values.length
  let exactProbes = 0
  let exactMatch = -1
  while (exactLo < exactHi) {
    const mid = (exactLo + exactHi) >> 1
    exactProbes += 1
    if (values[mid] === target) {
      exactMatch = mid
      break
    }
    if (values[mid] < target) exactLo = mid + 1
    else exactHi = mid
  }

  let linearProbes = 0
  let linearFirstQualifying = -1
  for (let i = 0; i < values.length; i++) {
    linearProbes += 1
    if (values[i] >= target) {
      linearFirstQualifying = i
      break
    }
  }

  let linearExactProbes = 0
  let linearExact = -1
  for (let i = 0; i < values.length; i++) {
    linearExactProbes += 1
    if (values[i] === target) {
      linearExact = i
      break
    }
  }

  const binaryFirst = lo < values.length && values[lo] >= target ? lo : -1
  return {
    steps,
    binaryProbes: steps.length - 1,
    binaryInsertion: lo,
    binaryFirst,
    exactMatch,
    exactProbes,
    linearProbes,
    linearFirstQualifying,
    linearExact,
    linearExactProbes
  }
}

function drawSearchWindow(s) {
  const ds = searchDatasets[s.dataset]
  const target = searchTargets[s.target]
  const trace = searchWindowTrace(ds.values, target)
  const shown = Math.min(s.step, trace.steps.length - 1)
  const state = trace.steps[shown]
  const cellW = 38
  const pitch = 44
  const startX = 18

  let body = label(startX, 16, escapeText('Target ' + target + ' · [lo, hi) = [' + state.lo + ', ' + state.hi + ')'), 'start')
  body += label(364, 16, ds.sorted ? 'Sorted input' : 'UNSORTED!', 'end', 'study-tick')

  ds.values.forEach((value, i) => {
    const x = startX + i * pitch
    const zone = i < state.lo ? 'study-below' : i >= state.hi ? 'study-above' : 'study-open'
    const probe = i === state.mid && state.lo < state.hi ? ' study-probe' : ''
    body += '<rect class="' + zone + probe + '" x="' + x + '" y="36" width="' + cellW + '" height="36" rx="4"/>' +
      label(x + cellW / 2, 59, value) +
      label(x + cellW / 2, 88, i, 'middle', 'study-tick')
  })

  const markerX = idx => startX + idx * pitch - 3
  const loX = markerX(state.lo)
  const hiX = markerX(state.hi)
  body += line(loX, 28, loX, 78, 'study-now') + label(loX, 25, 'lo=' + state.lo, state.lo === ds.values.length ? 'end' : 'start', 'study-tick')
  body += line(hiX, 32, hiX, 98, 'study-rule') + label(hiX, 108, 'hi=' + state.hi, state.hi === 0 ? 'start' : 'end', 'study-tick')

  const barBase = 128
  const barScale = 22
  const linW = Math.max(4, trace.linearProbes * barScale)
  const binW = Math.max(4, trace.binaryProbes * barScale)
  body += line(barBase, 126, barBase, 198, 'study-axis')
  body += label(barBase - 8, 149, 'Linear scan', 'end', 'study-tick') +
    '<rect class="study-above" x="' + barBase + '" y="133" width="' + linW + '" height="22" rx="3"/>' +
    label(barBase + linW + 8, 149, trace.linearProbes + ' probes', 'start')
  body += label(barBase - 8, 183, 'Binary [lo, hi)', 'end', 'study-tick') +
    '<rect class="study-carried" x="' + barBase + '" y="167" width="' + binW + '" height="22" rx="3"/>' +
    label(barBase + binW + 8, 183, trace.binaryProbes + ' probes', 'start')

  const stepSummary = state.mid !== null
    ? 'Step ' + shown + ': probing index ' + state.mid + ' (value ' + state.value + (state.decision === 'smaller' ? ' < ' : ' >= ') + target + ', so ' + (state.decision === 'smaller' ? 'lo becomes ' + (state.mid + 1) : 'hi becomes ' + state.mid) + ').'
    : 'Converged at [' + state.lo + ', ' + state.hi + ') in ' + trace.binaryProbes + ' binary probes vs ' + trace.linearProbes + ' scan probes.'

  const trapNote = !ds.sorted
    ? ' Unsorted warning: exact binary returned ' + trace.exactMatch + ' (true index ' + trace.linearExact + '), and lower-bound returned ' + trace.binaryFirst + ' (true first >= ' + target + ' is ' + trace.linearFirstQualifying + ').'
    : ''

  const result = (shown === 0 ? 'Initial window [0, ' + ds.values.length + '). ' : '') + stepSummary +
    (trace.exactMatch !== -1 && trace.binaryFirst !== -1 && trace.exactMatch !== trace.binaryFirst
      ? ' Note: exact stop landed at index ' + trace.exactMatch + ', whereas lower-bound found index ' + trace.binaryFirst + '.'
      : '') + trapNote

  let detail = '<p class="small">Probed values along [lo, hi): ' +
    trace.steps.filter(st => st.mid !== null).map(st => 'idx ' + st.mid + ' (' + st.value + ')').join(' -> ') +
    '. Scaling to 1,024 items: scan takes up to 1,024 probes on a miss; binary [lo, hi) takes at most 11.</p>'

  if (s.revealed) {
    const right = s.prediction === 0
    detail += '<p class="small"><strong>' + (right ? 'Prediction matches.' : 'Compare your prediction.') + '</strong> ' +
      'Stopping on the first equality (<code>values[mid] == 5</code>) hits index 2 in <code>[2, 5, 5, 5, 9, 12, 15, 20]</code>, missing the earlier <code>5</code> at index 1. Setting <code>hi = mid</code> discards index 2 onward while keeping <code>[lo, mid)</code> alive until <code>lo == hi</code>.</p>'
  }

  return {
    plot: svg(392, 210, 'Binary search window [' + state.lo + ', ' + state.hi + ') on ' + ds.name + ' for target ' + target, body),
    result,
    detail
  }
}

// ---------- 2. Insertion sort: sorted prefix, shift counter, and stability (> vs >=) ----------
export const sortPresetsData = [
  { name: 'Ties [(3,Mica), (1,Ibis), (3,Amber), (2,Opal)]', items: [[3, 'Mica'], [1, 'Ibis'], [3, 'Amber'], [2, 'Opal']] },
  { name: 'Reversed [(4,D), (3,C), (2,B), (1,A)]', items: [[4, 'D'], [3, 'C'], [2, 'B'], [1, 'A']] },
  { name: 'Already sorted [(1,A), (2,B), (3,C), (4,D)]', items: [[1, 'A'], [2, 'B'], [3, 'C'], [4, 'D']] },
  { name: 'All tied [(2,Z), (2,B), (2,A), (2,K)]', items: [[2, 'Z'], [2, 'B'], [2, 'A'], [2, 'K']] }
]

export function insertionSortTrace(items, shiftEqual = false) {
  const arr = items.map(([k, name], orig) => ({ key: k, name, orig }))
  const states = [{
    pass: 0,
    list: arr.map(x => ({ ...x })),
    saved: null,
    insertAt: 0,
    shiftsInPass: 0,
    comparisonsInPass: 0,
    totalShifts: 0,
    totalComparisons: 0,
    stabilityBroken: false
  }]

  let totalShifts = 0
  let totalComparisons = 0

  const isUnstable = list => {
    for (let a = 0; a < list.length; a++) {
      for (let b = a + 1; b < list.length; b++) {
        if (list[a].key === list[b].key && list[a].orig > list[b].orig) return true
      }
    }
    return false
  }

  for (let i = 1; i < arr.length; i++) {
    const saved = { ...arr[i] }
    let j = i
    let shifts = 0
    let comparisons = 0
    while (j > 0) {
      comparisons += 1
      const shouldShift = shiftEqual ? arr[j - 1].key >= saved.key : arr[j - 1].key > saved.key
      if (!shouldShift) break
      arr[j] = { ...arr[j - 1] }
      j -= 1
      shifts += 1
    }
    arr[j] = saved
    totalShifts += shifts
    totalComparisons += comparisons
    const snapshot = arr.map(x => ({ ...x }))
    states.push({
      pass: i,
      list: snapshot,
      saved,
      insertAt: j,
      shiftsInPass: shifts,
      comparisonsInPass: comparisons,
      totalShifts,
      totalComparisons,
      stabilityBroken: isUnstable(snapshot)
    })
  }
  return { states, stabilityBroken: isUnstable(arr) }
}

function drawInsertionSort(s) {
  const ds = sortPresetsData[s.preset]
  const shiftEqual = s.rule === 1
  const trace = insertionSortTrace(ds.items, shiftEqual)
  const state = trace.states[Math.min(s.pass, trace.states.length - 1)]
  const cardW = 78
  const gap = 88
  const startX = 18

  let body = label(startX, 18, escapeText('Pass ' + state.pass + ' of 3 · ' + (shiftEqual ? 'Buggy >= shifts ties' : 'Strict > preserves ties')), 'start')

  state.list.forEach((entry, idx) => {
    const x = startX + idx * gap
    const inPrefix = idx <= state.pass
    const isInserted = state.pass > 0 && idx === state.insertAt
    const cls = (inPrefix ? 'study-below' : 'study-open') + (isInserted ? ' study-probe' : '')
    body += '<rect class="' + cls + '" x="' + x + '" y="32" width="' + cardW + '" height="54" rx="5"/>' +
      label(x + cardW / 2, 54, escapeText(String(entry.key)), 'middle', 'study-big') +
      label(x + cardW / 2, 74, escapeText(entry.name + ' #' + entry.orig)) +
      label(x + cardW / 2, 102, idx <= state.pass ? '[' + idx + '] sorted' : '[' + idx + '] wait', 'middle', 'study-tick')
  })

  const barBase = 122
  const maxShifts = 6
  const shiftW = Math.max(4, (state.totalShifts / maxShifts) * 150)
  const cmpW = Math.max(4, (state.totalComparisons / maxShifts) * 150)
  body += line(barBase, 120, barBase, 188, 'study-axis')
  body += label(barBase - 8, 142, 'Total shifts', 'end', 'study-tick') +
    '<rect class="study-carried" x="' + barBase + '" y="127" width="' + shiftW + '" height="20" rx="3"/>' +
    label(barBase + shiftW + 8, 142, state.totalShifts + ' / 6 worst', 'start')
  body += label(barBase - 8, 174, 'Key checks', 'end', 'study-tick') +
    '<rect class="study-above" x="' + barBase + '" y="159" width="' + cmpW + '" height="20" rx="3"/>' +
    label(barBase + cmpW + 8, 174, state.totalComparisons + ' comparisons', 'start')

  body += label(startX, 206, state.stabilityBroken ? 'Tie status: UNSTABLE (equal keys swapped!)' : 'Tie status: STABLE (equal keys kept arrival order)', 'start')

  const orderStr = state.list.map(e => '(' + e.key + ', ' + e.name + ')').join(', ')
  const passDesc = state.pass === 0
    ? 'Start: index 0 is a 1-element sorted prefix.'
    : 'Pass ' + state.pass + ' saved (' + state.saved.key + ', ' + state.saved.name + '), did ' + state.shiftsInPass + ' shift(s) and ' + state.comparisonsInPass + ' check(s), and placed it at index ' + state.insertAt + '.'

  const result = passDesc + ' Array: [' + orderStr + ']. Total shifts: ' + state.totalShifts + '; total comparisons: ' + state.totalComparisons + '. ' +
    (state.stabilityBroken ? 'Equal keys flipped because >= shifted an equal predecessor.' : 'Arrival order of equal keys (#0..#3) is preserved.')

  const detail = '<p class="small">Ordered worst-case formula for n = 4 is n(n − 1)/2 = 6 shifts; already-sorted data takes 0 shifts and n − 1 = 3 comparisons. #0..#3 record original arrival index.</p>'

  return {
    plot: svg(392, 218, 'Insertion sort pass ' + state.pass + ': ' + orderStr, body),
    result,
    detail
  }
}

// ---------- 3. Stacks vs queues: LIFO vs pop(0) shifts vs front index ---------------------------
export const queueSequences = [
  { name: 'Arrive A, B · Remove · Arrive C · Remove · Remove', events: ['A', 'B', null, 'C', null, null] },
  { name: 'Arrive X · Remove · Idle · Arrive Y · Remove', events: ['X', null, null, 'Y', null] },
  { name: 'Arrive P, Q, R, S · Remove · Remove', events: ['P', 'Q', 'R', 'S', null, null] }
]

export function stackQueueTrace(events, mode) {
  const backing = []
  let front = 0
  const removed = []
  let shiftsTotal = 0
  let idleCount = 0

  const snap = (step, event, action) => ({
    step,
    event,
    action,
    backing: [...backing],
    front,
    active: mode === 2 ? backing.slice(front) : [...backing],
    removed: [...removed],
    shiftsTotal,
    idleCount
  })

  const steps = [snap(0, null, 'Start empty')]
  events.forEach((ev, idx) => {
    let action = ''
    if (ev !== null) {
      backing.push(ev)
      action = 'Add ' + ev + ' to back'
    } else if (mode === 0) {
      if (backing.length) {
        const val = backing.pop()
        removed.push(val)
        action = 'pop() -> ' + val + ' (LIFO)'
      } else {
        idleCount += 1
        action = 'Empty pop ignored'
      }
    } else if (mode === 1) {
      if (backing.length) {
        const val = backing.shift()
        shiftsTotal += backing.length
        removed.push(val)
        action = 'pop(0) -> ' + val + ' (shifted ' + backing.length + ')'
      } else {
        idleCount += 1
        action = 'Empty pop(0) ignored'
      }
    } else {
      if (front < backing.length) {
        const val = backing[front]
        front += 1
        removed.push(val)
        action = 'Read line[' + (front - 1) + '] -> ' + val + '; front=' + front
      } else {
        idleCount += 1
        action = 'front == len(line) · idle ignored'
      }
    }
    steps.push(snap(idx + 1, ev, action))
  })
  return steps
}

function drawStackQueue(s) {
  const seq = queueSequences[s.seq]
  const steps = stackQueueTrace(seq.events, s.mode)
  const shown = Math.min(s.step, steps.length - 1)
  const st = steps[shown]
  const modeNames = ['LIFO stack (append/pop)', 'FIFO queue (pop(0))', 'FIFO queue (front index)']

  let body = label(16, 16, escapeText(modeNames[s.mode] + ' · Step ' + shown + '/' + seq.events.length), 'start') +
    label(16, 33, escapeText('Event: ' + st.action), 'start', 'study-tick')

  const slots = Math.max(4, st.backing.length)
  const boxW = 54
  const pitch = 60
  const startX = 24
  for (let i = 0; i < slots; i++) {
    const x = startX + i * pitch
    const hasItem = i < st.backing.length
    const consumed = s.mode === 2 && i < st.front
    const cls = !hasItem ? 'study-open' : consumed ? 'study-above' : 'study-below'
    body += '<rect class="' + cls + '" x="' + x + '" y="68" width="' + boxW + '" height="36" rx="4"/>'
    if (hasItem) body += label(x + boxW / 2, 91, escapeText(st.backing[i]))
    else body += label(x + boxW / 2, 91, '—', 'middle', 'study-tick')
    body += label(x + boxW / 2, 120, '[' + i + ']' + (consumed ? ' used' : ''), 'middle', 'study-tick')
  }

  if (s.mode === 2) {
    const fx = startX + st.front * pitch + (st.front < slots ? boxW / 2 : 0)
    body += arrow([fx, 52], [fx, 66], 'study-first') + label(fx, 49, 'front=' + st.front, st.front >= 4 ? 'end' : 'middle', 'study-tick')
  } else if (s.mode === 0) {
    const topIdx = Math.max(0, st.backing.length - 1)
    const tx = startX + topIdx * pitch + boxW / 2
    body += arrow([tx, 52], [tx, 66], 'study-vector') + label(tx, 49, st.backing.length ? 'top (pop)' : 'empty', 'middle', 'study-tick')
  } else {
    const hx = startX + boxW / 2
    body += arrow([hx, 52], [hx, 66], 'study-second') + label(hx, 49, 'pop(0) shifts <-', 'start', 'study-tick')
  }

  body += label(16, 152, 'Removed in order:', 'start', 'study-tick')
  if (st.removed.length) {
    st.removed.forEach((val, idx) => {
      const rx = 132 + idx * 44
      body += '<rect class="study-carried" x="' + rx + '" y="136" width="38" height="24" rx="4"/>' +
        label(rx + 19, 152, escapeText(val))
    })
  } else {
    body += label(132, 152, 'none yet', 'start')
  }

  body += label(16, 190, 'Waiting: ' + (st.active.join(', ') || 'empty') + ' (' + st.active.length + ')', 'start') +
    label(16, 212, 'Backing length: ' + st.backing.length + ' · Element shifts: ' + st.shiftsTotal + ' · Idle ignored: ' + st.idleCount, 'start', 'study-tick')

  const result = modeNames[s.mode] + ', step ' + shown + ': ' + st.action + '. Removed: [' + st.removed.join(', ') + ']. Waiting: [' + st.active.join(', ') + ']. Shifts: ' + st.shiftsTotal + '.'

  let detail = '<p class="small">Mode compares storage tradeoffs: <code>pop()</code> uses LIFO order with 0 shifts; <code>pop(0)</code> gives FIFO order while shifting remaining elements left each removal; a <code>front</code> index gives FIFO order with 0 shifts while retaining consumed items before <code>front</code>.</p>'
  if (s.revealed) {
    const right = s.prediction === 0
    detail += '<p class="small"><strong>' + (right ? 'Prediction matches.' : 'Compare your prediction.') + '</strong> ' +
      'For arrivals A, B, one removal, arrival C, and one removal: FIFO removes A (oldest) then B (still older than newcomer C); LIFO removes B (newest) then C (newest after arrival).</p>'
  }

  return {
    plot: svg(400, 224, modeNames[s.mode] + ' at step ' + shown + ', removed ' + (st.removed.join(', ') || 'none'), body),
    result,
    detail
  }
}

// ---------- 4. Graph exploration: BFS (enqueue vs dequeue mark) vs DFS stack ------------------
export const advGraphs = [
  {
    name: 'Directed detour (Dock -> Deck)',
    directed: true,
    start: 'Dock',
    target: 'Deck',
    adj: { Dock: ['Ramp', 'Hall'], Ramp: ['Dock', 'Deck'], Hall: ['Turn'], Turn: ['Deck'], Deck: [], Pier: [] },
    pos: { Dock: [46, 112], Ramp: [142, 60], Hall: [142, 164], Turn: [236, 164], Deck: [308, 112], Pier: [362, 182] }
  },
  {
    name: 'Undirected diamond (A -> E)',
    directed: false,
    start: 'A',
    target: 'E',
    adj: { A: ['B', 'C'], B: ['A', 'D'], C: ['A', 'D'], D: ['B', 'C', 'E'], E: ['D'], F: [] },
    pos: { A: [44, 112], B: [128, 60], C: [128, 164], D: [216, 112], E: [302, 112], F: [362, 182] }
  }
]

export function graphSearchTrace(graphDef, policy) {
  // policy 0 = FIFO BFS mark on enqueue
  // policy 1 = FIFO BFS mark on dequeue (causes duplicate enqueues on shared children)
  // policy 2 = LIFO DFS mark on push (can take longer detour first!)
  const { adj, start, target } = graphDef
  const pending = [[start, 0]]
  const seen = new Set(policy === 1 ? [] : [start])
  const dist = { [start]: 0 }
  let enqueues = 1
  const visitedOrder = []

  const snap = (taken, hops, added) => ({
    taken,
    hops,
    added: [...added],
    frontier: pending.map(([n, d]) => n + '(' + d + ')'),
    frontierNodes: pending.map(([n]) => n),
    seen: [...seen],
    dist: { ...dist },
    enqueues,
    visitedOrder: [...visitedOrder],
    foundHops: visitedOrder.includes(target) ? dist[target] : null
  })

  const steps = [snap(null, 0, [start])]

  while (pending.length) {
    const [node, hops] = policy === 2 ? pending.pop() : pending.shift()
    const added = []
    if (policy === 1) {
      if (seen.has(node)) {
        steps.push(snap(node + ' (dup!)', hops, added))
        continue
      }
      seen.add(node)
      if (!(node in dist)) dist[node] = hops
    }
    visitedOrder.push(node)
    if (node === target) {
      steps.push(snap(node, hops, added))
      break
    }
    for (const nbr of adj[node] ?? []) {
      if (!seen.has(nbr)) {
        if (policy !== 1) {
          seen.add(nbr)
          dist[nbr] = hops + 1
        } else if (!(nbr in dist)) {
          dist[nbr] = hops + 1
        }
        pending.push([nbr, hops + 1])
        enqueues += 1
        added.push(nbr)
      }
    }
    steps.push(snap(node, hops, added))
  }

  return { steps, totalEnqueues: enqueues, foundHops: steps.at(-1).foundHops }
}

function drawGraphBfs(s) {
  const g = advGraphs[s.graph]
  const policyNames = [
    'FIFO queue · mark on enqueue (BFS)',
    'FIFO queue · mark on dequeue (duplicates!)',
    'LIFO stack · mark on push (DFS)'
  ]
  const trace = graphSearchTrace(g, s.policy)
  const shown = Math.min(s.step, trace.steps.length - 1)
  const st = trace.steps[shown]
  const cleanTaken = st.taken ? st.taken.replace(' (dup!)', '') : null
  const radius = 17

  let body = label(14, 16, escapeText(g.name), 'start') +
    label(14, 32, escapeText(policyNames[s.policy]), 'start', 'study-tick')

  for (const [u, nbrs] of Object.entries(g.adj)) {
    for (const v of nbrs) {
      if (!g.directed && u > v) continue
      const [x1, y1] = g.pos[u]
      const [x2, y2] = g.pos[v]
      const active = cleanTaken === u && st.added.includes(v)
      const cls = 'study-edge' + (active ? ' study-used' : '')
      if (g.directed) {
        const d = Math.hypot(x2 - x1, y2 - y1)
        const trim = (radius + 2) / d
        // Offset bidirectional Dock <-> Ramp slightly so both arrows are visible
        const hasReverse = g.adj[v]?.includes(u)
        const nx = hasReverse ? (-(y2 - y1) / d) * 4 : 0
        const ny = hasReverse ? ((x2 - x1) / d) * 4 : 0
        body += arrow(
          [x1 + trim * (x2 - x1) + nx, y1 + trim * (y2 - y1) + ny],
          [x2 - trim * (x2 - x1) + nx, y2 - trim * (y2 - y1) + ny],
          cls
        )
      } else {
        body += line(x1, y1, x2, y2, cls)
      }
    }
  }

  for (const [node, [x, y]] of Object.entries(g.pos)) {
    const visited = st.visitedOrder.includes(node)
    const queued = st.frontierNodes.includes(node)
    const cls = visited ? 'study-below' : queued ? 'study-state study-current' : 'study-state'
    const probe = cleanTaken === node ? ' study-probe' : ''
    body += '<circle class="' + cls + probe + '" cx="' + x + '" cy="' + y + '" r="' + radius + '"/>' +
      label(x, y + 4, escapeText(node))
    if (node in st.dist) {
      body += label(x, y + 29, 'd=' + st.dist[node], 'middle', 'study-tick')
    }
  }

  body += label(14, 212, escapeText('Frontier: [' + (st.frontier.join(', ') || 'empty') + '] · Total enqueues: ' + st.enqueues), 'start') +
    label(14, 230, escapeText('Visited: [' + (st.visitedOrder.join(', ') || 'none') + '] · Target ' + g.target + ': ' + (st.foundHops !== null ? st.foundHops + ' hops' : 'not yet reached')), 'start', 'study-tick')

  const result = policyNames[s.policy] + ', step ' + shown + (st.taken ? ' (took ' + st.taken + ')' : ' (start)') +
    '. Frontier: [' + (st.frontier.join(', ') || 'empty') + ']. Total pushes/enqueues: ' + st.enqueues +
    '. Target ' + g.target + ': ' + (st.foundHops !== null ? st.foundHops + ' hops.' : 'still unreached.')

  let detail = '<p class="small">Shortest path from ' + g.start + ' to ' + g.target + ' is ' + (s.graph === 0 ? '2 hops (Dock -> Ramp -> Deck)' : '3 hops (A -> B/C -> D -> E)') +
    '; isolated node ' + (s.graph === 0 ? 'Pier' : 'F') + ' is unreachable (-1). Total enqueues across full run: ' + trace.totalEnqueues + '.</p>'

  if (s.revealed) {
    const right = s.prediction === 0
    detail += '<p class="small"><strong>' + (right ? 'Prediction matches.' : 'Compare your prediction.') + '</strong> ' +
      'LIFO <code>pop()</code> takes the newest frontier item <code>Hall(1)</code> off the end instead of older <code>Ramp(1)</code>, diving down <code>Hall -&gt; Turn -&gt; Deck</code> to report 3 hops instead of shortest 2.</p>'
  }

  return {
    plot: svg(430, 240, g.name + ' under ' + policyNames[s.policy] + ' at step ' + shown, body),
    result,
    detail
  }
}

// ---------- 5. Stream cursor: exhaustion, sentinel break/resume, blank lines, narrow recovery -
export const streamDatasets = [
  { name: 'Mixed log ["oak 3", "", "oak ?", "bay 0", "oak -3"]', lines: ['oak 3', '', 'oak ?', 'bay 0', 'oak -3'], sentinel: null },
  { name: 'Sentinel ["header", "BEGIN", "bay 2", "bay 4"]', lines: ['header', 'BEGIN', 'bay 2', 'bay 4'], sentinel: 'BEGIN' }
]

export function streamCursorTrace(lines, sentinel, passMode, policyMode, cursorSteps) {
  // policyMode: 0 = number first + narrow try/except ValueError
  //             1 = filter blanks before enumerate (renumbering bug)
  //             2 = break on blank line (premature EOF bug)
  //             3 = unguarded int() (crashes with ValueError on bad row!)
  const totals = {}
  const badLines = []
  let skippedBlanks = 0
  let stoppedEarlyAt = null
  let crashed = false
  const statuses = Array.from({ length: lines.length }, () => 'unread')

  // Simulate Pass 1 to establish where a one-shot iterator stops (sentinel, early blank break, or crash).
  let pass1End = 0
  if (sentinel !== null) {
    while (pass1End < lines.length) {
      const row = lines[pass1End]
      statuses[pass1End] = row === sentinel ? 'sentinel' : 'consumed'
      pass1End += 1
      if (row === sentinel) break
    }
  } else {
    while (pass1End < lines.length) {
      const row = lines[pass1End]
      if (policyMode === 2 && !row.trim()) {
        stoppedEarlyAt = pass1End + 1
        pass1End += 1
        break
      }
      if (policyMode === 3 && row.trim()) {
        const parts = row.trim().split(/\s+/).filter(Boolean)
        if (parts.length !== 2 || !/^-?\d+$/.test(parts[1])) {
          stoppedEarlyAt = pass1End + 1
          pass1End += 1
          break
        }
      }
      pass1End += 1
    }
  }

  const startCursor = passMode === 1 ? pass1End : 0
  const maxAvailable = lines.length - startCursor
  const toConsume = Math.min(cursorSteps, maxAvailable)
  const activeVisited = []

  // Reset status tags for the selected pass view
  for (let i = 0; i < lines.length; i++) {
    statuses[i] = i < startCursor ? 'prior' : 'unread'
  }

  let reportedNum = 0
  let actualEnd = startCursor
  for (let step = 0; step < toConsume; step++) {
    const idx = startCursor + step
    const lineText = lines[idx]
    actualEnd = idx + 1
    activeVisited.push(lineText)

    if (sentinel !== null && passMode !== 1) {
      if (lineText === sentinel) {
        statuses[idx] = 'sentinel'
        if (passMode === 0) {
          stoppedEarlyAt = idx + 1
          break
        }
      } else {
        statuses[idx] = 'data'
        if (passMode === 2) {
          const parts = lineText.trim().split(/\s+/).filter(Boolean)
          if (parts.length === 2 && /^-?\d+$/.test(parts[1])) {
            totals[parts[0]] = (totals[parts[0]] ?? 0) + Number(parts[1])
          }
        }
      }
      continue
    }

    if (sentinel !== null && passMode === 1) {
      statuses[idx] = 'data'
      const parts = lineText.trim().split(/\s+/).filter(Boolean)
      if (parts.length === 2 && /^-?\d+$/.test(parts[1])) {
        totals[parts[0]] = (totals[parts[0]] ?? 0) + Number(parts[1])
      }
      continue
    }

    // Standard mixed log lines
    if (!lineText.trim()) {
      skippedBlanks += 1
      if (policyMode === 2) {
        statuses[idx] = 'stopped'
        stoppedEarlyAt = idx + 1
        break
      }
      statuses[idx] = 'blank'
      continue
    }

    reportedNum += 1
    const lineNum = policyMode === 1 ? reportedNum : idx + 1
    const fields = lineText.trim().split(/\s+/).filter(Boolean)
    if (fields.length === 2 && /^-?\d+$/.test(fields[1])) {
      const amt = Number(fields[1])
      totals[fields[0]] = (totals[fields[0]] ?? 0) + amt
      statuses[idx] = 'valid'
    } else if (policyMode === 3) {
      statuses[idx] = 'crashed'
      stoppedEarlyAt = idx + 1
      crashed = true
      break
    } else {
      badLines.push(lineNum)
      statuses[idx] = 'bad'
    }
  }

  return {
    startCursor,
    currentCursor: actualEnd,
    itemsVisited: activeVisited.length,
    totals,
    badLines,
    skippedBlanks,
    stoppedEarlyAt,
    crashed,
    statuses
  }
}

function drawStreamCursor(s) {
  const ds = streamDatasets[s.source]
  const passNames = ['Pass 1 (first scan)', 'Pass 2 (same iterator)', 'Pass 2 (fresh list)']
  const policyNames = [
    'Number first · narrow ValueError',
    'Filter blanks first (bug!)',
    'Break on blank (bug!)',
    'Unguarded int() (crashes!)'
  ]
  const tr = streamCursorTrace(ds.lines, ds.sentinel, s.pass, s.policy, s.cursor)

  const boxW = 68
  const pitch = 76
  const startX = 16
  let body = label(16, 16, escapeText(passNames[s.pass] + ' · ' + ds.name.split(' [')[0]), 'start') +
    label(16, 32, escapeText('Policy: ' + policyNames[s.policy]), 'start', 'study-tick')

  ds.lines.forEach((raw, idx) => {
    const x = startX + idx * pitch
    const st = tr.statuses[idx]
    const cls = st === 'prior' ? 'study-above' : st === 'unread' ? 'study-open' : st === 'bad' || st === 'stopped' || st === 'crashed' ? 'study-carried study-probe' : 'study-below'
    const shownText = raw === '' ? '<blank>' : raw
    const badge = st === 'prior' ? 'consumed' : st === 'unread' ? 'unread' : st === 'crashed' ? 'ValueError!' : st
    body += '<rect class="' + cls + '" x="' + x + '" y="64" width="' + boxW + '" height="54" rx="4"/>' +
      label(x + boxW / 2, 80, 'L' + (idx + 1), 'middle', 'study-tick') +
      label(x + boxW / 2, 97, escapeText(shownText)) +
      label(x + boxW / 2, 113, escapeText(badge), 'middle', 'study-tick')
  })

  const cx = startX + tr.currentCursor * pitch - 3
  body += arrow([cx, 46], [cx, 63], 'study-vector') +
    label(cx, 43, tr.currentCursor === ds.lines.length ? 'exhausted' : 'cursor=' + tr.currentCursor, tr.currentCursor >= ds.lines.length ? 'end' : 'middle', 'study-tick')

  const totalsStr = Object.entries(tr.totals).map(([k, v]) => k + ': ' + v).join(', ') || 'none'
  const badStr = tr.badLines.length ? '[' + tr.badLines.join(', ') + ']' : '[]'

  const statusLine = tr.crashed
    ? 'ValueError crash at physical line ' + tr.stoppedEarlyAt + ': aborted before unread tail!'
    : tr.stoppedEarlyAt
      ? 'Stopped early at physical line ' + tr.stoppedEarlyAt + '.'
      : tr.startCursor === ds.lines.length
        ? 'Iterator already exhausted in Pass 1: Pass 2 receives 0 items!'
        : tr.itemsVisited === 0
          ? 'Cursor parked at ' + tr.startCursor + '; slide to read unread tail.'
          : 'Reached cursor ' + tr.currentCursor + ' of ' + ds.lines.length + '.'

  body += label(16, 150, escapeText('Items visited in this pass: ' + tr.itemsVisited + ' (cursor moved ' + tr.startCursor + ' -> ' + tr.currentCursor + ')'), 'start') +
    label(16, 172, escapeText('Totals: {' + totalsStr + '} · Malformed line numbers: ' + badStr), 'start') +
    label(16, 194, escapeText(statusLine), 'start', 'study-tick')

  const result = passNames[s.pass] + ' with ' + policyNames[s.policy] + ': visited ' + tr.itemsVisited +
    ' item(s), cursor ' + tr.startCursor + ' -> ' + tr.currentCursor + '. Totals: {' + totalsStr + '}; bad lines: ' + badStr + '.' +
    (tr.crashed ? ' Crashed at physical line ' + tr.stoppedEarlyAt + '.' : '')

  const detail = '<p class="small">Pass 1 on a generator advances the shared cursor (<code>0 -&gt; ' + ds.lines.length + '</code>, or stopping after <code>"BEGIN"</code>). A second pass over the <strong>same</strong> iterator resumes from that cursor (giving <code>[]</code> after exhaustion or <code>["bay 2", "bay 4"]</code> after <code>"BEGIN"</code>), whereas a fresh traversal over the original list restarts at 0.</p>'

  return {
    plot: svg(410, 206, 'Stream cursor at position ' + tr.currentCursor + ' on ' + ds.name, body),
    result,
    detail
  }
}

export const pythonFiguresAdv = {
  pySearchWindow: {
    title: 'Compare linear scan and half-open [lo, hi) binary search',
    prompt: 'Switch between duplicate ties, gaps, and an unsorted trap. Predict why lower-bound keeps narrowing on a match, then step through the window.',
    presets: [
      { label: 'Duplicate ties (target 5)', values: { dataset: 0, target: 0, step: 0 } },
      { label: 'Interior gap (target 25)', values: { dataset: 1, target: 2, step: 0 } },
      { label: 'Above-range miss (target 60)', values: { dataset: 1, target: 3, step: 0 } },
      { label: 'Unsorted trap (target 12)', values: { dataset: 2, target: 1, step: 0 } }
    ],
    controls: [
      select('dataset', 'List', searchDatasets.map(d => d.name)),
      select('target', 'Target', searchTargets.map(t => String(t))),
      slider('step', 'Narrowing step', 0, 4, 0)
    ],
    predict: {
      kind: 'choice',
      prompt: 'With duplicate 5s in [2, 5, 5, 5, 9, 12, 15, 20], why must lower-bound search keep narrowing when values[mid] == 5?',
      options: [
        'An earlier qualifying 5 may sit inside [lo, mid)',
        'Binary search skips index 0 unless lo resets',
        'Duplicates double the probe bound'
      ],
      button: 'Reveal search behavior'
    },
    draw: drawSearchWindow,
    key: 'Filled left cells [0, lo) are strictly below target; dashed right cells [hi, n) are at least target; outlined cell is mid. Bars compare scan vs binary probes.',
    places: { lesson: ['py-search-scan', 'py-search-half', 'py-search-cost'] }
  },
  pyInsertionSort: {
    title: 'Grow the sorted prefix and test stability',
    prompt: 'Compare strict > with buggy >= on tied priorities, and watch shift counts jump from 0 (sorted) to n(n − 1)/2 (reversed).',
    presets: [
      { label: 'Equal-priority ties (stable >)', values: { preset: 0, rule: 0, pass: 3 } },
      { label: 'Break ties with >= bug', values: { preset: 0, rule: 1, pass: 3 } },
      { label: 'Worst case (reversed)', values: { preset: 1, rule: 0, pass: 3 } },
      { label: 'Best case (already sorted)', values: { preset: 2, rule: 0, pass: 3 } }
    ],
    controls: [
      select('preset', 'Input', sortPresetsData.map(p => p.name)),
      select('rule', 'Shift comparison', ['> (strict · stable)', '>= (equal shifts · unstable!)']),
      slider('pass', 'Insertion pass', 0, 3, 0)
    ],
    draw: drawInsertionSort,
    key: 'Filled cards are the sorted prefix [0, i]; heavy outline marks where saved landed; #0..#3 track arrival order.',
    places: { lesson: ['py-sort-prefix', 'py-sort-ties', 'py-sort-work'] }
  },
  pyStackQueue: {
    title: 'Compare LIFO stack, pop(0) shifts, and a front index',
    prompt: 'Predict which items leave under FIFO vs LIFO before revealing, then watch how a front index eliminates list shifts.',
    presets: [
      { label: 'LIFO undo stack', values: { seq: 0, mode: 0, step: 5 } },
      { label: 'FIFO pop(0) shifts', values: { seq: 2, mode: 1, step: 5 } },
      { label: 'FIFO front cursor (0 shifts)', values: { seq: 2, mode: 2, step: 5 } },
      { label: 'Idle request guard', values: { seq: 1, mode: 2, step: 4 } }
    ],
    controls: [
      select('seq', 'Event stream', queueSequences.map(q => q.name)),
      select('mode', 'Policy & storage', ['LIFO stack (append / pop)', 'FIFO queue (pop(0) shifts)', 'FIFO queue (front index)']),
      slider('step', 'Events processed', 0, 6, 0)
    ],
    predict: {
      kind: 'choice',
      prompt: 'Events: A, B, remove, C, remove. Which two items are removed under FIFO vs LIFO?',
      options: [
        'FIFO removes A, B · LIFO removes B, C',
        'FIFO removes B, C · LIFO removes A, B',
        'Both remove A, B'
      ],
      button: 'Reveal removal order'
    },
    draw: drawStackQueue,
    key: 'Filled cells hold active items; dashed cells before front hold already-served history; arrows mark pop/front ends.',
    places: { lesson: ['py-structure-undo', 'py-structure-serve', 'py-structure-index'] }
  },
  pyGraphBfs: {
    title: 'Contrast BFS queue layers, dequeue marking, and DFS stack',
    prompt: 'Predict why a LIFO stack misses the shortest path on a detour graph, or switch to the diamond to catch duplicate enqueues.',
    presets: [
      { label: 'Detour: BFS queue (2 hops)', values: { graph: 0, policy: 0, step: 5 } },
      { label: 'Detour: DFS stack (3 hops!)', values: { graph: 0, policy: 2, step: 4 } },
      { label: 'Diamond: mark on enqueue', values: { graph: 1, policy: 0, step: 5 } },
      { label: 'Diamond: mark on dequeue (dup!)', values: { graph: 1, policy: 1, step: 6 } }
    ],
    controls: [
      select('graph', 'Network', advGraphs.map(g => g.name)),
      select('policy', 'Frontier & marking policy', [
        'FIFO queue · mark on enqueue (BFS)',
        'FIFO queue · mark on dequeue (duplicates!)',
        'LIFO stack · mark on push (DFS)'
      ]),
      slider('step', 'Step', 0, 6, 0)
    ],
    predict: {
      kind: 'choice',
      prompt: 'In the directed detour graph, why does the LIFO stack reach Deck in 3 hops instead of 2?',
      options: [
        'It pops the newer Hall -> Turn path before the earlier 1-hop Ramp node',
        'A stack refuses directed edges',
        'Depth-first search skips nodes with two parents'
      ],
      button: 'Reveal search path'
    },
    draw: drawGraphBfs,
    key: 'Filled nodes are visited; ringed nodes wait on the frontier; heavy outline is the node just taken; d= shows discovered hops.',
    places: { lesson: ['py-graph-neighbors', 'py-graph-layers', 'py-graph-hops'] }
  },
  pyStreamCursor: {
    title: 'Follow a one-way stream cursor across passes and blanks',
    prompt: 'Switch between first pass, exhausted second pass, BEGIN resume, blank-line traps, and unguarded int() crash modes to inspect cursor position and diagnostics.',
    presets: [
      { label: 'Exhausted second pass', values: { source: 0, pass: 1, policy: 0, cursor: 5 } },
      { label: 'Break on BEGIN, then resume', values: { source: 1, pass: 1, policy: 0, cursor: 4 } },
      { label: 'Filter blanks first bug', values: { source: 0, pass: 0, policy: 1, cursor: 5 } },
      { label: 'Break on blank line bug', values: { source: 0, pass: 0, policy: 2, cursor: 5 } },
      { label: 'Unguarded int() crash', values: { source: 0, pass: 0, policy: 3, cursor: 5 } }
    ],
    controls: [
      select('source', 'Input source', streamDatasets.map(d => d.name)),
      select('pass', 'Traversal pass', ['Pass 1 (first scan)', 'Pass 2 (same iterator)', 'Pass 2 (fresh list)']),
      select('policy', 'Line policy', [
        'Number first · narrow ValueError',
        'Filter blanks first (bug!)',
        'Break on blank (bug!)',
        'Unguarded int() (crashes!)'
      ]),
      slider('cursor', 'Items read in active pass', 0, 5, 5)
    ],
    draw: drawStreamCursor,
    key: 'Arrow shows cursor position. Dashed left cells were consumed in Pass 1; filled cells were visited in this pass; heavy outline marks bad/stopped/crashed lines.',
    places: {
      lesson: [
        'py-stream-exhaustion',
        'py-stream-resume',
        'py-stream-file-boundary',
        'py-stream-parse',
        'py-stream-recover',
        'py-stream-report'
      ]
    }
  }
}
