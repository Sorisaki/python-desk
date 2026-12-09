// Capstone 2: a circuit simulator. The learner writes the core of SPICE in miniature: read a netlist,
// stamp Kirchhoff's current law into a matrix, solve it by elimination, diagnose a circuit that cannot
// be solved, and step a capacitor through time. Physics milestones live in the Physics track (circuits
// unit) and the linear algebra and graph milestones in the Maths track. Every expected value was
// computed by the reference solutions below and is checked independently in tests/capstones.test.mjs
// (by Kirchhoff's laws and a power balance, not by re-running the same code).
// Plan: research/roadmap-plan/cross-course-capstones.md.
import { codingTask } from './math-linear.mjs'

const optional = (skill, id, objective, title, prompt, starter, solution, cases, hints, takeaway) =>
  ({ ...codingTask(id, skill, objective, 'independent', title, prompt, starter, solution, cases, hints, takeaway), optional: true })
const physics = (...rest) => optional('physics-circuits', ...rest)

// The physics course's worked circuit: 12 V across 1 Ω in series with 4 Ω ∥ 12 Ω.
export const workedNetlist = 'V1 1 0 12\nR1 1 2 1\nR2 2 0 4\nR3 2 0 12'
const worked = [['V1', 1, 0, 12], ['R1', 1, 2, 1], ['R2', 2, 0, 4], ['R3', 2, 0, 12]]

const parse_netlistSource = `def parse_netlist(text):
    parts = []
    for number, line in enumerate(text.split("\\n"), 1):
        fields = line.split()
        if not fields or fields[0].startswith("*"):
            continue
        if len(fields) != 4 or fields[0][0] not in "RIV":
            return "line " + str(number)
        name, a, b, value = fields
        if not a.isdigit() or not b.isdigit():
            return "line " + str(number)
        try:
            value = float(value)
        except ValueError:
            return "line " + str(number)
        if name[0] == "R" and value <= 0:
            return "line " + str(number)
        parts.append([name, int(a), int(b), value])
    return parts`
const stampSource = `def stamp(parts):
    n = max([max(a, b) for _, a, b, _ in parts] + [0])
    g = [[0.0] * n for _ in range(n)]
    rhs = [0.0] * n
    for name, a, b, value in parts:
        if name[0] == "R":
            c = 1 / value
            for p, q, sign in [(a, a, 1), (b, b, 1), (a, b, -1), (b, a, -1)]:
                if p and q:
                    g[p - 1][q - 1] += sign * c
        elif name[0] == "I":
            if a:
                rhs[a - 1] -= value
            if b:
                rhs[b - 1] += value
    return [[[round(x, 9) for x in row] for row in g], [round(x, 9) for x in rhs]]`
const solve_circuitSource = `def solve_circuit(parts):
    n = max([max(a, b) for _, a, b, _ in parts] + [0])
    sources = [part for part in parts if part[0][0] == "V"]
    size = n + len(sources)
    m = [[0.0] * (size + 1) for _ in range(size)]
    for name, a, b, value in parts:
        if name[0] == "R":
            c = 1 / value
            for p, q, sign in [(a, a, 1), (b, b, 1), (a, b, -1), (b, a, -1)]:
                if p and q:
                    m[p - 1][q - 1] += sign * c
        elif name[0] == "I":
            if a:
                m[a - 1][size] -= value
            if b:
                m[b - 1][size] += value
    for k, (name, a, b, value) in enumerate(sources):
        row = n + k
        if a:
            m[a - 1][row] += 1
            m[row][a - 1] += 1
        if b:
            m[b - 1][row] -= 1
            m[row][b - 1] -= 1
        m[row][size] = value
    for k in range(size):
        best = max(range(k, size), key=lambda i: abs(m[i][k]))
        if abs(m[best][k]) < 1e-12:
            return None
        m[k], m[best] = m[best], m[k]
        for i in range(k + 1, size):
            factor = m[i][k] / m[k][k]
            m[i] = [m[i][j] - factor * m[k][j] for j in range(size + 1)]
    x = [0.0] * size
    for i in reversed(range(size)):
        known = sum(m[i][j] * x[j] for j in range(i + 1, size))
        x[i] = (m[i][size] - known) / m[i][i]
    return [round(v, 9) + 0.0 for v in x[:n]] + [round(-v, 9) + 0.0 for v in x[n:]]`
