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
        'Put an ammeter on each side of a glowing lamp in a closed circuit. The lamp transfers energy to the room every second. If more charge entered than left, what would build up inside?',
        'Predict before reading on. A lamp takes 60 W from a steady 120 V supply. What do the two ammeters read? In one hour, how much charge crosses either meter and how much energy leaves the electrical circuit?',
        'Current measures charge flow per second. A watt is a joule per second and a volt is a joule per coulomb. Dividing 60 J/s by 120 J/C leaves 0.50 C/s, or 0.50 A. In steady operation the lamp cannot keep accumulating charge, so the same current leaves it.',
        'An hour is 3600 s. Each meter records the passage of 0.50 × 3600 = 1800 C. Counting both readings together would double count the same flow. Multiplying by 120 J/C gives 216 000 J of energy transferred as light and heat.',
        'Check the electrical work W by a second route. Power times time gives (60 W)(3600 s) = 216 000 J too. At this operating point V/I = 240 Ω. A cold filament has a different resistance, so this one reading cannot predict its switch-on current.'
      ],
      prose: [
        'A current of one ampere is one coulomb per second. Conventional current follows the direction positive carriers would move; electrons in a metal drift the other way. In one steady loop that has no branches, the same amount of charge crosses each component per second. A resistor transfers electrical energy to thermal energy. Charge continues through the resistor.',
        'For an ohmic resistor at fixed conditions, the potential drop along conventional current satisfies V = IR. A 6 Ω resistor connected to an ideal 12 V source has 2 A through it. It dissipates 24 W: at 2 C/s and 12 J/C, the energy transfer is 24 J/s. An ideal open switch can have a voltage across it while current is zero.'
      ],
      math: ['I = ΔQ/Δt for steady flow', 'V = IR for an ohmic resistor', 'P = VI = I²R for power absorbed by a resistor'],
      worked: ['Connect 6 Ω to an ideal 12 V supply, then replace it with 12 Ω. What happens to current and power?', 'The supply holds 12 V. Doubling the resistance halves the current from 2 A to 1 A, so the power falls from 24 W to 12 W.'],
      check: ['A single resistor sits in a steady loop. How does the current immediately downstream compare with the current immediately upstream?', ['Smaller after the resistor', 'Equal to the current before it', 'Larger after it'], 1, 'If the two currents differed, charge would continually accumulate or drain from the resistor. In steady state that does not happen.'],
      mistakes: {
        0: 'Charge is conserved in steady current: resistors convert electrical potential energy into heat without consuming electrons or reducing current downstream.',
        2: 'There is no extra charge source inside the resistor; the same coulombs per second enter and leave.'
      },
      teaching: {
        predict: 'Compare the lamp with the 12 Ω resistor on 12 V. Which carries more current? Which transfers more energy each second? Check your rankings against the current and power columns.',
        columns: ['Load and supply', 'Current I (A)', 'Voltage drop ΔV (V)', 'Power absorbed (W)'],
        rows: [
          ['6 Ω on 12 V', '2.0', '12', '24'],
          ['12 Ω on 12 V', '1.0', '12', '12'],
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
        'Two resistors can divide a voltage or divide a current. Trace a route from one supply terminal to the other. If you can bypass one resistor by taking another branch, the current has a choice.',
        'Predict before reading on. Use a 4 Ω resistor, a 12 Ω resistor and an ideal 12 V supply. Compare the two drawings. In each circuit, which resistor has the larger voltage drop? Which carries the larger current?',
        'In series, there is nowhere to branch. Each resistor carries 12 V / (4 Ω + 12 Ω) = 0.75 A. Use V = IR. The drops are (0.75 A)(4 Ω) = 3 V and (0.75 A)(12 Ω) = 9 V. The larger resistance accounts for three times the drop at the same current.',
        'In parallel, each resistor connects the same two nodes. Each gets all 12 V, giving 3 A through 4 Ω and 1 A through 12 Ω. This time the smaller resistance carries three times the current.',
        'At the junction the supply must provide 3 + 1 = 4 A. The parallel pair therefore looks like 12 V / 4 A = 3 Ω to the supply, less than either branch alone. Disconnect the 12 Ω branch. The supply current falls, but the 4 Ω branch still sees 12 V because the source is ideal.'
      ],
      prose: [
        'An ideal wire connects all points along it at the same potential. Two resistors are parallel when each spans the same two nodes, even if drawn at different angles. Currents split at a junction and add again. Two resistors are in series when their shared node has no other route. Their drops add because the same current crosses both.',
        'The ideal 12 V source feeds a common 2 Ω resistor, then a 6 Ω route and a switched 3 Ω route. With the switch closed, the branch equivalent is 2 Ω and the total is 4 Ω. Find the source current from the total resistance, multiply it by the common resistor to get the voltage lost there, then use the remaining voltage across both branches.'
      ],
      math: ['Series: R_total = R₁ + R₂', 'Parallel: 1/R_eq = 1/R₁ + 1/R₂'],
      investigation: { prompt: 'Hold the 12 V source, common 2 Ω resistor, and 6 Ω branch fixed. Predict what happens to the 6 Ω branch current when the 3 Ω branch is connected.',
        label: 'Second branch state', action: 'Reveal the branch readings', choices: branchTrials,
        caption: 'Follow the wires between A and B. After revealing, the arrow on a conducting branch shows conventional current. The voltage reading is a difference between nodes.' },
      worked: ['A 12 V source feeds a 2 Ω resistor followed by parallel 6 Ω and 3 Ω branches. Replace only the 2 Ω resistor with a wire. How does the 6 Ω current change?', 'The parallel pair is 2 Ω. Initially the two equal 2 Ω sections split 12 V equally, so the 6 Ω branch draws 1 A. After the swap it spans all 12 V and draws 2 A.'],
      check: ['Add another parallel path directly across an ideal voltage source. What happens to the source current?', ['It falls', 'It rises', 'The source keeps it fixed'], 1, 'The additional branch has its own current at the same voltage, so the source supplies more total current.'],
      mistakes: {
        0: 'Adding a parallel branch opens an extra path for current at the same voltage, lowering total resistance and increasing source current.',
        2: 'An ideal battery holds potential difference (voltage) fixed, NOT current; current adjusts to the circuit conductance.'
      },
      teaching: {
        predict: 'A 12 V supply feeds a common resistor Rₛ and then a 6 Ω branch. Close a second, 3 Ω branch across the 6 Ω resistor. Will the 6 Ω current fall? Try Rₛ = 2 Ω and then Rₛ = 0 Ω. Vₐ is the voltage across the branches.',
        columns: ['Circuit (12 V ideal)', 'R_eq (Ω)', 'Vₐ (V)', '6 Ω current (A)', 'Source current (A)'],
        rows: [
          ['Open 3 Ω branch (Rₛ = 2 Ω)', '8', '9', '1.5', '1.5'],
          ['Closed 3 Ω branch (Rₛ = 2 Ω)', '4', '6', '1.0', '3.0'],
          ['Open 3 Ω branch (Rₛ = 0 Ω)', '6', '12', '2.0', '2.0'],
          ['Closed 3 Ω branch (Rₛ = 0 Ω)', '2', '12', '2.0', '6.0']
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
        'Walk a complete circuit with a voltmeter. Your last stop is the same point as your first, so the signed changes in potential must add to zero in a steady DC loop. You can choose a direction before you know which way charge moves.',
        'Predict before reading on. Ideal 9 V and 3 V batteries oppose each other in a loop with 2 Ω and 4 Ω resistors. Start at the negative terminal of the 9 V battery and cross it first. Will the current follow your walk? What is the voltage drop across 4 Ω?',
        'Assume current I follows the walk. Crossing the first battery from − to + raises potential by 9 V. Crossing the other from + to − lowers it by 3 V. Each resistor lowers it by IR along the assumed current.',
        'The loop equation is 9 − 3 − 2I − 4I = 0 in volts with I in amperes. This gives I = +1 A. The positive sign confirms the choice. Walk through the levels 0, 9, 6, 4 and back to 0 V. The final drop is 4 V.',
        'The 9 V battery supplies 9 W. The resistors dissipate 2 W and 4 W. Current enters the positive terminal of the smaller battery, so it absorbs the remaining 3 W. Reversing the assumed current would give −1 A for the same physical flow.'
      ],
      prose: [
        'The junction rule follows from charge conservation. The loop rule follows from returning to the original potential in a steady circuit without changing magnetic flux through the loop. When walking through a resistor in the assumed direction of current, write −IR. In the opposite direction write +IR. Going from the negative to positive terminal of an ideal source gives +V.',
        'Let a junction at potential V connect to a fixed +8 V node through 2 Ω, a fixed +4 V node through 4 Ω, and zero through 4 Ω. Choose both source branches as incoming, and the ground branch as outgoing. Then (8 − V)/2 + (4 − V)/4 = V/4. Multiply by 4 to give 20 − 3V = V, so V = 5 V.',
        'The three signed currents are +1.5 A, −0.25 A, and +1.25 A. The negative branch carries actual current from the junction toward the +4 V node. Check that 1.5 + (−0.25) = 1.25 A. Following the +8 V loop, +8 − (1.5)(2) − (1.25)(4) = 0 V.'
      ],
      worked: ['In a steady DC network, 1.5 A enters a junction and 1.25 A leaves along a second wire. Draw the third current arrow inward. What value belongs beside it?', 'Charge conservation requires equal total current in and out. With the arrow inward, 1.5 + I = 1.25 gives I = −0.25 A. The third wire actually carries 0.25 A away. Reversing the drawn arrow changes the sign of the answer but leaves the flow unchanged.'],
      check: ['Your equation gives a current of −0.25 A relative to an upward arrow. Which way does conventional current flow?', ['Up with magnitude 0.25 A', 'Down with magnitude 0.25 A', 'There is no current'], 1, 'The algebraic sign gives the direction relative to the arrow you chose.'],
      mistakes: {
        0: 'A negative current reading means the actual conventional flow runs opposite to your drawn reference arrow.',
        2: '−0.25 A has nonzero magnitude 0.25 A; the minus sign indicates direction rather than zero flow.'
      },
      teaching: {
        predict: 'A node connects to 8 V through 2 Ω, to 4 V through 4 Ω and to ground through 4 Ω. Compare reversing the arrow on the 4 V branch with replacing the 4 V source by 8 V. Which change can shift the node voltage?',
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
        'Imagine photographing a capacitor voltmeter at one-second intervals. At first its reading changes rapidly. Each later photograph shows a smaller change. The clue is the voltage still available to drive current through the resistor.',
        'Predict before reading on. Connect an uncharged 100 μF capacitor through 10 kΩ to an ideal 9 V supply. What current flows just after connection? Estimate the capacitor readings after 1 s and 5 s. Does the meter gain the same number of volts each second?',
        'At first the capacitor voltage is zero, so the resistor takes the full 9 V. Current is 9 V / 10 000 Ω = 0.90 mA. As the capacitor charges, the resistor gets only the remaining gap between 9 V and the capacitor reading.',
        'The time constant is τ = RC = (10 000 Ω)(100 × 10⁻⁶ F) = 1 s. Each τ closes about 63% of the remaining gap, leaving a fraction 1/e ≈ 0.368. After one second the gap is 3.31 V, leaving 5.69 V across the capacitor and 0.331 mA through the resistor.',
        'After two seconds the gap is about 1.22 V. After five it is 9e⁻⁵ V ≈ 0.061 V, so the meter reads about 8.94 V. An exact 9 V reading on a coarse display can hide a small remaining current. The ideal exponential never quite reaches its limit.'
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
        predict: 'One capacitor charges toward 9 V. An identical one discharges from 9 V through the same resistance. Predict the sum of their voltages after one time constant. Will the same sum hold after five?',
        columns: ['Time t', 'Charging V_C (9 V max)', 'Discharge V_C (9 V start)', 'Charging current I / I₀'],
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
