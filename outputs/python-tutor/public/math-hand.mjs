// Problems worked by hand for a Maths lesson. Each lesson's rule (math-methods-review.mjs for Mathematics for
// physics, math-hand-problems.mjs for the other strands) makes four sets of numbers. The lesson page shows one at a time, ungraded, and Review asks the same rules as typed questions, so
// a lesson comes back with other numbers instead of its one checkpoint.
import { handProblems } from './math-hand-problems.mjs'
import { methods, problemCard } from './math-methods-review.mjs'

export const HAND_NUMBERS = [3, 4, 5, 6]

const rules = { ...methods, ...handProblems }
export const hasHandProblem = objective => Object.hasOwn(rules, objective)

// A rule's four problems as Review questions. The id names the lesson and the numbers. Raise the version when a
// change to a rule changes an answer, because saved reviews refer to it.
export function handItems(objective) {
  if (!hasHandProblem(objective)) return []
  return HAND_NUMBERS.map(n => {
    const { prompt, answer, hint, solution, slips } = rules[objective](n)
    return {
      id: objective + '-hand-' + n, version: 1, objective, kind: 'short', format: 'number', prompt, hint,
      accepted: [String(answer)], solution: String(answer), explanation: solution,
      mistakes: Object.fromEntries(slips.map(([value, message]) => [String(value), message]))
    }
  })
}

export const handSection = objective => hasHandProblem(objective) ?
  `<section class="lesson-checkpoint hand-practice" aria-labelledby="hand-title">
    <h2 id="hand-title">Work it by hand</h2>
    <p class="small muted">Use pencil and paper, then type the number. Nothing here is graded. Review asks this idea again later with other numbers.</p>
    <div data-hand-card="${objective}"></div>
  </section>` : ''

// The lesson page is rebuilt after most actions, so each lesson keeps its card, with the learner's typing and
// feedback, until the page is reloaded.
export function createHandPractice() {
  const cards = new Map()
  function show(card, objective, turn) {
    // Review starts from the first set of numbers, so the lesson starts from the second.
    const n = HAND_NUMBERS[(turn + 1) % HAND_NUMBERS.length]
    const { input } = problemCard(card, rules[objective](n), {
      // The checkpoint above has its own Check answer button.
      label: 'Problem ' + (turn + 1), check: 'Check number',
      finish: () => ({ label: 'Another with new numbers', next: () => show(card, objective, turn + 1).focus() })
    })
    return input
  }
  return {
    bind(main) {
      const place = main.querySelector('[data-hand-card]')
      if (!place) return
      const objective = place.dataset.handCard
      if (!cards.has(objective)) {
        show(place, objective, 0)
        cards.set(objective, place)
      } else place.replaceWith(cards.get(objective))
    }
  }
}
