// Guided lesson for mp-calc-first-order-ode. GUIDED-LESSONS.md describes the format and guided-lesson.mjs
// draws it. Maths goes between $ signs, and everything else is ordinary text.
// tests/guided-lesson.test.mjs recomputes every number below from the physics.
import { brakeModel, gravity, relaxationArt } from './math-figures-relaxation.mjs'

const math = id => '/math#learn/math-physics@1/' + id
const ride = brakeModel(70, 350)

// What the learner draws before any equation, on axes that show free fall and give nothing else away.
const sketch = {
  title: 'Your sketch of the speed during the first three seconds', prompt: 'Now draw it. Drag across the graph to sketch your speed during the first three seconds. The dashed line is free fall, with no brake.',
  times: [0.5, 1, 1.5, 2, 2.5, 3], start: 0, max: 16, step: 0.5, ticks: [0, 4, 8, 12, 16], unit: 'm/s', xName: 'time (s)', yName: 'speed (m/s)',
  handle: t => 'Your speed at ' + t + ' s, in metres per second', reference: { f: t => gravity * t, to: 16 / gravity, label: 'no brake' }, truth: ride.speed,
  result: 'The solid curve is the real ride.', yours: 'The dotted line is your sketch.', none: 'It is at 1.8 m/s after half a second, and it hardly changes after that.'
}

const opening = { id: 'question', title: 'You let go at the top of the wall', parts: [
  { beside: 'wall', parts: [
    { text: 'You have reached the top of a 12 m climbing wall. Nobody is holding your rope. A line runs from your harness up to a drum above the wall, and the only thing that will slow you down is a magnetic brake inside that drum.' },
    { text: 'You let go.' },
    { ask: 'How fast will you be moving when your feet reach the mat?' },
    { text: 'With no brake you would arrive at about 15 m/s, or 55 km/h. So everything depends on the brake, and this brake has a strange property. It pulls harder the faster you go. At the instant you let go, it does not pull at all.' },
    { text: 'That makes a loop. Your speed sets the force, and the force changes your speed. The same loop runs a charging circuit, a thermometer, a cooling drink and the brakes at the end of a roller coaster. One equation describes them all.' }
  ] },
  { text: 'By the end of the lesson you will be able to:' },
  { list: [
    'turn a force balance into an equation for how a speed changes',
    'say where the motion is heading, and roughly how long it takes, before you solve anything',
    'solve the equation by separating its variables, and test the answer',
    'recognise the same equation in other systems, and notice when a system needs a different one',
    'work out how far a slow instrument lags behind something that keeps changing'
  ] },
  { predict: {
    prompt: 'First, commit to a guess. Your mass is 70 kg. Which of these describes your speed on the way down?',
    options: [
      'It keeps gaining appreciable speed even in the last metre.',
      'It climbs to a peak and then drops as the brake takes hold.',
      'It climbs quickly at first, then changes too little to notice.',
      'It is the same steady speed from the moment you let go.'
    ],
    sketch, number: 'Your rough guess for the landing speed', unit: 'm/s',
    kept: 'Your guess is kept. You will come back to it at the end of the lesson.'
  } },
  { small: 'The numbers for this wall and brake are made up for the lesson. Use them to learn the mathematics, and never to judge real safety equipment.' }
] }

const warmUp = { id: 'warm-up', title: 'Three things to have ready', parts: [
  { text: 'Try these from memory. Each one is used later on, and each comes with a link in case it has gone rusty.',
    gloss: 'Wherever a check asks for a number, you can type a calculation instead, such as `2 ln 3` or `1.5(1 - e^-2)`. The reply tells you what it came to.' },
  { check: { id: 'warm-exp', kind: 'number', prompt: 'Let $y = e^(−5t)$. What is $dy/dt$ at $t = 0$?', answer: -5, tol: 0.01,
    right: 'The derivative is $−5e^(−5t)$, and $e^0 = 1$. Notice that $−5e^(−5t)$ is just $−5y$. An exponential is a function whose rate of change is proportional to its own value, and this whole lesson grows out of that sentence.',
    wrong: [
      [5, 'The size is right. The chain rule brings down the whole coefficient of $t$, with its sign.'],
      [1, 'That is the value of $y$ at $t = 0$. The question asks for its slope there.'],
      [0, 'The curve is falling at its fastest at $t = 0$. Differentiate first, and put in $t = 0$ afterwards.']
    ],
    hint: 'Differentiate $e^(kt)$ with the chain rule: the slope is $k$ times the function.',
    repair: [math('mp-calc-exp-trig'), 'Revisit exponentials'] } },
  { check: { id: 'warm-log', kind: 'number', prompt: 'Evaluate $∫_2^6 du/u$ to two decimal places.', answer: Math.log(3), tol: 0.006,
    right: '$ln 6 − ln 2 = ln 3 = 1.10$. Integrating one over a variable gives a natural logarithm, and the two limits combine into a ratio.',
    wrong: [
      [Math.log(4), 'That is $ln 4$, the logarithm of the difference. Subtracting logarithms divides the numbers inside: $ln 6 − ln 2 = ln(6/2)$.'],
      [Math.log10(3), 'That is the base-10 logarithm. The integral of $1/u$ is the natural one, the ln key on a calculator.'],
      [Math.log(6), 'That is $ln 6$ on its own. The lower limit counts as well.']
    ],
    hint: 'The antiderivative of $1/u$ is $ln|u|$. Evaluate it at both limits and subtract.',
    repair: [math('mp-calc-ftc-substitution'), 'Revisit integrals'] } },
  { check: { id: 'warm-sign', kind: 'choice', prompt: 'Choose down as the positive direction. You are moving down, and the brake pulls on you with 350 N. Which force goes into the equation of motion?', correct: 0,
    options: [
      ['−350 N', 'The brake pulls up, against the motion. With down positive, up is negative.'],
      ['+350 N', 'A positive force points down here, so this brake would push you toward the mat.'],
      ['It depends on whether you are speeding up', 'The direction of a force does not depend on the acceleration. The brake pulls up whenever you are moving down.']
    ] } }
] }

const balance = { id: 'balance', title: 'Turn the forces into an equation', parts: [
  { text: 'Start with a picture. Choose down as positive, because that is the way you will move. Two forces act on you. Your weight $mg$ never changes. The pull of the brake does.' },
  { art: 'forces', caption: 'Three moments on the way down. The weight arrow always has the same length, and the brake arrow grows with the speed. What will happen if the brake arrow catches up?' },
  { text: 'How exactly does the pull depend on the speed? Only a measurement can say. On a test stand, the line is drawn out at a steady speed while a gauge reads the pull.',
    gloss: 'A magnetic brake has no pads. Metal moving past a magnet carries swirling currents, and these drag it back. With no motion there are no currents and no drag.' },
  { split: [
    { table: { caption: 'Readings from the test stand', columns: ['Line speed (m/s)', 'Pull (N)', 'Pull ÷ speed (kg/s)'],
      rows: [['0.5', '175', '350'], ['1.0', '350', '350'], ['1.5', '525', '350'], ['2.0', '700', '350']] } },
    { art: 'stand' }
  ] },
  { text: 'Double the speed and the pull doubles. Divide each pull by its speed and the answer is 350 every time. Over this range, then, the pull is proportional to the speed: $F = bv$, with $b = 350$ kg/s.',
    gloss: 'A newton is a kg·m/s². Divide it by m/s and kg/s is left. Read $b$ as “350 newtons of pull for every metre per second”.' },
  { text: 'Each row is a separate run. The operator holds the speed steady and measures the pull. Only after comparing runs do we have a law to try on a moving climber.',
    gloss: 'In 1872 William Froude’s team had a covered tank in Torquay. A carriage on rails towed a model hull at a chosen speed. A dynamometer recorded the resistance. Imagine making this table for a ship. Would the last column stay constant?' },
  { text: 'Newton’s second law says that mass times acceleration equals the sum of the forces. The weight is positive, because it points down. The brake is negative, because it points up.' },
  { eq: 'm dv/dt = mg − bv' },
  { text: 'Put in $m = 70$ kg, $g = 9.8$ m/s² and $b = 350$ kg/s, and divide through by the mass.' },
  { eq: 'dv/dt = 9.8 − 5v', gloss: 'Here $v$ is in m/s and $t$ is in seconds. The 5 is 350 ÷ 70, and its unit is 1/s.' },
  { text: 'Compare this with free fall. There, $dv/dt = 9.8$ has a plain number on the right, and one integration over time gives the speed. Here the right-hand side contains $v$, which is the thing you want to find. You cannot integrate $5v$ over time until you know how $v$ depends on time, and that is the question you started with.' },
  { text: 'An equation that ties a function to its own rate of change is a **differential equation**. Its solution is a whole function, $v(t)$, that makes the equation true at every instant.',
    gloss: 'This one is **first-order**, because only the first derivative appears. It is **linear**, because $v$ and $dv/dt$ each appear to the first power and are never multiplied together.' },
  { check: { id: 'brake-constant', kind: 'number', prompt: 'Another drum pulls with 240 N at 0.8 m/s and with 480 N at 1.6 m/s. What is its brake constant $b$?', answer: 300, tol: 0.5, unit: 'kg/s',
    right: '$240/0.8 = 300$ and $480/1.6 = 300$. Check both readings. If the two ratios had disagreed, the pull would not be proportional to the speed and $bv$ would be the wrong model.',
    wrong: [
      [192, 'You multiplied the pull by the speed. In $F = bv$, the constant is the pull divided by the speed.'],
      [1 / 300, 'That is speed divided by pull. Turn the fraction over.', 0.0002]
    ],
    hint: 'Solve $F = bv$ for $b$, and use one pair of readings.' } },
  { check: { id: 'rate-at-one', kind: 'number', prompt: 'Back on the first wall, with $dv/dt = 9.8 − 5v$. What is your acceleration at the moment you pass 1 m/s?', answer: 4.8, tol: 0.01, unit: 'm/s²',
    right: '$9.8 − 5(1) = 4.8$. You are still speeding up, at about half the rate you started with.',
    wrong: [
      [9.8, 'That is the acceleration at the instant you let go. By now the brake is pulling with 350 N.'],
      [14.8, 'Check the sign of the brake term. It acts against the weight.'],
      [-4.8, 'The size is right. At 1 m/s your weight (686 N) is still larger than the pull (350 N), so you are still gaining speed downward.']
    ],
    hint: 'Put $v = 1$ into the right-hand side.' } }
] }

const read = { id: 'read', title: 'Read the equation before you solve it', parts: [
  { text: 'Leave the calculus for a moment and treat the equation as a machine. Give it a speed and it gives you back an acceleration.' },
  { table: { caption: 'What $dv/dt = 9.8 − 5v$ says at five speeds', columns: ['Speed $v$ (m/s)', 'Rate $dv/dt$ (m/s²)', 'What the speed does next'],
    rows: [['0', '9.8', 'rises fast'], ['0.98', '4.9', 'rises half as fast'], ['1.5', '2.3', 'rises slowly'], ['1.96', '0', 'stays the same'], ['2.5', '−2.7', 'falls']], mark: 3 } },
  { text: 'The row with the zero matters most. At 1.96 m/s the brake pulls up exactly as hard as your weight pulls down, so the speed stops changing. A value with this property is called an **equilibrium** of the equation. For a falling object it has its own name, the **terminal speed** $v_t$. To find it, set the rate to zero.' },
  { eq: '0 = mg − bv_t' },
  { eq: 'v_t = mg/b = 686/350 = 1.96', unit: 'm/s' },
  { text: 'Now look at the signs on either side. Below $v_t$ the rate is positive, so the speed rises toward $v_t$. Above $v_t$ the rate is negative, so the speed falls toward it. Wherever you start, you are steered to the same place. An equilibrium like this is called **stable**.',
    gloss: 'A marble at the bottom of a bowl is stable: nudge it and it comes back. A marble balanced on top of the bowl is at an equilibrium too, but any nudge sends it away.' },
  { figure: 'mpBrakeField' },
  { text: 'You have already answered most of the opening question without integrating anything. Your speed settles at about 1.96 m/s. Two things are still missing. How long does the settling take? And is 12 m enough for it?' },
  { check: { id: 'heavier', kind: 'number', prompt: 'A 105 kg climber uses the same drum ($b = 350$ kg/s). What is this climber’s terminal speed?', answer: 2.94, tol: 0.01, unit: 'm/s',
    right: '$105 × 9.8/350 = 2.94$. Half as much mass again gives half as much speed again. In free fall the mass cancels. Here it does not, because the pull $bv$ has no mass in it.',
    wrong: [
      [1.96, 'That would be true if mass cancelled, as it does in free fall. The pull $bv$ has no mass in it, so a heavier climber must go faster before the pull matches the weight.'],
      [1.96 * 70 / 105, 'This makes the heavier climber slower. Which climber needs more pull from the brake to balance their weight?', 0.01]
    ],
    hint: 'Set $mg − bv_t = 0$ with $m = 105$.' } },
  { text: 'Change the horizontal axis. Instead of asking how fast you will be moving at noon, ask what the rate will be **whenever** you pass 1 m/s. That question needs no clock.' },
  { figure: 'mpPhase' },
  { check: { id: 'stable', kind: 'choice', prompt: 'You want an equation whose solutions all settle at $x = 3$, whatever value they start from. Which one works?', correct: 1,
    options: [
      ['$dx/dt = 2x − 6$', 'The rate is zero at 3, but look on either side. At $x = 4$ the rate is $+2$, so $x$ moves further away. This equilibrium is unstable.'],
      ['$dx/dt = 6 − 2x$', 'The rate is zero at 3, positive below it and negative above it. Every solution is steered to 3.'],
      ['$dx/dt = 3 − 2x$', 'Set the rate to zero: $x = 1.5$. The solutions settle there.']
    ] } }
] }