const floating_nodesSource = `def floating_nodes(parts):
    n = max([max(a, b) for _, a, b, _ in parts] + [0])
    links = [[] for _ in range(n + 1)]
    for name, a, b, value in parts:
        if name[0] in "RV":
            links[a].append(b)
            links[b].append(a)
    seen = [False] * (n + 1)
    seen[0] = True
    queue = [0]
    while queue:
        node = queue.pop()
        for other in links[node]:
            if not seen[other]:
                seen[other] = True
                queue.append(other)
    return [node for node in range(1, n + 1) if not seen[node]]`
const rc_chargeSource = `def rc_charge(r, c, v, h, steps, method):
    a = h / (r * c)
    out = []
    vc = 0.0
    for _ in range(steps):
        if method == "forward":
            vc = vc + a * (v - vc)
        else:
            vc = (vc + a * v) / (1 + a)
        out.append(round(vc, 6))
    return out`

const parse = physics('physics-circuit-parse', 'physics-resistor-network', 'Capstone 1 · Read a netlist',
  'A circuit simulator reads its circuit as a netlist: one line per part. Each line holds four fields separated by spaces: a name, the two nodes it joins, and a value. The name starts with R for a resistor (value in Ω), V for a voltage source (value in V, first node positive) or I for a current source (value in A, pushed from the first node through the source to the second). Nodes are whole numbers from 0, and node 0 is ground. Implement parse_netlist(text). Skip blank lines and lines whose first field starts with "*", which are comments. Return a list of [name, a, b, value] with a and b as ints and value as a float. If any other line is wrong, return the string "line N", where N counts every line from 1, blank ones included. A line is wrong if it does not have exactly four fields, its name does not start with R, V or I, a node is not a whole number written with digits only, the value is not a number Python’s float() accepts, or a resistor’s value is not above 0.',
  'def parse_netlist(text):\n    parts = []\n    return parts',
  parse_netlistSource,
  [
    ['parse_netlist', ['* worked circuit\n' + workedNetlist + '\n'], worked, 'The physics course’s worked circuit', 'The comment and the empty last line are skipped. Values come back as floats; 12 and 12.0 compare equal.'],
    ['parse_netlist', ['I1 0 1 2e-3\n\n* note\nR1 1 0 1k'], 'line 4', 'An engineering suffix', 'float("1k") fails. Real SPICE reads 1k as 1000, but this format does not, so line 4 is reported. Blank and comment lines still count.'],
    ['parse_netlist', ['R1 1 2'], 'line 1', 'A missing value', 'Three fields, not four.'],
    ['parse_netlist', ['R1 1 -2 4'], 'line 1', 'A negative node', '"-2".isdigit() is False, so the node is rejected before int() would accept it.'],
    ['parse_netlist', ['C1 1 0 2'], 'line 1', 'A part this simulator does not know', 'Capacitors come in milestone 5, as a model built from a resistor-like conductance and a current source.'],
    ['parse_netlist', ['R1 1 0 0'], 'line 1', 'A zero-ohm resistor', 'Its conductance 1/R would be infinite. A real wire between two nodes merges them into one node instead.'],
    ['parse_netlist', [''], [], 'An empty netlist', 'No lines, no parts, and no error.'],
    ['parse_netlist', ['\n\n  r? '], 'line 3', 'A lower-case name', 'Names must start with a capital R, V or I. The two blank lines before it still count.']
  ],
  ['Use text.split("\\n") and enumerate(..., 1) so you know each line’s number. line.split() with no argument drops extra spaces.', 'Check the fields in order: count, first letter, nodes with isdigit(), then float() inside try/except ValueError, then R > 0.'],
  'A parser that names the bad line is part of the simulator: the solver can only trust parts that passed every check.')

