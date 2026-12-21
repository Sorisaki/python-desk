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
    { text: 'Imagine a race down a 12 m climbing wall. You and a bag of chalk start side by side, at rest. Your harness is clipped to a line that unwinds from a drum overhead. Inside the drum is a magnetic brake. The chalk bag is on its own.' },
    { text: 'You let go. The bag drops alongside you.' },
    { ask: 'At the instant of release, which of you has the greater acceleration?' },
    { text: 'It’s a tie. The faster the line runs out, the harder the brake pulls. At the instant of release the line has zero speed, so the brake pulls with **zero force**. Ignore air resistance and for that one instant gravity has you both to itself.' },
    { text: 'The bag will hit the mat at about 15 m/s, or 55 km/h. Where will you be when it lands? And how fast will you be going when you get there yourself?' }
  ] },
  { text: 'To predict your speed we need the pull of the brake. To find the pull we need your speed. How do we get out of that circle? On the way to an answer you’ll learn to' },
  { list: [
    'write an equation for the motion from a few measurements of the pull',
    'read a limiting speed and a time scale out of the equation before solving it',
    'solve it by separating variables and check the result against the physics',
    'spot the same pattern in a cooling drink, a circuit and a cloud',
    'predict how far a thermometer falls behind when the air keeps getting colder.'
  ] },
  { predict: {
    prompt: 'Your mass is 70 kg. Picture the fall in slow motion. What happens to your speed?',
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
  { text: 'Three quick questions before we leave the ground. The first two are clues to how we’ll solve the equation. The third can save you from making a brake that speeds you up.',
    gloss: 'Wherever a check asks for a number, you can type a calculation instead, such as `2 ln 3` or `1.5(1 - e^-2)`. The reply tells you what it came to.' },
  { check: { id: 'warm-exp', kind: 'number', prompt: 'Let $y = e^(−5t)$. What is $dy/dt$ at $t = 0$?', answer: -5, tol: 0.01,
    right: 'The slope is $−5e^(−5t)$, so it starts at $−5$. Now look again at the derivative. There’s the original function, still intact, multiplied by $−5$. Keep an eye out for a quantity whose rate is proportional to its own value.',
    wrong: [
      [5, 'The size is right. The chain rule brings down the whole coefficient of $t$, with its sign.'],
      [1, 'That is the value of $y$ at $t = 0$. The question asks for its slope there.'],
      [0, 'The curve is falling at its fastest at $t = 0$. Differentiate first, and put in $t = 0$ afterwards.']
    ],
    hint: 'Differentiate $e^(kt)$ with the chain rule: the slope is $k$ times the function.',
    repair: [math('mp-calc-exp-trig'), 'Revisit exponentials'] } },
  { check: { id: 'warm-log', kind: 'number', prompt: 'Evaluate $∫_2^6 du/u$ to two decimal places.', answer: Math.log(3), tol: 0.006,
    right: '$ln 6 − ln 2 = ln 3 ≈ 1.10$. You could double both limits and get the same answer. What survives the subtraction is the ratio $6/2$.',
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
  { text: 'Freeze the race a little way down the wall. Which forces would you draw on the climber? Take down as positive. In our model you need just two arrows, one for your weight $mg$ and one for the pull of the line.' },
  { art: 'forces', caption: 'Three moments on the way down. The weight arrow always has the same length, and the brake arrow grows with the speed. What will happen if the brake arrow catches up?' },
  { text: 'We can learn quite a bit about the fall with both feet on the ground. Put the drum on a test stand. Draw the line out at a steady speed and read the pull on a gauge. Repeat at three other speeds. Cover the last column for a moment. What pattern do you see?',
    gloss: 'In this brake, metal moves through a magnetic field. Currents swirl through the metal and the magnetic force on those currents opposes the motion. At rest there’s no such drag.' },
  { split: [
    { table: { caption: 'Readings from the test stand', columns: ['Line speed (m/s)', 'Pull (N)', 'Pull ÷ speed (kg/s)'],
      rows: [['0.5', '175', '350'], ['1.0', '350', '350'], ['1.5', '525', '350'], ['2.0', '700', '350']] } },
    { art: 'stand' }
  ] },
  { text: 'Twice the speed, twice the pull. Now compare 0.5 with 1.5 m/s. Three times the speed, three times the pull. In every row the ratio is 350. That suggests a law for the magnitude of the pull, $F = bv$, with $b = 350$ kg/s.',
    gloss: 'A newton is a kg·m/s². Divide it by m/s and kg/s is left. Read $b$ as “350 newtons of pull for every metre per second”.' },
  { text: 'Here’s the leap we’re making. On the stand the line ran steadily. On the wall it speeds up. We’re betting that at the instant it passes 1 m/s the gauge would still read 350 N. We’ll also assume the same law holds at the other speeds we try, even beyond the table.',
    gloss: 'In 1872 William Froude’s team had a covered tank in Torquay. A carriage on rails towed a model hull at a chosen speed. A dynamometer recorded the resistance. Imagine making this table for a ship. Would the last column stay constant?' },
  { text: 'Now give those arrows their signs. Weight points down, so it contributes $+mg$. The line pulls up, so it contributes $−bv$. Newton’s second law equates mass times acceleration to their sum.' },
  { eq: 'm dv/dt = mg − bv' },
  { text: 'Put in $m = 70$ kg, $g = 9.8$ m/s² and $b = 350$ kg/s, and divide through by the mass.' },
  { eq: 'dv/dt = 9.8 − 5v', gloss: 'Here $v$ is in m/s and $t$ is in seconds. The 5 is 350 ÷ 70, and its unit is 1/s.' },
  { text: 'For the chalk bag the right side is just $9.8$. Integrate once and you have its speed. Try that here and you run straight into $5v$. How much does that term contribute over the first second? To integrate it you’d need to know how $v$ varies throughout the second. That’s the very thing we came to find.' },
  { text: 'An equation that connects a function with its derivatives is a **differential equation**. A solution here is an entire history of the fall, a function $v(t)$ whose slope at every instant agrees with what the forces demand.',
    gloss: 'This one is **first-order**, because only the first derivative appears. It is **linear**, because $v$ and $dv/dt$ each appear to the first power and are never multiplied together.' },
  { check: { id: 'brake-constant', kind: 'number', prompt: 'Another drum pulls with 240 N at 0.8 m/s and with 480 N at 1.6 m/s. What is its brake constant $b$?', answer: 300, tol: 0.5, unit: 'kg/s',
    right: '$240/0.8 = 300$ and $480/1.6 = 300$. Check both readings. If the two ratios had disagreed, the pull would not be proportional to the speed and $bv$ would be the wrong model.',
    wrong: [
      [192, 'You multiplied the pull by the speed. In $F = bv$, the constant is the pull divided by the speed.'],
      [1 / 300, 'That is speed divided by pull. Turn the fraction over.', 0.0002]
    ],
    hint: 'Solve $F = bv$ for $b$, and use one pair of readings.' } },
  { check: { id: 'rate-at-one', kind: 'number', prompt: 'Back on the first wall, with $dv/dt = 9.8 − 5v$. What is your acceleration at the moment you pass 1 m/s?', answer: 4.8, tol: 0.01, unit: 'm/s²',
    right: '$9.8 − 5(1) = 4.8$. By the time you pass 1 m/s, the bag is still gaining speed at 9.8 m/s². You’re gaining it about half as fast.',
    wrong: [
      [9.8, 'That is the acceleration at the instant you let go. By now the brake is pulling with 350 N.'],
      [14.8, 'Check the sign of the brake term. It acts against the weight.'],
      [-4.8, 'The size is right. At 1 m/s your weight (686 N) is still larger than the pull (350 N), so you are still gaining speed downward.']
    ],
    hint: 'Put $v = 1$ into the right-hand side.' } }
] }

const read = { id: 'read', title: 'Read the equation before you solve it', parts: [
  { text: 'Someone hands you a single frame from a film of the fall. You can read the speedometer in the picture, but the clock is out of shot. Can you tell whether the next reading will be higher or lower?' },
  { table: { caption: 'What $dv/dt = 9.8 − 5v$ says at five speeds', columns: ['Speed $v$ (m/s)', 'Rate $dv/dt$ (m/s²)', 'What the speed does next'],
    rows: [['0', '9.8', 'rises fast'], ['0.98', '4.9', 'rises half as fast'], ['1.5', '2.3', 'rises slowly'], ['1.96', '0', 'stays the same'], ['2.5', '−2.7', 'falls']], mark: 3 } },
  { text: 'Stop at the row with a zero in it. Play the film. You’re still going down the wall at 1.96 m/s. What stays still is the needle on the speedometer. Here the brake pulls up exactly as hard as gravity pulls down. This steady value of $v$ is an **equilibrium** of the equation. For a falling body we call it the **terminal speed** $v_t$. Find it by setting the rate to zero.' },
  { eq: '0 = mg − bv_t' },
  { eq: 'v_t = mg/b = 686/350 = 1.96', unit: 'm/s' },
  { text: 'Suppose you came onto the line already moving at 2.5 m/s. The brake would win and you’d slow down. Start at 1.5 m/s and gravity wins. From either side the speed moves towards 1.96 m/s. That’s what makes this equilibrium **stable**.',
    gloss: 'Think of a marble in a bowl. Give it a small push and it stays near the bottom, eventually settling there if friction damps its motion. Turn the bowl upside down and try balancing the marble on top.' },
  { figure: 'mpBrakeField' },
  { text: 'We have a speed, 1.96 m/s, and a very good reason for expecting it on a long enough wall. Ours is only 12 m high. Will you be anywhere near that speed by the time you land?' },
  { check: { id: 'heavier', kind: 'number', prompt: 'A 105 kg climber uses the same drum ($b = 350$ kg/s). What is this climber’s terminal speed?', answer: 2.94, tol: 0.01, unit: 'm/s',
    right: '$105 × 9.8/350 = 2.94$. The drum can’t tell who’s on the line. It gives both climbers the same pull at the same speed. For the extra 50% in weight you need 50% more speed to balance it.',
    wrong: [
      [1.96, 'That would be true if mass cancelled, as it does in free fall. The pull $bv$ has no mass in it, so a heavier climber must go faster before the pull matches the weight.'],
      [1.96 * 70 / 105, 'This makes the heavier climber slower. Which climber needs more pull from the brake to balance their weight?', 0.01]
    ],
    hint: 'Set $mg − bv_t = 0$ with $m = 105$.' } },
  { text: 'Here’s a way to draw the whole argument on one axis. Mark your speed on a number line. Which way should the mark move next? Read the sign of the acceleration from the graph above it. Try reversing the slope of the graph and watch the arrows.' },
  { figure: 'mpPhase' },
  { check: { id: 'stable', kind: 'choice', prompt: 'You want an equation whose solutions all settle at $x = 3$, whatever value they start from. Which one works?', correct: 1,
    options: [
      ['$dx/dt = 2x − 6$', 'The rate is zero at 3, but look on either side. At $x = 4$ the rate is $+2$, so $x$ moves further away. This equilibrium is unstable.'],
      ['$dx/dt = 6 − 2x$', 'The rate is zero at 3, positive below it and negative above it. Every solution is steered to 3.'],
      ['$dx/dt = 3 − 2x$', 'Set the rate to zero: $x = 1.5$. The solutions settle there.']
    ] } }
] }

const step = { id: 'step', title: 'Walk it forward by hand', parts: [
  { text: 'Can we make the film ourselves, a frame at a time? We know the speed in the first frame. The equation gives us the acceleration. That ought to be enough to sketch in the next frame, provided we keep it close.' },
  { text: 'Freeze the initial acceleration of 9.8 m/s² for just 0.05 s. That gives a gain of $9.8 × 0.05 = 0.49$ m/s. Now let the brake have its say. At 0.49 m/s the acceleration is down to $9.8 − 5(0.49) = 7.35$ m/s². Freeze that for the next 0.05 s and you gain only about 0.37 m/s. Keep going this way.',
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
  { text: 'The speed column is hard to predict by eye. Try reading just the last column. It measures how much speed you still stand to gain, the **gap** between your speed and 1.96 m/s.' },
  { check: { id: 'gap-ratio', kind: 'number', prompt: 'Divide each gap by the one above it. Which number do you get every time?', answer: 0.75, tol: 0.003,
    right: '$1.47/1.96 = 0.75$, and so on down the column. The gain in each step keeps shrinking, but the gap always loses the same fraction of itself.',
    wrong: [
      [4 / 3, 'You divided the other way round. Divide each gap by the one before it.', 0.006],
      [0.49, 'That is the first difference. Differences change from row to row. Try dividing.'],
      [0.25, 'That is the fraction lost. What fraction is left?']
    ],
    hint: 'Start with $1.47 ÷ 1.96$.' } },
  { art: 'gaps', caption: 'The gap after each step. Every bar is three quarters of the one before it.' },
  { text: 'Where was the factor of three quarters hiding in Newton’s law? Pull out a factor of 5.' },
  { eq: 'dv/dt = 9.8 − 5v = 5(1.96 − v)' },
  { text: 'The rate is 5 times the gap. Freeze that rate for an Euler step of 0.05 s and you use up $5 × 0.05$, or a quarter, of the gap. Even when there’s hardly any gap left, you take a quarter of that little bit.' },
  { text: 'Here’s the catch. Even in the first step, as soon as you move, the brake starts pulling. We gave you the full 9.8 m/s² for too long. Run the same fifth of a second again with shorter steps. How much of the gap survives?',
    gloss: 'Over 0.2 s, each of $n$ steps loses $1/n$ of the gap. What is left is $(1 − 1/n)^n$, and as $n$ grows this tends to $1/e$.' },
  { table: { caption: 'Fraction of the gap left after 0.2 s', columns: ['Number of steps', 'Fraction left'],
    rows: [['4', '0.3164'], ['8', '0.3436'], ['16', '0.3561'], ['1000', '0.3677']] } },
  { ask: 'Can a careless choice of step make a perfectly good brake look dangerous?' },
  { text: 'Call the gap $G = v_t − v$. The factor 5 has units of 1/s. Turn it upside down to get a time, $τ = 0.2$ s. We call it the **time constant**. Now the rate is $G/τ$. In a step of length $Δt$, Euler adds $G Δt/τ$ to the speed. Take that much away from the gap.' },
  { eq: 'G_next = G(1 − Δt/τ)' },
  { text: 'Try a step of 0.3 s. It leaves **minus half** the gap. With one stroke of the pencil you’ve sent the climber past terminal speed. Where will the next stroke put you?' },
  { figure: 'mpEulerGap' },
  { text: 'A negative multiplier swaps sides. Its magnitude tells you whether the swing dies away. At $Δt = 2τ$ the multiplier is $−1$ and the swing persists. Beyond that it grows. Shorten the step enough and the wild ride disappears. We’ve changed the calculation while leaving the brake alone.' },
  { text: 'Look back at the table of shorter steps. The numbers are closing in on 0.3679, or $1/e$. No one put $e$ into the brake. It turned up as we let the force adjust to the speed more and more often. Let’s find out what happens when it adjusts continuously.' }
] }

const solve = { id: 'solve', title: 'Solve it exactly', parts: [
  { text: 'Which column of the hand calculation would you rather solve for? The speed had to be built up row by row. The gap did the same simple thing over and over. Let’s move the zero of our speed scale to $v_t$ and follow the signed gap $u = v − v_t$.',
    gloss: 'This reverses our earlier convention, so $u = −G$. Below terminal speed $u$ is negative. Above it $u$ is positive.' },
  { derive: { title: 'From the force balance to an equation for the gap', lines: [
    ['m dv/dt = mg − bv', 'The force balance.'],
    ['dv/dt = −(b/m)(v − mg/b)', 'Divide by $m$, and take out the factor $−b/m$. The second bracket is the gap.'],
    ['du/dt = dv/dt', 'Because $v_t$ is a constant, subtracting it does not change the rate.'],
    ['du/dt = −u/τ', 'The coefficient $b/m$ is the reciprocal of the time we called $τ$. So $τ = m/b$.']
  ] } },
  { text: 'There’s the clue from the warm-up. The derivative of the gap is a constant times the gap itself. And the units work out. In $τ = m/b$, kg divided by kg/s gives seconds. For this ride $τ = 70/350 = 0.2$ s.' },
  { text: 'How do we get at $u$? Divide by it, and we can collect all the $u$ terms on one side and all the $t$ terms on the other. That makes this equation **separable**. But pause before you divide. Is there a perfectly good ride for which $u$ is zero? Yes. Start at terminal speed and you’ll stay there. Set that solution aside for a moment.' },
  { text: 'For any other start, integrate from the instant the ride begins. With indefinite integrals you’d have a $+ c$ to fix later. Here we can put the starting value $u₀$ straight into the lower limit.',
    gloss: 'In 1690 Jacob Bernoulli used separation to solve an equation for a curve of descent. Here we know the path down the wall. It is the speed along it that we have to find.' },
  { derive: { title: 'Separate, integrate, undo the logarithm', key: 5, lines: [
    ['du/u = −dt/τ', 'Divide by $u$ and multiply by $dt$. Dividing needs $u ≠ 0$.'],
    ['∫_(u₀)^u dw/w = −∫_0^t ds/τ', 'Both integrals follow the same ride. The gap $w$ runs from $u₀$ to $u$ while the clock $s$ runs from 0 to $t$.'],
    ['ln|u| − ln|u₀| = −t/τ', 'The integral of $1/w$ is $ln|w|$, taken at the two limits.'],
    ['|u|/|u₀| = e^(−t/τ)', 'Subtracting two logarithms divides the numbers inside, as in the warm-up. Then take the exponential of both sides.'],
    ['u = u₀e^(−t/τ)', 'Could the gap change sign? It would have to pass through zero. Yet the previous line gives a positive magnitude at every finite time, so keep the starting sign.'],
    ['v = v_t + (v₀ − v_t)e^(−t/τ)', 'Put back $u = v − v_t$ and $u₀ = v₀ − v_t$.']
  ] } },
  { text: 'Read the last line from left to right. Start at the equilibrium. Add the signed gap you began with, shrunk by the exponential. We have **exponential decay** even though your speed is growing. It’s the size of the gap that decays. From rest, $v₀ = 0$ and the signed gap starts at $−v_t$.',
    gloss: 'A first-order equation needs one starting value. Until you supply it, the formula describes every possible ride on this brake.' },
  { eq: 'v(t) = v_t(1 − e^(−t/τ)) = 1.96(1 − e^(−5t))' },
  { check: { id: 'speed-at', kind: 'number', prompt: 'How fast are you moving 0.3 s after you let go?', answer: 1.96 * (1 - Math.exp(-1.5)), tol: 0.006, unit: 'm/s',
    right: '$1.96(1 − e^(−1.5)) ≈ 1.52$ m/s. In three tenths of a second you’ve gained more than three quarters of your eventual speed. By now the chalk bag is doing $9.8 × 0.3 = 2.94$ m/s.',
    wrong: [
      [1.96 * Math.exp(-1.5), 'That is the gap that remains, $1.96e^(−1.5)$. Your speed is 1.96 minus the gap.', 0.006],
      [2.94, 'That is $gt$, the speed in free fall. The brake has been pulling for most of this time.']
    ],
    hint: 'Put $t = 0.3$ into $1.96(1 − e^(−5t))$. The exponent is $−1.5$.' } },
  { aside: { title: 'Are you allowed to split du/dt into du and dt?', parts: [
    { text: 'If the first line made you uneasy, try doing the whole manoeuvre without ever moving $dt$. Divide by $u$ and stop there.' },
    { eq: '(1/u) du/dt = −1/τ' },
    { text: 'What would you have to differentiate to get that left side? The chain rule gives exactly this expression for the derivative of $ln|u|$. Integrate over time and you’re at the third line of the working.' }
  ] } },
  { aside: { title: 'What happened to u = 0?', parts: [
    { text: 'Imagine being handed the balance equation with no story about a wall. You might divide by $u$ on sight. Try putting $u(t) = 0$ into the original equation and then into the separated one. The first says $0 = 0$. The second asks you to divide by zero.' },
    { text: 'We nearly lost a whole ride. Luckily the final formula includes it again, since $v₀ = v_t$ gives $v = v_t$. Next time you separate an equation, check for solutions that make your divisor zero.' }
  ] } },
  { text: 'At what point did we last need to know we were on a wall? Once we had the equation for the gap, the brake could have been anything. Here’s the result for any fixed equilibrium $x_eq$ and constant $τ > 0$.' },
  { eq: 'dx/dt = (x_eq − x)/τ' },
  { eq: 'x(t) = x_eq + (x₀ − x_eq)e^(−t/τ)', key: true },
  { text: 'Three questions give you the whole curve. Where does it settle? What’s the time constant? Where do you start in relation to the equilibrium?' },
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
  { text: 'Start a stopwatch whenever you like on the way down. Note the gap then, wait one time constant and read it again. You’ll have about 37 % of the gap you wrote down, because $e^(−1) ≈ 0.368$. Start the watch later and the numbers will be smaller. The fraction will be just the same. In each case you’ve closed 63 % of the gap.' },
  { table: { caption: 'One pattern, and what it means for you', columns: ['Elapsed', 'Gap left', 'Gap closed', 'Your clock (s)', 'Your speed (m/s)'],
    rows: [['$τ$', '36.8 %', '63.2 %', '0.2', '1.24'], ['$2τ$', '13.5 %', '86.5 %', '0.4', '1.69'], ['$3τ$', '5.0 %', '95.0 %', '0.6', '1.86'], ['$5τ$', '0.7 %', '99.3 %', '1.0', '1.95']] } },
  { text: '“When do we arrive at terminal speed?” is a tricky question. Starting from rest, we’d have to wait forever. “How close will do?” is much more useful. **After $3τ$ about 5 % of the gap remains. After $5τ$ less than 1 % remains.** On this wall that means 0.6 s and 1 s.' },
  { text: 'You can actually see $τ$ on the speed graph. The straight line follows the freely falling bag. When does the bag reach the climber’s terminal speed? Exactly one time constant after release, since $9.8 × 0.2 = 1.96$. In letters, $v_t = gτ$.',
    gloss: 'This works from any starting value. The first rate is $−u₀/τ$. Hold that rate for one $τ$ and you would cancel the whole signed gap $u₀$.' },
  { figure: 'mpBrakeDesign' },
  { text: 'Try making the climber heavier. The horizontal line moves up and its meeting point with the straight line moves to the right. Both $v_t$ and $τ$ grow in proportion to the mass. Can you move that point back by adjusting the brake?' },
  { text: 'Now run the question backwards. If you want a fraction $f$ of the gap to have **closed**, what fraction should you put into the exponential? The part **left** is $1 − f$. Set $e^(−t/τ) = 1 − f$ and take logarithms.' },
  { eq: 't = −τ ln(1 − f)' },
  { check: { id: 'ninety', kind: 'number', prompt: 'How long after letting go do you reach 90 % of your terminal speed?', answer: 0.2 * Math.log(10), tol: 0.006, unit: 's',
    right: '10 % of the gap is left, so $t = −0.2 ln 0.1 = 0.46$ s. That lies between $2τ$ (86 %) and $3τ$ (95 %), as the table says it should.',
    wrong: [
      [-0.2 * Math.log(0.9), 'You took the logarithm of 0.9, the fraction that has closed. The exponential is the fraction that is **left**, 0.1.', 0.002],
      [0.18, 'That assumes the speed climbs at its first rate all the way. It climbs more slowly as the gap closes.'],
      [0.2, 'After one $τ$ the figure is 63 %. Or did you use the base-10 logarithm? This needs the natural one.', 0.003]
    ],
    hint: 'Which fraction of the gap is left when 90 % has closed? Set $e^(−t/0.2)$ equal to that.' } },
  { text: 'One choice of $f$ has a name of its own. You’ve probably heard it in a very different setting.' },
  { ask: 'How long does it take to lose half the gap?' },
  { text: 'Set $e^(−t/τ) = 1/2$. Taking logarithms gives $t = τ ln 2$, about 0.693 of a time constant. That interval is the **half-life**. On the wall the first 0.139 s cuts the gap in half. The next 0.139 s cuts what remains in half again.',
    gloss: 'Willard Libby could check a carbon date against a second clock. For redwood heartwood, he could count the tree rings.' },
  { text: 'For a much slower clock, consider two numbers given in the 1960 Nobel presentation for Willard Libby. A carbon-14 atom had a mean lifetime of roughly 8,000 years. Yet half the atoms in a sample would be gone in 5,600 years. How can both figures be right?' },
  { eq: 'τ = 5600/(ln 2) ≈ 8079', unit: 'years' },
  { text: 'Picture a large sample. At the half-life, half the original carbon-14 atoms remain. At the mean lifetime, $τ$, about 37 % remain. The atoms that last a long time pull the average up. We’ve used the historical rounded half-life from the speech here.' },
  { drill: { id: 'drill', title: 'Read it, then write it down', make: relaxationDrill } }
] }

const test = { id: 'test', title: 'Test the answer', parts: [
  { text: 'Suppose you find the formula on a scrap of paper. No working, no signature. How much of it can you check before you trust it?' },
  { text: '**Units.** The exponent $t/τ$ is a time divided by a time, so it is a pure number, as an exponent must be. And $gτ$ is m/s² times s, which is a speed.' },
  { text: '**Limits.** At $t = 0$ the exponential is 1 and you start at rest. Much later, $v → v_t$, just as the force balance predicted. Now try to turn the brake off. There’s a snag. As $b$ shrinks, $mg/b$ grows without bound while the bracket shrinks towards zero. Keep $t$ fixed and use $e^(−bt/m) ≈ 1 − bt/m$ for small $bt/m$.',
    gloss: 'The approximation is the first two terms of the Taylor series for an exponential.' },
  { eq: 'v ≈ (mg/b)(bt/m) = gt' },
  { text: 'Out comes the speed of the chalk bag. That’s a demanding test. Two parts of the formula that looked troublesome on their own have combined to give free fall.' },
  { text: '**Substitution.** Work out each side of $dv/dt = 9.8 − 5v$ from the formula, separately.' },
  { derive: { title: 'Do the two sides agree?', lines: [
    ['dv/dt = 1.96 · 5e^(−5t) = 9.8e^(−5t)', 'The left-hand side, by differentiating.'],
    ['9.8 − 5v = 9.8 − 9.8(1 − e^(−5t)) = 9.8e^(−5t)', 'The right-hand side, by putting in the formula.']
  ] } },
  { text: 'They agree at every instant. Even the rough hand calculation has something to tell us. At 0.2 s it gave 1.34 m/s, against 1.24 m/s from the formula. We can account for the direction of the error. Each step borrowed the acceleration at the start and kept it as the true acceleration fell.' },
  { check: { id: 'which-test', kind: 'choice', prompt: 'A classmate writes $v = v_t(1 − e^(−bt))$ for the same ride. Which test shows straight away that it is wrong?', correct: 2,
    options: [
      ['The value at $t = 0$', 'It gives $v = 0$ there, as it should. The slip hides.'],
      ['The value after a long time', 'The exponential still vanishes, so $v → v_t$. The slip hides here too.'],
      ['The units of the exponent', 'The unit of $bt$ is (kg/s) × s = kg, and an exponent cannot have a unit. The curve starts in the right place, ends in the right place, and is wrong everywhere between.']
    ] } }
] }

const worked = { id: 'examples', title: 'Three worked examples', parts: [
  { text: 'Where are you when the chalk bag lands? We can answer that now. Then we’ll give you a metre of slack and see what that costs. For the last example, take the mathematics out on a bicycle and see which parts still work.' },
  { example: { id: 'settle', tag: 'Worked in full', title: 'How much of the wall does the settling use?',
    question: 'You and the bag start from rest. How much wall have you used by the time you close 95 % of the speed gap? Where are you when the bag lands? Find your own landing time and speed.',
    steps: [
      { title: 'Decide what you need', parts: [{ text: 'At $3τ = 0.6$ s about 5 % of the gap remains. But the wall is marked in metres. To turn our graph into a distance, take the area under the speed curve. Measure $y$ down from the top, with $y(0) = 0$.' }] },
      { title: 'Set up the integral', parts: [{ eq: 'y(t) = ∫_0^t v_t(1 − e^(−s/τ)) ds' }] },
      { title: 'Integrate term by term', parts: [
        { text: 'Picture a rectangle of height $v_t$ and width $t$. Its area is the distance you’d cover at terminal speed from the start. Subtract the area between the curve and the top of the rectangle. For that part we need the integral of $e^(−s/τ)$. Its antiderivative is $−τe^(−s/τ)$, which gives $τ(1 − e^(−t/τ))$ between 0 and $t$.' },
        { eq: 'y(t) = v_t[t − τ(1 − e^(−t/τ))]' }] },
      { title: 'Put in the numbers last', parts: [{ eq: 'y(0.6) = 1.96[0.6 − 0.2(1 − e^(−3))] ≈ 1.96 × 0.410 ≈ 0.80', unit: 'm' }] },
      { title: 'Answer the question', parts: [{ text: 'You’re nearly at full speed in the first 0.80 m. For the bag, free fall gives $12 = gt²/2$, so it lands at $t = √(24/9.8) ≈ 1.56$ s. Put that time into $y(t)$ and you’ve fallen only **2.7 m**. You still have more than nine metres to go. By your own landing the exponential is tiny, so $y ≈ v_t(t − τ)$. That gives $t ≈ 12/1.96 + 0.2 ≈ 6.32$ s and a speed of 1.96 m/s to two decimal places.' }] },
      { title: 'Ask whether it is sensible', parts: [{ text: 'Even at 1.96 m/s for the whole first 0.6 s you’d cover only 1.18 m. Starting from rest, 0.80 m makes sense. And what does 1.96 m/s feel like? It’s the speed you’d pick up in free fall through $v²/(2g) ≈ 0.20$ m, about the height of a stair.' }] }
    ],
    remark: 'Why add $0.2$ s to the journey? Look for the bronze area above your curve in the replay. It’s the distance you lost getting up to speed. It grows towards $v_t τ = 0.392$ m. At terminal speed it takes one time constant to make up that distance.' } },
  { figure: 'mpBrakeRide', play: { key: 't', label: 'Play it in real time' } },
  { example: { id: 'slack', tag: 'Decide, then uncover', title: 'One metre of slack', uncover: true,
    question: 'Give the line a metre of slack. For the first 1.0 m you and the chalk bag fall together. Then the line goes tight and the brake begins to turn. Assume a stiff line and a drum light enough to spin up without an appreciable jolt. Find your speed from then on, the time until you are within 5 % of terminal speed, and the hardest pull the brake gives.',
    steps: [
      { ask: 'What has changed since the first ride, and what has not?', title: 'Sort out what is new', parts: [
        { text: 'Reset the stopwatch as the line goes tight. From that instant the old force law applies, so we keep both $v_t = 1.96$ m/s and $τ = 0.2$ s. We’ve changed one piece of information. What speed should we put in at our new zero of time?' }] },
      { ask: 'How fast are you moving when the line goes tight?', title: 'Find the starting speed', parts: [
        { text: 'Until then you are in free fall from rest.' }, { eq: 'v₀ = √(2gh) = √(2 × 9.8 × 1.0) = 4.43', unit: 'm/s' }] },
      { ask: 'Will your speed now rise or fall? Write down $v(t)$.', title: 'Write down the solution', parts: [
        { text: 'You’re falling faster than terminal speed. The signed gap is positive this time. As it shrinks, your speed falls.' }, { eq: 'v = 1.96 + (4.43 − 1.96)e^(−5t) = 1.96 + 2.47e^(−5t)' }] },
      { ask: 'When is the gap down to 5 % of 1.96 m/s?', title: 'Solve for the time', parts: [
        { text: 'Within 5 % means that the gap is $0.05 × 1.96 = 0.098$ m/s.' }, { eq: 't = 0.2 ln(2.47/0.098) = 0.65', unit: 's' },
        { text: 'This is a little more than $3τ$, because the starting gap was larger than $v_t$.' }] },
      { ask: 'When does the brake pull hardest, and how hard?', title: 'Find the hardest pull', parts: [
        { text: 'The pull is $bv$, so it is greatest when you are fastest, which is at the very start.' }, { eq: 'F = 350 × 4.43 = 1550', unit: 'N' }, { text: 'That is 2.3 times your weight.' }] },
      { ask: 'How can you check this without redoing the algebra?', title: 'Check it against the forces', parts: [
        { text: 'Just as the line tightens the net force is about $686 − 1550 = −864$ N. You’re moving down and accelerating up. That’s the combination we need for slowing down. Without slack the pull never exceeds your weight. One metre of slack more than doubles the peak pull in this model.' },
        { art: 'slack', caption: 'The same brake and the same terminal speed, reached from two sides.' }] }
    ] } },
  { example: { id: 'coast', tag: 'Finish it yourself', title: 'A cyclist stops pedalling',
    question: 'A cyclist in a loose jacket stops pedalling on a level road at 10 m/s. Start your watch. For now, keep only air drag and take it proportional to speed squared, so $dv/dt = −kv²$ with $k = 0.005$ per metre. How long to coast down to half speed? Would you bet on the same time for the next halving?',
    steps: [
      { title: 'Read it first', parts: [{ text: 'For every positive $v$ the slope is negative. Only at rest is it zero. So far this looks just like exponential decay. The square on $v$ spoils that guess. Can we still separate the variables?' }] },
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
          { text: 'The first halving took 20 s. The second took 40 s. With this square law every halving takes twice as long as the last. Given just a speedometer and a watch, you now have a way to distinguish this law from exponential decay.' }] }] },
      { title: 'Ask where the model stops working', parts: [{ text: 'The formula gives a positive speed however long you wait. A real cyclist eventually stops. Down at walking pace the air hardly pulls and rolling resistance matters. We left it out before we even started the watch.' }] }
    ] } }
] }