const step = { id: 'step', title: 'Walk it forward by hand', parts: [
  { text: 'Suppose that all you know is the meaning of a rate. You can still work out your speed, a little at a time.' },
  { text: 'You let go, and the equation says 9.8 m/s². Pretend that this stays true for the next 0.05 s. You gain $9.8 × 0.05 = 0.49$ m/s. Then ask the equation again. At 0.49 m/s the rate is $9.8 − 5(0.49) = 7.35$, so in the next 0.05 s you gain about 0.37 m/s. Then ask again.',
    gloss: 'This is **Euler’s method**. Near the end of the lesson a short program does the same thing with many more steps.' },
  { table: { caption: 'Your first fifth of a second, in steps of 0.05 s', columns: ['Time (s)', 'Speed (m/s)', 'Rate (m/s²)', 'Gap to 1.96 (m/s)'],
    rows: [['0', '0', '9.8', '1.96'], ['0.05', '0.49', '7.35', '1.47'], ['0.10', '0.8575', '5.5125', '1.1025'], ['0.15', '1.1331', '4.1344', '0.8269'], ['0.20', '1.3398', '3.1008', '0.6202']] } },
  { check: { id: 'next-step', kind: 'number', prompt: 'Do the next step yourself. What speed do the hand steps give at 0.25 s? Two decimal places will do.', answer: 1.33984375 + 3.10078125 * 0.05, tol: 0.006, unit: 'm/s',
    right: 'The gain is $3.1008 × 0.05 = 0.155$, so the speed is $1.3398 + 0.155 = 1.49$ m/s.',
    wrong: [
      [1.33984375 + 0.49, 'You added the first gain, 0.49, again. The rate has dropped since then. Use the rate from the last row.', 0.006],
      [1.33984375 + 3.10078125, 'You added the whole rate. It acts for only 0.05 s, so multiply by 0.05 first.', 0.01]
    ],
    hint: 'New speed = old speed + rate × 0.05. Take both from the last row.' } },
  { text: 'Now read the last column on its own. It shows how far you still have to go: the **gap** between your speed and 1.96 m/s.' },
  { check: { id: 'gap-ratio', kind: 'number', prompt: 'Divide each gap by the one above it. Which number do you get every time?', answer: 0.75, tol: 0.003,
    right: '$1.47/1.96 = 0.75$, and so on down the column. The gain in each step keeps shrinking, but the gap always loses the same fraction of itself.',
    wrong: [
      [4 / 3, 'You divided the other way round. Divide each gap by the one before it.', 0.006],
      [0.49, 'That is the first difference. Differences change from row to row. Try dividing.'],
      [0.25, 'That is the fraction lost. What fraction is left?']
    ],
    hint: 'Start with $1.47 ÷ 1.96$.' } },
  { art: 'gaps', caption: 'The gap after each step. Every bar is three quarters of the one before it.' },
  { text: 'The equation explains the pattern. Take out a factor of 5.' },
  { eq: 'dv/dt = 9.8 − 5v = 5(1.96 − v)' },
  { text: 'The rate is 5 times the gap. So in 0.05 s the gap loses $5 × 0.05$, or one quarter, of whatever is left. A quantity that keeps losing the same fraction of itself in equal times is decaying **exponentially**.' },
  { text: 'The steps were a pretence, though, because the rate really changes during each 0.05 s. Shorter steps pretend less. Here is the fraction of the gap that is left after 0.2 s, worked out with more and more steps.',
    gloss: 'Over 0.2 s, each of $n$ steps loses $1/n$ of the gap. What is left is $(1 − 1/n)^n$, and as $n$ grows this tends to $1/e$.' },
  { table: { caption: 'Fraction of the gap left after 0.2 s', columns: ['Number of steps', 'Fraction left'],
    rows: [['4', '0.3164'], ['8', '0.3436'], ['16', '0.3561'], ['1000', '0.3677']] } },
  { ask: 'What goes wrong if you take a longer step?' },
  { text: 'Call the gap $G = v_t − v$. If you freeze the rate for a step of length $Δt$, the speed gains $G Δt/τ$. Subtract that gain from the old gap.' },
  { eq: 'G_next = G(1 − Δt/τ)' },
  { text: 'For this brake $τ = 0.2$ s. A step of 0.3 s leaves **minus half** the gap. The pencil has sent the climber past terminal speed. Can it send the next estimate even farther away?' },
  { figure: 'mpEulerGap' },
  { text: 'A negative multiplier swaps sides. Its magnitude tells you whether the swing dies away. At $Δt = 2τ$ the multiplier is $−1$ and the swing persists. Beyond that it grows. This instability belongs to the calculation. The real brake still pulls you towards balance.' },
  { text: 'Return to the shrinking steps in the table. The numbers are closing in on 0.3679, which is $e^(−1)$. Nobody put $e$ into this problem. It appears by itself when “lose a fixed fraction” happens in steps that shrink to nothing.' }
] }

const solve = { id: 'solve', title: 'Solve it exactly', parts: [
  { text: 'The hand steps point to the right thing to follow, which is the gap. Give it a name. Let $u = v − v_t$, your speed measured from the terminal speed. It is negative while you are slower than $v_t$, and positive if you are faster.',
    gloss: 'The table used $1.96 − v$ to keep the gap positive. With $v − v_t$, the sign also tells you which side you are on.' },
  { derive: { title: 'From the force balance to an equation for the gap', lines: [
    ['m dv/dt = mg − bv', 'The force balance.'],
    ['dv/dt = −(b/m)(v − mg/b)', 'Divide by $m$, and take out the factor $−b/m$. The second bracket is the gap.'],
    ['du/dt = dv/dt', 'Because $v_t$ is a constant, subtracting it does not change the rate.'],
    ['du/dt = −u/τ', 'One letter for the constants: $τ = m/b$.']
  ] } },
  { text: 'The Greek letter $τ$ (tau) is kg divided by kg/s, so it is a time. For you it is $70/350 = 0.2$ s. The next section shows what it measures.' },
  { text: 'Now solve $du/dt = −u/τ$. One solution is easy to lose. If $u₀ = 0$, then $u(t) = 0$ keeps both sides zero for the whole ride. This is the balanced start you tried on the graph. For any other start, the plan is to collect every $u$ on one side and every $t$ on the other, and then to add up both sides from the moment you let go. An equation that can be split in this way is called **separable**.' },
  { text: 'With indefinite integrals you would write $+ c$ for a constant still to be fixed by the starting value. Here the limits already carry that information.',
    gloss: 'In 1690 Jacob Bernoulli used separation to solve an equation for a curve of descent. Here we know the path down the wall. It is the speed along it that we have to find.' },
  { derive: { title: 'Separate, integrate, undo the logarithm', key: 5, lines: [
    ['du/u = −dt/τ', 'Divide by $u$ and multiply by $dt$. Dividing needs $u ≠ 0$.'],
    ['∫_(u₀)^u dw/w = −∫_0^t ds/τ', 'Add up both sides over the same stretch of the ride: from $u₀$ at time 0 to $u$ at time $t$. The letters $w$ and $s$ stand for the values passed on the way.'],
    ['ln|u| − ln|u₀| = −t/τ', 'The integral of $1/w$ is $ln|w|$, taken at the two limits.'],
    ['|u|/|u₀| = e^(−t/τ)', 'Subtracting two logarithms divides the numbers inside, as in the warm-up. Then take the exponential of both sides.'],
    ['u = u₀e^(−t/τ)', 'For $u₀ ≠ 0$ the exponential stays positive. The gap cannot get to zero in finite time, so it keeps its starting sign. A negative gap stays negative.'],
    ['v = v_t + (v₀ − v_t)e^(−t/τ)', 'Put back $u = v − v_t$ and $u₀ = v₀ − v_t$.']
  ] } },
  { text: 'Say the last line in words: **the final value, plus the starting gap times a decay**. You let go from rest, so $v₀ = 0$.',
    gloss: 'A first-order equation needs one starting value. Until you supply it, the formula describes every possible ride on this brake.' },
  { eq: 'v(t) = v_t(1 − e^(−t/τ)) = 1.96(1 − e^(−5t))' },
  { check: { id: 'speed-at', kind: 'number', prompt: 'How fast are you moving 0.3 s after you let go?', answer: 1.96 * (1 - Math.exp(-1.5)), tol: 0.006, unit: 'm/s',
    right: '$1.96(1 − e^(−1.5)) = 1.96 × 0.777 = 1.52$ m/s. In a third of a second you have reached more than three quarters of your final speed.',
    wrong: [
      [1.96 * Math.exp(-1.5), 'That is the gap that remains, $1.96e^(−1.5)$. Your speed is 1.96 minus the gap.', 0.006],
      [2.94, 'That is $gt$, the speed in free fall. The brake has been pulling for most of this time.']
    ],
    hint: 'Put $t = 0.3$ into $1.96(1 − e^(−5t))$. The exponent is $−1.5$.' } },
  { aside: { title: 'Are you allowed to split du/dt into du and dt?', parts: [
    { text: 'Separating makes $du/dt$ look like a fraction. It is shorthand for a step that uses nothing but the chain rule. Divide by $u$, and leave $dt$ where it is.' },
    { eq: '(1/u) du/dt = −1/τ' },
    { text: 'The left-hand side is exactly the rate of change of $ln|u|$. Integrate both sides over time and you arrive at the same third line.' }
  ] } },
  { aside: { title: 'What happened to u = 0?', parts: [
    { text: 'The first line divides by $u$, so it assumes that $u$ is not zero. Look at that case separately. If $u = 0$ then $du/dt = 0$, and the equation holds for ever. You start at terminal speed and you stay there.' },
    { text: 'That is a real solution, and separating lost it. This time the final formula brings it back, because $v₀ = v_t$ gives $v = v_t$. You cannot count on that. After you separate any equation, go back and test the values you divided by.' }
  ] } },
  { text: 'Nothing in the algebra knew that you were climbing. Any equation that can be written in the first form below has the second as its solution.' },
  { eq: 'dx/dt = (x_eq − x)/τ' },
  { eq: 'x(t) = x_eq + (x₀ − x_eq)e^(−t/τ)', key: true },
  { text: 'Find the equilibrium $x_eq$, find the time constant $τ$, note the starting value $x₀$, and you can write the answer straight down.' },
  { check: { id: 'write-down', kind: 'number', prompt: 'A quantity obeys $dx/dt = 12 − 3x$ and starts at $x = 10$. Write down its solution. What is $x$ at $t = 0.5$?', answer: 4 + 6 * Math.exp(-1.5), tol: 0.011,
    right: 'The equilibrium is $12/3 = 4$ and $τ = 1/3$. The starting gap is $10 − 4 = 6$. So $x = 4 + 6e^(−3t)$, and at $t = 0.5$ that is 5.34.',
    wrong: [
      [6 * Math.exp(-1.5), 'That is the gap that remains. Add the equilibrium, 4.', 0.011],
      [4 - 4 * Math.exp(-1.5), 'That is the solution that starts at 0. This one starts at 10, above the equilibrium.', 0.011],
      [4 + 10 * Math.exp(-1.5), 'The factor in front of the exponential is the starting gap, $10 − 4$. You used the starting value.', 0.011]
    ],
    hint: 'Where is the rate zero? Then write $12 − 3x$ as $3(4 − x)$ and compare it with $(x_eq − x)/τ$.' } },
  { check: { id: 'separable', kind: 'choice', prompt: 'Separating works only if the right-hand side is a function of $x$ times a function of $t$. Which of these can you **not** separate?', correct: 1,
    options: [
      ['$dx/dt = t x²$', 'This separates: $dx/x² = t dt$.'],
      ['$dx/dt = x + t$', 'Try $t = 0$ and $t = 1$. A product would give two proportional functions of $x$. Here you get $x$ and $x + 1$, which are not proportional. The equation is linear, so the integrating factor you meet later will work.'],
      ['$dx/dt = e^(x − t)$', 'This is a product in disguise: $e^x e^(−t)$. It separates into $e^(−x) dx = e^(−t) dt$.']
    ] } }
] }