const stampTask = physics('physics-circuit-stamp', 'physics-kirchhoff', 'Capstone 2 · Stamp Kirchhoff’s current law into a matrix',
  'Nodal analysis writes one equation per node other than ground: the currents leaving the node through resistors add up to the current that sources push into it. With node voltages v₁ … vₙ, a resistor R between nodes a and b carries (vₐ − v_b)/R from a to b. Collect the equations as G v = s. Every resistor adds a stamp of its conductance g = 1/R: +g at G[a][a] and G[b][b], −g at G[a][b] and G[b][a], skipping any position that involves ground. A current source of I amps from a to b takes I out of node a and puts it into node b: s[a] −= I and s[b] += I. Implement stamp(parts) for parts made only of resistors and current sources, in the form milestone 1 returns. n is the largest node number in parts (0 if there are none), and row and column k − 1 belong to node k. Return [G, s] with every entry rounded to 9 decimal places.',
  'def stamp(parts):\n    n = max([max(a, b) for _, a, b, _ in parts] + [0])\n    g = [[0.0] * n for _ in range(n)]\n    rhs = [0.0] * n\n    return [g, rhs]',
  stampSource,
  [
    ['stamp', [[['R1', 1, 2, 1], ['R2', 2, 0, 4], ['R3', 2, 0, 12]]], [[[1, -1], [-1, 1.333333333]], [0, 0]], 'The worked circuit without its source', 'Node 2 joins three resistors: 1 + 1/4 + 1/12 = 4/3. R2 and R3 go to ground, so they only touch the diagonal.'],
    ['stamp', [[['I1', 0, 1, 2], ['R1', 1, 0, 5]]], [[[0.2]], [2]], 'A current source into one node', 'I1 pushes 2 A from ground into node 1, so s = [2]. Then 0.2 v₁ = 2 gives v₁ = 10 V.'],
    ['stamp', [[['R1', 1, 2, 2], ['R2', 2, 3, 2], ['R3', 3, 1, 4], ['I1', 1, 3, 0.5]]], [[[0.75, -0.5, -0.25], [-0.5, 1, -0.5], [-0.25, -0.5, 0.75]], [-0.5, 0, 0.5]], 'A triangle with no ground connection', 'Every row adds up to 0. Milestone 4 explains why that makes this matrix impossible to solve.'],
    ['stamp', [[]], [[], []], 'No parts', 'n = 0 gives an empty matrix and an empty right-hand side.']
  ],
  ['For each resistor, loop over the four positions (a, a), (b, b), (a, b) and (b, a) with signs +, +, −, −, and skip any where a node is 0.', 'Node k uses index k − 1. A current source changes only s, never G.'],
  'Each part touches only the rows of its own nodes. The simulator never needs to see the whole circuit at once, which is why SPICE builds the matrix one stamp at a time.')

const solveTask = optional('math-linear', 'math-circuit-solve', 'math-elimination', 'Capstone 3 · Solve the circuit, voltage sources included',
  'A voltage source fixes a voltage difference, not a current, so nodal analysis needs one more unknown for each source: the current through it. This is modified nodal analysis, the method SPICE uses. With n nodes and m voltage sources the system has n + m unknowns: v₁ … vₙ, then one current per source in netlist order. Stamp resistors and current sources as in milestone 2. For the k-th voltage source, from + node a to − node b with value E, use row and column n + k: put +1 at [a][n+k] and [n+k][a], −1 at [b][n+k] and [n+k][b] (skipping ground), and E on the right-hand side of row n + k. That row says vₐ − v_b = E. Implement solve_circuit(parts) for parts as milestone 1 returns them. Solve by elimination with partial pivoting, as in the elimination lesson. If the largest pivot available is below 10⁻¹², return None. Otherwise return the n node voltages followed by, for each voltage source, the current it delivers out of its + terminal, which is minus the unknown you solved for. Round each value to 9 decimal places.',
  'def solve_circuit(parts):\n    n = max([max(a, b) for _, a, b, _ in parts] + [0])\n    sources = [part for part in parts if part[0][0] == "V"]\n    size = n + len(sources)\n    # Build the augmented rows, then eliminate with partial pivoting.\n    return None',
  solve_circuitSource,
  [
    ['solve_circuit', [worked], [12, 9, 3], 'The physics course’s worked circuit', 'Node 2 sits at 9 V, so the 1 Ω resistor drops 3 V and the source delivers 3 A, which splits into 9/4 = 2.25 A and 9/12 = 0.75 A. The source gives 12 × 3 = 36 W and the resistors take 9 + 20.25 + 6.75 = 36 W.'],
    ['solve_circuit', [[['V1', 1, 0, 6], ['V2', 2, 1, 3], ['R1', 2, 0, 3]]], [6, 9, 3, 3], 'A node with no resistor: the first pivot is 0', 'Node 1 touches only voltage sources, so G[0][0] = 0. Without a row swap the first step divides by zero. V2 lifts node 2 to 9 V and both sources carry the 3 A that R1 draws.'],
    ['solve_circuit', [[['V1', 1, 0, 10], ['V2', 3, 0, 5], ['R1', 1, 2, 2], ['R2', 2, 3, 2], ['R3', 2, 0, 4]]], [10, 6, 5, 2, -0.5], 'A source that absorbs power', 'V2 delivers −0.5 A: current flows into its + terminal, so it is being charged, like a battery on a charger.'],
    ['solve_circuit', [[['V1', 1, 0, 10], ['R1', 1, 2, 1], ['R2', 1, 3, 2], ['R3', 2, 3, 3], ['R4', 2, 0, 2], ['R5', 3, 0, 1]]], [10, 6.153846154, 3.846153846, 6.923076923], 'An unbalanced bridge', 'No series or parallel shortcut applies to R3, which is why a general solver is needed. Check Kirchhoff’s current law at node 2: (10 − v₂)/1 = (v₂ − v₃)/3 + v₂/2.'],
    ['solve_circuit', [[['I1', 0, 1, 2], ['R1', 1, 0, 5]]], [10], 'No voltage sources', 'With m = 0 this is milestone 2’s system, solved: 0.2 v₁ = 2.'],
    ['solve_circuit', [[['R1', 1, 0, 2], ['R2', 2, 3, 4]]], null, 'Two nodes joined to nothing else', 'Nodes 2 and 3 float: nothing ties their voltage to ground, so their rows are equal and opposite and elimination runs out of pivots.'],
    ['solve_circuit', [[['V1', 1, 0, 5], ['V2', 1, 0, 6], ['R1', 1, 0, 1]]], null, 'Two voltage sources that disagree', 'Both rows demand a value for v₁, 5 and 6. No voltages satisfy both, and the matrix is singular.'],
    ['solve_circuit', [[]], [], 'No parts', 'Nothing to solve gives an empty list.']
  ],
  ['Make one augmented row per unknown: n + m rows of n + m + 1 numbers. Stamp resistors and current sources first, then each voltage source in its own row and column.', 'Reuse the elimination with partial pivoting from the lesson. The answer list is x[:n] followed by the negatives of x[n:].'],
  'Modified nodal analysis turns any circuit of resistors and sources into one linear system. The zero on the diagonal of each voltage-source row is why a circuit solver must pivot.')