// History adapted from the project's R7-13, “The clouds that ought to have fallen”.
// Keep the historical predictions separate from the new SI example and its idealisations.
const clouds = { id: 'clouds', title: 'Why do clouds stay up?', parts: [
  { beside: 'gallery', parts: [
    { text: 'A speedometer and a watch would do for the cyclist. What if all you have is a clock, a very tall building and a supply of pigs’ bladders?' },
    { text: 'On 27 April 1719 the building was St Paul’s Cathedral in London. John Theophilus Desaguliers wanted to study the resistance of the air. First he had to solve a rather awkward problem. How do you make a pig’s bladder into a sphere?' },
    { text: 'He used a hinged wooden box with a spherical hollow inside. Wet the bladder, shut it inside the box and inflate it against the wood. Open the box and out comes a round balloon. The experimenters timed falls from a gallery with a pendulum and a stopwatch.' },
    { text: 'They tried balls of lead, glass and pasteboard too. In July they went up to the lantern, 272 feet above the floor. Now picture yourself on the floor with the job of timing a bladder. Far overhead, someone releases it alongside a lead ball. When do you start your clock?' },
    { text: 'One answer is to wait until the lead ball **lands**. Now both events you have to time happen at your feet. The first bladder came in 14¾ seconds after the lead. Allow about 4¼ seconds for the lead’s fall and you get **19 seconds**. Up at the lantern, observers timing the whole fall got 19⅜ seconds.' },
    { text: 'Would a better clock settle the difference between two theories that predicted fall times half a second apart? Newton noticed that some bladders fluttered from side to side. He reckoned the flutter alone could prolong a fall by half a second, sometimes a whole second.' },
    { text: 'In the Principia Newton considered resistance proportional to speed, resistance proportional to speed squared, and even a mixture of the two. How might we arrange for the predictions to be so far apart that no one could mistake one for the other?' }
  ] },
  { ask: 'A cloud is full of drops of water. Why hasn’t it fallen past you already?' },
  { text: 'More than a century later, a particularly good answer turned up in a paper about pendulums. In 1851 George Gabriel Stokes used what pendulums had told him about the friction of air, together with his calculation of the drag on a slowly moving sphere, to predict how fast a cloud drop would fall.',
    gloss: 'In the cathedral the fall was made longer by going higher. Stokes changed a different length.' },
  { text: '**Make the drop ten times narrower.** You’ve taken away all but a thousandth of its weight, because weight goes with volume. Yet at the same low speed Stokes’s drag still has a tenth of its old strength. How slowly must the little drop fall for the forces to balance again?' },
  { check: { id: 'cloud-scale', kind: 'choice', prompt: 'Both drops are falling steadily through still air. How does the smaller drop’s terminal speed compare?', correct: 1, options: [
    ['One tenth as fast', 'At a tenth of the radius and a tenth of the speed, the drag would be a hundredth as large. The weight is only a thousandth. Which force would win?'],
    ['One hundredth as fast', 'Shrinking the radius gives one factor of ten in the drag. Reducing the speed supplies the other factor of a hundred. Together they match the thousandfold reduction in weight.'],
    ['One thousandth as fast', 'That would work if the drag coefficient stayed fixed. On the wall you could change the mass and keep the drum. Here, shrinking the drop changes its brake too.']
  ] } },
  { aside: { title: 'Open Stokes’s calculation in the units he used', parts: [
    { text: 'These were predictions for two sizes, made with the air properties Stokes assumed. The rival theory in his comparison took drag proportional to area times speed squared.' },
    { table: { caption: 'Terminal speeds in inches per second', columns: ['Diameter (inches)', 'Stokes', 'Rival theory'],
      rows: [['0.001', '1.593', '32.07'], ['0.0001', '0.01593', '10.14']] } },
    { text: 'Run a finger down each column. The first speed falls by a factor of 100. The rival speed falls by barely more than three. At the smaller size the predictions differ by a factor of about 640. Now we have an experiment worth timing.' }
  ] } },
  { example: { id: 'cloud', tag: 'Worked investigation · Stokes’s law', title: 'A race down the climbing wall',
    question: 'Back at the wall, replace the chalk bag with a spherical water drop of radius 9 µm, nine millionths of a metre. You both start from rest in still air. This time the winner is the first to reach 95 % of its own terminal speed. Who wins? Where is the drop when you land?',
    steps: [
      { title: 'Find the new brake', parts: [
        { text: 'Use $a$ for the radius. For a sphere moving slowly, Stokes’s law gives $b = 6πηa$. The Greek letter $η$ (eta) measures the viscosity of the air. Take $η = 1.8 × 10^(−5)$ kg/(m s) at 20 °C, and water density $ρ = 1000$ kg/m³. Ignore buoyancy, evaporation and any change of shape.' },
        { eq: 'm = (4πa³/3)ρ' },
        { text: 'Check the units before putting in the radius. Multiplying viscosity by length gives kg/s, just what we need for $b$.' }
      ] },
      { title: 'Keep the old clock', parts: [
        { text: 'Keep down positive. The drop obeys $m dv/dt = mg − bv$ with $v(0) = 0$. We can borrow the climber’s whole solution. Before reaching for a calculator, look for the powers of the radius that cancel.' },
        { eq: 'τ = m/b = (4πa³ρ/3)/(6πηa) = (2ρa²)/(9η)' },
        { eq: 'τ = (2 × 1000 × (9 × 10^(−6))²)/(9 × 1.8 × 10^(−5)) = 0.001', unit: 's' },
        { text: 'The drop is there in about 3 milliseconds. You take 600 milliseconds. The drop wins by a factor of 200.' }
      ] },
      { title: 'Ask what it won', parts: [
        { eq: 'v_t = gτ = 9.8 × 0.001 = 0.0098', unit: 'm/s' },
        { text: 'It had very little speed to gain. At release you both accelerate at $g$, but its terminal speed is only 9.8 millimetres per second.' },
        { eq: 'y(6.32) ≈ 0.0098(6.32 − 0.001) ≈ 0.062', unit: 'm' },
        { text: 'You’re on the mat. **The drop has fallen about six centimetres.** Even at full speed it would need about $12/0.0098$ seconds, a little over 20 minutes, to come down the wall.' }
      ] }
    ],
    remark: 'We dropped a single sphere in still air. This explains how slowly water can fall relative to the air. It cannot tell you where a whole cloud will be in twenty minutes.' } },
  { figure: 'mpCloud' },
  { ask: 'What if the air itself rises by one centimetre each second?' },
  { text: 'Ride with the air and you see the drop sink at 9.8 mm/s. Stand on the ground and the air itself is going up at 10 mm/s. The very same drop is **rising at 0.2 mm/s**. A cloud can stay aloft even while its drops are falling through the air.' },
  { aside: { title: 'Why doesn’t that breeze hold up rain?', parts: [
    { text: 'At low speeds the viscous force grows in proportion to speed. Compare the sizes of two possible terms, $bv$ and $cv²$. Their ratio $cv²/(bv) = cv/b$ grows with speed. When it is tiny, dropping the quadratic term makes little difference. When it approaches one, both matter. At the speed Stokes predicted for a drop 0.001 inch across, he estimated that the rival quadratic resistance amounted to less than 1/400 of the weight.' },
    { text: 'Now try a drop of radius 1 mm. Extending the small-drop formula gives $0.0098(1000/9)² ≈ 121$ m/s. That huge result is a warning. For a larger, faster drop the air’s inertia matters and the small, slow sphere assumption fails. A quadratic term can become important. There is no single speed where every object switches laws.' },
    { text: 'We can still answer the question at the speed of the breeze. At 10 mm/s the large drop would need vastly more supporting force than the tiny one. Its weight grew as the cube of the radius. Even a drag proportional to area at a fixed speed grows only as the square. The rain falls through the updraft.' }
  ] } },
  { text: 'Suppose the drops are too small for you to measure their widths directly. You can still time them. In a chamber of still air two drops of the same liquid pass between the same two marks at their terminal speeds. One takes 8 s, the other 18 s.' },
  { check: { id: 'cloud-inverse', kind: 'number', prompt: 'The slower drop has radius 4 µm. What is the radius of the faster one?', unit: 'µm', answer: 6, tol: 0.01,
    right: 'For the same distance the speed ratio is $18/8 = 2.25$. Since $v_t$ varies as $a²$, the radius ratio is $√(2.25) = 1.5$. The faster drop has radius $4 × 1.5 = 6$ µm. Check by running it forwards. In 8 s it covers the same distance as the smaller one in $8 × 2.25 = 18$ s.',
    wrong: [[9, 'That makes the radii proportional to the speeds. Which power of the radius survived in $m/b$?'],
      [8 / 3, 'The faster drop must be larger. For a fixed distance, less time means more speed. Which time belongs on top?', 0.01],
      [1.5, 'That is the ratio of the radii. The question asks for a radius in micrometres.'],
      [12, 'That is how far across the larger sphere is. The radius goes only from its centre to its surface.']],
    hint: 'Call the distance between the marks $L$. Divide $L/8$ by $L/18$. How do you turn that speed ratio into a radius ratio?' } },
  { after: 'cloud-inverse', parts: [
    { ask: 'Have those two times just proved Stokes’s law?' },
    { text: '“My 6 µm drop takes exactly the time Stokes predicts.” A sceptical friend needs only one question. “How did you find out it was 6 µm?” We used Stokes’s law to get the radius in the first place. What else would we need to measure?' },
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
    { text: 'For the cloud experiment we wanted two drops of different sizes. Robert Millikan wanted the luxury of timing **the same drop** over and over. If it shrank as he watched, how could he tell a change of weight from a change of electric charge?' },
    { text: 'In his Nobel lecture Millikan described spraying oil from an atomizer. A tiny drop drifted through a pinhole into the space between two metal plates. A switch let him turn the electric field on and off. He could change the drop’s charge by letting it catch ions from the air.' },
    { text: 'Think what that switch could tell him. With the drop discharged, he could switch on the field and see no change in the fall time within the precision of the experiment. Give the drop a single unit of charge of the right sign and the same switch could send it **upwards**.' }
  ] },
  { aside: { title: 'Try Millikan’s oil-drop experiment with his four mean rise times', parts: [
    { text: 'Follow one drop over 13.03 mm. With the field off it took 120.35 s on average to fall that far. With the field on, Millikan recorded four mean rise times for four charges. Look at the two longest, 67.73 s and 26.40 s. If the charge doubled, why didn’t the time simply halve?' },
    { figure: 'mpOilDrop' },
    { text: 'Here’s a clue. Imagine turning the field down until the drop hangs motionless. Its speed is zero. Is the electric force zero? It’s holding up the entire drop.' },
    { text: 'Keep down positive, as on the climbing wall. Pair the fall with the slowest rise. Divide the distance by each time and give the rise a minus sign.' },
    { eq: 'v_off = 13.03/120.35', unit: 'mm/s' },
    { eq: 'v_on = −13.03/67.73', unit: 'mm/s' },
    { text: 'Trace the arrow from the downward velocity to the upward one. It runs all the way to zero and then keeps going. That’s why the change in velocity has magnitude equal to the **sum** of the speeds.' },
    { eq: 'v_off − v_on ≈ 0.3006', unit: 'mm/s' },
    { text: 'Try the 26.40 s rise. You get 0.6018 mm/s, almost exactly twice the first change. The field has to overcome the same downward drift each time. That is why doubling its effect more than doubles the rise speed.' },
    { text: 'How does this get us from a stopwatch to a force? Use our cloud model again, with linear drag $−bv$ and buoyancy neglected. Let $W$ be the drop’s weight and $F$ the size of the upward electric force. At each terminal velocity $dv/dt = 0$. Write the force balance twice.' },
    { derive: { title: 'One drop, two equilibria', lines: [
      ['0 = W − bv_off', 'With the field off, drag holds the weight in balance.'],
      ['0 = W − F − bv_on', 'With the field on, the drop rises. Now $v_on < 0$, so $−bv_on > 0$. Drag points down.'],
      ['F = b(v_off − v_on)', 'Subtract. The same weight appears in both lines, so it cancels.']
    ] } },
    { text: 'Divide one electric force by another and even $b$ drops out. Now we can see the price of losing a little oil between trips. Both $W$ and $b$ could change.' },
    { text: 'Out of those rather unpromising stopwatch readings come the force ratios **1.00, 2.00, 2.99, 4.00**. In a fixed field the force measures the charge. There, almost in whole numbers, is Millikan’s evidence for units of electric charge.' },
    { check: { id: 'oil-scale', label: 'Oil drop · Test the ruler', kind: 'choice', prompt: 'Suppose the distance marked on the ruler was 5 % too large for every trip. Which conclusion survives?', correct: 1, options: [
      ['All the speeds are still right', 'Each speed uses the marked distance divided by the time. What happens to that numerator?'],
      ['The ratios of electric forces stay the same', 'Each speed is 1.05 times the true value. The differences scale by 1.05 too. In the ratio of two differences the common factor cancels.'],
      ['Only the first force is wrong', 'The same ruler was used on every trip. Which rise escaped the error?']
    ] } },
    { text: 'Measuring the size of one unit was a separate problem. For drops this small Millikan had to investigate how to correct Stokes’s law. The ratios let us see the pattern before we know the correction.' }
  ] } },
  { aside: { title: 'The experiments, the paper and the model', parts: [
    { small: 'For the gallery experiment, see Charles Leedham-Green, “Desaguliers, Hogs’ bladders, and St Paul’s cathedral” (2021), on the experiments in Book II of Newton’s Principia.' },
    { small: 'Isaac Newton, Principia, Book II, Section VII, Experiment 14, gives the July timings and the warning about flutter. On the first trial the floor observers’ timings give 19 seconds. The observers above recorded 19⅜ seconds.' },
    { small: 'For the original cloud calculation, see G. G. Stokes, On the Effect of the Internal Friction of Fluids on the Motion of Pendulums (1851), §43, following equation (127). The table gives his predictions. The wall race uses our own sizes and numbers.' },
    { small: 'Robert A. Millikan, “The electron and the light-quant from the experimental point of view”, Nobel lecture, 23 May 1924, pp. 56–59. The distance and mean times come from Table 1 on p. 57. The arrows and ratios are our calculations from those rounded means.' }
  ] } }
] }

