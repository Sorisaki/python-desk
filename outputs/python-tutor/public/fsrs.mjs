// FSRS-6, the Free Spaced Repetition Scheduler (open-spaced-repetition project, MIT licence; the scheduler
// in current Anki). These are the published formulas and default weights from the reference implementation
// py-fsrs (fsrs/scheduler.py). The weights were fitted on large flashcard collections, not on this app's
// learners, so the intervals they give are well-founded defaults rather than a prediction for one person.
// Pure arithmetic: nothing here reads or writes storage.

export const DAY = 864e5
export const WEIGHTS = Object.freeze([
  0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542
])
// Ratings as FSRS numbers them. This app grades pass or miss, so it only uses AGAIN and GOOD.
export const AGAIN = 1
export const HARD = 2
export const GOOD = 3
export const EASY = 4
const STABILITY_MIN = 0.001

export function curve(w = WEIGHTS) {
  const decay = -w[20]
  const factor = 0.9 ** (1 / decay) - 1
  return { decay, factor }
}

// Probability of recall `days` after the last review, for a card with stability `stability` (days).
export function retrievability(days, stability, w = WEIGHTS) {
  const { decay, factor } = curve(w)
  return (1 + factor * Math.max(0, days) / stability) ** decay
}

// Days after the last review at which recall falls to `retention`. At 0.9 this equals the stability.
export function daysUntil(stability, retention = 0.9, w = WEIGHTS) {
  const { decay, factor } = curve(w)
  return stability / factor * (retention ** (1 / decay) - 1)
}

const clampDifficulty = value => Math.min(10, Math.max(1, value))
const clampStability = value => Math.max(STABILITY_MIN, value)
const initialDifficulty = (rating, w) => w[4] - Math.exp(w[5] * (rating - 1)) + 1

function nextDifficulty(difficulty, rating, w) {
  const delta = -w[6] * (rating - 3)
  const damped = difficulty + (10 - difficulty) * delta / 9
  return clampDifficulty(w[7] * initialDifficulty(EASY, w) + (1 - w[7]) * damped)
}

function shortTermStability(stability, rating, w) {
  let increase = Math.exp(w[17] * (rating - 3 + w[18])) * stability ** -w[19]
  if (rating >= HARD) increase = Math.max(increase, 1)
  return clampStability(stability * increase)
}

function recallStability(difficulty, stability, recall, rating, w) {
  const hard = rating === HARD ? w[15] : 1
  const easy = rating === EASY ? w[16] : 1
  return clampStability(stability * (1 + Math.exp(w[8]) * (11 - difficulty) * stability ** -w[9] *
    (Math.exp((1 - recall) * w[10]) - 1) * hard * easy))
}

function forgetStability(difficulty, stability, recall, w) {
  const longTerm = w[11] * difficulty ** -w[12] * ((stability + 1) ** w[13] - 1) * Math.exp((1 - recall) * w[14])
  const shortTerm = stability / Math.exp(w[17] * w[18])
  return clampStability(Math.min(longTerm, shortTerm))
}

// The memory state after one more rating. `card` is null before the first rating; `days` is the time since
// the previous rating. A second rating on the same day uses FSRS's short-term formula, so a burst of
// answers in one sitting barely moves stability.
export function rate(card, rating, days = 0, w = WEIGHTS) {
  if (!card) return { stability: clampStability(w[rating - 1]), difficulty: clampDifficulty(initialDifficulty(rating, w)) }
  const { stability, difficulty } = card
  const next = days < 1 ? shortTermStability(stability, rating, w) :
    rating === AGAIN ? forgetStability(difficulty, stability, retrievability(days, stability, w), w) :
      recallStability(difficulty, stability, retrievability(days, stability, w), rating, w)
  return { stability: next, difficulty: nextDifficulty(difficulty, rating, w) }
}
