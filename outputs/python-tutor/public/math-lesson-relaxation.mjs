// Guided lesson for mp-calc-first-order-ode. GUIDED-LESSONS.md describes the format and guided-lesson.mjs
// draws it. Maths goes between $ signs, and everything else is ordinary text.
// tests/guided-lesson.test.mjs recomputes every number below from the physics.
import { relaxationArt } from './math-figures-relaxation.mjs'

const math = id => '/math#learn/math-physics@1/' + id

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
    'recognise the same equation in other systems, and notice when a system needs a different one'
  ] },
  { predict: {
    prompt: 'First, commit to a guess. You weigh 70 kg. Which of these describes your speed on the way down?',
    options: [
      'It keeps climbing all the way to the mat, only more slowly than in free fall.',
      'It climbs to a peak and then drops as the brake takes hold.',
      'It climbs quickly at first, and then settles at a steady value.',
      'It is the same steady speed from the moment you let go.'
    ],
    number: 'Your rough guess for the landing speed', unit: 'm/s',
    kept: 'Your guess is kept. You will come back to it at the end of the lesson.'
  } },
  { small: 'The numbers for this wall and brake are made up for the lesson. Use them to learn the mathematics, and never to judge real safety equipment.' }
] }

const warmUp = { id: 'warm-up', title: 'Three things to have ready', parts: [
  { text: 'Try these from memory. Each one is used later on, and each comes with a link in case it has gone rusty.' },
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
  { text: 'The numbers are closing in on 0.3679, which is $e^(−1)$. Nobody put $e$ into this problem. It appears by itself when “lose a fixed fraction” happens in steps that shrink to nothing.' }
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
  { text: 'Now solve $du/dt = −u/τ$. The plan is to collect every $u$ on one side and every $t$ on the other, and then to add up both sides from the moment you let go. An equation that can be split in this way is called **separable**.' },
  { derive: { title: 'Separate, integrate, undo the logarithm', key: 5, lines: [
    ['du/u = −dt/τ', 'Divide by $u$ and multiply by $dt$. Dividing needs $u ≠ 0$.'],
    ['∫_(u₀)^u dw/w = −∫_0^t ds/τ', 'Add up both sides over the same stretch of the ride: from $u₀$ at time 0 to $u$ at time $t$. The letters $w$ and $s$ stand for the values passed on the way.'],
    ['ln|u| − ln|u₀| = −t/τ', 'The integral of $1/w$ is $ln|w|$, taken at the two limits.'],
    ['|u|/|u₀| = e^(−t/τ)', 'Subtracting two logarithms divides the numbers inside, as in the warm-up. Then take the exponential of both sides.'],
    ['u = u₀e^(−t/τ)', 'The right-hand side is never zero, so $u$ never reaches zero and can never change sign. The bars can go.'],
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
      ['$dx/dt = x + t$', 'A sum cannot be split into a product of one function of $x$ and one of $t$. This equation is linear, and it needs a different method.'],
      ['$dx/dt = e^(x − t)$', 'This is a product in disguise: $e^x e^(−t)$. It separates into $e^(−x) dx = e^(−t) dt$.']
    ] } }
] }