const slip = { id: 'slip', title: 'Find the slip', parts: [
  { text: 'Someone hands you this solution of $dx/dt = 6 − 2x$ with $x(0) = 0$. It passes the starting-value test. Cover the working and predict which way $x$ should move. Then find the first line you would challenge.' },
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
    right: '$x = 3(1 − e^(−2t))$, so at $t = 0.5$ you get $3(1 − e^(−1)) ≈ 1.90$. It’s on its way up from zero towards 3, just as the original equation promised.',
    wrong: [
      [3 * (1 - Math.exp(-0.5)), 'The exponent is $−2t$, which is $−1$ at $t = 0.5$.', 0.006],
      [3 - 3 * Math.exp(0.5), 'This still has the growing exponential of line 4.', 0.01],
      [3 * Math.exp(-1), 'That is the gap that is left. Subtract it from 3.', 0.006]
    ],
    hint: 'The equilibrium is 3, $τ = 1/2$ and the start is 0. Write the solution straight down.' } }
] }

const moving = { id: 'moving', title: 'When the target moves', parts: [
  { beside: 'balloon', parts: [
    { text: 'What if the balance point itself moved while you were trying to reach it? A thermometer on a weather balloon has exactly that problem.' },
    { text: 'The balloon climbs at 5 m/s. On this day the air gets 6.0 °C colder with every kilometre of height. The thermometer has a time constant of 20 s. At launch its reading agrees exactly with the air.' },
    { ask: 'If you give the thermometer long enough, will it catch up?' },
    { text: 'Each second the balloon climbs 5 m into air another 0.030 °C colder. Call that cooling rate $r = 0.030$ °C per second. The air temperature $A(t)$ falls steadily. The thermometer reading $T$ obeys' },
    { eq: 'dT/dt = (A(t) − T)/τ' }
  ] },
  { text: 'For a moment, suppose the thermometer could keep up perfectly. If $T = A$, what does the equation say? The reading would stand still, just as the air was getting colder. To keep the reading moving down, the thermometer **has to be warmer** than the air. How much warmer would let it keep pace?' },
  { check: { id: 'lag-size', kind: 'number', prompt: 'Suppose the reading and the air are both falling at 0.030 °C per second. How large is the gap between them?', answer: 0.6, tol: 0.003, unit: '°C',
    right: 'The reading has to lose $r$ degrees per second. That takes a gap of $rτ = 0.030 × 20 = 0.60$ °C. Eventually the two temperatures fall almost in step, with the thermometer still reading 0.60 °C too warm.',
    wrong: [
      [0.0015, 'You divided the rate by the time constant. The rate is the gap divided by $τ$, so the gap is the rate **times** $τ$.', 0.0002],
      [0, 'With no gap the reading would stop falling, and the air would move away from it again.'],
      [0.03, 'That is how far the air cools in one second. How much will it cool in one time constant?']
    ],
    hint: 'Set gap$/τ$ equal to 0.030 °C per second.' } },
  { check: { id: 'lag-delay', kind: 'choice', prompt: 'Once it has settled, the reading falls along a straight line beside the air temperature. Which temperature does the thermometer show at each moment?', correct: 2, options: [
    ['The average of the air temperatures since launch', 'An average over the whole climb would fall further and further behind. This gap stays the same.'],
    ['The temperature of the air 20 m below', 'The delay is 20 s, not 20 m. In 20 s the balloon climbs 100 m.'],
    ['The temperature of the air 20 s ago', 'The air cools by 0.60 °C in 20 s, so a gap of 0.60 °C is a delay of 20 s. That is one time constant, whatever the speed of the balloon.']] } },
  { figure: 'mpMovingTarget' },
  { text: 'Look at a peak of the reading. For one instant its slope is zero. The equation says that can happen only when the reading agrees with the air. **Every smooth interior peak or dip of the reading lies on the target curve.** To check a meeting of the curves, look on both sides. Does the slope change sign?',
    gloss: 'A slow instrument flattens a fast swing and reports it late. If you want to see the swing, choose an instrument whose time constant is much shorter than one swing.' },
  { text: 'Can we recover the whole climb? The difference $A(t) − T$ mixes time and temperature in a way we can’t separate directly. Try following the gap again. This time, when you differentiate it, remember that both ends of the gap are moving.' },
  { derive: { title: 'The gap has a target of its own', key: 3, lines: [
    ['u = T − A', 'How much too warm the reading is.'],
    ['du/dt = dT/dt − dA/dt', 'Both of them change now.'],
    ['du/dt = −u/τ + r', 'The reading obeys its equation, and the air changes at the rate $−r$.'],
    ['du/dt = (rτ − u)/τ', 'Take out $1/τ$. This is the equation you have already solved. Its target is $rτ$, and it stands still.']
  ] } },
  { text: 'So the thermometer has a moving target and its error has a fixed one. The error starts at zero. We already know that curve.' },
  { eq: 'u(t) = rτ(1 − e^(−t/τ))' },
  { check: { id: 'lag-at', kind: 'number', prompt: 'How much too warm is the reading 30 s after launch?', answer: 0.6 * (1 - Math.exp(-1.5)), tol: 0.006, unit: '°C',
    right: '$0.60(1 − e^(−1.5)) ≈ 0.47$ °C. Does that exponent look familiar? The thermometer after 30 s and the climber after 0.3 s are both one and a half time constants into the experiment.',
    wrong: [
      [0.6 * Math.exp(-1.5), 'That is how far the gap still has to grow. Subtract it from 0.60 °C.', 0.006],
      [0.6, 'That is the settled value. At 30 s it is not there yet.'],
      [0.9, 'That is how far the air has cooled in 30 s. The thermometer has followed part of the way.']
    ],
    hint: 'Put $t = 30$ and $τ = 20$ into $rτ(1 − e^(−t/τ))$, with $rτ = 0.60$ °C.' } },
  { text: 'Should we move every reading back by 20 s? At launch that would put the reading before the balloon ever left the ground. At 30 s the gap is worth only 15.5 s of cooling. **One time constant is the eventual delay for a steady drift.** For a swinging temperature, sliding the curve back in time can’t restore the lost height of the peaks.' },
  { aside: { title: 'Where have you met this delay before?', parts: [
    { text: 'In the first worked example, the distance you had fallen approached the line $y = v_t(t − τ)$. You gradually slipped one time constant behind a climber who moved at $v_t$ from the start. Put the **exact** distance $y = v_t[t − τ(1 − e^(−t/τ))]$ into the right-hand side below and you get $v_t(1 − e^(−t/τ))$, which is your speed.' },
    { eq: 'dy/dt = (v_t t − y)/τ' },
    { text: 'Your distance chases the moving target $v_t t$, with the same time constant as your speed. The bronze area on the wall graph and the error on the thermometer tell the same story.' }
  ] } },
  { ask: 'Can you tell when a gust went by after the air is warm again?' },
  { text: 'Two identical probes start in air at 15 °C and read 15 °C. Give each ten seconds of cold air at 9 °C, then return it to 15 °C. The first gust starts at 5 s, the second at 35 s. Both probes have a time constant of 15 s.' },
  { check: { id: 'gust-order', label: 'Two gusts', kind: 'choice', prompt: 'At 60 s, which probe reads colder?', correct: 2, options: [
    ['The one that met the gust early', 'During the gust the probe cools. Once the gust ends, which way does the gap drive it?'],
    ['They agree because the average air temperatures agree', 'That would fit a recorder that adds up every second with equal weight. Does the probe keep all of an earlier change?'],
    ['The one that met the gust late', 'Both cool by the same amount. The later probe has only 15 s to recover, while the earlier one has 45 s.']
  ] } },
  { figure: 'mpProbeMemory' },
  { aside: { title: 'How can an area tell us what the probe remembers?', parts: [
    { text: 'The cold air is 6 °C cooler than everything else the probe has met. If it accounts for 10 % of the reading, the dial will sit 0.6 °C below 15 °C. How much of the reading really comes from the gust?' },
    { text: 'Follow the late gust. At 35 s the probe still reads 15 °C. During the next 10 s it closes a fraction $1 − e^(−10/15)$ of the 6 °C gap. Now start a second clock. Once the warm air returns, the cooling you just calculated begins to fade. By 60 s only $e^(−15/15)$ of it remains.' },
    { eq: 'T(60) = 15 − 6(1 − e^(−10/15))e^(−15/15) ≈ 13.93', unit: '°C' },
    { text: 'Move the gust 30 s earlier. The cooling gets two extra time constants to fade. Its effect shrinks by a factor $e^(−2)$ and the probe reads 14.85 °C. If you’d recorded only the average air temperature, 14 °C in both cases, you’d have thrown away the very information that separates these readings.' },
    { text: 'Now imagine a very short gust lasting $Δs$, starting at time $s$. The fraction picked up during it is about $Δs/τ$. To find what survives at time $t$, multiply by the decay since then. As we narrow the interval, the weight per second approaches the height of the lower curve.' },
    { eq: 'w(s) = e^(−(t − s)/τ)/τ' },
    { text: 'Fix the moment $t$ when you read the dial. Slide a finger along the bottom axis, through earlier times $s$. Multiply the height by a narrow strip of time. The seconds cancel, leaving a fraction. Add the strips under the gust to find its share. Over the whole history the area is $1 − e^(−t/τ)$. The missing $e^(−t/τ)$ is the share of the starting reading. Try **At launch**. How much of the dial belongs to that first reading then?' }
  ] } },
  { text: 'Our trick with the gap worked neatly because the balloon climbed through a steady temperature gradient. For more complicated journeys an **integrating factor** turns the two terms involving the reading and its derivative into the derivative of one product.',
    gloss: 'In 1739–40 Alexis Clairaut showed that a factor like this exists for every first-order linear equation. Euler was working on the same question. The useful surprise is that you can find the factor before you know the solution.', link: [math('de-integrating-factor'), 'It has a lesson of its own.'] }
] }

