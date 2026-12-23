// By-hand problems for the Numerical Calculus and Discrete Maths lessons, in the same form as the rules in
// math-methods-review.mjs: a rule takes n from 3 to 6 and returns one problem with an integer answer.
// Checked against the assigned readings: Driscoll and Braun, Fundamentals of Numerical Computation, for the
// calculus lessons, and Lehman, Leighton and Meyer, Mathematics for Computer Science, for the discrete ones.
// The section behind each rule is in handoff-notes/2026-12-23-maths-by-hand.md. All problems are our own.
import { problem } from './math-methods-review.mjs'

const signed = value => value < 0 ? '−' + -value : String(value)
const choose3 = m => m * (m - 1) * (m - 2) / 6
const factorial = m => m < 2 ? 1 : m * factorial(m - 1)

export const handProblems = {
  'math-average-rate': n => problem(
    `A cart’s position is s(t) = t² − 10t metres, with t in seconds. Find its average velocity from t = 1 s to t = ${n} s in m/s.`,
    n - 9, 'Work out both positions first. Then take later minus earlier, and divide by the time between them.',
    `s(1) = −9 m and s(${n}) = ${signed(n*n - 10*n)} m, so the change is ${signed((n - 1)*(n - 9))} m in ${n - 1} s. The average velocity is ${signed(n - 9)} m/s.`,
    [[9 - n, 'Your size is right. The cart ends at a smaller position than it started, so check the sign.'],
     [(n - 1)*(n - 9), 'That is the change in position. Divide it by the elapsed time.']]),
  'math-secant-refinement': n => problem(
    `A cart follows s(t) = ${2*n}t² metres. A forward secant starts at t = 3 s with a step of h = 0.5 s. By how many m/s is its slope larger than the instantaneous rate at 3 s?`,
    n, 'Expand s(3 + h) − s(3) and divide by h. Which part disappears as h shrinks?',
    `The secant slope is ${2*n}(6 + h) = ${12*n} + ${2*n}h. The first part is the rate at 3 s. The rest is the error, ${2*n} × 0.5 = ${n} m/s. Halving h halves it.`,
    [[13*n, 'That is the secant slope itself. Subtract the rate it approaches as h shrinks.'],
     [n / 2, `That is ${2*n}h², the gap in metres. A slope is a change divided by h.`]]),
  'math-signed-accumulation': n => problem(
    `Velocity is sampled as −${n}, ${n} and ${3*n} m/s at times 0, 2 and 5 s. Use trapezoids to find the displacement from 0 to 5 s in metres.`,
    6*n, 'The two strips have different widths. Multiply each width by the average of its two end velocities.',
    `The first strip averages 0 m/s, so it adds nothing. The second averages ${2*n} m/s for 3 s and adds ${6*n} m.`,
    [[7*n, 'That is the distance travelled. The backward and forward parts of the first strip cancel in a displacement.'],
     [n, 'That holds each starting velocity for the whole strip. A trapezoid averages the two ends.']]),
  'math-accumulation-rate': n => problem(
    `A meter shows the total water that has entered a tank: 10 L at 2 min, ${10 + n} L at 2.5 min and ${10 + 4*n} L at 3 min. Use the first and last readings to estimate the inflow rate at 2.5 min in L/min.`,
    4*n, 'The rate is how fast the total grows. How much is added between the outer readings, and in how long?',
    `The total grows by ${4*n} L in 1 min, so the rate near the middle is about ${4*n} L/min.`,
    [[6*n, 'That uses only the strip after 2.5 min. The question asks for the first and last readings.'],
     [10 + n, 'That is the water already collected at 2.5 min, not how fast it is arriving.']]),
  'math-tangent-line': n => problem(
    `The tangent line to f(x) = ${n}x² at x = 1 is used to predict f(3). By how much is the prediction too small?`,
    4*n, 'Follow the tangent for a step of 2, then compare it with the exact value.',
    `The tangent predicts ${n} + ${2*n} × 2 = ${5*n}. The exact value is ${9*n}, so the gap is ${4*n}. It equals ${n} times the square of the step.`,
    [[5*n, 'That is the prediction. Subtract it from the exact value.'],
     [9*n, 'That is the exact value of f(3). How far below it is the tangent?']]),
  'math-euler-steps': n => problem(
    `A quantity obeys dy/dt = ${4*n} − y with y(0) = 0. Take two Euler steps of size 0.5 and find the estimate of y at t = 1.`,
    3*n, 'Work out the rate again after the first step, using the new value of y.',
    `The first rate is ${4*n}, so y becomes ${2*n}. The rate is now ${4*n} − ${2*n} = ${2*n}, and half of that adds ${n}. The estimate is ${3*n}.`,
    [[4*n, 'That uses the starting rate for both steps. The rate falls as y grows.'],
     [2*n, 'That is the estimate at t = 0.5. Take the second step.']]),
  'math-newton-roots': n => problem(
    `Take one step of Newton’s method on f(x) = x² − ${2*n - 1}, starting from x = 1. Find the next guess.`,
    n, 'Where does the tangent line at the starting point cross zero?',
    `f(1) = −${2*n - 2} and f′(1) = 2, so the next guess is 1 + ${2*n - 2}/2 = ${n}. The curve bends upward, so its tangent crosses zero past the root, √${2*n - 1}.`,
    [[2 - n, 'That moves the wrong way. f(1) is negative, so subtracting f ÷ f′ increases x.'],
     [2*n - 1, 'Divide the height by the slope at the starting point before you move.']]),
  'math-logic-truth-tables': n => problem(
    `A truth table has one column for p and ${n} more for q₁ to q${'₀₁₂₃₄₅₆'[n]}, so it has ${2**(n + 1)} rows. In how many rows is “if p, then every q is true” a true statement?`,
    2**n + 1, 'Count the rows where p is false and the rows where p is true separately.',
    `All ${2**n} rows with p false make the statement true. Of the ${2**n} rows with p true, only the one with every q true does. That gives ${2**n + 1}.`,
    [[2**n - 1, 'Those are the rows that break the promise. Count the others.'],
     [1, 'That counts only a row where p is true. What does an implication say when p is false?']]),
  'math-loop-invariant': n => problem(
    `A loop starts with a = 20 and b = 3. Each pass subtracts 2 from a and adds ${n} to b. The loop stops when a = 0. Use a quantity that no pass changes to find the final b.`,
    10*n + 3, 'Find a combination of a and b in which the two changes cancel.',
    `One pass changes ${n}a by −${2*n} and 2b by +${2*n}, so ${n}a + 2b never changes. It starts at ${20*n + 6}. When a = 0, 2b = ${20*n + 6}, so b = ${10*n + 3}.`,
    [[20*n + 3, 'That gives one pass for each unit of a. Each pass removes 2.'],
     [10*n, 'That is the amount added. b did not start at 0.']]),
  'math-induction': n => problem(
    `You are proving 1 + 4 + 7 + … + (3k − 2) = k(3k − 1)/2 by induction. The formula is assumed for k = ${2*n}. What number do you add to both sides to reach k = ${2*n + 1}?`,
    6*n + 1, 'The next statement has one more term on the left. Which term is it?',
    `The new term is 3 × ${2*n + 1} − 2 = ${6*n + 1}. Adding it to ${2*n} × ${6*n - 1}/2 = ${n*(6*n - 1)} gives ${(2*n + 1)*(3*n + 1)}, which is what the formula says for k = ${2*n + 1}.`,
    [[6*n - 2, `That is the last term already in the sum for k = ${2*n}.`],
     [(2*n + 1)*(3*n + 1), 'That is the new total. The step adds only the new term.']]),
  'math-proof-contradiction': n => problem(
    `You want to prove that at least one of 7 shelves holds more than ${n} books. Suppose none does. What is the smallest total number of books that contradicts this assumption?`,
    7*n + 1, 'Under the assumption, how many books can there be at most?',
    `If no shelf holds more than ${n}, there are at most 7 × ${n} = ${7*n} books. A total of ${7*n + 1} is impossible, so the assumption is false.`,
    [[7*n, `Seven shelves of exactly ${n} books fit the assumption, so this total is no contradiction.`],
     [7*(n + 1), 'This total does give a contradiction, but a smaller one already does. What is the largest total the assumption allows?']]),
  'math-product-rule': n => problem(
    `A code has 3 different letters chosen from ${n} letters, followed by one digit from 0 to 9. Order matters. How many codes are there?`,
    10*n*(n - 1)*(n - 2), 'How many letters are left for the second place, and for the third?',
    `There are ${n}, then ${n - 1}, then ${n - 2} choices for the letters, and 10 for the digit. The product is ${10*n*(n - 1)*(n - 2)}.`,
    [[10*n**3, 'That allows a letter to repeat. The three letters must be different.'],
     [n*(n - 1)*(n - 2) + 10, 'The digit is a further stage of the same code, so multiply instead of adding.']]),
  'math-combinations': n => problem(
    `A team of 3 is chosen from ${n + 3} people. Ana and Ben refuse to be on the team together. How many teams are possible?`,
    choose3(n + 3) - (n + 1), 'Count every team, then remove the ones that contain both of them.',
    `There are C(${n + 3}, 3) = ${choose3(n + 3)} teams in all. A team with both has ${n + 1} choices for the third person. That leaves ${choose3(n + 3)} − ${n + 1} = ${choose3(n + 3) - n - 1}.`,
    [[choose3(n + 3), 'That counts every team. Some of them contain both Ana and Ben.'],
     [n + 1, 'Those are the teams that are not allowed. Subtract them from all the teams.']]),
  'math-recurrence': n => problem(
    `A sequence has T(1) = ${n} and T(k) = 2T(k − 1) + 1. Find T(4).`,
    8*n + 7, 'Unroll it one term at a time, or look at what happens to T(k) + 1.',
    `The terms are ${n}, ${2*n + 1}, ${4*n + 3} and ${8*n + 7}. Each step doubles T(k) + 1, so T(4) + 1 = 8 × ${n + 1}.`,
    [[8*n, 'That only doubles. The extra 1 is added at every step, and later steps double it too.'],
     [15, `That is the Tower of Hanoi value, which starts from 1. This sequence starts from ${n}.`]]),
  'math-modular': n => problem(
    `Without a calculator, find the remainder when 8¹⁰⁰ + 10 × ${n} is divided by 7.`,
    (1 + 3*n) % 7, 'Replace 8 and 10 by their remainders before you calculate.',
    `8 leaves remainder 1, so 8¹⁰⁰ leaves 1 as well. 10 leaves 3, so 10 × ${n} leaves the same remainder as ${3*n}. The remainder of ${1 + 3*n} is ${(1 + 3*n) % 7}.`,
    [[3*n % 7, 'That leaves out 8¹⁰⁰. Its remainder is not 0.'],
     [1 + 3*n, 'That number has the right remainder but is too large to be one. A remainder here is from 0 to 6.']]),
  'math-graphs': n => problem(
    `A network has 12 computers. Eight of them have ${n} cables each and the other four have 1 cable each. Every cable joins two computers. How many cables are there?`,
    4*n + 2, 'Add up the degrees. How many times has each cable been counted?',
    `The degrees add up to 8 × ${n} + 4 = ${8*n + 4}. Each cable is counted at both ends, so there are ${4*n + 2} cables.`,
    [[8*n + 4, 'That is the degree total. It counts every cable twice.'],
     [4*n, 'The four computers with one cable add to the degree total too.']]),
  'math-topological-order': n => problem(
    `A job has a setup task, ${n} middle tasks and a cleanup task. Setup comes before every middle task, and every middle task comes before cleanup. There are no other rules. In how many orders can all the tasks be done?`,
    factorial(n), 'Which positions are forced? Then count the orders of what is left.',
    `Setup must be first and cleanup last. The ${n} middle tasks can go in any order, which gives ${n}! = ${factorial(n)}.`,
    [[factorial(n + 2), 'That lets setup and cleanup go anywhere. The rules fix both of their places.'],
     [n, `That is the number of choices for the second place. The other middle tasks still have to be ordered.`]])
}