const clock = { id: 'time-constant', title: 'What the time constant tells you', parts: [
  { text: 'Put $t = τ$ into the solution. The decay factor is $e^(−1) = 0.368$, so 37 % of the gap is left and 63 % has closed. Wait for another $τ$, and 37 % of what was left is left. The pattern is the same for every climber and every brake.' },
  { table: { caption: 'One pattern, and what it means for you', columns: ['Elapsed', 'Gap left', 'Gap closed', 'Your clock (s)', 'Your speed (m/s)'],
    rows: [['$τ$', '36.8 %', '63.2 %', '0.2', '1.24'], ['$2τ$', '13.5 %', '86.5 %', '0.4', '1.69'], ['$3τ$', '5.0 %', '95.0 %', '0.6', '1.86'], ['$5τ$', '0.7 %', '99.3 %', '1.0', '1.95']] } },
  { text: '“How long does it take to settle?” has no exact answer, because the exponential never quite arrives. The useful answer is a rule of thumb. **After $3τ$ the gap is down to 5 %, and after $5τ$ it is under 1 %.** You settle in a little over half a second.' },
  { text: 'There is a picture for $τ$ as well. Draw a straight line that follows your first acceleration. It reaches the terminal speed at exactly $t = τ$, because $9.8 × 0.2 = 1.96$. In letters, $v_t = gτ$.',
    gloss: 'This works from any starting value. The first rate is the starting gap divided by $τ$, so at that rate the whole gap would close in one $τ$.' },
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
    hint: 'Which fraction of the gap is left when 90 % has closed? Set $e^(−t/0.2)$ equal to that.' } }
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
      { title: 'Answer the question', parts: [{ text: 'The settling uses 0.80 m, about 7 % of the wall. After that you fall at very nearly 1.96 m/s. Once the exponential has gone, the formula is $y = v_t(t − τ)$, so 12 m takes $12/1.96 + 0.2 = 6.3$ s.' }] },
      { title: 'Ask whether it is sensible', parts: [{ text: 'Units: a speed times a time is a distance. Size: 0.6 s at the full 1.96 m/s would cover 1.18 m, and you started from rest, so 0.80 m is about right. As for the landing, 1.96 m/s is the speed you get by stepping off a ledge of height $v²/(2g) = 0.20$ m. That is about one stair.' }] }
    ],
    remark: 'Look again at $y = v_t(t − τ)$. The slow start costs you exactly one time constant. From then on you run $τ$ behind a climber who moved at $v_t$ from the beginning.' } },
  { example: { id: 'slack', tag: 'Decide, then uncover', title: 'One metre of slack', uncover: true,
    question: 'This time the line is slack. You drop freely for 1.0 m before it goes tight and the brake begins to turn. Find your speed from then on, the time until you are within 5 % of terminal speed, and the hardest pull the brake gives.',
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

const problems = { id: 'problems', title: 'Problems', parts: [
  { text: 'These take longer. Work on paper, and type in a number when you have one. The hints open one at a time, and the full solution opens once you have tried every part.' },
  { problem: { id: 'delay', title: 'A delay circuit',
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
  { problem: { id: 'thermometer', title: 'The thermometer that does not wait',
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
        right: 'The gap halves in 10 s, so $e^(−10/τ) = 1/2$ and $τ = 10/ln 2 = 14.4$ s.',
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
      { text: 'From $e^(−10/τ) = 1/2$ comes $τ = 10/ln 2 = 14.4$ s. The probe comes within 0.1 °C when $16e^(−t/τ) = 0.1$, at $t = 14.4 ln 160 = 73$ s.' },
      { text: 'Check it: after 73 s, about 7.3 halvings have gone by, and $16/2^(7.3)$ is 0.10. The weak point is the prediction. An error of 0.1 °C in the last reading moves $T_f$ by about 0.4 °C, so a real thermometer uses many readings.' }
    ] } },
  { problem: { id: 'fins', title: 'Magnets at the end of the ride',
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
  { problem: { id: 'choose-brake', title: 'Choose the brake',
    story: 'A new 12 m wall will be used by climbers from 40 kg to 120 kg. Everyone must land at 2.5 m/s or less. You can order a drum with any brake constant $b$.',
    parts: [
      { id: 'choose-b', kind: 'number', prompt: 'What is the smallest $b$ that will do?', answer: 120 * 9.8 / 2.5, tol: 1, unit: 'kg/s',
        right: 'The heaviest climber is the fastest, so $120 × 9.8/b$ must be at most 2.5 m/s. This climber has settled after about 1.3 m, so the landing speed is the terminal speed.',
        wrong: [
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
      'Check that everyone settles within 12 m. Then the landing speed is the terminal speed, $mg/b$.',
      'The limit has to hold for the climber who lands fastest.',
      'For the last part, set the pull equal to $mg$ for each law and see how $v_t$ depends on $m$.'
    ],
    solution: [
      { text: 'The landing speed is $v_t = mg/b$. The worst case is $m = 120$ kg, so $b = 120 × 9.8/2.5 = 470$ kg/s. Then $τ$ is $120/470 = 0.26$ s for the heaviest climber, who settles long before the mat. On that drum a 40 kg climber lands at $40 × 9.8/470 = 0.83$ m/s.' },
      { text: 'For a pull $cv^n$, setting $mg$ equal to $cv_t^n$ makes $v_t$ proportional to $m^(1/n)$. A 3 to 1 ratio of masses becomes a speed ratio of $3^(1/n)$: 3 for $n = 1$, 1.7 for $n = 2$, and 9 for $n = ½$. The more steeply the pull rises with speed, the less the mass matters.' }
    ] } },
  { problem: { id: 'quadratic', title: 'When the drag goes as the square', tag: 'Stretch',
    story: 'A 0.20 kg ball falls from rest through air. At these speeds the drag is $cv²$ with $c = 0.010$ kg/m, so $m dv/dt = mg − cv²$. This equation is separable but not linear. With $v_t$ for the terminal speed, separating gives $dv/(1 − v²/v_t²) = g dt$, and the left-hand side integrates to $v_t tanh^(−1)(v/v_t)$.',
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
      { text: 'Test a limit. For small $t$, $tanh(gt/v_t) ≈ gt/v_t$ and $v ≈ gt$, which is free fall again. The two curves start alike and level off alike, so the shape of one curve is weak evidence. How $v_t$ depends on the mass is strong evidence.' }
    ] } }
] }

const computer = { id: 'computer', title: 'Check it by computer', parts: [
  { text: 'You took four steps of 0.05 s by hand. A short program can take as many as you like. The example below repeats the comparison with $m = 2$ kg and $b = 0.5$ kg/s. These numbers do not describe any real brake. They stretch the time constant from 0.2 s to 4 s, so that the whole curve is easy to see.' }
] }

const keep = { id: 'keep', title: 'What to keep', parts: [
  { check: { id: 'which-kind', kind: 'match', prompt: 'Before you can use any of this, you have to recognise which kind of equation you are looking at. Sort these six.',
    options: ['Settles exponentially', 'Runs away exponentially', 'Separable, not exponential', 'Just integrate over time'], rows: [
      ['$dT/dt = −0.1(T − 20)$', 0, 'A drink cooling in a room at 20 °C. The equilibrium is 20 and $τ = 10$.'],
      ['$dv/dt = −0.005v²$', 2, 'The coasting cyclist. Separate it, and a power law comes out.'],
      ['$dq/dt = 4 − t$', 3, 'The right-hand side contains only $t$, so one integration finishes it.'],
      ['$dN/dt = 0.3N$', 1, 'The equilibrium is 0, but the rate has the same sign as $N$, so $N$ moves away from it. A population with plenty of food grows like this.'],
      ['$dI/dt = 50 − 10I$', 0, 'The current building up in a coil. The equilibrium is 5 and $τ = 0.1$.'],
      ['$dh/dt = −0.2√h$', 2, 'Water draining from a tank. Separating gives $dh/√h = −0.2 dt$. This one does reach zero, in a finite time.']
    ] } },
  { text: 'For any problem like these, go through the same five moves.' },
  { list: [
    '**Balance.** Write down what pushes the quantity up and what pushes it down. Keep the letters, and leave the numbers for later.',
    '**Read.** Set the rate to zero to find the equilibrium. Check the sign on either side.',
    '**Separate.** Follow the gap. Put the quantity on one side and time on the other, and integrate from the start.',
    '**Start.** Use the starting value to fix the size of the gap.',
    '**Test.** Try the units, the limits, and substitution back into the equation.'
  ], ordered: true },
  { table: { caption: 'The same equation in five places', columns: ['System', 'Balance', 'Settles at', 'Time constant'], rows: [
    ['A climber on a magnetic brake', '$m dv/dt = mg − bv$', '$mg/b$', '$m/b$'],
    ['A capacitor charging', '$RC dV/dt = V_b − V$', '$V_b$', '$RC$'],
    ['A thermometer warming up', '$dT/dt = (T_f − T)/τ$', '$T_f$', 'measured'],
    ['A train between magnets', '$m dv/dt = −bv$', '0', '$m/b$'],
    ['Radioactive nuclei', '$dN/dt = −λN$', '0', '$1/λ$']
  ] } },
  { revisit: {
    title: 'Back to your guess',
    none: 'You skipped the guess at the start. The third description is the right one: the speed climbs quickly and then settles.',
    replies: [
      'You said that the speed keeps climbing all the way down. Strictly, it does go on rising for ever. But after 0.6 s the gap is down to 5 %, and over the other 11 m you would hardly notice the change.',
      'You said that the speed peaks and then drops. From rest it cannot. To drop, the speed would have to be above 1.96 m/s, and the rate is already zero when it gets there. A peak needs a head start, such as the metre of slack.',
      'You said that the speed climbs quickly and then settles. That is what the equation says, and now you can say why: the rate is proportional to the gap.',
      'You said that the speed is steady from the start. At the instant you let go the brake does not pull at all, so you begin with the full 9.8 m/s². The speed is nearly steady only after about 0.6 s.'
    ],
    answer: 'You land at 1.96 m/s, about 7 km/h, after 6.3 s.',
    number: value => 'Your guess for the landing speed was ' + value + ' m/s.'
  } },
  { explain: { id: 'explain', prompt: 'A friend says, “The brake kicks in once you are going fast enough.” In two or three sentences, tell them what really happens.',
    answer: 'The brake pulls as soon as you move, and its pull grows in proportion to your speed. As the pull grows, less of your weight is left over to speed you up, so you gain speed more and more slowly. The speed levels off where the pull equals your weight, and 95 % of the gap has closed after three time constants.' } }
] }

export const relaxationLesson = {
  block: 'mp-calc-first-order-ode', version: 1, art: relaxationArt,
  opening: [opening, warmUp, balance, read, step, solve, clock, test, worked, slip, problems, computer],
  closing: [keep]
}