const problems = { id: 'problems', title: 'Problems', parts: [
  { problemIndex: true },
  { text: 'A useful habit for these problems is to write down one thing you expect the answer to do before you touch the numbers. Keep that prediction in sight. If you get stuck, open one hint at a time. After you’ve tried each part you can compare your route with the full solution.' },
  { ask: 'Core problems · Find the time, the target or the distance' },
  { problem: { id: 'delay', title: 'A delay circuit', art: 'circuit',
    story: 'You want an alarm to wait a few seconds after you throw a switch. Here’s a way to make it wait. Let a 9.0 V battery charge an empty 100 µF capacitor through a 22 kΩ resistor. Sound the alarm when the voltage $V$ across the capacitor reaches 6.0 V. The battery voltage is shared between resistor and capacitor, $V_b = RI + V$, and the charging current is $I = C dV/dt$.',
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
      { text: 'The alarm sounds two thirds of the way to 9 V. That’s just beyond the 63 % mark, so a time just over 2.2 s is what we’d expect.' }
    ] } },
  { problem: { id: 'thermometer', title: 'The thermometer that does not wait', art: 'probe',
    story: 'A thermometer beeps after 20 s. The probe under your tongue is still warming up. It started at 22.0 °C, read 30.0 °C at 10 s and has only just reached 34.0 °C. The display already shows its prediction of the final temperature $T_f$. Can you match it? Assume $dT/dt = (T_f − T)/τ$ with a constant $T_f$.',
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
      { text: 'Look at the gains, 8 °C and then 4 °C. Why should these tell us about the gap we can’t see? Each 10 s interval closes the same fraction of the gap. So if the second gain is half the first, the gap at 10 s must be half the original gap. The first gain of 8 °C used up half of 16 °C. That puts $T_f$ at $22 + 16 = 38$ °C.' },
      { text: 'From $e^(−10/τ) = 1/2$ comes $τ = 10/(ln 2) = 14.4$ s. The probe comes within 0.1 °C when $16e^(−t/τ) = 0.1$, at $t = 14.4 ln 160 = 73$ s.' },
      { text: 'After 73 s about 7.3 halvings have gone by, and $16/2^(7.3) ≈ 0.10$. Now try nudging the last reading up by 0.1 °C. The prediction moves by about 0.4 °C. If you were designing the instrument, you’d want more than three readings.' }
    ] } },
  { problem: { id: 'fins', title: 'Magnets at the end of the ride', art: 'track',
    story: 'You’re laying out the final level stretch of a roller coaster. A 3000 kg train enters at 14 m/s. Metal fins under the train pass between magnets that hold it back with a force $bv$, where $b = 6000$ kg/s. Ignore every other horizontal force. How much track should you allow for braking?',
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
          [8 * 0.5 * Math.log(7), 'That multiplies the time by the average of 14 and 2, as if the speed fell in a straight line with time. Check the shape of the curve.', 0.05]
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
      { text: 'The track designer has a tape measure. Can we predict how much speed the train loses per metre? Divide $dv/dt = −v/τ$ by $dx/dt = v$ while the train is moving.' },
      { eq: 'dv/dx = −1/τ = −2' },
      { text: 'The train loses 2 m/s in every metre, whatever its speed. Losing 12 m/s takes 6.0 m. The speed is exponential in time and a straight line in distance.' },
      { text: 'Extend that line and it hits zero at 7 m. Will the train ever get there? In this model each remaining centimetre takes longer than the last and the speed stays positive at every finite time. Even at rest the magnets couldn’t hold the train in place, because $bv$ would be zero.' }
    ] } },
  { ask: 'Applications · Design a brake, catch a peak and test a law' },
  { problem: { id: 'choose-brake', title: 'Choose the brake',
    story: 'You can fit just one drum to a new 12 m wall. A 40 kg climber and a 120 kg climber will use it, and so will everyone in between. In our model each starts from rest and must land at 2.5 m/s or less. You can choose any brake constant $b$.',
    parts: [
      { id: 'choose-b', kind: 'number', prompt: 'Use terminal speed as an upper bound. What is the smallest $b$ that keeps that bound at or below the limit? Give the exact minimum or the smallest whole number that works.', answer: 120 * 9.8 / 2.5, tol: 0, roundUp: true, unit: 'kg/s',
        right: 'The heaviest climber sets the bound. Solve $120 × 9.8/b ≤ 2.5$ to get $b ≥ 470.4$ kg/s. To meet the bound with a whole number, round up to 471. This climber is within 5 % of terminal speed after about 1.3 m.',
        wrong: [
          [470, 'Rounding down breaks the bound. Try $120 × 9.8/470$ and compare with 2.5. Give the exact minimum or round up to the first whole number.', 0.39],
          [40 * 9.8 / 2.5, 'That sets the 40 kg climber’s terminal speed to 2.5 m/s. For the 120 kg climber the bound is three times as high. Which mass should set the limit?', 1],
          [80 * 9.8 / 2.5, 'That suits the average climber. Who lands fastest?', 1]
        ],
        hint: 'Terminal speed is $mg/b$. Which climber sets the limit?' },
      { id: 'choose-light', kind: 'number', prompt: 'With that brake, at what speed does a 40 kg climber land?', answer: 2.5 / 3, tol: 0.006, unit: 'm/s',
        right: 'One third of the mass gives one third of the terminal speed. With this brake both climbers are very close to their limits by the mat. The lighter one takes more than 14 s to come down, the heavier about 5 s.',
        wrong: [[2.5, 'That is the 120 kg climber’s speed. Terminal speed is proportional to mass.']],
        hint: 'Terminal speed is proportional to mass.' },
      { id: 'choose-law', kind: 'choice', prompt: 'You want the ratio of the heavy and light climbers’ **terminal speeds** to be closer to 1. Which change to the brake would help?', correct: 1, options: [
        ['A pull of $bv$ with a larger $b$', 'Both terminal speeds fall in the same proportion. Divide one by the other and $b$ cancels. The ratio is still 3 to 1.'],
        ['A pull of $cv²$ instead of $bv$', 'Now $mg = cv_t²$, so $v_t$ is proportional to the square root of the mass. The ratio falls from 3 to $√3 ≈ 1.7$.'],
        ['A pull of $c√v$ instead of $bv$', 'Now $mg = c√v_t$, so $v_t$ is proportional to $m²$, and the ratio grows to 9.']] }
    ],
    hints: [
      'From rest, $v_t = mg/b$ is an upper bound even on a short wall.',
      'The limit has to hold for the climber who lands fastest.',
      'For the last part, set the pull equal to $mg$ for each law and see how $v_t$ depends on $m$.'
    ],
    solution: [
      { text: 'Who needs the most braking? Since $mg/b$ increases with mass, design for 120 kg. From rest the speed approaches that bound from below. Setting the bound to 2.5 m/s gives $b = 120 × 9.8/2.5 = 470.4$ kg/s. Rounding down to 470 would break the bound. At 470.4 the heaviest climber has $τ ≈ 0.26$ s and nearly 20 time constants before landing. The lightest lands at about $40 × 9.8/470.4 ≈ 0.83$ m/s.' },
      { text: 'For a pull $cv^n$, balancing $mg$ against $cv_t^n$ makes $v_t$ proportional to $m^(1/n)$. A mass ratio of 3 gives a terminal speed ratio of $3^(1/n)$. That’s 3 for $n = 1$, about 1.7 for $n = 2$, and 9 for $n = ½$.' },
      { ask: 'What if the wall were only half a metre high?' },
      { text: 'At release both climbers accelerate at $g$. Give them very little room to fall and they’ll reach the mat at nearly the same speed. How far do you have to let them fall before the ratio of their terminal speeds is a good guide?' },
      { figure: 'mpWallHeight' },
      { text: 'Each dot comes from the distance formula in the first worked example. Try a time. If the climber hasn’t reached the mat, try a later one. If the formula takes you through the floor, try an earlier one. Narrow the interval until you know when each climber lands, then read each speed at its own landing time.' }
    ] } },
  { problem: { id: 'tea', title: 'How hot was the tea?', art: 'cup',
    story: 'The tea is cooling. The thermometer you’ve just dipped into it is getting hotter. At what instant would you trust the reading? Both the room and the thermometer start at 20 °C. The tea is $60e^(−t/300)$ °C above room temperature after $t$ seconds. The thermometer has a time constant of 30 s. A friend claims its reading **above room temperature** is $x = (200/3)(e^(−t/300) − e^(−t/30))$ °C.',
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
      { text: 'Keep the fraction $200/3$ through the calculation. If you round it to 66.7 now, the two sides won’t quite agree.' },
      { eq: 'dx/dt + x/30 = (200/3)(1/30 − 1/300)e^(−t/300) = (200/3) × 0.03 e^(−t/300) = 2e^(−t/300)' },
      { text: 'The terms in $e^(−t/30)$ cancel, and the rest agrees. The formula is right.' },
      { text: 'The reading peaks where it meets the tea, at $e^(0.03t) = 10$, so $t = 77$ s. The tea is then 46.5 °C above the room, and the thermometer shows 66.5 °C.' },
      { art: 'teaPeak' },
      { text: 'For one instant the thermometer gives the exact temperature of the tea. Just before it, the reading is too low and rising. Just after it, the reading is too high and falling. We could see that coming before we knew when it would happen.' }
    ] } },
  { problem: { id: 'quadratic', title: 'When the drag goes as the square', tag: 'Stretch',
    story: 'Return to the argument in the cathedral. Could two different drag laws give you the same terminal speed? Drop a 0.20 kg ball from rest. Take the drag to be $cv²$ with $c = 0.010$ kg/m, so $m dv/dt = mg − cv²$. Here’s a start on the integration. With $v_t$ for the terminal speed, separation gives $dv/(1 − (v/v_t)²) = g dt$. The left side integrates to $v_t tanh^(−1)(v/v_t)$.',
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
      { text: 'Balance weight against drag to get $v_t = √(mg/c) = 14$ m/s. Use the start from rest to fix the integration constant at zero. Take the hyperbolic tangent of both sides to get' },
      { eq: 'v(t) = v_t tanh(gt/v_t)' },
      { text: 'At $t = v_t/g$ this gives $14 tanh 1 ≈ 10.7$ m/s, or 76 % of terminal speed. The matched linear model gives 63 %. To see why, imagine both balls moving at half terminal speed. Linear drag already balances half the weight. Quadratic drag balances only a quarter.' },
      { figure: 'mpDragRace' },
      { text: 'Why does the second plot pull the curves apart? Write $z = v/v_t$. In the linear model the acceleration is $g(1 − z)$. In the quadratic model it is $g(1 − z²) = g(1 − z)(1 + z)$. For the same small gap, $z$ is close to 1. The quadratic ball then has nearly twice the acceleration. Its gap shrinks about twice as fast in fractional terms. That is why the dashed line ends up twice as steep on the log plot.' },
      { text: 'At small $t$, $tanh(gt/v_t) ≈ gt/v_t$, so we recover free fall again. The two curves leave the starting line together and level off at the same height. If the middle of the curve is hard to measure, try changing the mass while keeping the shape and size fixed. The two laws then predict different terminal speeds.' }
    ] } }
] }