// Fresh equations for the drill. The round number chooses the case, so a saved round always comes back the same.
// The form changes from round to round, because reading the equation is the skill.
const things = [['T', 'The tip of a thermometer', '°C'], ['I', 'The current in a coil', 'A'], ['v', 'The speed of a motorboat', 'm/s'], ['V', 'The voltage on a capacitor', 'V']]
export function relaxationDrill(round) {
  let seed = round * 2654435761 >>> 0
  const pick = list => {
    seed = Math.imul(seed ^ seed >>> 15, 2246822519) + 0x6d2b79f5 >>> 0
    return list[((seed ^ seed >>> 13) >>> 0) % list.length]
  }
  const show = n => Number(n.toFixed(4)).toString().replace('-', '−')
  const [x, name, unit] = things[(round - 1) % things.length], form = (round - 1) % 3
  // Where it settles and how long it takes must be different numbers, or one answer would pass for the other.
  const k = pick([0.2, 0.25, 0.4, 0.5, 2, 2.5, 4]), eq = pick([4, 5, 6, 8, 12, 15, 20].filter(value => value !== 1 / k)), c = pick([2, 3, 5])
  const start = pick([0, 0, eq + 10, eq + 4, eq / 2]), t = pick([0.5, 1, 1.5, 2]) / k
  const equation = ['d' + x + '/dt = ' + show(k * eq) + ' − ' + show(k) + x, 'd' + x + '/dt = −' + show(k) + '(' + x + ' − ' + show(eq) + ')',
    c + ' d' + x + '/dt = ' + show(c * k * eq) + ' − ' + (c * k === 1 ? '' : show(c * k)) + x][form]
  const gap = start - eq, decay = Math.exp(-k * t), value = eq + gap * decay, tau = 1 / k
  // Keep only the slips that this round can tell apart from the answer and from one another.
  const apart = (answer, tol, slips) => slips.filter(([slip], i) => Math.abs(slip - answer) > 3 * tol &&
    slips.slice(0, i).every(([other]) => Math.abs(slip - other) > 3 * tol))
  const near = Math.max(0.006, Math.abs(gap) * 0.004)
  return {
    story: name + ' obeys $' + equation + '$, with time in seconds. It starts at $' + x + ' = ' + show(start) + '$ ' + unit + '.',
    parts: [
      { id: 'settle', kind: 'number', prompt: 'Where does it settle?', answer: eq, tol: 0.01, unit,
        right: 'The rate is zero at ' + show(eq) + ' ' + unit + '.', hint: 'Set the right-hand side to zero and solve for $' + x + '$.',
        wrong: apart(eq, 0.01, [...(form === 1 ? [] : [[form ? c * k * eq : k * eq, 'That is the constant term. Set the whole right-hand side to zero.']]), [start, 'That is where it starts.'], [1 / eq, 'Turn the fraction over.'], [-eq, 'Check the sign.']]) },
      { id: 'clock', kind: 'number', prompt: 'What is the time constant?', answer: tau, tol: 0.01, unit: 's',
        right: 'Written as $(x_eq − x)/τ$, the equation has $1/τ = ' + show(k) + '$ per second, so $τ = ' + show(tau) + '$ s.', hint: 'Write the right-hand side as (settling value − $' + x + '$) divided by $τ$. Nothing may multiply the rate on the left.',
        wrong: apart(tau, 0.01, [[k, 'That is $1/τ$. Turn it over.'], [1 / (c * k), 'The ' + c + ' on the left belongs to the time constant as well. Divide by it first.'], [c * k, 'That is the coefficient of $' + x + '$. Divide both sides by ' + c + ', and then turn it over.'], [eq, 'That is where it settles.']].filter(([, reply]) => form === 2 || !/ on the left | both sides /.test(reply))) },
      { id: 'value', kind: 'number', prompt: 'What is $' + x + '$ at $t = ' + show(t) + '$ s?', answer: value, tol: near, unit,
        right: '$' + x + ' = ' + show(eq) + (gap < 0 ? ' − ' : ' + ') + show(Math.abs(gap)) + 'e^(−' + show(k) + 't)$, which is ' + value.toFixed(2).replace('-', '−') + ' at that time.', hint: 'Final value, plus the starting gap times the decay. The starting gap is the starting value minus the final value.',
        wrong: apart(value, near, [[gap * decay, 'That is the gap that is left. Add the settling value.'], [-gap * decay, 'That is the size of the gap that is left. Measure from the settling value.'], [eq + start * decay, 'The number in front of the exponential is the starting gap, and you used the starting value.'], [eq - gap * decay, 'Check the sign of the starting gap. Does it start above the settling value or below it?'], [eq * (1 - decay), 'That is the solution that starts from zero.']]) }
    ]
  }
}

const clock = { id: 'time-constant', title: 'What the time constant tells you', parts: [
  { text: 'Put $t = τ$ into the solution. The decay factor is $e^(−1) = 0.368$, so 37 % of the gap is left and 63 % has closed. Wait for another $τ$, and 37 % of what was left is left. The pattern is the same for every climber and every brake.' },
  { table: { caption: 'One pattern, and what it means for you', columns: ['Elapsed', 'Gap left', 'Gap closed', 'Your clock (s)', 'Your speed (m/s)'],
    rows: [['$τ$', '36.8 %', '63.2 %', '0.2', '1.24'], ['$2τ$', '13.5 %', '86.5 %', '0.4', '1.69'], ['$3τ$', '5.0 %', '95.0 %', '0.6', '1.86'], ['$5τ$', '0.7 %', '99.3 %', '1.0', '1.95']] } },
  { text: '“How long does it take to settle?” has no exact answer, because the exponential never quite arrives. The useful answer is a rule of thumb. **After $3τ$ the gap is down to 5 %, and after $5τ$ it is under 1 %.** You settle in a little over half a second.' },
  { text: 'There is a picture for $τ$ as well. Draw a straight line that follows your first acceleration. It reaches the terminal speed at exactly $t = τ$, because $9.8 × 0.2 = 1.96$. In letters, $v_t = gτ$.',
    gloss: 'This works from any starting value. The first rate is $−u₀/τ$. Hold that rate for one $τ$ and you would cancel the whole signed gap $u₀$.' },
  { figure: 'mpBrakeDesign' },
  { text: 'A heavier climber ends up faster and takes longer to get there, by the same factor, since both $v_t$ and $τ$ are proportional to the mass. A stronger brake lowers both.' },
  { text: 'Often the question runs the other way: how long until some fraction $f$ of the gap has closed? Then $e^(−t/τ) = 1 − f$, and the logarithm gives the time.' },
  { eq: 't = −τ ln(1 − f)' },
  { check: { id: 'ninety', kind: 'number', prompt: 'How long after letting go do you reach 90 % of your terminal speed?', answer: 0.2 * Math.log(10), tol: 0.006, unit: 's',
    right: '10 % of the gap is left, so $t = −0.2 ln 0.1 = 0.46$ s. That lies between $2τ$ (86 %) and $3τ$ (95 %), as the table says it should.',
    wrong: [
      [-0.2 * Math.log(0.9), 'You took the logarithm of 0.9, the fraction that has closed. The exponential is the fraction that is **left**, 0.1.', 0.002],
      [0.18, 'That assumes the speed climbs at its first rate all the way. It climbs more slowly as the gap closes.'],
      [0.2, 'After one $τ$ the figure is 63 %. Or did you use the base-10 logarithm? This needs the natural one.', 0.003]
    ],
    hint: 'Which fraction of the gap is left when 90 % has closed? Set $e^(−t/0.2)$ equal to that.' } },
  { text: 'You will use these three readings in every problem from here on: where it settles, how long it takes, and the whole curve. Practise them until they are quick. The equation changes its form each time, so look before you copy a number.' },
  { ask: 'How long does it take to lose half the gap?' },
  { text: 'Set $e^(−t/τ) = 1/2$. Taking logarithms gives $t = τ ln 2$, about 0.693 of a time constant. That interval is the **half-life**. On the wall it takes about 0.139 s to halve the gap and another 0.139 s to halve what remains.',
    gloss: 'Willard Libby could check a carbon date against a second clock. For redwood heartwood, he could count the tree rings.' },
  { text: 'The 1960 Nobel presentation for Libby used a rounded carbon-14 half-life of 5,600 years. It also gave a mean lifetime of roughly 8,000 years. Could both be right?' },
  { eq: 'τ = 5600/(ln 2) ≈ 8079', unit: 'years' },
  { text: 'Yes. The mean lifetime is the time constant in this decay model. After that long the surviving fraction is about 37 %. After two half-lives it is 25 %. The 5,600 years here is the historical figure used in the speech.' },
  { drill: { id: 'drill', title: 'Read it, then write it down', make: relaxationDrill } }
] }

const test = { id: 'test', title: 'Test the answer', parts: [
  { text: 'You made this formula yourself, so be suspicious of it. Three tests catch most slips, and none of them needs your derivation.' },
  { text: '**Units.** The exponent $t/τ$ is a time divided by a time, so it is a pure number, as an exponent must be. And $gτ$ is m/s² times s, which is a speed.' },
  { text: '**Limits.** At $t = 0$ the exponential is 1 and $v = 0$, as it should be. For large $t$ the exponential vanishes and $v → v_t$, which you found before you solved anything. Now make the brake very weak. When $bt/m$ is small, $e^(−bt/m) ≈ 1 − bt/m$.',
    gloss: 'The approximation is the first two terms of the Taylor series for an exponential.' },
  { eq: 'v ≈ (mg/b)(bt/m) = gt' },
  { text: 'That is free fall, which is right for a brake that hardly pulls.' },
  { text: '**Substitution.** Work out each side of $dv/dt = 9.8 − 5v$ from the formula, separately.' },
  { derive: { title: 'Do the two sides agree?', lines: [
    ['dv/dt = 1.96 · 5e^(−5t) = 9.8e^(−5t)', 'The left-hand side, by differentiating.'],
    ['9.8 − 5v = 9.8 − 9.8(1 − e^(−5t)) = 9.8e^(−5t)', 'The right-hand side, by putting in the formula.']
  ] } },
  { text: 'They agree at every $t$, which is what it means to solve the equation. The hand steps make a fourth test. At 0.2 s they gave 1.34 m/s, and the formula gives 1.24 m/s. The steps came out a little high because each one held on to an acceleration that was already falling.' },
  { check: { id: 'which-test', kind: 'choice', prompt: 'A classmate writes $v = v_t(1 − e^(−bt))$ for the same ride. Which test shows straight away that it is wrong?', correct: 2,
    options: [
      ['The value at $t = 0$', 'It gives $v = 0$ there, as it should. The slip hides.'],
      ['The value after a long time', 'The exponential still vanishes, so $v → v_t$. The slip hides here too.'],
      ['The units of the exponent', 'The unit of $bt$ is (kg/s) × s = kg, and an exponent cannot have a unit. The curve starts in the right place, ends in the right place, and is wrong everywhere between.']
    ] } }
] }

