import { choice } from './studio-defs.mjs'
import { parallelState } from './physics-visuals.mjs'
import { numericProblem, openStaxPhysics, mitElectromagnetism } from './physics-study.mjs'
import { codingTask } from './math-linear.mjs'

const id = 'physics-circuits'
const ohm = 'physics-current-voltage', branches = 'physics-resistor-network', loops = 'physics-kirchhoff', storage = 'physics-capacitor-time'
export const circuitTask = numericProblem('physics-power-current-branches', id, branches, 'Audit current and power in a two-branch circuit', [3000, 2250, 750, 9], {
  prompt: 'An ideal 12 V source supplies a 1 Ω resistor in series with a parallel pair of 4 Ω and 12 Ω resistors. All wires are ideal and the resistors are ohmic. The current passes through the series resistor before it splits at the junction. Enter [source current in mA, current through the 4 Ω resistor in mA, current through the 12 Ω resistor in mA, power in the 1 Ω resistor in W]. Use whole numbers; 1 A = 1000 mA.',
  reflection: 'Optional check. Compare the sum of the branch currents with the source current, then compare the resistor power sum with the source power.',
  category: 'series-and-parallel',
  hints: ['Compute the equivalent resistance between the two branch junctions.', 'Subtract the series voltage drop from the source voltage, then use the remaining voltage in both branches.'],
  explanation: 'The parallel pair is 3 Ω. The source sees 4 Ω and supplies 3 A. The series drop is 3 V, so branch currents are 9/4 A and 9/12 A. The 1 Ω resistor dissipates I²R = 9 W.'
})

const circuitSource = 'def split_current(supply_v, series_ohm, branch_ohm):\n    conductance = sum(1 / r for r in branch_ohm)\n    branch_v = supply_v / (1 + series_ohm * conductance)\n    return [round(branch_v / r, 6) for r in branch_ohm]'
export const circuitLab = { ...codingTask('physics-circuit-lab', id, branches, 'lab',
  'Compare currents after a new path opens',
  'Implement split_current(supply_v, series_ohm, branch_ohm). An ideal source (V) feeds a common series resistor (Ω) and then parallel branches. The supply is nonnegative, the common resistance is nonnegative, and every listed branch has strictly positive resistance. Values are finite integers. Return one current in amperes per branch in the given order, rounded to six decimal places. An empty list is an open circuit; return [].',
  'def split_current(supply_v, series_ohm, branch_ohm):\n    if not branch_ohm:\n        return []\n    # Find the parallel equivalent and its shared voltage.\n    return []',
  circuitSource,
  [['split_current', [12, 2, [6, 3]], [1, 2], 'Shared series drop', 'Both branches see 6 V, not the 12 V supply.'],
    ['split_current', [15, 0, [4, 4, 10]], [3.75, 3.75, 1.5], 'No common drop and repeated branches', 'Zero series resistance leaves the full 15 V across all branches.'],
    ['split_current', [1, 2, [1]], [0.333333], 'One branch and fractional current', 'The common 2 Ω and lone 1 Ω branch are in series.'],
    ['split_current', [9, 2, []], [], 'Open circuit', 'There are no branch currents.']],
  ['Estimate the voltage after the series resistor. Does it equal the source voltage when current flows through a nonzero series resistance?', 'Use the same branch voltage for every branch, but divide by that branch’s own resistance.'],
  'Treat the parallel group as one equivalent resistor to get the shared voltage. Then calculate each branch current using its own resistance.'), optional: true }