const computer = { id: 'computer', title: 'Check it by computer', parts: [
  { text: 'The hand calculation was getting repetitive after four steps. That makes it a fine job for a loop. Before you run it, predict which side of the exact curve the first few points will land on. The example uses an imaginary $m = 2$ kg and $b = 0.5$ kg/s to stretch the time constant from 0.2 s to 4 s.' },
  { aside: { title: 'A test before you run the code · Is the sensor broken?', parts: [
    { text: 'A colleague brings you two records of the same experiment. On the bench a sensor reads 8 °C above a fixed reference, then 4 °C above at 12 s and 2 °C above at 24 s. In the simulation it swings from side to side and each swing gets bigger. Assume the real error follows a single exponential. Could the computer be doing exactly what it was told?' },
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
      { text: 'Run the same 36 s with shorter steps. All the rows end at the same instant. Find a row that gets the sign right but still gives a poor estimate of the size.' },
      { experiment: 'sensor-step', label: 'Open the sensor experiment in Python' }
    ] }
  ] } }
] }

const keep = { id: 'keep', title: 'What to keep', parts: [
  { check: { id: 'which-kind', kind: 'match', prompt: 'Someone has rubbed the names off seven equations. Can you recognise what each one will do just by reading its right-hand side?',
    options: ['Settles exponentially', 'Runs away exponentially', 'Separable, not exponential', 'Just integrate over time', 'Chases a moving target'], rows: [
      ['$dT/dt = −0.1(T − 20)$', 0, 'A drink cooling in a room at 20 °C. The equilibrium is 20 and $τ = 10$.', 'Try a temperature just above 20. Does it rise or fall?'],
      ['$dv/dt = −0.005v²$', 2, 'The coasting cyclist. Separate it, and a power law comes out.', 'If you double the speed, does the loss rate double or quadruple?'],
      ['$dq/dt = 4 − t$', 3, 'The right-hand side contains only $t$, so one integration finishes it.', 'Does the rate depend on the current charge at all?'],
      ['$dN/dt = 0.3N$', 1, 'The equilibrium is 0, but the rate has the same sign as $N$, so $N$ moves away from it. A population with plenty of food grows like this.', 'Start with a positive population. Which way does its distance from zero change?'],
      ['$dI/dt = 50 − 10I$', 0, 'The current building up in a coil. The equilibrium is 5 and $τ = 0.1$.', 'Set the rate to zero, then test a current just below that value.'],
      ['$dh/dt = −0.2√h$', 2, 'Water draining from a tank. Separating gives $dh/√h = −0.2 dt$. This one does reach zero, in a finite time.', 'Compare the rates at heights 1 and 4. Does a fourfold height give a fourfold rate?'],
      ['$dT/dt = (18 − 0.01t − T)/30$', 4, 'A thermometer in a room that is slowly cooling. The target drifts at 0.01 °C per second, so the reading settles 30 s behind it, 0.30 °C too warm.', 'Set the numerator to zero. Does the resulting temperature stay fixed as time passes?']
    ] } },
  { text: 'Suppose tomorrow’s problem looks nothing like a climbing wall. Where would you start?' },
  { list: [
    '**Balance.** What makes your quantity increase? What makes it decrease? Write down the rates before putting in numbers.',
    '**Read.** Where is the rate zero? Does that point move? Which way do the arrows go on either side?',
    '**Separate.** Can you collect all the time terms on one side? Would following the gap make it easier? Check what you divide by.',
    '**Start.** Which solution starts in the right place? Fix the constant or put the starting value into the limits.',
    '**Test.** Do the units and limits make sense? Does the slope agree with the original equation all along the curve?'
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
      'You said that the speed peaks and then drops. With a metre of slack you’d see just that. With the line taut from the start, the gap to 1.96 m/s keeps shrinking without ever changing sign. There’s no overshoot to bring you back from.',
      'You said that the speed climbs quickly and then settles. Now you can explain why. Every time the gap halves, the acceleration halves with it.',
      'You said that the speed is steady from the start. At the instant you let go the brake does not pull at all, so you begin with the full 9.8 m/s². The speed is nearly steady only after about 0.6 s.'
    ],
    answer: 'You land after 6.32 s at 1.96 m/s, about 7 km/h. The chalk bag has been on the mat for almost five seconds. And for that first instant you had exactly the same acceleration.',
    number: value => 'Your guess for the landing speed was ' + value + ' m/s.'
  } },
  { explain: { id: 'explain', prompt: 'A friend says, “The brake kicks in once you are going fast enough.” In two or three sentences, tell them what really happens.',
    answer: 'At release you and the chalk bag accelerate together. As soon as the line moves, the brake pulls. Twice the speed gives twice the pull. The closer that pull gets to balancing your weight, the less acceleration you have left. That’s why the speed curve bends over so smoothly towards 1.96 m/s.',
    points: [
      ['The brake starts pulling as soon as there is motion.', 'balance'],
      ['The pull grows with the speed.', 'balance'],
      ['The speed levels off where the pull equals the weight.', 'read'],
      ['The speed gets there gradually, because the rate shrinks with the gap.', 'step']
    ] } },
  { loose: { title: 'Loose ends', some: 'Here are the questions you missed or opened the working for. Pick one and see how far you can get this time on your own.',
    none: 'Every answer you have checked is right.', blank: 'Answers that you get wrong, or whose working you open, will be listed here so that you can come back to them.' } }
] }