const worked = { id: 'examples', title: 'Three worked examples', parts: [
  { text: 'The first is worked in full. In the second, decide on each step before you uncover it. In the third, you do some of the steps yourself.' },
  { example: { id: 'settle', tag: 'Worked in full', title: 'How much of the wall does the settling use?',
    question: 'You let go from rest. How far do you fall before the gap is down to 5 %? How long does the whole 12 m take? How hard is the landing?',
    steps: [
      { title: 'Decide what you need', parts: [{ text: 'The gap is down to 5 % at $t = 3τ = 0.6$ s. Distance is the integral of speed, so integrate $v(t)$. Measure $y$ downward from the top, so that $y(0) = 0$.' }] },
      { title: 'Set up the integral', parts: [{ eq: 'y(t) = ∫_0^t v_t(1 − e^(−s/τ)) ds' }] },
      { title: 'Integrate term by term', parts: [
        { text: 'The 1 gives $t$. The exponential gives $−τe^(−s/τ)$, taken between 0 and $t$, which is $τ(1 − e^(−t/τ))$.' },
        { eq: 'y(t) = v_t[t − τ(1 − e^(−t/τ))]' }] },
      { title: 'Put in the numbers last', parts: [{ eq: 'y(0.6) = 1.96[0.6 − 0.2(1 − e^(−3))] = 1.96 × 0.410 = 0.80', unit: 'm' }] },
      { title: 'Answer the question', parts: [{ text: 'The settling uses 0.80 m, about 7 % of the wall. After that you fall at very nearly 1.96 m/s. Once the exponential is negligible, $y ≈ v_t(t − τ)$, so 12 m takes $12/1.96 + 0.2 = 6.3$ s.' }] },
      { title: 'Ask whether it is sensible', parts: [{ text: 'Units: a speed times a time is a distance. Size: 0.6 s at the full 1.96 m/s would cover 1.18 m, and you started from rest, so 0.80 m is about right. As for the landing, 1.96 m/s is the speed you get by stepping off a ledge of height $v²/(2g) = 0.20$ m. That is about one stair.' }] }
    ],
    remark: 'Imagine a second climber moving at $v_t$ from the start. Their lead grows towards $v_t τ = 0.392$ m. At 1.96 m/s that takes just one time constant to cover. Look for the missing distance above your curve.' } },
  { figure: 'mpBrakeRide', play: { key: 't', label: 'Play it in real time' } },
  { example: { id: 'slack', tag: 'Decide, then uncover', title: 'One metre of slack', uncover: true,
    question: 'This time the line is slack. You drop freely for 1.0 m before it goes tight and the brake begins to turn. Assume a stiff line and a drum light enough to spin up without an appreciable jolt. Find your speed from then on, the time until you are within 5 % of terminal speed, and the hardest pull the brake gives.',
    steps: [
      { ask: 'What has changed since the first ride, and what has not?', title: 'Sort out what is new', parts: [
        { text: 'Once the line is tight, the forces are the same as before. So the equation is the same, with $v_t = 1.96$ m/s and $τ = 0.2$ s. Only the starting speed is new. Start the clock when the line goes tight.' }] },
      { ask: 'How fast are you moving when the line goes tight?', title: 'Find the starting speed', parts: [
        { text: 'Until then you are in free fall from rest.' }, { eq: 'v₀ = √(2gh) = √(2 × 9.8 × 1.0) = 4.43', unit: 'm/s' }] },
      { ask: 'Will your speed now rise or fall? Write down $v(t)$.', title: 'Write down the solution', parts: [
        { text: 'You are above the terminal speed, so the gap is positive and your speed falls.' }, { eq: 'v = 1.96 + (4.43 − 1.96)e^(−5t) = 1.96 + 2.47e^(−5t)' }] },
      { ask: 'When is the gap down to 5 % of 1.96 m/s?', title: 'Solve for the time', parts: [
        { text: 'Within 5 % means that the gap is $0.05 × 1.96 = 0.098$ m/s.' }, { eq: 't = 0.2 ln(2.47/0.098) = 0.65', unit: 's' },
        { text: 'This is a little more than $3τ$, because the starting gap was larger than $v_t$.' }] },
      { ask: 'When does the brake pull hardest, and how hard?', title: 'Find the hardest pull', parts: [
        { text: 'The pull is $bv$, so it is greatest when you are fastest, which is at the very start.' }, { eq: 'F = 350 × 4.43 = 1550', unit: 'N' }, { text: 'That is 2.3 times your weight.' }] },
      { ask: 'How can you check this without redoing the algebra?', title: 'Check it against the forces', parts: [
        { text: 'At the start the net force is $686 − 1550 = −864$ N. It points up, so you slow down, which agrees with the solution. On the ride without slack, the pull never exceeds your weight. One metre of slack more than doubles it.' },
        { art: 'slack', caption: 'The same brake and the same terminal speed, reached from two sides.' }] }
    ] } },
  { example: { id: 'coast', tag: 'Finish it yourself', title: 'A cyclist stops pedalling',
    question: 'A cyclist in a loose jacket stops pedalling on a level road at 10 m/s. At this speed air drag does most of the slowing, and it grows with the square of the speed: $dv/dt = −kv²$, with $k = 0.005$ per metre. How long does the speed take to halve? How long does it take to halve again?',
    steps: [
      { title: 'Read it first', parts: [{ text: 'The rate is zero only at $v = 0$, and it is negative for every positive speed. So the cyclist slows down toward rest. But the right-hand side contains $v²$, so the equation is not linear and the formula from this lesson does not apply. The method still does, because the equation is separable.' }] },
      { title: 'Separate', parts: [
        { check: { id: 'coast-separate', kind: 'choice', prompt: 'Which line has every $v$ on one side and every $t$ on the other?', correct: 0, options: [
          ['$dv/v² = −k dt$', 'Dividing by $v²$ needs $v ≠ 0$, and the cyclist is moving.'],
          ['$dv/v = −kv dt$', 'There is still a $v$ on the right. Divide by $v$ once more.'],
          ['$v² dv = −k dt$', 'This multiplies the left-hand side by $v²$. It has to be divided.']] } }] },
      { title: 'Integrate from the start', parts: [
        { check: { id: 'coast-integrate', kind: 'choice', prompt: 'What is $∫_(v₀)^v dw/w²$ ?', correct: 2, options: [
          ['$ln(v²/v₀²)$', 'Only $1/w$ integrates to a logarithm. This is $w$ to the power $−2$, so use the power rule.'],
          ['$1/v − 1/v₀$', 'Check by differentiating. The derivative of $1/w$ is $−1/w²$, so a sign is missing.'],
          ['$1/v₀ − 1/v$', 'The antiderivative of $1/w²$ is $−1/w$. The upper limit gives $−1/v$ and the lower limit gives $+1/v₀$.']] } },
        { after: 'coast-integrate', parts: [{ text: 'Set that equal to $−kt$ and solve for $v$.' }, { eq: '1/v = 1/v₀ + kt' }, { eq: 'v = v₀/(1 + kv₀t) = 10/(1 + 0.05t)' }] }] },
      { title: 'Halve the speed', parts: [
        { check: { id: 'coast-first', kind: 'number', prompt: 'How long does the speed take to fall from 10 m/s to 5 m/s?', answer: 20, tol: 0.05, unit: 's',
          right: '$10/(1 + 0.05t) = 5$ needs $0.05t = 1$, so $t = 20$ s.',
          wrong: [[Math.log(2) / 0.05, 'That is the halving time of an exponential with rate 0.05. This decay is not exponential. Use the formula you have just found.', 0.1]],
          hint: 'Set $10/(1 + 0.05t)$ equal to 5 and solve for $t$.' } }] },
      { title: 'Halve it again', parts: [
        { check: { id: 'coast-second', kind: 'number', prompt: 'How many **more** seconds does it take to fall from 5 m/s to 2.5 m/s?', answer: 40, tol: 0.05, unit: 's',
          right: 'The clock reads 60 s at 2.5 m/s, and it read 20 s at 5 m/s.',
          wrong: [
            [20, 'Equal fractions in equal times is the pattern of an exponential. Put 2.5 into this formula and see.'],
            [60, 'That is the reading on the clock. How long is it since the clock read 20 s?']
          ],
          hint: 'Find the time at which $10/(1 + 0.05t) = 2.5$, and then subtract 20 s.' } },
        { after: 'coast-second', parts: [
          { art: 'halving' },
          { text: 'Each halving takes twice as long as the one before. In an exponential decay, every halving takes the same time. If you are given data and no equation, this is how to tell the two apart.' }] }] },
      { title: 'Ask where the model stops working', parts: [{ text: 'According to this formula the cyclist never stops. A real one does. At walking pace the air hardly pulls, and rolling resistance, which the model leaves out, takes over. Every model has a range.' }] }
    ] } }
] }

// History adapted from the project's R7-13, “The clouds that ought to have fallen”.
// Keep the historical predictions separate from the new SI example and its idealisations.
const clouds = { id: 'clouds', title: 'Why do clouds stay up?', parts: [
  { beside: 'gallery', parts: [
    { text: 'The climber met a pull proportional to speed. The cyclist met one proportional to speed squared. If you had only a clock and a tall building, how would you find out which law to use?' },
    { text: 'On 27 April 1719, the tall building was St Paul’s Cathedral in London. John Theophilus Desaguliers had a problem to solve before anyone could start timing the fall. How do you make a round balloon out of a pig’s bladder?' },
    { text: 'He used a hinged wooden box with a spherical hollow inside. He wetted the bladder, closed the box around it and blew it up against the wood. Open the box and out came a sphere. To time the falls from a gallery, the experimenters used a pendulum and a stopwatch.' },
    { text: 'They also timed balls of lead, glass and pasteboard. In July they went higher, to the lantern, 272 feet above the floor. They let a lead ball go alongside each bladder. The people on the floor could start counting when the lead hit. Why was that clever?' },
    { text: 'It is hard to see the instant of release high overhead. The two arrivals happen right in front of you. The lead took about 4¼ seconds. On the first trial the bladder came in 14¾ seconds later. Add the two and you have **19 seconds** for the same fall. The air made an enormous difference. But could the timing distinguish two closely competing predictions?' },
    { text: 'Newton recorded a snag. Some bladders fluttered from side to side. He reckoned that could add half a second or even a whole second. If two predictions are closer than that, a more precise clock alone will not settle the question.' },
    { text: 'Newton had considered both resistance laws in the Principia, and even a mixture of the two. You can solve an equation perfectly and still have picked the wrong one. More than a century later, the two laws gave startlingly different answers to a question about the sky.' }
  ] },
  { ask: 'A cloud is full of drops of water. Why hasn’t it fallen past you already?' },
  { text: 'In 1851 George Gabriel Stokes published a paper about pendulums. Tucked inside it was a calculation about clouds. Stokes had worked out how much resistance a slowly moving sphere meets. He could use what pendulums had told him about the friction of air to put a number on the speed of a falling drop.',
    gloss: 'The gallery and the cloud pose the same experimental question. What can you change that makes two plausible laws give very different predictions?' },
  { text: 'Try his idea. **Make the drop ten times narrower.** Its weight falls by a factor of a thousand because its volume does. Stokes found that, at the same low speed, the drag falls by a factor of only ten. So how much slower must the little drop go for the forces to balance again?' },
  { check: { id: 'cloud-scale', kind: 'choice', prompt: 'Both drops are falling steadily through still air. How does the smaller drop’s terminal speed compare?', correct: 1, options: [
    ['One tenth as fast', 'At a tenth of the radius and a tenth of the speed, the drag would be a hundredth as large. The weight is only a thousandth. Which force would win?'],
    ['One hundredth as fast', 'Shrinking the radius gives one factor of ten in the drag. Reducing the speed supplies the other factor of a hundred. Together they match the thousandfold reduction in weight.'],
    ['One thousandth as fast', 'That would work if the drag coefficient stayed fixed. On the wall you could change the mass and keep the drum. Here, shrinking the drop changes its brake too.']
  ] } },
  { aside: { title: 'Open Stokes’s calculation in the units he used', parts: [
    { text: 'These were predictions for two sizes, made with the air properties Stokes assumed. The rival theory in his comparison took drag proportional to area times speed squared.' },
    { table: { caption: 'Terminal speeds in inches per second', columns: ['Diameter (inches)', 'Stokes', 'Rival theory'],
      rows: [['0.001', '1.593', '32.07'], ['0.0001', '0.01593', '10.14']] } },
    { text: 'Read down each column. Stokes’s speed falls by a factor of 100. The rival speed falls by barely more than three. At the smaller size the theories disagree by a factor of about 640. That is a good reason to go looking for small drops.' }
  ] } },
  { example: { id: 'cloud', tag: 'Worked investigation · Stokes’s law', title: 'A race down the climbing wall',
    question: 'Release a spherical water drop from rest in still air beside the climber. Its radius is 9 µm, nine millionths of a metre. Which reaches 95 % of its own terminal speed first? How far has the winner fallen by the time the climber lands?',
    steps: [
      { title: 'Find the new brake', parts: [
        { text: 'Use $a$ for the radius. For a sphere moving slowly, Stokes’s law gives $b = 6πηa$. The Greek letter $η$ (eta) measures the viscosity of the air. Take $η = 1.8 × 10^(−5)$ kg/(m s) at 20 °C, and water density $ρ = 1000$ kg/m³. Ignore buoyancy, evaporation and any change of shape.' },
        { eq: 'm = (4πa³/3)ρ' },
        { text: 'Check the units before putting in the radius. Multiplying viscosity by length gives kg/s, just what we need for $b$.' }
      ] },
      { title: 'Keep the old clock', parts: [
        { text: 'Down is still positive. The drop obeys $m dv/dt = mg − bv$ with $v(0) = 0$. We have solved this problem already. See what cancels before reaching for a calculator.' },
        { eq: 'τ = m/b = (4πa³ρ/3)/(6πηa) = (2ρa²)/(9η)' },
        { eq: 'τ = (2 × 1000 × (9 × 10^(−6))²)/(9 × 1.8 × 10^(−5)) = 0.001', unit: 's' },
        { text: 'The drop takes about 3 milliseconds to close 95 % of the gap. You take 600 milliseconds. The drop wins by a factor of 200.' }
      ] },
      { title: 'Ask what it won', parts: [
        { eq: 'v_t = gτ = 9.8 × 0.001 = 0.0098', unit: 'm/s' },
        { text: 'Its terminal speed is only 9.8 millimetres per second. In the first instant you both accelerate at $g$. The drop runs out of speed to gain almost immediately.' },
        { eq: 'y(6.32) ≈ 0.0098(6.32 − 0.001) ≈ 0.062', unit: 'm' },
        { text: 'You are on the mat. The drop is six centimetres below the starting line. Even at full speed it needs about $12/0.0098$ seconds, a little over 20 minutes, to cover the wall.' }
      ] }
    ],
    remark: 'We dropped a single sphere in still air. This explains how slowly water can fall relative to the air. It cannot tell you where a whole cloud will be in twenty minutes.' } },
  { figure: 'mpCloud' },
  { ask: 'What if the air itself rises by one centimetre each second?' },
  { text: 'Our drop slips down through the air at 9.8 mm/s. The air rises past the ground at 10 mm/s. From the ground you see the drop **rise at 0.2 mm/s**. Even this gentle updraft can keep the drop aloft. In still air it would drift down.' },
  { aside: { title: 'Why doesn’t that breeze hold up rain?', parts: [
    { text: 'At low speeds the viscous force grows in proportion to speed. Compare the sizes of two possible terms, $bv$ and $cv²$. Their ratio $cv²/(bv) = cv/b$ grows with speed. When it is tiny, dropping the quadratic term makes little difference. When it approaches one, both matter. At the speed Stokes predicted for a drop 0.001 inch across, he estimated that the rival quadratic resistance amounted to less than 1/400 of the weight.' },
    { text: 'Now try a drop of radius 1 mm. Extending the small-drop formula gives $0.0098(1000/9)² ≈ 121$ m/s. That huge result is a warning. For a larger, faster drop the air’s inertia matters and the small, slow sphere assumption fails. A quadratic term can become important. There is no single speed where every object switches laws.' },
    { text: 'We can still answer the question at the speed of the breeze. At 10 mm/s the large drop would need vastly more supporting force than the tiny one. Its weight grew as the cube of the radius. Even a drag proportional to area at a fixed speed grows only as the square. The rain falls through the updraft.' }
  ] } },
  { text: 'Now work backwards. In a still chamber, two drops of the same liquid pass through the same pair of timing marks. Both have settled to steady speeds. One takes 8 s, the other 18 s.' },
  { check: { id: 'cloud-inverse', kind: 'number', prompt: 'The slower drop has radius 4 µm. What is the radius of the faster one?', unit: 'µm', answer: 6, tol: 0.01,
    right: 'For the same distance the speed ratio is $18/8 = 2.25$. Since $v_t$ varies as $a²$, the radius ratio is $√(2.25) = 1.5$. The faster drop has radius $4 × 1.5 = 6$ µm. Check by running it forwards. In 8 s it covers the same distance as the smaller one in $8 × 2.25 = 18$ s.',
    wrong: [[9, 'That makes the radii proportional to the speeds. Which power of the radius survived in $m/b$?'],
      [8 / 3, 'The faster drop must be larger. For a fixed distance, less time means more speed. Which time belongs on top?', 0.01],
      [1.5, 'That is the ratio of the radii. The question asks for a radius in micrometres.'],
      [12, 'That is how far across the larger sphere is. The radius goes only from its centre to its surface.']],
    hint: 'Call the distance between the marks $L$. Divide $L/8$ by $L/18$. How do you turn that speed ratio into a radius ratio?' } },
  { after: 'cloud-inverse', parts: [
    { ask: 'Have those two times just proved Stokes’s law?' },
    { text: 'There is a trap here. You used the law to infer the second radius. Of course that radius gives the right time when you put it back. How could you turn the cathedral experiment into a fair test?' },
    { aside: { title: 'Design your test first, then compare it with this one', parts: [
      { text: 'Measure both radii independently, say with a microscope. Suppose they really are 4 µm and 6 µm. Use the 18 s fall to set the scale of each model. Then put the 8 s reading aside until both predictions are on paper.' },
      { text: 'Stokes gives $v_t$ proportional to $a²$. For the rival law, suppose the drag is $Ca²v²$ with the same $C$ for both drops. Weight grows as $a³$, so balance requires $v_t²$ proportional to $a$, or $v_t$ proportional to $√a$.' },
      { text: 'The distance is fixed. Divide 18 s by the factor by which the speed increases.' },
      { eq: '18/(6/4)² = 8', unit: 's' },
      { eq: '18/√(6/4) ≈ 14.7', unit: 's' },
      { art: 'timing', caption: 'Both models fit the first drop by construction. Only the prediction for the second drop puts either law at risk.' },
      { text: 'Now uncover the 8 s reading. It favours the first law at these sizes. A single pair of times cannot tell you how a much larger drop will fall. Before trusting the comparison, check that each drop takes the same time over the next equal distance. Otherwise you may still be timing the start.' }
    ] } }
  ] },
  { ask: 'Could you count electric charges with a stopwatch?' },
  { beside: 'oil', parts: [
    { text: 'For the cloud we changed the size of the drop on purpose. Robert Millikan needed a drop that would stay the same size. If it evaporated as he watched, how would he know whether it moved differently because it weighed less or because its electric charge had changed?' },
    { text: 'In his Nobel lecture Millikan described spraying oil from an atomizer. A tiny drop drifted through a pinhole in the upper of two metal plates. He could switch the electric field between the plates on and off. To change the charge on the drop he could let it catch ions from the air.' },
    { text: 'One of the most revealing readings on his stopwatch was a time that **didn’t change**. Once the drop had lost all its charge, it took just as long to fall with the field on as with it off, as closely as he could measure. Give it a single unit of charge of the right sign and the same field could send it back up.' }
  ] },
  { aside: { title: 'Try Millikan’s oil-drop experiment with his four mean rise times', parts: [
    { text: 'Follow one drop between marks 13.03 mm apart. With the field off, the fall took an average of 120.35 s. For four different charges Millikan reported four mean rise times with the field on. The two longest were 67.73 s and 26.40 s. If the second charge was twice the first, why didn’t the time halve?' },
    { figure: 'mpOilDrop' },
    { text: 'Imagine adjusting the field until the drop hangs motionless. The rise speed would be zero, yet the field would be holding up the drop. Measuring from rest would miss the entire effect.' },
    { text: 'Keep down positive, as on the climbing wall. Pair the fall with the slowest rise. Divide the distance by each time and give the rise a minus sign.' },
    { eq: 'v_off = 13.03/120.35', unit: 'mm/s' },
    { eq: 'v_on = −13.03/67.73', unit: 'mm/s' },
    { text: 'Measure from the downward velocity to the upward one. The arrow crosses zero, so its length is the **sum** of the two speeds.' },
    { eq: 'v_off − v_on ≈ 0.3006', unit: 'mm/s' },
    { text: 'Try the 26.40 s rise. You get 0.6018 mm/s, almost exactly twice the first change. The field has to overcome the same downward drift each time. That is why doubling its effect more than doubles the rise speed.' },
    { text: 'How does this get us from a stopwatch to a force? Use our cloud model again, with linear drag $−bv$ and buoyancy neglected. Let $W$ be the drop’s weight and $F$ the size of the upward electric force. At each terminal velocity $dv/dt = 0$. Write the force balance twice.' },
    { derive: { title: 'One drop, two equilibria', lines: [
      ['0 = W − bv_off', 'With the field off, drag holds the weight in balance.'],
      ['0 = W − F − bv_on', 'With the field on, the drop rises. Now $v_on < 0$, so $−bv_on > 0$. Drag points down.'],
      ['F = b(v_off − v_on)', 'Subtract. The same weight appears in both lines, so it cancels.']
    ] } },
    { text: 'Divide one electric force by another and $b$ cancels too. Now you can see why Millikan cared about evaporation. If the drop shrank between trips, both $W$ and $b$ could change.' },
    { text: 'The four forces come out in the ratios **1.00, 2.00, 2.99, 4.00**. Millikan used the force in a fixed field as his measure of charge. Those nearly whole steps were his evidence that charge comes in units.' },
    { check: { id: 'oil-scale', label: 'Oil drop · Test the ruler', kind: 'choice', prompt: 'Suppose the distance marked on the ruler was 5 % too large for every trip. Which conclusion survives?', correct: 1, options: [
      ['All the speeds are still right', 'Each speed uses the marked distance divided by the time. What happens to that numerator?'],
      ['The ratios of electric forces stay the same', 'Each speed is 1.05 times the true value. The differences scale by 1.05 too. In the ratio of two differences the common factor cancels.'],
      ['Only the first force is wrong', 'The same ruler was used on every trip. Which rise escaped the error?']
    ] } },
    { text: 'Measuring the size of one unit was a separate problem. For drops this small Millikan had to investigate how to correct Stokes’s law. The ratios let us see the pattern before we know the correction.' }
  ] } },
  { aside: { title: 'The experiments, the paper and the model', parts: [
    { small: 'For the gallery experiment, see Charles Leedham-Green, “Desaguliers, Hogs’ bladders, and St Paul’s cathedral” (2021), on the experiments in Book II of Newton’s Principia.' },
    { small: 'The July timings and the warning about flutter come from Isaac Newton, Principia, Book II, Section VII, Experiment 14. The 19 seconds come from the observers on the floor.' },
    { small: 'For the original cloud calculation, see G. G. Stokes, On the Effect of the Internal Friction of Fluids on the Motion of Pendulums (1851), §43, following equation (127). The table gives his predictions. The wall race uses our own sizes and numbers.' },
    { small: 'Robert A. Millikan, “The electron and the light-quant from the experimental point of view”, Nobel lecture, 23 May 1924, pp. 56–59. The distance and mean times come from Table 1 on p. 57. The arrows and ratios are our calculations from those rounded means.' }
  ] } }
] }

