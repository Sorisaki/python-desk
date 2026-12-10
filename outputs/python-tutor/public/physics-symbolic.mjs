// Builds the test cases for a "qualifying" problem whose answer is a Python function of the parameters.
// The reference is a JavaScript function; the cases are evaluated at several parameter points so a lucky number
// cannot pass, and a wrong answer is named (sign, factor, zero, a listed slip) by the grader in runtime/harness.mjs.

export const symbolicDiagnoses = {
  zero: 'The function returns zero where the answer is not zero. Check that every term is included.',
  sign: 'Your answer is the negative of the right one. Check the direction you called positive.',
  factor: 'Your answer is a constant multiple of the right one. Recount the factors, such as 2 and π.',
  'factor-sign': 'Your answer is a constant multiple, with the opposite sign, of the right one.',
  'not-a-number': 'The function must return a number.',
  'not-finite': 'The function returned infinity or not-a-number at a valid point. Check for division by zero.',
  'not-a-vector': 'The function must return a list of numbers.',
  'wrong-size': 'The vector has the wrong number of components.',
  'wrong-count': 'A basis of this space needs a different number of vectors.',
  'other-direction': 'The vector points in a different direction. Substitute it into the equation and see what remains.',
  'not-orthogonal': 'Two of your vectors are not perpendicular: their dot product is not zero.',
  'not-normalised': 'Divide each vector by its length so that it has length 1.',
  'wrong-span': 'These vectors do not span the required space.'
}

// reference(...args) -> number | vector; points: parameter tuples; others: { slipName: (...args) => value }.
export function symbolicProblem({ fn, reference, points, mode = 'value', others = {}, messages = {}, tags = {}, scales, label = fn, category = 'return' }) {
  if (!Array.isArray(points) || points.length < 3) throw new Error(fn + ': give at least three parameter points')
  return points.map((args, index) => ({
    fn, args, want: reference(...args), label: `${label} at point ${index + 1}`, category,
    judge: {
      mode,
      ...(scales && { scales }),
      others: Object.fromEntries(Object.entries(others).map(([name, slip]) => [name, slip(...args)])),
      messages: { ...symbolicDiagnoses, ...messages },
      tags
    }
  }))
}