const floatTask = optional('math-discrete', 'math-circuit-floating', 'math-graphs', 'Capstone 4 · Find the nodes with no path to ground',
  'A solver that returns None is not much help. SPICE instead reports nodes that have no path to ground, so the user can fix the circuit. Here is why such a node breaks the matrix. Suppose nodes in a group are joined to each other but to nothing else. Every resistor inside the group puts +g on two diagonal entries and −g on two off-diagonal ones in the group’s rows, so the group’s rows add up to a row of zeros. The rows are dependent, the determinant is 0, and elimination runs out of pivots. A current source does not help: it fixes a current, not a voltage, so a node reached only through current sources still floats. Implement floating_nodes(parts) for parts as milestone 1 returns them. Treat the circuit as a graph whose vertices are the nodes and whose edges are the resistors and voltage sources only. Return the sorted list of nodes from 1 to n that cannot be reached from node 0, where n is the largest node number.',
  'def floating_nodes(parts):\n    n = max([max(a, b) for _, a, b, _ in parts] + [0])\n    return []',
  floating_nodesSource,
  [
    ['floating_nodes', [[['R1', 1, 0, 2], ['R2', 2, 3, 4]]], [2, 3], 'An island of two nodes', 'Nodes 2 and 3 are joined to each other and to nothing else. This is the netlist that made milestone 3 return None.'],
    ['floating_nodes', [worked], [], 'The worked circuit', 'Every node reaches ground, through V1, R2 or R3.'],
    ['floating_nodes', [[['I1', 0, 1, 2], ['R1', 1, 2, 5]]], [1, 2], 'Reached only through a current source', 'I1 joins node 1 to ground, but it fixes a current, not a voltage. Adding any constant to v₁ and v₂ changes no current, so the voltages are not determined.'],
    ['floating_nodes', [[['V1', 1, 0, 5], ['R1', 2, 3, 1], ['I1', 3, 0, 1], ['R2', 4, 1, 2]]], [2, 3], 'A mixed circuit', 'Node 4 reaches ground through R2 and V1. Nodes 2 and 3 only reach it through I1.'],
    ['floating_nodes', [[]], [], 'No parts', 'With no nodes, none float.']
  ],
  ['Build an adjacency list of n + 1 lists. Add both directions for every R and V part, and skip I parts.', 'Search from node 0 with a list used as a stack or a queue, marking each node when you first reach it. Return the unmarked nodes from 1 to n.'],
  'A singular matrix has a cause you can name. Here graph search finds it before any arithmetic: a group of nodes with no path to ground makes its rows sum to zero.')