const slip = { id: 'slip', title: 'Find the slip', parts: [
  { text: 'A student solves $dx/dt = 6 − 2x$ with $x(0) = 0$. One line is wrong, and every line after it inherits the mistake.' },
  { derive: { title: 'The student’s work', numbered: true, lines: [['dx/(6 − 2x) = dt'], ['ln|6 − 2x| = t + c'], ['6 − 2x = 6e^t'], ['x = 3 − 3e^t']] } },
  { check: { id: 'slip-line', kind: 'choice', prompt: 'Which line is the first wrong one?', correct: 1, options: [
    ['Line 1', 'This is fine. Every $x$ is on the left and every $t$ is on the right.'],
    ['Line 2', 'Differentiate $ln|6 − 2x|$ and the chain rule gives $−2/(6 − 2x)$. The left-hand side should be $−½ ln|6 − 2x|$.'],
    ['Line 3', 'This follows correctly from line 2, with the constant chosen to give $x(0) = 0$. The mistake came earlier.'],
    ['Line 4', 'This follows correctly from line 3. The mistake came earlier.']] } },
  { check: { id: 'slip-read', kind: 'choice', prompt: 'How could the student have known that line 4 was wrong without checking the algebra?', correct: 0, options: [
    ['Every solution of this equation settles at 3, and this one runs away', 'The rate $6 − 2x$ is zero at 3, positive below it and negative above it. A formula that heads for minus infinity cannot be right.'],
    ['Its value at $t = 0$ is wrong', 'At $t = 0$ it gives $3 − 3 = 0$, which is the right starting value. The slip survives this test.'],
    ['It contains an exponential', 'The right answer contains one too. The trouble is the sign of its exponent.']] } },
  { check: { id: 'slip-fix', kind: 'number', prompt: 'Correct the solution. What is $x$ at $t = 0.5$?', answer: 3 * (1 - Math.exp(-1)), tol: 0.006,
    right: '$x = 3(1 − e^(−2t))$, and at $t = 0.5$ that is $3(1 − 0.368) = 1.90$.',
    wrong: [
      [3 * (1 - Math.exp(-0.5)), 'The exponent is $−2t$, which is $−1$ at $t = 0.5$.', 0.006],
      [3 - 3 * Math.exp(0.5), 'This still has the growing exponential of line 4.', 0.01],
      [3 * Math.exp(-1), 'That is the gap that is left. Subtract it from 3.', 0.006]
    ],
    hint: 'The equilibrium is 3, $τ = 1/2$ and the start is 0. Write the solution straight down.' } }
] }