// Retrieval after a delay. The cases are new, so a remembered number does not help.
const later = { id: 'later', title: 'Come back in a day or two', parts: [
  { text: 'When you come back, try these without scrolling up. Sketch what you expect to happen before you calculate. If you’ve forgotten the formula, see how far a balance and a starting value will take you.' },
  { later: { button: 'Open the five questions', wait: 'These five questions are worth more tomorrow than today. The lesson will offer them at the top of the page when you come back.', parts: [
    { check: { id: 'later-settle', kind: 'number', prompt: 'A machine puts 30 g of stage fog into a hall every minute. The fans remove fog continuously at a rate of 0.25 times the current mass per minute, so $dm/dt = 30 − 0.25m$. How much fog does the hall settle at?', answer: 120, tol: 0.5, unit: 'g',
      right: 'At 120 g the fans clear $0.25 × 120 = 30$ g each minute. The fog machine is still running, yet the amount in the hall stays the same.',
      wrong: [[7.5, 'You multiplied. Set $30 − 0.25m$ to zero and solve for $m$.'], [30, 'That is what comes in every minute. What has to be true for the amount to stop changing?'], [4, 'That is the time constant, in minutes.']],
      hint: 'It settles where as much goes out as comes in.' } },
    { check: { id: 'later-time', kind: 'number', prompt: 'The hall starts clear. How long until it holds 60 g?', answer: 4 * Math.log(2), tol: 0.03, unit: 'min',
      right: 'At 60 g you’ve closed half the gap. That takes $4 ln 2 ≈ 2.77$ min. The machine could make 60 g in two minutes with the fans off, so the extra wait makes sense.',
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
    { check: { id: 'later-claim', kind: 'choice', prompt: 'A classmate says, “After one time constant the job is half done, so after two it is finished.” What would you say?', correct: 1, options: [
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