const rcTask = physics('physics-circuit-rc', 'physics-capacitor-time', 'Capstone 5 · Charge a capacitor one time step at a time',
  'A source of V volts charges a capacitor C through a resistor R. The exact capacitor voltage is V(1 − e^(−t/RC)). A simulator instead steps through time by h seconds. Backward Euler uses the current at the end of the step: C (v_new − v_old)/h = (V − v_new)/R. In circuit terms the capacitor becomes a conductance C/h in parallel with a current source (C/h) v_old, which is how SPICE puts a capacitor into its matrix. Solving for v_new gives v_new = (v_old + a V)/(1 + a) with a = h/(RC). Forward Euler uses the current at the start of the step instead: v_new = v_old + a (V − v_old). Implement rc_charge(r, c, v, h, steps, method) with method "backward" or "forward". Start from an uncharged capacitor and return the capacitor voltage after each of the steps, rounded to 6 decimal places.',
  'def rc_charge(r, c, v, h, steps, method):\n    out = []\n    return out',
  rc_chargeSource,
  [
    ['rc_charge', [1000, 0.001, 5, 0.1, 5, 'backward'], [0.454545, 0.867769, 1.243426, 1.584933, 1.895393], 'RC = 1 s, steps of 0.1 s', 'a = 0.1, so the first step gives 0.5 ÷ 1.1. The exact value at 0.1 s is 0.4758 V: backward Euler runs a little behind.'],
    ['rc_charge', [1, 1, 1, 3, 5, 'forward'], [3, -3, 9, -15, 33], 'Forward Euler with h = 3RC', 'The update multiplies the gap V − v by 1 − a = −2 every step, so it flips sign and doubles. Any step longer than 2RC makes |1 − a| > 1 and the error grows.'],
    ['rc_charge', [1, 1, 1, 2, 4, 'forward'], [2, 0, 2, 0], 'Forward Euler exactly at h = 2RC', '1 − a = −1: the gap flips sign each step and never shrinks. This is the edge of stability.'],
    ['rc_charge', [1, 1, 1, 3, 4, 'backward'], [0.75, 0.9375, 0.984375, 0.996094], 'Backward Euler with the same long step', 'The gap is divided by 1 + a = 4 every step, so it shrinks for any h. That is why circuit simulators use implicit methods.'],
    ['rc_charge', [2, 0.5, 10, 0.5, 2, 'backward'], [3.333333, 5.555556], 'RC = 1 s, half-second steps', 'a = 0.5. The exact values are 3.93 V and 6.32 V. Halving h roughly halves the error, because backward Euler is first order.']
  ],
  ['Compute a = h / (r * c) once. Keep the capacitor voltage in one name, starting at 0.0, and append it after each step.', 'For "backward" divide by 1 + a; for "forward" add a times the gap. Round only the values you append, never the running voltage.'],
  'Forward Euler is stable here only while h < 2RC. Real circuits mix time constants from picoseconds to seconds, and an implicit method like backward Euler stays stable at any step size.')

export const circuitPhysicsBank = [parse, stampTask, rcTask]
export const circuitMathBank = [solveTask, floatTask]