const moving = { id: 'moving', title: 'When the target moves', parts: [
  { beside: 'balloon', parts: [
    { text: 'Until now the target has stood still. Your weight does not change, so neither does the speed you are heading for. Often the target is moving too.' },
    { text: 'A weather balloon climbs at a steady 5 m/s with a thermometer hanging below it. On this day the air is 6.0 °C colder for every kilometre of height. The thermometer closes its gap with a time constant of 20 s.' },
    { ask: 'How wrong is the reading on the way up?' },
    { text: 'In one second the balloon climbs 5 m, and the air there is 0.030 °C colder. So the thermometer is chasing a temperature $A(t)$ that falls at the steady rate $r = 0.030$ °C per second.' },
    { eq: 'dT/dt = (A(t) − T)/τ' }
  ] },
  { text: 'Read it before you solve it. At launch the thermometer agrees with the air, so the gap is zero and the reading is not changing. But the air is already getting colder, and a gap opens. The wider the gap, the faster the reading falls. The gap goes on widening until the reading falls exactly as fast as the air does.' },
  { check: { id: 'lag-size', kind: 'number', prompt: 'The reading and the air now both fall at 0.030 °C per second. How large is the gap between them?', answer: 0.6, tol: 0.003, unit: '°C',
    right: 'The rate is the gap divided by $τ$. A rate of $r$ needs a gap of $rτ = 0.030 × 20 = 0.60$ °C. The reading is 0.60 °C too warm for the rest of the climb, and waiting does not help.',
    wrong: [
      [0.0015, 'You divided the rate by the time constant. The rate is the gap divided by $τ$, so the gap is the rate **times** $τ$.', 0.0002],
      [0, 'With no gap the reading would stop falling, and the air would move away from it again.'],
      [0.03, 'That is how far the air cools in one second. The thermometer needs 20 s to respond.']
    ],
    hint: 'Set gap$/τ$ equal to 0.030 °C per second.' } },
  { check: { id: 'lag-delay', kind: 'choice', prompt: 'Once it has settled, the reading falls along a straight line beside the air temperature. Which temperature does the thermometer show at each moment?', correct: 2, options: [
    ['The average of the air temperatures since launch', 'An average over the whole climb would fall further and further behind. This gap stays the same.'],
    ['The temperature of the air 20 m below', 'The delay is 20 s, not 20 m. In 20 s the balloon climbs 100 m.'],
    ['The temperature of the air 20 s ago', 'The air cools by 0.60 °C in 20 s, so a gap of 0.60 °C is a delay of 20 s. That is one time constant, whatever the speed of the balloon.']] } },
  { figure: 'mpMovingTarget' },
  { text: 'Did you find what the turning points have in common? The rate is the gap divided by $τ$, so the reading can turn round only where the gap is zero. **Every peak and every dip of the reading lies on the curve of the target.** This applies at a smooth interior turning point. A crossing of the curves tells you to check whether the slope actually changes sign.',
    gloss: 'A slow instrument flattens a fast swing and reports it late. If you want to see the swing, choose an instrument whose time constant is much shorter than one swing.' },
  { text: 'Now find the whole curve for the balloon. You cannot separate the variables, because $A(t) − T$ is a difference and not a product. But you can do what worked before, and follow the gap. This time the target moves as well, and its rate has to be counted.' },
  { derive: { title: 'The gap has a target of its own', key: 3, lines: [
    ['u = T − A', 'How much too warm the reading is.'],
    ['du/dt = dT/dt − dA/dt', 'Both of them change now.'],
    ['du/dt = −u/τ + r', 'The reading obeys its equation, and the air changes at the rate $−r$.'],
    ['du/dt = (rτ − u)/τ', 'Take out $1/τ$. This is the equation you have already solved. Its target is $rτ$, and it stands still.']
  ] } },
  { text: 'The gap starts at zero, so you can write down the rest.' },
  { eq: 'u(t) = rτ(1 − e^(−t/τ))' },
  { check: { id: 'lag-at', kind: 'number', prompt: 'How much too warm is the reading 30 s after launch?', answer: 0.6 * (1 - Math.exp(-1.5)), tol: 0.006, unit: '°C',
    right: '$0.60(1 − e^(−1.5)) = 0.60 × 0.777 = 0.47$ °C. This is the climber’s curve again, with the same exponent as at 0.3 s on the wall.',
    wrong: [
      [0.6 * Math.exp(-1.5), 'That is how far the gap still has to grow. Subtract it from 0.60 °C.', 0.006],
      [0.6, 'That is the settled value. At 30 s it is not there yet.'],
      [0.9, 'That is how far the air has cooled in 30 s. The thermometer has followed part of the way.']
    ],
    hint: 'Put $t = 30$ and $τ = 20$ into $rτ(1 − e^(−t/τ))$, with $rτ = 0.60$ °C.' } },
  { text: 'Should you move every reading back by 20 s? Try the one at 30 s. The gap is only 0.47 °C, worth about 15.5 s of cooling. At launch it was zero. **One time constant is the eventual delay for a steady drift.** Use that shortcut only once the opening transient is small enough for your purpose. With swinging air a single time shift cannot restore the missing height of the peaks.' },
  { aside: { title: 'Where have you met this delay before?', parts: [
    { text: 'In the first worked example, the distance you had fallen approached the line $y = v_t(t − τ)$. You gradually slipped one time constant behind a climber who moved at $v_t$ from the start. Put the **exact** distance $y = v_t[t − τ(1 − e^(−t/τ))]$ into the right-hand side below and you get $v_t(1 − e^(−t/τ))$, which is your speed.' },
    { eq: 'dy/dt = (v_t t − y)/τ' },
    { text: 'Your distance chases the moving target $v_t t$, with the same time constant as your speed.' }
  ] } },
  { ask: 'Can two thermometers disagree even when the air around them is the same?' },
  { text: 'Two probes start at 15 °C in air at 15 °C. Each meets a ten-second gust of 9 °C air, then returns to 15 °C air. One gust starts at 5 s, the other at 35 s. Both probes have a time constant of 15 s.' },
  { check: { id: 'gust-order', label: 'Two gusts', kind: 'choice', prompt: 'At 60 s, which probe reads colder?', correct: 2, options: [
    ['The one that met the gust early', 'During the gust the probe cools. Once the gust ends, which way does the gap drive it?'],
    ['They agree because the average air temperatures agree', 'That would fit a recorder that adds up every second with equal weight. Does the probe keep all of an earlier change?'],
    ['The one that met the gust late', 'Both cool by the same amount. The later probe has only 15 s to recover, while the earlier one has 45 s.']
  ] } },
  { figure: 'mpProbeMemory' },
  { aside: { title: 'How can an area tell us what the probe remembers?', parts: [
    { text: 'The probe starts at 15 °C and the warm air is also at 15 °C. Only the gust pulls the reading away from 15 °C. Its temperature is 6 °C lower, so a 10 % share would lower the reading by 0.6 °C. How do we find the actual share?' },
    { text: 'Start with the late gust and $τ = 15$ s. At 35 s the probe still reads 15 °C. For the next 10 s it closes a fraction $1 − e^(−10/15)$ of the 6 °C gap. Once the gust ends, the cold trace itself decays. By 60 s only $e^(−15/15)$ of that trace survives.' },
    { eq: 'T(60) = 15 − 6(1 − e^(−10/15))e^(−15/15) ≈ 13.93', unit: '°C' },
    { text: 'Move the gust 30 s earlier. The same cooling now has two extra time constants to fade. Its effect shrinks by a factor $e^(−2)$, leaving a reading of 14.85 °C. Both histories have the same average air temperature, 14 °C. Neither probe reads that value.' },
    { text: 'Now imagine a very short gust lasting $Δs$, starting at time $s$. The fraction picked up during it is about $Δs/τ$. To find what survives at time $t$, multiply by the decay since then. As we narrow the interval, the weight per second approaches the height of the lower curve.' },
    { eq: 'w(s) = e^(−(t − s)/τ)/τ' },
    { text: 'Here $t$ is when you look at the dial. Read $s$ along the bottom axis. Height times a short width gives a fraction, since seconds cancel. Add the strips over the gust and you have its weight. Over the whole history the area is $1 − e^(−t/τ)$. The missing $e^(−t/τ)$ belongs to the starting reading. Try **At launch** to see why it must be there.' }
  ] } },
  { text: 'For a more complicated target we can use an **integrating factor**. It turns two terms into the derivative of one product.',
    gloss: 'In 1739–40 Alexis Clairaut showed that a factor like this exists for every first-order linear equation. Euler was working on the same question. The useful surprise is that you can find the factor before you know the solution.', link: [math('de-integrating-factor'), 'It has a lesson of its own.'] }
] }