const branchTrials = [false, true].map(closed => {
  const circuit = parallelState(closed)
  const { between, currents, total } = circuit
  return { id: closed ? 'closed' : 'open', label: closed ? '3 Ω branch connected' : '3 Ω branch open', circuit,
    explanation: 'Node A is ' + between + ' V above B. The source supplies ' + total + ' A. The left branch carries ' +
      currents[0] + ' A and the right branch carries ' + currents[1] + ' A. ' +
      (closed ? 'As a power check, the resistors dissipate 18, 6, and 12 W, adding to 36 W from the source.' : 'The open gap is why the right current is zero.'),
    table: { caption: 'Compare the node voltage and the path currents', columns: ['Reading', 'Value'],
      rows: [['Voltage A relative to B', between + ' V'], ['Current through 6 Ω', currents[0] + ' A'],
        ['Current through 3 Ω', currents[1] + ' A'], ['Current from the source', total + ' A']] }
  }
})
export const circuitsUnit = {
  id, title: 'Current, resistance, and DC circuits',
  intro: 'Trace the paths in a circuit, work out current and voltage, and check charge and energy conservation.',
  before: 'Know electric potential and the difference between charge and energy. The circuits use ideal components with stated values.',
  practice: circuitTask.id,
  parts: [
    {
      id: ohm, title: 'Distinguish current, voltage, and power',
      lesson: [
        'Current measures charge flowing per second. Voltage is energy transferred per charge. A steady current needs a complete path.',
        'Predict before reading on. A 60 W lamp runs on a steady 120 V supply. What current does it draw? In one hour, how much charge passes through it, and how much energy does it transfer?',
        'Power is voltage times current, so I = P/V = 60/120 = 0.50 A. In 3600 s, 0.50 C/s carries 1800 C through the lamp. Each coulomb transfers 120 J, so the energy is 1800 × 120 = 216 000 J, the same as 60 J/s for 3600 s. The charge is not used up; it passes through and returns to the supply. What the lamp uses is energy. Its operating resistance is V/I = 240 Ω. Treat it as an ohmic resistor only near that operating point, because a filament’s resistance rises as it heats.'
      ],
      prose: [
        'A current of one ampere is one coulomb per second. Conventional current follows the direction positive carriers would move; electrons in a metal drift the other way. In one steady loop that has no branches, the same amount of charge crosses each component per second. A resistor transfers electrical energy to thermal energy. Charge continues through the resistor.',
        'For an ohmic resistor at fixed conditions, the potential drop along conventional current satisfies V = IR. A 6 Ω resistor connected to an ideal 12 V source has 2 A through it. It dissipates 24 W: at 2 C/s and 12 J/C, the energy transfer is 24 J/s. An ideal open switch can have a voltage across it while current is zero.'
      ],
      math: ['I = ΔQ/Δt for steady flow', 'V = IR for an ohmic resistor', 'P = VI = I²R for power absorbed by a resistor'],
      worked: ['Replace the 6 Ω resistor by a 12 Ω resistor on the same ideal source. Predict the current and power.', 'Current halves to 1 A. The voltage across the lone resistor stays at 12 V, so its power halves to 12 W.'],
      check: ['A single resistor sits in a steady loop. How does the current immediately downstream compare with the current immediately upstream?', ['Smaller after the resistor', 'Equal to the current before it', 'Larger after it'], 1, 'If the two currents differed, charge would continually accumulate or drain from the resistor. In steady state that does not happen.'],
      mistakes: {
        0: 'Charge is conserved in steady current: resistors convert electrical potential energy into heat without consuming electrons or reducing current downstream.',
        2: 'There is no extra charge source inside the resistor; the same coulombs per second enter and leave.'
      },
      teaching: {
        predict: 'When a 6 Ω resistor on a 12 V ideal source is swapped for a 12 Ω resistor, predict what stays fixed (voltage or current) and what halves.',
        columns: ['Ideal 12 V supply + 1 resistor', 'Current I (A)', 'Voltage drop ΔV (V)', 'Power absorbed (W)'],
        rows: [
          ['6 Ω ohmic resistor', '2.0', '12', '24'],
          ['12 Ω ohmic resistor', '1.0', '12', '12'],
          ['60 W lamp @ 120 V (240 Ω)', '0.50', '120', '60']
        ],
        experiment: {
          prompt: 'Verify steady-state charge conservation and compare doubling resistance at fixed supply voltage.',
          inputs: [
            {
              id: 'lamp-budget-hour',
              label: '60 W / 120 V lamp: current, 1-hour charge, energy',
              code: 'p, v = 60, 120\ni = p / v\nq = i * 3600\nprint(i, q, q * v, v / i)',
              observed: '0.5 1800.0 216000.0 240.0',
              explanation: '1800 C pass through the filament and return to the source every hour, delivering 216,000 J of energy.'
            },
            {
              id: 'double-resistance',
              label: 'Replace 6 Ω with 12 Ω on ideal 12 V supply',
              code: 'for r in [6, 12]:\n    i = 12 / r\n    print(r, i, 12 * i)',
              observed: '6 2.0 24.0\n12 1.0 12.0',
              explanation: 'An ideal voltage source fixes voltage (12 V) rather than current, so doubling R halves both current and power.'
            }
          ]
        },
        reflection: {
          question: 'Why does an ordinary lamp filament fail to obey constant-R Ohm\'s law across large voltage changes?',
          answer: 'As current heats the metal filament, its temperature rises steeply and its resistance increases, so I is no longer proportional to V over wide ranges.'
        }
      },
      margin: { title: 'Ohm turned a circuit into a quantitative model', text: 'Ohm’s 1827 Die galvanische Kette organized circuit quantities mathematically. The proportional relation for an ohmic component means its current depends on the circuit resistance at a given source voltage.', source: ['Ohm · Die galvanische Kette (1827), Smithsonian Libraries', 'https://library.si.edu/digital-library/book/diegalvanischeke00ohmg'] },
      source: ['Engelhardt & Beichner · DC circuit reasoning and interview findings, pp. 21–23', 'https://arxiv.org/pdf/physics/0304040']
    },
    {
      id: branches, title: 'Find the paths before reducing the resistors',
      lesson: [
        'In series, one current goes through both components. In parallel, both components connect to the same two nodes and share a voltage. Draw the connections before doing the arithmetic.',
        'Predict before reading on. You have a 4 Ω resistor, a 12 Ω resistor and an ideal 12 V source. Connect the resistors in series, then in parallel. In each circuit, which resistor has the larger voltage across it, and which carries the larger current?',
        'In series they share one current: 12 V ÷ 16 Ω = 0.75 A. The drops are 0.75 × 4 = 3 V and 0.75 × 12 = 9 V, so the larger resistor takes the larger share of the voltage. In parallel each spans the full 12 V, so the currents are 3 A and 1 A, and the smaller resistor carries more. The parallel equivalent, 1/(1/4 + 1/12) = 3 Ω, is less than either resistor because each branch adds a route for charge. Which resistor matters more depends on the connection. Identify shared current or shared voltage before using a formula.'
      ],
      prose: [
        'An ideal wire connects all points along it at the same potential. Two resistors are parallel when each spans the same two nodes, even if drawn at different angles. Currents split at a junction and add again. Two resistors are in series when their shared node has no other route. Their drops add because the same current crosses both.',
        'The ideal 12 V source feeds a common 2 Ω resistor, then a 6 Ω route and a switched 3 Ω route. With the switch closed, the branch equivalent is 2 Ω and the total is 4 Ω. Find the source current from the total resistance, multiply it by the common resistor to get the voltage lost there, then use the remaining voltage across both branches.'
      ],
      math: ['Series: R_total = R₁ + R₂', 'Parallel: 1/R_eq = 1/R₁ + 1/R₂'],
      investigation: { prompt: 'Hold the 12 V source, common 2 Ω resistor, and 6 Ω branch fixed. Predict what happens to the 6 Ω branch current when the 3 Ω branch is connected.',
        label: 'Second branch state', action: 'Reveal the branch readings', choices: branchTrials,
        caption: 'Follow the wires between A and B. After revealing, the arrow on a conducting branch shows conventional current. The voltage reading is a difference between nodes.' },
      worked: ['What does the 6 Ω branch draw if the common 2 Ω resistor is replaced by an ideal wire, with both branches still connected?', 'It now spans the full 12 V and draws 2 A. The 3 Ω branch draws 4 A. Each branch has the same voltage, not the same current.'],
      check: ['Add another parallel path directly across an ideal voltage source. What happens to the source current?', ['It falls', 'It rises', 'The source keeps it fixed'], 1, 'The additional branch has its own current at the same voltage, so the source supplies more total current.'],
      mistakes: {
        0: 'Adding a parallel branch opens an extra path for current at the same voltage, lowering total resistance and increasing source current.',
        2: 'An ideal battery holds potential difference (voltage) fixed, NOT current; current adjusts to the circuit conductance.'
      },
      teaching: {
        predict: 'When you close a parallel 3 Ω branch across the 6 Ω branch, predict whether the 6 Ω current drops if (a) common R_s = 2 Ω vs (b) common R_s = 0 Ω.',
        columns: ['Circuit (12 V ideal)', 'R_eq (Ω)', 'V_A (V)', '6 Ω current (A)', 'Source current (A)'],
        rows: [
          ['Open 3 Ω branch (R_s = 2 Ω)', '8', '9', '1.5', '1.5'],
          ['Closed 3 Ω branch (R_s = 2 Ω)', '4', '6', '1.0', '3.0'],
          ['Closed 3 Ω branch (R_s = 0 Ω)', '2', '12', '2.0 (unchanged!)', '6.0']
        ],
        experiment: {
          prompt: 'Compare series vs parallel sharing of voltage and current, and test R_s = 0 Ω branch independence.',
          inputs: [
            {
              id: 'series-vs-parallel',
              label: '4 Ω and 12 Ω in series vs parallel across 12 V',
              code: 'v = 12\ni_ser = v / (4 + 12)\nprint("series:", i_ser, i_ser * 4, i_ser * 12)\nprint("parallel:", v / 4, v / 12, v / 4 + v / 12)',
              observed: 'series: 0.75 3.0 9.0\nparallel: 3.0 1.0 4.0',
              explanation: 'In series the larger 12 Ω resistor takes more voltage (9 V); in parallel the smaller 4 Ω resistor carries more current (3 A).'
            },
            {
              id: 'zero-series-independence',
              label: 'With 0 Ω common R, adding 3 Ω branch leaves 6 Ω branch at 2 A',
              code: 'for paths in [[6], [6, 3]]:\n    g = sum(1 / r for r in paths)\n    v = 12 / (1 + 0 * g)\n    print(round(v * g, 2), [round(v / r, 2) for r in paths])',
              observed: '2.0 [2.0]\n6.0 [2.0, 4.0]',
              explanation: 'With zero series resistance, each parallel branch sees the full 12 V independently while source current triples to 6.0 A.'
            }
          ]
        },
        reflection: {
          question: 'When can a real battery look like it has a nonzero common series resistor even with ideal wires?',
          answer: 'Every real battery has internal chemical/ohmic resistance r_int in series with its emf, causing terminal voltage to sag when you connect more parallel loads.'
        }
      },
      bridge: 'circuit-python',
      example: { label: 'Compare the two circuit configurations', prediction: 'Which changes more when the parallel path connects: the total current or the current in the original branch?',
        code: 'for paths in [[6], [6, 3]]:\n    g = sum(1 / r for r in paths)\n    v = 12 / (1 + 2 * g)\n    print(round(v * g, 3), [round(v / r, 3) for r in paths])',
        observed: '1.5 [1.5]\n3.0 [1.0, 2.0]' },
      source: openStaxPhysics('21.1 Resistors in series and parallel', '21-1-resistors-in-series-and-parallel')
    },
    {
      id: loops, title: 'Use a junction and a loop to check your solution',
      lesson: [
        'Pick a current direction for each path. At steady state, incoming currents sum to outgoing currents. Around a closed steady DC loop the signed voltage changes sum to zero.',
        'Predict before reading on. A single loop contains a 9 V battery, a 3 V battery connected the opposite way round, a 2 Ω resistor and a 4 Ω resistor. Which way does the current go, and how large is it? What does a voltmeter read across the 4 Ω resistor?',
        'Assume the current leaves the positive terminal of the 9 V battery. Walking around the loop in that direction, the 9 V battery gives +9 V, the reversed battery gives −3 V, and each resistor gives −IR. So 9 − 3 − 2I − 4I = 0, and I = 1 A. The positive answer confirms the assumed direction; a negative one would mean the other way. The 4 Ω resistor drops 4 V and the 2 Ω resistor 2 V, and with the 3 V battery these account for all 9 V. Current enters the 3 V battery at its positive terminal, so that battery is being charged. A single loop has one current everywhere, so the junction rule adds nothing here.'
      ],
      prose: [
        'The junction rule follows from charge conservation. The loop rule follows from returning to the original potential in a steady circuit without changing magnetic flux through the loop. When walking through a resistor in the assumed direction of current, write −IR. In the opposite direction write +IR. Going from the negative to positive terminal of an ideal source gives +V.',
        'Let a junction at potential V connect to a fixed +8 V node through 2 Ω, a fixed +4 V node through 4 Ω, and zero through 4 Ω. Choose both source branches as incoming, and the ground branch as outgoing. Then (8 − V)/2 + (4 − V)/4 = V/4. Multiply by 4 to give 20 − 3V = V, so V = 5 V.',
        'The three signed currents are +1.5 A, −0.25 A, and +1.25 A. The negative branch carries actual current from the junction toward the +4 V node. Check that 1.5 + (−0.25) = 1.25 A. Following the +8 V loop, +8 − (1.5)(2) − (1.25)(4) = 0 V.'
      ],
      worked: ['If the signs of every assumed current are reversed in the same circuit, what changes in the solution?', 'The current numbers all flip sign, but the physical directions and node potentials stay the same.'],
      check: ['Your equation gives a current of −0.25 A relative to an upward arrow. Which way does conventional current flow?', ['Up with magnitude 0.25 A', 'Down with magnitude 0.25 A', 'There is no current'], 1, 'The algebraic sign gives the direction relative to the arrow you chose.'],
      mistakes: {
        0: 'A negative current reading means the actual conventional flow runs opposite to your drawn reference arrow.',
        2: '−0.25 A has nonzero magnitude 0.25 A; the minus sign indicates direction rather than zero flow.'
      },
      teaching: {
        predict: 'If you reverse only the arrow drawn on paper for a branch (without swapping any battery), predict whether node voltage V changes.',
        columns: ['Branch / Loop case', 'Node V (V)', 'Assumed direction', 'Signed reading (A)', 'Physical current'],
        rows: [
          ['4 V branch, arrow in', '5', 'Into node', '−0.25', '0.25 A away'],
          ['4 V branch, arrow out', '5', 'Out of node', '+0.25', '0.25 A away'],
          ['8 V source replaces 4 V', '6', 'Into node', '+0.50', '0.50 A in']
        ],
        experiment: {
          prompt: 'Verify arrow convention reversal vs changing a source and test opposing batteries in a loop.',
          inputs: [
            {
              id: 'reverse-reference-arrow',
              label: 'Reversing reference arrow flips sign, keeps physical current',
              code: 'v_node = (8 / 2 + 4 / 4) / (1 / 2 + 1 / 4 + 1 / 4)\nprint("toward node:", (4 - v_node) / 4, "away:", (v_node - 4) / 4)',
              observed: 'toward node: -0.25 away: 0.25',
              explanation: 'Both −0.25 A toward the node and +0.25 A away represent the exact same physical current leaving the 5 V node.'
            },
            {
              id: 'two-battery-loop',
              label: 'Opposing 9 V and 3 V batteries in single loop',
              code: 'i = (9 - 3) / (2 + 4)\nprint("I (A):", i, "V_4ohm:", 4 * i, "loop sum:", 9 - 3 - 2*i - 4*i)',
              observed: 'I (A): 1.0 V_4ohm: 4.0 loop sum: 0.0',
              explanation: 'Net emf 6 V drives 1.0 A through 6 Ω total, charging the weaker 3 V battery while loop drops sum to 0 V.'
            }
          ]
        },
        reflection: {
          question: 'When can the closed-loop voltage sum fail to be zero even in a circuit with ideal wires?',
          answer: 'Whenever magnetic flux through the loop is changing with time (Faraday induction): an induced emf appears around the loop!'
        }
      },
      bridge: 'circuit-linear',
      source: mitElectromagnetism('Chapter 7, §§7.3–7.4 and worked loop equations', 'chap7dc_circuits')
    },
    {
      id: storage, title: 'Predict a capacitor’s change after switching',
      lesson: [
        'The capacitor voltage takes time to change through a resistor. For an ideal resistor-capacitor circuit, the time constant is RC.',
        'Predict before reading on. An uncharged 100 μF capacitor is connected through a 10 kΩ resistor to an ideal 9 V source. What current flows at the first instant? Roughly what does the capacitor read after 1 s, and after 5 s?',
        'At the first instant the capacitor has no charge and no voltage, so the resistor takes all 9 V: I = 9/10 000 = 0.90 mA. The time constant is RC = 10 000 × 100 × 10⁻⁶ = 1.0 s. After one time constant the capacitor has made about 63% of its change, so it reads about 0.63 × 9 ≈ 5.7 V. The resistor holds the other 3.3 V, so the current has fallen to about 0.33 mA. Each further second closes 63% of the remaining gap. After 5 s the gap is e⁻⁵ ≈ 0.7% of 9 V, so the capacitor reads about 8.94 V. In the model the gap never quite closes; in practice five time constants counts as fully charged.'
      ],
      prose: [
        'Start with an uncharged capacitor and connect it through a resistor to a constant source. At first all the source voltage is across the resistor and current is greatest. As charge separates on the plates, the capacitor voltage rises and the resistor voltage falls. For this ideal circuit the current approaches zero and the capacitor approaches the source voltage.',
        'The product RC has units (V/A)(C/V) = s. After one time constant the ideal capacitor voltage has reached about 63% of its final change, not 100%. During discharge through a resistor it instead falls to about 37% of its starting value in one time constant. Both percentages come from the exponential factor e⁻¹ ≈ 0.37. For example, 2000 Ω × 500 μF = 1 s.'
      ],
      worked: ['Double the resistance without changing the ideal capacitor or battery. What changes in the charging model?', 'The time constant doubles and the initial current halves. The final voltage remains the source voltage.'],
      check: ['After a long time, what is the current in the ideal charging loop?', ['It approaches zero', 'It stays at its initial value', 'It increases to twice its initial value'], 0, 'As the capacitor voltage approaches the source voltage, the resistor’s voltage drop and current approach zero.'],
      mistakes: {
        1: 'Current starts at V_source / R only when V_C = 0; as the capacitor charges, V_R = V_source − V_C shrinks toward zero.',
        2: 'Charging slows down exponentially as the capacitor approaches source voltage, rather than speeding up.'
      },
      teaching: {
        predict: 'At the first instant after closing the switch on an uncharged capacitor (9 V source, 10 kΩ, τ = 1 s), predict V_C(0) and V_C(τ).',
        columns: ['Time t', 'Charging V_C (9 V max)', 'Discharge V_C (9 V start)', 'Current I / I₀'],
        rows: [
          ['0 (switch closes)', '0 V', '9.0 V', '100% (0.90 mA)'],
          ['1 τ (1.0 s)', '5.69 V (~63%)', '3.31 V (~37%)', '~37%'],
          ['5 τ (5.0 s)', '8.94 V (>99%)', '0.06 V (<1%)', '<1%']
        ],
        experiment: {
          prompt: 'Compare small-step Euler simulation against exact RC charging and test an oversized time step.',
          inputs: [
            {
              id: 'euler-rc-step',
              label: 'Small step (0.05 s) vs exact at t = τ = 1 s (9 V supply)',
              code: 'from math import exp\nv, tau, dt = 0.0, 1.0, 0.05\nfor _ in range(20):\n    v += dt * (9.0 - v) / tau\nprint(round(v, 3), round(9 * (1 - exp(-1)), 3))',
              observed: '5.774 5.689',
              explanation: 'Small steps dt = 0.05 s track the exact 63% charge (5.689 V) closely.'
            },
            {
              id: 'oversized-step-trap',
              label: 'Huge step dt = 1.5 s overshoots past 9 V!',
              code: 'v, tau, dt = 0.0, 1.0, 1.5\nfor step in range(3):\n    v += dt * (9.0 - v) / tau\n    print(step + 1, round(v, 2))',
              observed: '1 13.5\n2 6.75\n3 10.12',
              explanation: 'A step larger than τ artificially overshoots past 9 V and oscillates, violating physical RC monotonicity.'
            }
          ]
        },
        reflection: {
          question: 'Why does a capacitor\'s voltage V_C never jump discontinuously across an instant of switching in a resistive circuit?',
          answer: 'Changing V_C requires changing charge Q = CV_C; infinite current would be needed to move finite charge in zero time, which a finite resistor prevents.'
        }
      },
      source: mitElectromagnetism('Chapter 7, §7.6 RC circuits', 'chap7dc_circuits')
    }
  ],
  quiz: [
    { ...choice('physics-q-resistor-power', ohm, 'A load has 3 A through it and 2 V across it. What power does it absorb?', ['1.5 W', '5 W', '6 W'], 2, 'Each coulomb transfers 2 J at a rate of 3 C/s.'),
      mistakes: { 0: 'Resistance is V/I = 2/3 Ω (or I/V = 1.5 A/V), whereas power multiplies current by voltage: P = VI = 2 × 3 = 6 W.', 1: 'Do not add current and voltage (3 + 2); multiply rate of charge flow by energy per charge.' } },
    { ...choice('physics-q-parallel-nodes', branches, 'Two resistors attach to the same two ideal wire nodes. Which quantity must they share?', ['Current', 'Voltage difference', 'Power'], 1, 'The two endpoint potentials set the voltage difference.'),
      mistakes: { 0: 'Series resistors share one current; parallel resistors share the same two end potentials (voltage difference) and split current.', 2: 'Power P = V²/R differs between unequal parallel resistors even at equal voltage.' } },
    { ...choice('physics-q-junction', loops, 'At a steady junction 4 A enters, while 1 A and an unknown current leave. What is the unknown outgoing current?', ['3 A', '4 A', '5 A'], 0, 'The outgoing sum must equal 4 A.'),
      mistakes: { 1: '1 A already leaves along the other branch, so 4 A − 1 A = 3 A leaves through the unknown branch.', 2: 'Adding incoming and outgoing (4 + 1) violates charge conservation at the junction.' } },
    { ...choice('physics-q-time-constant', storage, 'What is RC for a 10 kΩ resistor and 200 μF capacitor?', ['0.02 s', '2 s', '20 s'], 1, 'Convert 10 kΩ to 10000 Ω and 200 μF to 0.0002 F, then multiply.'),
      mistakes: { 0: '10 kΩ is 10,000 Ω (10⁴ Ω), not 100 Ω; 10⁴ × 2 × 10⁻⁴ = 2 s.', 2: '200 μF is 2 × 10⁻⁴ F (not 2 × 10⁻³ F), so 10,000 × 0.0002 = 2 s.' } }
  ]
}