// ---------- The capstone --------------------------------------------------------------------------
export const circuitCapstone = {
  id: 'circuit', title: 'Circuit simulator: nodal analysis and RC transients', short: 'Circuit simulator',
  subjects: 'Physics · Linear Algebra · Calculus · Discrete Maths · Python', courses: ['physics', 'math'],
  question: 'How does a program solve any circuit you draw, not just the ones with a shortcut?',
  why: [
    'The physics course solves circuits by hand, with series and parallel rules and Kirchhoff’s laws. Those shortcuts stop working for a bridge, or for a circuit with several sources. Every circuit simulator since SPICE in the 1970s does the same three things instead: it reads a netlist, stamps Kirchhoff’s current law into a matrix, and solves the matrix by elimination. Here you write each part.',
    'Your solver is checked against circuits you can solve by hand, starting with the physics course’s worked circuit, and against a power balance: the power the sources deliver must equal the power the resistors take.'
  ],
  idea: {
    title: 'The one new idea: a circuit is a linear system',
    prose: [
      'Give every node a voltage, measured from ground. A resistor’s current is the difference of its two node voltages divided by R, which is linear in the voltages. Kirchhoff’s current law says the currents leaving each node add up to what sources push in. So one equation per node gives G v = s, with G built from conductances 1/R.',
      'Take the worked circuit with the source replaced by its effect: node 1 held at 12 V, and node 2 joined to it by 1 Ω and to ground by 4 Ω and 12 Ω. Kirchhoff at node 2: (v₂ − 12)/1 + v₂/4 + v₂/12 = 0. Multiply by 12: 12v₂ − 144 + 3v₂ + v₂ = 0, so 16 v₂ = 144 and v₂ = 9 V. The branch currents are 9/4 and 9/12 A, the same answer as the hand method.',
      'A voltage source fixes a difference of node voltages instead of a current. Modified nodal analysis adds its current as one more unknown and its voltage as one more equation, so the matrix grows by a row and a column per source.'
    ],
    check: 'Milestone 3’s first test is this circuit. Write its 3 × 3 system, with the source current as the third unknown, before coding.'
  },
  breaks: [
    'Milestone 1: an engineering suffix like 1k is not a number to float(). The parser must say which line failed, not crash.',
    'Milestone 3: a node joined only to voltage sources puts 0 on the diagonal. Elimination without row swaps divides by zero.',
    'Milestone 4: a group of nodes with no path to ground makes the matrix singular. A path through a current source does not count.',
    'Milestone 5: forward Euler with a step longer than 2RC oscillates and grows. Backward Euler stays stable at any step.'
  ],
  milestones: [
    { track: 'physics', task: parse, step: 'Physics', oracle: 'Hand-checked netlists, each bad line named' },
    { track: 'physics', task: stampTask, step: 'Physics', oracle: 'Kirchhoff’s current law at every node' },
    { track: 'math', task: solveTask, step: 'Linear algebra', oracle: 'The physics course’s worked circuit: 3 A, 2.25 A, 0.75 A and a 36 W power balance' },
    { track: 'math', task: floatTask, step: 'Graphs', oracle: 'The netlists that made milestone 3 return None' },
    { track: 'physics', task: rcTask, step: 'Physics and calculus', oracle: 'The exact charging curve V(1 − e^(−t/RC))' }
  ],
  needs: [
    { need: 'Use Ohm’s law and say which way current flows', lessons: ['physics-current-voltage'] },
    { need: 'Combine series and parallel resistors and find branch currents', lessons: ['physics-resistor-network'] },
    { need: 'Write Kirchhoff’s current and voltage laws for a circuit', lessons: ['physics-kirchhoff'] },
    { need: 'Describe how a capacitor charges with time constant RC', lessons: ['physics-capacitor-time'] },
    { need: 'Read a matrix row as one equation', lessons: ['math-matrix-rows'] },
    { need: 'Solve n equations by elimination with partial pivoting', lessons: ['math-elimination'] },
    { need: 'Say what det = 0 means for a system', lessons: ['math-determinant-area'] },
    { need: 'Step a rate equation forward with Euler’s method', lessons: ['math-euler-steps'] },
    { need: 'Store a graph as adjacency lists and search it', lessons: ['math-graphs'] },
    { need: 'Parse text line by line and report a bad line without stopping', lessons: ['py-stream-parse', 'py-stream-recover'] }
  ],
  reflection: {
    prompt: 'Your solver’s work grows like n³, yet SPICE solves circuits with a million nodes. Most entries of G are zero, because each node touches only a few parts. Explain why that matters, and say what your stamps tell you about where the nonzero entries are.',
    rubric: [
      'I explain that each part writes only into the rows and columns of its own nodes, so a node with k neighbours has about k + 1 nonzero entries in its row.',
      'I explain that a sparse solver skips the zeros, so its work depends on the number of nonzero entries and the fill-in elimination creates, not on n³.',
      'I name the trade-off: the order in which nodes are eliminated decides how much fill-in appears, so sparse solvers reorder before they factor.'
    ]
  },
  sources: [
    ['Nagel, SPICE2: A Computer Program to Simulate Semiconductor Circuits (UC Berkeley, 1975)', 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/1975/9602.html'],
    ['Ho, Ruehli and Brennan, The modified nodal approach to network analysis (IEEE Trans. Circuits and Systems, 1975)', 'https://doi.org/10.1109/TCS.1975.1084079'],
    ['OpenStax University Physics Volume 2 · 10.3 Kirchhoff’s Rules', 'https://openstax.org/books/university-physics-volume-2/pages/10-3-kirchhoffs-rules'],
    ['Margalit & Rabinoff, Interactive Linear Algebra · Row reduction', 'https://textbooks.math.gatech.edu/ila/row-reduction.html']
  ]
}