const problems = { id: 'problems', title: 'Problems', parts: [
  { text: 'These take longer. Work on paper, and type in a number when you have one. The hints open one at a time, and the full solution opens once you have tried every part.' },
  { ask: 'Core problems · Find the time, the target or the distance' },
  { problem: { id: 'delay', title: 'A delay circuit', art: 'circuit',
    story: 'A 9.0 V battery charges a 100 µF capacitor through a 22 kΩ resistor. The capacitor starts empty. When the voltage $V$ across it reaches 6.0 V, an alarm sounds. The battery voltage is shared between the resistor and the capacitor, $V_b = RI + V$, and the current that fills the capacitor is $I = C dV/dt$.',
    parts: [
      { id: 'delay-eq', kind: 'choice', prompt: 'Which equation does $V$ obey?', correct: 1, options: [
        ['$RC dV/dt = V_b + V$', 'Check the sign: $RI = V_b − V$. As the capacitor fills, the current has to fall.'],
        ['$RC dV/dt = V_b − V$', 'It settles where the rate is zero, at $V = V_b$, and its time constant is $RC$.'],
        ['$(R/C) dV/dt = V_b − V$', 'Put $I = C dV/dt$ into $RI$. The product is $RC$.']] },
      { id: 'delay-time', kind: 'number', prompt: 'How long after switching on does the alarm sound?', answer: 2.2 * Math.log(3), tol: 0.02, unit: 's',
        right: 'One third of the gap is left, so $t = 2.2 ln 3 = 2.42$ s.',
        wrong: [
          [-2.2 * Math.log(2 / 3), 'You took the logarithm of 6/9, the fraction that has closed. What fraction of the gap is left?', 0.02],
          [2.2 * 6 / 9, 'That assumes the voltage rises at a steady rate. The current falls as the capacitor fills.', 0.02],
          [2.2, 'That is the time constant, when 63 % of the gap has closed. Six volts out of nine is 67 %.', 0.005],
          [2200 * Math.log(3), 'Ohms times farads gives seconds. Kilohms times microfarads gives milliseconds.', 20]
        ],
        hint: 'Find $τ = RC$ in seconds. Then ask what fraction of the 9 V gap is left when $V$ is 6 V.' },
      { id: 'delay-design', kind: 'number', prompt: 'You want a delay of 5.0 s with the same capacitor and battery. What resistance do you need?', answer: 5 / (1e-4 * Math.log(3)) / 1000, tol: 0.4, unit: 'kΩ',
        right: 'You need $RC ln 3 = 5.0$, so $R = 5.0/(10^(−4) × 1.0986)$, which is 45.5 kΩ. The delay is proportional to $R$, so scaling the last answer works too: $22 × 5.0/2.42$.',
        wrong: [[50, 'That makes the time constant 5 s. The alarm sounds after $τ ln 3$, a little later than $τ$.', 0.4]],
        hint: 'The delay is $RC ln 3$. Only $R$ is free.' }
    ],
    hints: [
      'Compare the equation with $dV/dt = (V_eq − V)/τ$. What are $V_eq$ and $τ$ here?',
      'At 6 V the gap to 9 V is 3 V. It started at 9 V. So the decay factor is $3/9$.',
      'Solve $e^(−t/τ) = 1/3$ for $t$.'
    ],
    solution: [
      { text: 'Put $I = C dV/dt$ into $V_b = RI + V$. That gives $RC dV/dt = V_b − V$, so $V_eq = 9.0$ V and $τ = RC = 22000 × 10^(−4) = 2.2$ s. The capacitor starts at 0.' },
      { eq: 'V(t) = 9.0(1 − e^(−t/2.2))' },
      { text: 'The alarm sounds when $e^(−t/2.2) = 1/3$, at $t = 2.2 ln 3 = 2.42$ s. For a 5.0 s delay, $R = 5.0/(C ln 3)$, which is 45.5 kΩ.' },
      { text: 'Is it sensible? 2.42 s is a little over one time constant, and 67 % is a little over 63 %. It fits.' }
    ] } },
  { problem: { id: 'thermometer', title: 'The thermometer that does not wait', art: 'probe',
    story: 'A probe at 22.0 °C goes under your tongue. It reads 30.0 °C after 10 s and 34.0 °C after 20 s. Then the thermometer beeps and displays a number that the probe has not reached yet. Assume that the probe’s temperature obeys $dT/dt = (T_f − T)/τ$, where $T_f$ is the temperature of your mouth.',
    parts: [
      { id: 'thermo-final', kind: 'number', prompt: 'What temperature does it display?', answer: 38, tol: 0.05, unit: '°C',
        right: 'The probe gained 8 °C and then 4 °C. Each 10 s closes half of the gap, so the gap at 20 s equals the 4 °C it has just gained.',
        wrong: [
          [42, 'That adds another 8 °C. The last 10 s added only 4 °C, and the gains keep shrinking.'],
          [36, 'That adds the next gain, 2 °C. More gains follow that one.'],
          [34, 'That is the last reading. The probe is still warming up.']
        ],
        hint: 'The gains are 8 °C and then 4 °C. If the same fraction of the gap closes every 10 s, what gains come next, and what do they add up to?' },
      { id: 'thermo-tau', kind: 'number', prompt: 'What is the time constant of the probe?', answer: 10 / Math.log(2), tol: 0.06, unit: 's',
        right: 'The gap halves in 10 s, so $e^(−10/τ) = 1/2$ and $τ = 10/(ln 2) = 14.4$ s.',
        wrong: [
          [10, 'In 10 s the gap falls to one half. The time constant is when it falls to $1/e$, which is further down.'],
          [10 * Math.log(2), 'Solve $e^(−10/τ) = 1/2$ for $τ$. The logarithm goes underneath.', 0.06]
        ],
        hint: 'The gap goes from 16 °C to 8 °C in 10 s.' },
      { id: 'thermo-wait', kind: 'number', prompt: 'How long after the start would the probe itself take to come within 0.1 °C of your temperature?', answer: 10 / Math.log(2) * Math.log(160), tol: 0.6, unit: 's',
        right: 'The gap must fall from 16 °C to 0.1 °C, so $t = 14.4 ln 160 = 73$ s. Extrapolating saves most of a minute.',
        wrong: [
          [30 / Math.log(2), 'After $3τ$ the gap is 5 % of 16 °C, which is 0.8 °C. You need 0.1 °C.', 0.6],
          [50 / Math.log(2), 'Close, but $5τ$ leaves 0.7 % of 16 °C, which is 0.11 °C. Solve for 0.1 °C exactly.', 0.4]
        ],
        hint: 'Solve $16e^(−t/τ) = 0.1$.' }
    ],
    hints: [
      'Think about the gap $T_f − T$ at 0 s, 10 s and 20 s. Equal times multiply the gap by equal factors.',
      'Call that factor $r$. Each gain is $(1 − r)$ times the gap at the start of its 10 s, so the gains have the same ratio: $r = 4/8$.',
      'With $r = 1/2$, the gap at 20 s equals the gain during the last 10 s.'
    ],
    solution: [
      { text: 'In every 10 s the gap is multiplied by the same factor $r = e^(−10/τ)$, and so are the gains. The gains are 8 °C and 4 °C, so $r = 1/2$. Half of the gap closes in each 10 s, so the first gain of 8 °C was half of 16 °C. Therefore $T_f$ is 22.0 + 16.0 = 38.0 °C.' },
      { text: 'From $e^(−10/τ) = 1/2$ comes $τ = 10/(ln 2) = 14.4$ s. The probe comes within 0.1 °C when $16e^(−t/τ) = 0.1$, at $t = 14.4 ln 160 = 73$ s.' },
      { text: 'Check it: after 73 s, about 7.3 halvings have gone by, and $16/2^(7.3)$ is 0.10. The weak point is the prediction. An error of 0.1 °C in the last reading moves $T_f$ by about 0.4 °C, so a real thermometer uses many readings.' }
    ] } },
  { problem: { id: 'fins', title: 'Magnets at the end of the ride', art: 'track',
    story: 'A roller-coaster train of mass 3000 kg reaches a level stretch of track at 14 m/s. Metal fins under the train pass between magnets, which hold it back with a force $bv$, where $b = 6000$ kg/s. Ignore every other horizontal force.',
    parts: [
      { id: 'fins-time', kind: 'number', prompt: 'How long does the train take to slow to 2 m/s?', answer: 0.5 * Math.log(7), tol: 0.006, unit: 's',
        right: 'With no driving force the equilibrium is 0, so $v = 14e^(−2t)$, and $t = 0.5 ln 7 = 0.97$ s.',
        wrong: [
          [2 * Math.log(7), 'The time constant is $m/b = 3000/6000 = 0.5$ s. You used $b/m$.', 0.02],
          [12 / 28, 'That uses the first deceleration all the way. The force falls as the train slows.', 0.006]
        ],
        hint: 'Write the force balance. There is no weight term, because the track is level. What is the equilibrium?' },
      { id: 'fins-length', kind: 'number', prompt: 'How long must the row of magnets be?', answer: 6, tol: 0.05, unit: 'm',
        right: 'Integrate the speed: $x = 14 × 0.5 × (1 − 1/7) = 6.0$ m.',
        wrong: [
          [7, 'That is the distance to slow down completely, after an endless time. This train leaves at 2 m/s.'],
          [8 * 0.5 * Math.log(7), 'That multiplies the time by the average of 14 and 2, which works only for constant deceleration.', 0.05]
        ],
        hint: 'Integrate $14e^(−2t)$ from 0 to the time you have just found. Or find $dv/dx$ first, which turns out to be a constant.' },
      { id: 'fins-stop', kind: 'choice', prompt: 'The designer wants the magnets alone to hold the train at the platform. Would a longer row do it?', correct: 2, options: [
        ['Yes. One more metre is enough, since the total distance is 7 m', 'The formula reaches 7 m only after an endless time. And what would hold a train that had stopped?'],
        ['Yes, if $b$ is made larger as well', 'A larger $b$ shortens $τ$, but the force is still $bv$. Look at what that gives at $v = 0$.'],
        ['No. The force fades as the train slows, and it is zero at rest', 'A brake like this cannot hold anything still. A ride needs another kind of brake for the last part.']] }
    ],
    hints: [
      'Newton’s second law along the track is $m dv/dt = −bv$.',
      'Compare with $dv/dt = (v_eq − v)/τ$. Here $v_eq = 0$ and $τ = m/b$.',
      'For the length, divide the rate of change of $v$ by the rate of change of $x$, which is $v$ itself. The result is $dv/dx = −b/m$.'
    ],
    solution: [
      { text: '$m dv/dt = −bv$ gives $v = 14e^(−t/τ)$ with $τ = 3000/6000 = 0.5$ s. The train is down to 2 m/s when $e^(−t/τ) = 1/7$, at $t = 0.5 ln 7 = 0.97$ s.' },
      { text: 'There is a quick way to the length. Divide $dv/dt = −v/τ$ by $dx/dt = v$.' },
      { eq: 'dv/dx = −1/τ = −2' },
      { text: 'The train loses 2 m/s in every metre, whatever its speed. Losing 12 m/s takes 6.0 m. The speed is exponential in time and a straight line in distance.' },
      { text: 'The straight line reaches zero at 7 m, but the train never quite gets there: the closer it comes, the slower it moves. And since $bv = 0$ at rest, the magnets cannot hold it there.' }
    ] } },
  { ask: 'Applications · Design a brake, catch a peak and test a law' },
  { problem: { id: 'choose-brake', title: 'Choose the brake',
    story: 'A new 12 m wall will be used by climbers from 40 kg to 120 kg. Everyone must land at 2.5 m/s or less. You can order a drum with any brake constant $b$.',
    parts: [
      { id: 'choose-b', kind: 'number', prompt: 'Use terminal speed as an upper bound. What is the smallest $b$ that keeps that bound at or below the limit? Give the exact minimum or the smallest whole number that works.', answer: 120 * 9.8 / 2.5, tol: 0, roundUp: true, unit: 'kg/s',
        right: 'The heaviest climber sets the bound. Solve $120 × 9.8/b ≤ 2.5$ to get $b ≥ 470.4$ kg/s. To meet the bound with a whole number, round up to 471. This climber is within 5 % of terminal speed after about 1.3 m.',
        wrong: [
          [470, 'Rounding down breaks the bound. Try $120 × 9.8/470$ and compare with 2.5. Give the exact minimum or round up to the first whole number.', 0.39],
          [40 * 9.8 / 2.5, 'On that brake the 40 kg climber lands at 2.5 m/s, and the 120 kg climber lands three times as fast.', 1],
          [80 * 9.8 / 2.5, 'That suits the average climber. Who lands fastest?', 1]
        ],
        hint: 'Terminal speed is $mg/b$. Which climber sets the limit?' },
      { id: 'choose-light', kind: 'number', prompt: 'With that brake, at what speed does a 40 kg climber land?', answer: 2.5 / 3, tol: 0.006, unit: 'm/s',
        right: 'One third of the mass gives one third of the speed. This climber takes more than 14 s to come down, and the heaviest takes about 5 s.',
        wrong: [[2.5, 'That is the 120 kg climber’s speed. Terminal speed is proportional to mass.']],
        hint: 'Terminal speed is proportional to mass.' },
      { id: 'choose-law', kind: 'choice', prompt: 'You would like light and heavy climbers to land at more nearly the same speed. Which change to the brake would help?', correct: 1, options: [
        ['A pull of $bv$ with a larger $b$', 'Everyone slows down, but the ratio of the two speeds is still 3 to 1.'],
        ['A pull of $cv²$ instead of $bv$', 'Now $mg = cv_t²$, so $v_t$ is proportional to the square root of the mass. The ratio falls from 3 to $√3 = 1.7$.'],
        ['A pull of $c√v$ instead of $bv$', 'Now $mg = c√v_t$, so $v_t$ is proportional to $m²$, and the ratio grows to 9.']] }
    ],
    hints: [
      'From rest, $v_t = mg/b$ is an upper bound even on a short wall.',
      'The limit has to hold for the climber who lands fastest.',
      'For the last part, set the pull equal to $mg$ for each law and see how $v_t$ depends on $m$.'
    ],
    solution: [
      { text: 'The speed approaches $mg/b$ from below. The largest bound occurs at $m = 120$ kg, so $b = 120 × 9.8/2.5 = 470.4$ kg/s. Rounding down to 470 would break the bound. At 470.4 the heaviest climber has $τ ≈ 0.26$ s and nearly 20 time constants before landing. The lightest lands at about $40 × 9.8/470.4 ≈ 0.83$ m/s.' },
      { text: 'For a pull $cv^n$, setting $mg$ equal to $cv_t^n$ makes $v_t$ proportional to $m^(1/n)$. A 3 to 1 ratio of masses becomes a speed ratio of $3^(1/n)$: 3 for $n = 1$, 1.7 for $n = 2$, and 9 for $n = ½$. The more steeply the pull rises with speed, the less the mass matters.' }
    ] } },
  { problem: { id: 'tea', title: 'How hot was the tea?', art: 'cup',
    story: 'You put a thermometer at 20 °C into a thin cup of tea in a room at 20 °C. The reading climbs to a highest value and then falls. Measured from room temperature, the tea is at $60e^(−t/300)$ °C after $t$ seconds. The thermometer has a time constant of 30 s, and somebody tells you that its reading $x$, also measured from room temperature, is $x = (200/3)(e^(−t/300) − e^(−t/30))$ °C.',
    parts: [
      { id: 'tea-turn', kind: 'choice', prompt: 'What is true at the moment of the highest reading?', correct: 1, options: [
        ['The reading equals the temperature the tea had at the start', 'The tea has been cooling all the while. The rate is zero only where the reading meets the tea as it is **now**.'],
        ['The reading equals the temperature of the tea at that moment', 'At a peak the rate is zero, and the rate is the gap divided by $τ$. So the gap is zero there.'],
        ['The reading is one time constant behind the tea', 'That is the rule for a steady drift, once it has settled. At a peak the rate is zero, and so is the gap.']] },
      { id: 'tea-time', kind: 'number', prompt: 'How long after you put it in does the reading peak?', answer: Math.log(10) / 0.03, tol: 0.4, unit: 's',
        right: 'The rate is zero when $e^(−t/30)/30 = e^(−t/300)/300$. So $e^(0.03t) = 10$, and $t = (ln 10)/0.03 = 77$ s.',
        wrong: [
          [30, 'After one time constant it has closed most of its first gap, but it is still well below the tea.'],
          [90, 'Three time constants is the rule for a target that stands still. This one is coming down to meet the reading, so they meet a little sooner.'],
          [Math.log(10) / 0.03 / Math.log(10), 'You solved for the wrong power. $e^(0.03t) = 10$ needs $ln 10$ on the right.', 0.2]
        ],
        hint: 'Differentiate $x$ and set the result to zero, or set $x$ equal to $60e^(−t/300)$. Both lead to $e^(0.03t) = 10$.' },
      { id: 'tea-peak', kind: 'number', prompt: 'What is the highest reading on the thermometer?', answer: 20 + 60 * Math.exp(-Math.log(10) / 9), tol: 0.3, unit: '°C',
        right: 'At 77 s the tea is $60e^(−77/300) = 46.5$ °C above the room. The reading meets it there, at 66.5 °C. The tea was at 80 °C when you began, so the thermometer never showed how hot it had been.',
        wrong: [
          [60 * Math.exp(-Math.log(10) / 9), 'That is measured from room temperature. The scale on the thermometer starts at 0 °C.', 0.3],
          [80, 'The tea was at 80 °C at the start, before the thermometer had warmed up.']
        ],
        hint: 'At the peak the reading and the tea agree, so use the simpler formula, $60e^(−t/300)$. Then add the 20 °C of the room.' },
      { id: 'tea-better', kind: 'choice', prompt: 'You want the highest reading to come closer to 80 °C. What should you change?', correct: 0, options: [
        ['Use a thinner thermometer, with a shorter time constant', 'It catches the tea sooner, before the tea has cooled much. With $τ = 3$ s the highest reading would be 77 °C.'],
        ['Leave the thermometer in for longer', 'After the peak the reading only falls, because the tea does.'],
        ['Warm the thermometer to 40 °C first', 'A head start helps a little. The reading would still take 65 s to meet the tea, and it would peak at 68 °C.']] }
    ],
    hints: [
      'Before you calculate anything, look again at what the turning points had in common in the balloon figure.',
      'At the peak, $60e^(−t/300)$ and $(200/3)(e^(−t/300) − e^(−t/30))$ are equal. Divide by $e^(−t/300)$. The combination $1/30 − 1/300$ is exactly 0.03.',
      'You get $e^(0.03t) = 10$. Take logarithms, and then put the time into the formula for the tea.'
    ],
    solution: [
      { text: 'You were given a solution, so test it before you use it. At $t = 0$ it gives $x = 0$, which is right for a thermometer at room temperature. Now put it into $dx/dt = (60e^(−t/300) − x)/30$, or $dx/dt + x/30 = 2e^(−t/300)$.' },
      { text: 'Keep $200/3 ≈ 66.7$ exact until the end. Rounding it first makes the substitution miss by a little.' },
      { eq: 'dx/dt + x/30 = (200/3)(1/30 − 1/300)e^(−t/300) = (200/3) × 0.03 e^(−t/300) = 2e^(−t/300)' },
      { text: 'The terms in $e^(−t/30)$ cancel, and the rest agrees. The formula is right.' },
      { text: 'The reading peaks where it meets the tea, at $e^(0.03t) = 10$, so $t = 77$ s. The tea is then 46.5 °C above the room, and the thermometer shows 66.5 °C.' },
      { art: 'teaPeak' },
      { text: 'Notice the order of the work. The turning point came from reading the equation, and the algebra only had to find out when it happened.' }
    ] } },
  { problem: { id: 'quadratic', title: 'When the drag goes as the square', tag: 'Stretch',
    story: 'A 0.20 kg ball falls from rest through air. At these speeds the drag is $cv²$ with $c = 0.010$ kg/m, so $m dv/dt = mg − cv²$. This equation is separable but not linear. With $v_t$ for the terminal speed, separating gives $dv/(1 − (v/v_t)²) = g dt$, and the left-hand side integrates to $v_t tanh^(−1)(v/v_t)$.',
    parts: [
      { id: 'quad-vt', kind: 'number', prompt: 'What is the terminal speed?', answer: 14, tol: 0.05, unit: 'm/s',
        right: '$mg = cv_t²$ gives $v_t = √(mg/c) = √196 = 14$ m/s.',
        wrong: [[196, 'That is $v_t²$. Take the square root.']],
        hint: 'Set the rate to zero. No integration is needed.' },
      { id: 'quad-speed', kind: 'number', prompt: 'How fast is the ball moving after $v_t/g = 1.43$ s?', answer: 14 * Math.tanh(1), tol: 0.06, unit: 'm/s',
        right: '$v = v_t tanh(gt/v_t)$, and here $gt/v_t = 1$. So $v = 14 × 0.762 = 10.7$ m/s.',
        wrong: [
          [14 * (1 - Math.exp(-1)), 'That is the linear law with $τ = v_t/g$. With $v²$ drag the curve is a tanh.', 0.06],
          [14, 'That is $gt$, as if there were no drag.']
        ],
        hint: 'Solve $v_t tanh^(−1)(v/v_t) = gt$ for $v$. You need the tanh key.' },
      { id: 'quad-test', kind: 'choice', prompt: 'You can do one experiment to find out whether the drag on a ball is linear or quadratic. Which one can tell you?', correct: 0, options: [
        ['Drop two balls of the same size, one four times as heavy, and compare their terminal speeds', 'Linear drag predicts four times the speed, and quadratic drag predicts twice the speed. The two models disagree, so the measurement decides.'],
        ['Check that the speed levels off', 'Both models say that it does.'],
        ['Check that the acceleration at release is $g$', 'Drag vanishes at zero speed in both models, so both say yes.']] }
    ],
    hints: [
      'Terminal speed is where $mg = cv²$.',
      'After separating and integrating from rest, $v_t tanh^(−1)(v/v_t) = gt$. Divide by $v_t$ and take the tanh of both sides.',
      'An experiment can decide between two models only where they predict different things.'
    ],
    solution: [
      { text: 'Terminal speed: $v_t = √(mg/c) = 14$ m/s. Solving the integrated equation for $v$ gives' },
      { eq: 'v(t) = v_t tanh(gt/v_t)' },
      { text: 'At $t = v_t/g$ this is $14 tanh 1 = 10.7$ m/s, or 76 % of terminal speed. A linear-drag ball with the same terminal speed would be at 63 %. The quadratic ball gets there sooner, because its drag stays small until it is moving fast.' },
      { figure: 'mpDragRace' },
      { text: 'Why does the second plot pull the curves apart? Write $z = v/v_t$. In the linear model the acceleration is $g(1 − z)$. In the quadratic model it is $g(1 − z²) = g(1 − z)(1 + z)$. For the same small gap, $z$ is close to 1. The quadratic ball then has nearly twice the acceleration. Its gap shrinks about twice as fast in fractional terms. That is why the dashed line ends up twice as steep on the log plot.' },
      { text: 'Test a limit. For small $t$, $tanh(gt/v_t) ≈ gt/v_t$ and $v ≈ gt$, which is free fall again. The two curves start alike and level off alike, so the shape of one curve is weak evidence. How $v_t$ depends on the mass is strong evidence.' }
    ] } }
] }

const computer = { id: 'computer', title: 'Check it by computer', parts: [
  { text: 'You took four steps of 0.05 s by hand. A short program can take as many as you like. The example below repeats the comparison with $m = 2$ kg and $b = 0.5$ kg/s. These numbers do not describe any real brake. They stretch the time constant from 0.2 s to 4 s, so that the whole curve is easy to see.' },
  { aside: { title: 'A test before you run the code · Is the sensor broken?', parts: [
    { text: 'A sensor is settling towards a fixed reference. Its reading minus the reference is +8 °C at the start, +4 °C at 12 s and +2 °C at 24 s. Assume a single exponential. A colleague says the simulation crosses the reference and gets further away on every step.' },
    { check: { id: 'sensor-step', label: 'The sensor simulation', kind: 'number', unit: '°C',
      prompt: 'The simulation takes one forward Euler step of 36 s from the start. What signed difference will it report? Give two decimal places.',
      answer: 8 * (1 - 3 * Math.LN2), tol: 0.005,
      right: 'The gap halves every 12 s, so $τ = 12/(ln 2) ≈ 17.31$ s. Euler keeps the initial rate $−8/τ$ for 36 s. That gives $8 − 36 × 8/τ ≈ −8.64$ °C. The multiplier is about $−1.08$. The simulation overshoots by more than the entire starting gap.',
      wrong: [
        [1, 'Three halvings give the actual sensor reading relative to the reference. What happens if you hold the initial rate fixed for the full 36 s?'],
        [-16, 'That uses 12 s as the time constant. At 12 s half the gap is left. How much is left after one time constant?'],
        [8 * (3 * Math.LN2 - 1), 'That is the size of the gap. Which side of the reference did the step land on?']
      ],
      hint: 'Infer the time constant from one pair of readings. Then use the initial slope for a single step, even if the result looks implausible.' } },
    { after: 'sensor-step', parts: [
      { text: 'The real sensor has only 1 °C left after three halvings. How small a step would keep the simulation on the original side of the reference? Would that alone make the answer accurate?' },
      { text: 'Simulate the same 36 s using shorter steps. Each row ends at the same instant. Compare the size of the error as well as the sign.' },
      { experiment: 'sensor-step', label: 'Open the sensor experiment in Python' }
    ] }
  ] } }
] }

const keep = { id: 'keep', title: 'What to keep', parts: [
  { check: { id: 'which-kind', kind: 'match', prompt: 'Before you can use any of this, you have to recognise which kind of equation you are looking at. Sort these seven.',
    options: ['Settles exponentially', 'Runs away exponentially', 'Separable, not exponential', 'Just integrate over time', 'Chases a moving target'], rows: [
      ['$dT/dt = −0.1(T − 20)$', 0, 'A drink cooling in a room at 20 °C. The equilibrium is 20 and $τ = 10$.', 'Try a temperature just above 20. Does it rise or fall?'],
      ['$dv/dt = −0.005v²$', 2, 'The coasting cyclist. Separate it, and a power law comes out.', 'If you double the speed, does the loss rate double or quadruple?'],
      ['$dq/dt = 4 − t$', 3, 'The right-hand side contains only $t$, so one integration finishes it.', 'Does the rate depend on the current charge at all?'],
      ['$dN/dt = 0.3N$', 1, 'The equilibrium is 0, but the rate has the same sign as $N$, so $N$ moves away from it. A population with plenty of food grows like this.', 'Start with a positive population. Which way does its distance from zero change?'],
      ['$dI/dt = 50 − 10I$', 0, 'The current building up in a coil. The equilibrium is 5 and $τ = 0.1$.', 'Set the rate to zero, then test a current just below that value.'],
      ['$dh/dt = −0.2√h$', 2, 'Water draining from a tank. Separating gives $dh/√h = −0.2 dt$. This one does reach zero, in a finite time.', 'Compare the rates at heights 1 and 4. Does a fourfold height give a fourfold rate?'],
      ['$dT/dt = (18 − 0.01t − T)/30$', 4, 'A thermometer in a room that is slowly cooling. The target drifts at 0.01 °C per second, so the reading settles 30 s behind it, 0.30 °C too warm.', 'Set the numerator to zero. Does the resulting temperature stay fixed as time passes?']
    ] } },
  { text: 'For any problem like these, go through the same five moves.' },
  { list: [
    '**Balance.** Write down what pushes the quantity up and what pushes it down. Keep the letters, and leave the numbers for later.',
    '**Read.** Set the rate to zero to find the equilibrium. Check the sign on either side.',
    '**Separate.** Follow the gap. Put the quantity on one side and time on the other, and integrate from the start.',
    '**Start.** Use the starting value to fix the size of the gap.',
    '**Test.** Try the units, the limits, and substitution back into the equation.'
  ], ordered: true },
  { table: { caption: 'The same equation in six places', columns: ['System', 'Balance', 'Settles at', 'Time constant'], rows: [
    ['A climber on a magnetic brake', '$m dv/dt = mg − bv$', '$mg/b$', '$m/b$'],
    ['A capacitor charging', '$RC dV/dt = V_b − V$', '$V_b$', '$RC$'],
    ['A thermometer warming up', '$dT/dt = (T_f − T)/τ$', '$T_f$', 'measured'],
    ['A train between magnets', '$m dv/dt = −bv$', '0', '$m/b$'],
    ['Radioactive nuclei', '$dN/dt = −λN$', '0', '$1/λ$'],
    ['A thermometer on a balloon', '$dT/dt = (A(t) − T)/τ$', '$rτ$ above the air', 'measured']
  ] } },
  { figure: 'mpOneCurve' },
  { revisit: {
    title: 'Back to your guess',
    none: 'You left the four descriptions unmarked. The third fits the ride. The speed keeps rising, but in the last metre the change is too small to notice.',
    replies: [
      'You picked the rising speed. Mathematically it does keep rising. But you have closed 95 % of the gap in the first 0.80 m. Over the last metre even a speedometer showing six decimal places would read the same all the way.',
      'You said that the speed peaks and then drops. From rest it cannot. To drop, the speed would have to be above 1.96 m/s, and the rate is already zero when it gets there. A peak needs a head start, such as the metre of slack.',
      'You said that the speed climbs quickly and then settles. That is what the equation says, and now you can say why: the rate is proportional to the gap.',
      'You said that the speed is steady from the start. At the instant you let go the brake does not pull at all, so you begin with the full 9.8 m/s². The speed is nearly steady only after about 0.6 s.'
    ],
    answer: 'You land at 1.96 m/s, about 7 km/h, after 6.3 s.',
    number: value => 'Your guess for the landing speed was ' + value + ' m/s.'
  } },
  { explain: { id: 'explain', prompt: 'A friend says, “The brake kicks in once you are going fast enough.” In two or three sentences, tell them what really happens.',
    answer: 'The brake pulls as soon as you move, and its pull grows in proportion to your speed. As the pull grows, less of your weight is left over to speed you up, so you gain speed more and more slowly. The speed levels off where the pull equals your weight, and 95 % of the gap has closed after three time constants.',
    points: [
      ['The brake starts pulling as soon as there is motion.', 'balance'],
      ['The pull grows with the speed.', 'balance'],
      ['The speed levels off where the pull equals the weight.', 'read'],
      ['The speed gets there gradually, because the rate shrinks with the gap.', 'step']
    ] } },
  { loose: { title: 'Loose ends', some: 'These answers were wrong, or you opened the working. Try them again now that you have seen the whole lesson.',
    none: 'Every answer you have checked is right.', blank: 'Answers that you get wrong, or whose working you open, will be listed here so that you can come back to them.' } }
] }

// Retrieval after a delay. The cases are new, so a remembered number does not help.
const later = { id: 'later', title: 'Come back in a day or two', parts: [
  { text: 'You will keep more of this if you have to dig for it once, after some of it has faded. Use no notes, and work out where things settle before you calculate anything.' },
  { later: { button: 'Open the five questions', wait: 'These five questions are worth more tomorrow than today. The lesson will offer them at the top of the page when you come back.', parts: [
    { check: { id: 'later-settle', kind: 'number', prompt: 'A machine puts 30 g of stage fog into a hall every minute. The fans remove fog continuously at a rate of 0.25 times the current mass per minute, so $dm/dt = 30 − 0.25m$. How much fog does the hall settle at?', answer: 120, tol: 0.5, unit: 'g',
      right: 'The rate is zero at $30/0.25 = 120$ g.',
      wrong: [[7.5, 'You multiplied. Set $30 − 0.25m$ to zero and solve for $m$.'], [30, 'That is what comes in every minute. What has to be true for the amount to stop changing?'], [4, 'That is the time constant, in minutes.']],
      hint: 'It settles where as much goes out as comes in.' } },
    { check: { id: 'later-time', kind: 'number', prompt: 'The hall starts clear. How long until it holds 60 g?', answer: 4 * Math.log(2), tol: 0.03, unit: 'min',
      right: 'The gap falls from 120 g to 60 g, so half of it is left. $t = 4 ln 2 = 2.8$ min.',
      wrong: [[2, 'That would be right if the fans were off.'], [4, 'After one time constant, 63 % of the gap has closed. You need 50 %.'], [0.25 * Math.log(2), 'The time constant is $1/0.25$ minutes.', 0.01]],
      hint: 'Find the time constant. What fraction of the starting gap is left at 60 g?' } },
    { check: { id: 'later-data', kind: 'number', prompt: 'In a room at 20 °C, a drink cools from 80 °C to 50 °C in 10 minutes. How long after the start does it reach 35 °C?', answer: 20, tol: 0.1, unit: 'min',
      right: 'The gap goes from 60 °C to 30 °C in 10 minutes. It halves again, to 15 °C, in the next 10.',
      wrong: [[15, 'That assumes the same 3 °C every minute. The cooling slows down as the gap closes.'], [10, 'That is how much longer it takes after 50 °C. The question counts from the start.']],
      hint: 'Follow the gap to 20 °C, not the temperature.' } },
    { check: { id: 'later-lag', kind: 'number', prompt: 'The pressure in a tank rises steadily by 0.20 bar every second. A gauge with a time constant of 3 s has been following it for a minute. How far below the true pressure does it read?', answer: 0.6, tol: 0.003, unit: 'bar',
      right: 'It runs one time constant behind. In 3 s the pressure rises by $0.20 × 3 = 0.60$ bar.',
      wrong: [[0.2 / 3, 'You divided. The gap is the rate times the time constant.', 0.002], [0, 'A gauge that had caught up would stop rising, and the pressure would leave it behind again.'], [12, 'That is how far the pressure has risen in a minute.']],
      hint: 'How large must the gap be to make the gauge rise by 0.20 bar every second?' } },
    { check: { id: 'later-claim', kind: 'choice', prompt: 'A classmate says: “After one time constant the job is half done, so after two it is finished.” What would you say?', correct: 1, options: [
      ['Right, that is what a time constant means', 'After one time constant 63 % of the gap has closed. After two, 86 %.'],
      ['After one time constant 63 % of the gap has closed, and after two, 86 %', 'Each time constant closes the same fraction of what is left. About three of them take you to 95 %.'],
      ['Half is right for the first, but the second closes a quarter', 'That is the pattern of a half-life, which is shorter: $τ ln 2$.']] } }
  ] } }
] }

// Shown beside the lesson, for a reader who has lost track of a letter.
const symbols = [
  ['t', 'time since you let go, in s'], ['v', 'your speed, downward, in m/s'], ['m', 'your mass, 70 kg'], ['g', 'the strength of gravity, 9.8 m/s²'],
  ['b', 'the brake constant, 350 kg/s: pull divided by speed'], ['v_t', 'terminal speed, $mg/b$, which is 1.96 m/s'], ['u', 'the gap, $v − v_t$. For the balloon, $T − A$'], ['τ', 'time constant, $m/b$, which is 0.2 s'],
  ['a', 'drop radius, in metres in the formula'], ['η', 'air viscosity, in kg/(m s)'], ['ρ', 'water density, in kg/m³'],
  ['x_eq', 'the value that any such quantity settles at'], ['x₀', 'the value it starts from'], ['r', 'how fast a moving target drifts']
]

export const relaxationLesson = {
  block: 'mp-calc-first-order-ode', version: 1, art: relaxationArt, symbols,
  opening: [opening, warmUp, balance, read, step, solve, clock, test, worked, clouds, slip, moving, problems, computer],
  closing: [keep, later]
}
