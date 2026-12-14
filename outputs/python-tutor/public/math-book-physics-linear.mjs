import { transferFor } from './math-book-physics-transfer.mjs'
import { extensionFor } from './math-dynamics-connections.mjs'
import { expandChapter, university } from './math-physics-cases.mjs'
import { linearCases } from './math-physics-cases-linear.mjs'
import { codingTask } from './math-linear.mjs'
import { practice } from './studio-defs.mjs'
import { skill } from './math-book-physics-calc.mjs'
import { symbolicProblem } from './physics-symbolic.mjs'
import { lin, linearPart, linPractice, gramSchmidtDef, solveDef, jacobiDef, inertiaDef } from './math-physics-linear.mjs'

// Companion chapters and Practice for Mathematics for Physics, tranche M2.
// Taylor is a topic recommendation only. Check section numbering against a local copy before citing exact pages.
const ila = (slug, section) => ['Margalit & Rabinoff, Interactive Linear Algebra · ' + section, 'https://textbooks.math.gatech.edu/ila/' + slug + '.html']
const vmls = section => ['Boyd and Vandenberghe, Introduction to Applied Linear Algebra · ' + section, 'https://web.stanford.edu/~boyd/vmls/']
const fnc = section => ['Driscoll and Braun, Fundamentals of Numerical Computation · ' + section, 'https://fncbook.com/']
const taylor = section => ['John R. Taylor, Classical Mechanics · ' + section, 'https://uscibooks.aip.org/books/classical-mechanics/']

const norm = v => Math.hypot(...v)
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const plain = (task, optional = true) => ({ ...task, optional })

// A judged task: the cases carry the grader's `judge` block (see physics-symbolic.mjs), so a wrong answer is named.
const judged = (id, objective, title, prompt, starter, solution, tests, hints, takeaway, feedback) =>
  plain(practice(id, skill, 'independent', title, { objective, prompt, starter, solution, hints, tests, study: { sample: 0, takeaway, feedback } }))

// ---- 1. The torque about an axis (set up: from a physical description, write the products yourself) -------------
const torqueAbout = (r, f, axis) => dot(cross(r, f), axis)
export const torquePractice = judged(linPractice[lin.dotCross], lin.dotCross, 'Find the torque about an axis',
  'A force f (in newtons) acts at the position r (in metres) from the origin, and axis is a unit vector. Implement torque_about_axis(r, f, axis): return the component of the torque r × f along the axis, in N·m. Compute the cross product yourself from the components.',
  'def torque_about_axis(r, f, axis):\n    pass',
  'def torque_about_axis(r, f, axis):\n    tau = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]\n    return tau[0] * axis[0] + tau[1] * axis[1] + tau[2] * axis[2]',
  symbolicProblem({
    fn: 'torque_about_axis', reference: torqueAbout, label: 'torque about the axis',
    points: [[[2, 0, 0], [0, 3, 4], [0, 0, 1]], [[1, 2, 0], [0, 0, 5], [1, 0, 0]], [[0, 1, 1], [2, 0, 0], [0, 1, 0]], [[3, -1, 2], [1, 4, -2], [0, 0.6, 0.8]]],
    others: {
      'force-along-axis': (r, f, axis) => norm(r) * dot(f, axis),
      'magnitude-only': (r, f) => norm(cross(r, f)),
      'dot-not-cross': (r, f, axis) => dot(r, f) * dot(axis, axis)
    },
    messages: {
      'force-along-axis': 'You took the part of the force along the axis and multiplied by the arm. Torque is the component of r × f along the axis, which needs the cross product first.',
      'magnitude-only': 'You returned the length of r × f. The question asks for its component along the axis, so take the dot product with the axis vector.',
      'dot-not-cross': 'You used the dot product r·f, which measures overlap. Torque needs the cross product, which is perpendicular to both.'
    }
  }),
  ['Write the three components of r × f, then take the dot product with axis.', 'Swapping r and f flips the sign of the answer, so keep the order r × f.'],
  'The dot product r·f is large when the force points along the handle, which is when the torque is 0. Torque is the cross product, and a torque about an axis is its dot product with the axis.',
  ['The handle along x and the push in the yz plane: only f_y matters for the z axis.', 'Project onto the yz plane. The moment about x is r_y f_z − r_z f_y = 2 × 5 = 10 N·m.', 'The torque vector is (0, 2, −2), so its y component is 2.', 'A general frame: use all three components of both vectors.'])

// ---- 2. Coordinates in a frame ---------------------------------------------------------------------------------
export const framePractice = plain(codingTask(linPractice[lin.orthonormal], skill, lin.orthonormal, 'independent', 'Find the coordinates of a vector in an orthonormal frame',
  'The list frame holds three orthonormal basis vectors, each a list of three numbers. Implement frame_coordinates(v, frame): return the list of coordinates of v in that frame, one dot product per basis vector.',
  'def frame_coordinates(v, frame):\n    pass',
  'def frame_coordinates(v, frame):\n    return [sum(e[i] * v[i] for i in range(3)) for e in frame]',
  [
    ['frame_coordinates', [[4, -2, 7], [[1, 0, 0], [0, 1, 0], [0, 0, 1]]], [4, -2, 7], 'The standard frame', 'Each coordinate is the component itself.'],
    ['frame_coordinates', [[1, 2, 3], [[0.6, 0.8, 0], [-0.8, 0.6, 0], [0, 0, 1]]], [2.2, 0.4, 3], 'Axes turned about z', 'c₁ = 0.6 + 1.6, c₂ = −0.8 + 1.2, c₃ = 3.'],
    ['frame_coordinates', [[3, 4, 12], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]], [12, 3, 4], 'A relabelled frame', 'The same three axes in a different order permute the coordinates.'],
    ['frame_coordinates', [[1, 1, 1], [[0.6, 0.8, 0], [-0.8, 0.6, 0], [0, 0, 1]]], [1.4, -0.2, 1], 'Length is kept', 'c₁² + c₂² + c₃² = 1.96 + 0.04 + 1 = 3 = |v|².']
  ],
  ['Each coordinate is the dot product of v with one frame vector.', 'Build the list with one entry per frame vector, using a comprehension.'],
  'Writing the recipe as a matrix product, c = Qᵀv, makes it one multiplication. It is valid only because the frame vectors are orthonormal.'))

// ---- 3. Rotate about any axis (Rodrigues) ---------------------------------------------------------------------
const rodrigues = (v, axis, degrees) => {
  const t = degrees * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), k = cross(axis, v), d = dot(axis, v) * (1 - c)
  return v.map((x, i) => x * c + k[i] * s + axis[i] * d)
}
export const rotatePractice = plain(codingTask(linPractice[lin.rotation], skill, lin.rotation, 'independent', 'Rotate a vector about any axis',
  'Implement rotate_about_axis(v, axis, degrees): turn the vector v by the given angle about the unit vector axis, anticlockwise when you look from the tip of the axis toward the origin. Use v cos θ + (axis × v) sin θ + axis (axis · v)(1 − cos θ), and math.radians for the angle.',
  'import math\n\ndef rotate_about_axis(v, axis, degrees):\n    pass',
  [
    'import math',
    '',
    'def rotate_about_axis(v, axis, degrees):',
    '    t = math.radians(degrees)',
    '    c, s = math.cos(t), math.sin(t)',
    '    k = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]]',
    '    d = sum(a * b for a, b in zip(axis, v)) * (1 - c)',
    '    return [v[i] * c + k[i] * s + axis[i] * d for i in range(3)]'
  ].join('\n'),
  [[[1, 0, 0], [0, 0, 1], 30], [[0, 1, 2], [1, 0, 0], 60], [[1, 2, 3], [0.6, 0.8, 0], 40], [[2, -1, 0.5], [0, 1, 0], -75]]
    .map(([v, axis, degrees], i) => ['rotate_about_axis', [v, axis, degrees], rodrigues(v, axis, degrees),
      ['A turn about z', 'A turn about x', 'An axis in the xy plane', 'A negative angle'][i], 'The result keeps the length of v and the angle between v and the axis.']),
  ['Compute k = axis × v from the three-component formula, and d = (axis · v)(1 − cos θ).', 'The three terms are v cos θ, k sin θ and axis × d. Add them component by component.'],
  'The formula keeps the part of v along the axis and turns the part perpendicular to it. For the axis z it reduces to the matrix R_z(θ).'))

// ---- 4. Orthonormalise (judged by orthonormality and span, not by one fixed answer) --------------------------
function gramReference(vectors) {
  const basis = []
  for (const v of vectors) {
    let u = [...v]
    for (const q of basis) { const c = dot(q, u); u = u.map((x, i) => x - c * q[i]) }
    const length = norm(u)
    if (length > 1e-10) basis.push(u.map(x => x / length))
  }
  return basis
}
export const orthonormalPractice = judged(linPractice[lin.gramSchmidt], lin.gramSchmidt, 'Orthonormalise a list of vectors',
  'Implement orthonormal_basis(vectors): return a list of orthonormal vectors that spans the same space as the given vectors. A vector that adds no new direction, because it depends on the earlier ones, must not add a basis vector. Any correct orthonormal basis of that space is accepted.',
  'import math\n\ndef orthonormal_basis(vectors):\n    pass',
  gramSchmidtDef.replace('def gram_schmidt(vectors, tol=1e-10):', 'def orthonormal_basis(vectors, tol=1e-10):'),
  symbolicProblem({
    fn: 'orthonormal_basis', mode: 'orthonormal', reference: gramReference, label: 'orthonormal basis of the span',
    points: [[[[1, 1, 0], [1, 0, 1], [0, 1, 1]]], [[[1, 2, 2], [2, 1, -2]]], [[[1, 0, 0], [2, 0, 0], [0, 1, 0]]], [[[3, 4, 0], [1, 1, 0], [1, 1, 1]]]],
    messages: {
      'wrong-count': 'The number of vectors is wrong. A vector that is a combination of the earlier ones adds no direction, so skip it; an independent one must be kept.',
      'not-orthogonal': 'Two of your vectors are not perpendicular. Subtract from each vector its component along every earlier basis vector, using the running leftover.',
      'not-normalised': 'Divide each leftover by its length so every vector has length 1.'
    }
  }),
  ['For each vector subtract its component along every vector already in the basis, then check the length of what is left.', 'Skip the vector when the leftover has length below about 1e-10; otherwise divide by the length and add it to the basis.'],
  'A zero leftover is information: the vector depended on earlier ones. The number of vectors that survive is the rank.',
  ['Three independent vectors give three basis vectors.', 'A plane: two vectors in, two out.', 'The second vector is twice the first and adds no direction, so only two basis vectors remain.', 'The third vector adds a direction outside the plane of the first two.'])

// ---- 5. Solve a system with pivoting ---------------------------------------------------------------------------
// Each right-hand side is built as a · x from a chosen x, so the wanted answer is exact and no case relies on a hand calculation.
const solveCases = [
  [[[2, 1, 0], [1, 3, 1], [0, 1, 4]], [1.25, 0.5, 2.125], 'A system with a fractional solution', 'Check by substituting back into every row.'],
  [[[0, 2, 1], [1, 1, 0], [2, 0, 1]], [1.5, -0.25, 2.5], 'A zero in the first pivot position', 'Without a row swap the first division is by zero.'],
  [[[1, 1, 1, 1], [0, 2, 1, 0], [1, 0, 3, 1], [2, 1, 0, 4]], [0.75, 0.5, -0.25, 2.75], 'Four unknowns', 'The same steps work for any n.'],
  [[[1e-20, 1], [1, 1]], [1.5, 0.5], 'A tiny pivot', 'Swapping rows first keeps every multiplier at most 1.']
]
export const solvePractice = plain(codingTask(linPractice[lin.elimination], skill, lin.elimination, 'independent', 'Solve n equations by elimination, or report a singular matrix',
  'Implement solve_system(a, b) for a square matrix a (a list of n rows) and a right-hand side b: return the solution as a list of n numbers, or None when the matrix is singular (a pivot smaller than 1e-12 in size). Use partial pivoting: swap in the row with the largest entry in the column first. Do not change a or b.',
  'def solve_system(a, b):\n    pass',
  [
    'def solve_system(a, b):',
    '    n = len(a)',
    '    m = [list(row) + [rhs] for row, rhs in zip(a, b)]',
    '    for col in range(n):',
    '        best = max(range(col, n), key=lambda r: abs(m[r][col]))',
    '        if abs(m[best][col]) < 1e-12:',
    '            return None',
    '        m[col], m[best] = m[best], m[col]',
    '        for r in range(col + 1, n):',
    '            factor = m[r][col] / m[col][col]',
    '            m[r] = [x - factor * y for x, y in zip(m[r], m[col])]',
    '    x = [0.0] * n',
    '    for i in reversed(range(n)):',
    '        x[i] = (m[i][n] - sum(m[i][j] * x[j] for j in range(i + 1, n))) / m[i][i]',
    '    return x'
  ].join('\n'),
  solveCases.map(([a, x, label, note]) => ['solve_system', [a, a.map(row => row.reduce((sum, c, j) => sum + c * x[j], 0))], x, label, note]).concat([
    ['solve_system', [[[1, 2], [2, 4]], [1, 2]], null, 'A singular matrix', 'The second row is twice the first, so the second pivot is 0.']
  ]),
  ['Work on a copy of the augmented rows so that a and b are untouched.', 'At each column choose the row with the largest absolute entry, swap it up, and subtract multiples of the pivot row from the rows below. Then substitute back from the last row.'],
  'Return None when a pivot is smaller than the tolerance: a singular matrix has no unique solution, which for cables means the tensions are indeterminate or the load cannot be held.'))

// ---- 6. A principal direction of a symmetric matrix ---------------------------------------------------------------
// a = sum of mu_k u_k u_kᵀ over an orthonormal triple, so the eigenvalues mu and eigenvectors u are known by construction.
const triple = [[1 / 3, 2 / 3, 2 / 3], [2 / 3, 1 / 3, -2 / 3], [2 / 3, -2 / 3, 1 / 3]]
const fromEigen = mu => [0, 1, 2].map(i => [0, 1, 2].map(j => triple.reduce((sum, u, k) => sum + mu[k] * u[i] * u[j], 0)))
const spectra = [[3, 2, 1], [1, 3, 2], [2, 1, 3], [1, 2, 5], [-5, 2, 1], [2, -4, 1]]
const eigenOf = new Map(spectra.map(mu => [JSON.stringify(fromEigen(mu)), mu]))
const axisWhere = pick => a => { const mu = eigenOf.get(JSON.stringify(a)); return triple[mu.indexOf(pick(...mu))] }
const middleOf = (...mu) => [...mu].sort((x, y) => x - y)[1]
export const principalDirectionPractice = judged(linPractice[lin.symmetric], lin.symmetric, 'Find the axis of largest stretch',
  'A symmetric 3 × 3 matrix a is given as a list of rows, and its three eigenvalues are distinct. Implement top_axis(a): return a nonzero vector along the eigenvector with the largest eigenvalue. Its length and its sign do not matter, so you may return the unit vector that your method produces.',
  'import math\n\ndef top_axis(a):\n    pass',
  jacobiDef + '\ndef top_axis(a):\n    values, vectors = jacobi(a)\n    return vectors[-1]',
  symbolicProblem({
    fn: 'top_axis', mode: 'direction', label: 'direction of the largest eigenvalue', reference: axisWhere(Math.max),
    points: spectra.map(mu => [fromEigen(mu)]),
    others: { 'smallest-axis': axisWhere(Math.min), 'middle-axis': axisWhere(middleOf) },
    messages: {
      'smallest-axis': 'That is the eigenvector with the smallest eigenvalue. Check which end of the sorted eigenvalues you picked.',
      'middle-axis': 'That is the eigenvector of the middle eigenvalue. Pick the column that matches the largest value on the diagonal.'
    }
  }),
  ['Rotate away the largest off-diagonal entry again and again, collecting the rotations as columns of Q.', 'When the off-diagonal part is negligible the diagonal holds the eigenvalues and the columns of Q hold the eigenvectors. Return the column that matches the largest value.'],
  'Because the matrix is symmetric its eigenvectors are perpendicular, so the rotations that diagonalise it are ordinary rotations, and the columns of Q need no inverse to be read as axes.',
  ['The largest eigenvalue 3 belongs to the first axis (1, 2, 2) ÷ 3.', 'The largest eigenvalue 3 belongs to the second axis (2, 1, −2) ÷ 3.', 'The largest eigenvalue 3 belongs to the third axis (2, −2, 1) ÷ 3.', 'Eigenvalues 1, 2 and 5: the third axis carries the 5.', 'Eigenvalues −5, 2 and 1: the largest is 2, on the second axis, even though −5 has the largest size.', 'Eigenvalues 2, −4 and 1: the largest is 2, on the first axis, even though −4 has the largest size.'])

// ---- 7. The middle principal moment (set up the tensor from point masses, then diagonalise it) -------------------
const inertiaOf = bodies => [0, 1, 2].map(i => [0, 1, 2].map(j => bodies.reduce((sum, [m, r]) => sum + m * ((i === j ? dot(r, r) : 0) - r[i] * r[j]), 0)))
// Eigenvalues of a symmetric 3 × 3 by the trigonometric solution of its characteristic cubic, sorted ascending.
function eigenvalues3(a) {
  const p1 = a[0][1] ** 2 + a[0][2] ** 2 + a[1][2] ** 2
  const q = (a[0][0] + a[1][1] + a[2][2]) / 3
  if (p1 === 0) return [a[0][0], a[1][1], a[2][2]].sort((x, y) => x - y)
  const p2 = (a[0][0] - q) ** 2 + (a[1][1] - q) ** 2 + (a[2][2] - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6)
  const b = a.map((row, i) => row.map((x, j) => (x - (i === j ? q : 0)) / p))
  const det = b[0][0] * (b[1][1] * b[2][2] - b[1][2] * b[2][1]) - b[0][1] * (b[1][0] * b[2][2] - b[1][2] * b[2][0]) + b[0][2] * (b[1][0] * b[2][1] - b[1][1] * b[2][0])
  const phi = Math.acos(Math.max(-1, Math.min(1, det / 2))) / 3
  const top = q + 2 * p * Math.cos(phi), low = q + 2 * p * Math.cos(phi + 2 * Math.PI / 3)
  return [low, 3 * q - top - low, top]
}
const principal = bodies => eigenvalues3(inertiaOf(bodies))
export const middleMomentPractice = judged(linPractice[lin.principalAxes], lin.principalAxes, 'Find the middle principal moment of a rigid body',
  'A rigid body is a list of point masses, each a pair (mass in kg, position as three coordinates in m) measured from its centre of mass. Implement middle_moment(bodies): build the inertia tensor, diagonalise it, and return the middle principal moment in kg·m². For three distinct moments, free spin about the middle axis is unstable.',
  'import math\n\ndef middle_moment(bodies):\n    pass',
  inertiaDef.replace(/\nbody = .*\n$/, '\n') + '\n' + jacobiDef + '\ndef middle_moment(bodies):\n    moments, axes = jacobi(inertia(bodies))\n    return moments[1]',
  symbolicProblem({
    fn: 'middle_moment', label: 'middle principal moment', reference: bodies => principal(bodies)[1],
    points: [
      [[[1, [1, 1, 0]], [1, [-1, -1, 0]], [3, [0, 0, 1]], [3, [0, 0, -1]]]],
      [[[2, [1, 0, 1]], [2, [-1, 0, -1]], [1, [0, 2, 1]], [1, [0, -2, -1]]]],
      [[[1, [1, 2, 3]], [1, [-1, -2, -3]], [2, [2, -1, 0]], [2, [-2, 1, 0]]]],
      [[[1, [1, 0, 0]], [1, [-1, 0, 0]], [2, [0, 1, 1]], [2, [0, -1, -1]]]]
    ],
    others: {
      'largest-moment': bodies => principal(bodies)[2],
      'smallest-moment': bodies => principal(bodies)[0],
      'diagonal-middle': bodies => inertiaOf(bodies).map((row, i) => row[i]).sort((x, y) => x - y)[1],
      'mean-moment': bodies => principal(bodies).reduce((sum, x) => sum + x, 0) / 3
    },
    messages: {
      'largest-moment': 'That is the largest principal moment. Sort the three eigenvalues and take the middle one.',
      'smallest-moment': 'That is the smallest principal moment. Sort the three eigenvalues and take the middle one.',
      'diagonal-middle': 'You took the middle of the diagonal entries of the tensor. They are moments about the x, y and z axes, which are principal only if the off-diagonal entries are 0. Diagonalise first.',
      'mean-moment': 'That is the average of the three principal moments, which is the trace divided by 3. The question asks for the middle one.'
    }
  }),
  ['Build the tensor entry by entry, with m (r² δᵢⱼ − rᵢ rⱼ) summed over the masses.', 'Diagonalise it (a Jacobi sweep, as in the lesson), sort the three eigenvalues, and return the middle one.'],
  'The diagonal entries of a tensor are the moments about the coordinate axes. They equal the principal moments only when the off-diagonal entries are 0, so diagonalising first is what makes the answer an axis of the body rather than of the chosen coordinates.',
  ['The body from the lesson: principal moments 4, 6 and 10 kg·m².', 'A heavy pair on a diagonal of the xz plane and a light pair tilted in the yz plane.', 'A less symmetric body with masses in every direction.', 'Two heavy masses along a diagonal of the yz plane and two light ones along x.'])

// ---- Example programs (every observed string below was produced by running the program in the bundled Python) -----
const run = {
  projection: `import math
a, b = [1, 1, 0], [1, 0, 1]
d = sum(x * y for x, y in zip(a, b))
la = math.sqrt(sum(x * x for x in a))
lb = math.sqrt(sum(x * x for x in b))
bb = sum(x * x for x in b)
print(d, round(math.degrees(math.acos(d / (la * lb))), 6))
print([d / bb * x for x in b])`,
  torque: `import math

def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]]

r, f = [0.3, 0, 0], [0, 20, 0]
print(cross(r, f))
a, b = [1, 2, 3], [2, 1, 0]
n = cross(a, b)
print(n, round(0.5 * math.sqrt(sum(x * x for x in n)), 6))`,
  triple: `def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]]

a, b, c = [1, 0, 0], [1, 2, 0], [1, 1, 3]
print(abs(dot(a, cross(b, c))))
print(dot([1, 2, 3], cross([4, 5, 6], [7, 8, 9])))`,
  coordinates: `def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

frame = [[1 / 3, 2 / 3, 2 / 3], [2 / 3, 1 / 3, -2 / 3], [2 / 3, -2 / 3, 1 / 3]]
v = [3, 6, 9]
coords = [dot(e, v) for e in frame]
print([round(c, 6) for c in coords])
print(round(sum(c * c for c in coords), 6), dot(v, v))
print([round(dot(frame[i], frame[j]), 6) + 0.0 for i in range(3) for j in range(i, 3)])`,
  boost: `u = [3, 0, 0]
v1, v2 = [5, 1, 0], [1, -1, 0]
m1, m2 = 2, 1
p = [m1 * a + m2 * b for a, b in zip(v1, v2)]
w1 = [a - c for a, c in zip(v1, u)]
w2 = [a - c for a, c in zip(v2, u)]
q = [m1 * a + m2 * b for a, b in zip(w1, w2)]
print(p, q)
print([a - b for a, b in zip(v2, v1)], [a - b for a, b in zip(w2, w1)])`,
  columns: `import math
t = math.radians(30)
c, s = math.cos(t), math.sin(t)
R = [[c, -s, 0], [s, c, 0], [0, 0, 1]]
cols = [[R[i][j] for i in range(3)] for j in range(3)]
print([[round(x, 4) + 0.0 for x in col] for col in cols])
print([round(sum(p * q for p, q in zip(cols[i], cols[j])), 9) + 0.0 for i in range(3) for j in range(i, 3)])`,
  order: `def matmul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(3)) for j in range(3)] for i in range(3)]

rx = [[1, 0, 0], [0, 0, -1], [0, 1, 0]]
ry = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]]
print(matmul(ry, rx))
print(matmul(rx, ry))`,
  velocity: `import math
w, h, t = 2.0, 1e-6, 0.5
pos = lambda t: [3 * math.cos(w * t), 3 * math.sin(w * t)]
num = [(pos(t + h)[i] - pos(t - h)[i]) / (2 * h) for i in range(2)]
x, y = pos(t)
print([round(v, 4) for v in num], [round(w * -y, 4), round(w * x, 4)])
print(round(math.hypot(*num), 4), w * 3)`,
  gram: `import math
v1, v2 = [3, 4], [1, 1]
q1 = [x / math.hypot(*v1) for x in v1]
c = sum(p * q for p, q in zip(q1, v2))
u2 = [p - c * q for p, q in zip(v2, q1)]
r22 = math.hypot(*u2)
q2 = [x / r22 for x in u2]
print(q1, round(c, 6), [round(x, 6) for x in u2])
print([round(x, 6) for x in q2], round(r22, 6))
print(round(sum(p * q for p, q in zip(q1, q2)), 9) + 0.0)`,
  qr: `import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

vs = [[1, 1, 0], [1, 0, 1], [0, 1, 1]]
basis, lengths = [], []
for v in vs:
    u = list(v)
    for q in basis:
        c = dot(q, u)
        u = [ui - c * qi for ui, qi in zip(u, q)]
    r = math.sqrt(dot(u, u))
    lengths.append(r)
    basis.append([ui / r for ui in u])
print([round(r, 6) for r in lengths])
print(round(lengths[0] * lengths[1] * lengths[2], 6))`,
  pivot: solveDef + `
a = [[0, 2, 1], [1, 1, 0], [2, 0, 1]]
b = [1.5, 1.25, 4.75]
x, det, rank = solve(a, b)
print([round(v, 6) for v in x], round(det, 6), rank)
print([round(sum(p * q for p, q in zip(row, x)), 6) for row in a])`,
  cables: solveDef + `
# Unit pull directions of three cables from a load to its anchors, one cable per column
s = 0.6
tripod = [[s, -s / 2, -s / 2], [0.0, s * 0.866025, -s * 0.866025], [0.8, 0.8, 0.8]]
x, det, rank = solve(tripod, [10.0, 0.0, 100.0])
print([round(v, 3) for v in x], rank)
coplanar = [[0.6, -0.6, 0.0], [0.0, 0.0, 0.0], [0.8, 0.8, 1.0]]
print(solve(coplanar, [0.0, 20.0, 100.0])[1:])`,
  chain: jacobiDef + `
a = [[2.0, -1.0, 0.0], [-1.0, 2.0, -1.0], [0.0, -1.0, 2.0]]
values, vectors = jacobi(a)
print([round(v, 4) for v in values])
print([round(sum(p * q for p, q in zip(vectors[i], vectors[j])), 6) + 0.0 for i in range(3) for j in range(i + 1, 3)])`,
  diagonal: jacobiDef + `
a = [[3.0, 1.0], [1.0, 3.0]]
values, vectors = jacobi(a)
print([round(v, 4) for v in values])
print([[round(x, 4) + 0.0 for x in v] for v in vectors])
q = [[vectors[j][i] for j in range(2)] for i in range(2)]
qaq = [[sum(q[k][i] * a[k][l] * q[l][j] for k in range(2) for l in range(2)) for j in range(2)] for i in range(2)]
print([[round(x, 6) + 0.0 for x in row] for row in qaq])`,
  quadratic: `import math

a = [[3.0, 1.0], [1.0, 3.0]]
best, worst = None, None
for deg in range(0, 180):
    t = math.radians(deg)
    x = [math.cos(t), math.sin(t)]
    q = sum(x[i] * a[i][j] * x[j] for i in range(2) for j in range(2))
    if best is None or q > best[0]:
        best = (round(q, 6), deg)
    if worst is None or q < worst[0]:
        worst = (round(q, 6), deg)
print(best, worst)`,
  tensor: inertiaDef + `
tensor = inertia(body)
print(tensor)
w = [0.0, 0.0, 1.0]
l = matvec(tensor, w)
print(l, dot(w, l) / 2)`,
  axes: 'import math\n' + inertiaDef.replace(/\nbody = .*\n$/, '\n') + '\n' + jacobiDef + `
body = [(1, [1, 0, 0]), (1, [-1, 0, 0]), (2, [0, 1, 1]), (2, [0, -1, -1])]
tensor = inertia(body)
moments, axes = jacobi(tensor)
print([round(v, 4) for v in moments])

def angle_between(l, w):
    c = dot(l, w) / (dot(l, l) * dot(w, w)) ** 0.5
    return round(math.degrees(math.acos(min(1.0, c))), 3)

for w in [axes[0], axes[2], [a + b for a, b in zip(axes[0], axes[2])]]:
    print(angle_between(matvec(tensor, w), w))`,
  moment: `def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]]

r, f = [0, 0.5, 0], [30, 0, 40]
tau = cross(r, f)
print(tau)
for axis in ([1, 0, 0], [0, 1, 0], [0, 0, 1]):
    print(axis, dot(tau, axis))`
}

// ---- Chapters ----------------------------------------------------------------------------------------------------
const heading = id => linearPart.reading[id].heading
const chapter = (id, transition, before, parts) => ({ id, title: heading(id), lesson: id, transition, before, parts, practice: linPractice[id] })

const dotCrossChapter = chapter(lin.dotCross,
  'On the door we could see the useful direction. If a handle points out of the page, we have to construct that direction from the geometry. Start by finding a shadow along a line.',
  'Recall how to add vectors and multiply by a scalar. Draw an axis and a positive sense of rotation.',
  [
    {
      id: 'dot-as-projection', title: 'Split a vector into the part along a direction and the rest',
      prose: [
        'For a unit vector u, the number F·u is the component of F along u, and (F·u) u is the part of F that lies along u. What is left, F − (F·u) u, is perpendicular to u. For each short step, multiply the force component along the motion by the length of that step to get the work. On a straight ramp, if gravity and the contact force are the only forces and the body stays on the surface, the perpendicular components balance.',
        'The same product gives angles. Since a·b = |a||b| cos θ, the angle between two arrows is arccos(a·b / (|a||b|)). When b is not a unit vector, divide by b·b instead: the part of a along b is (a·b / b·b) b. The program below finds both for a = (1, 1, 0) and b = (1, 0, 1).'
      ],
      math: ['a = (a·u) u + (a − (a·u) u),  where  u·(a − (a·u) u) = 0', 'proj_b a = (a·b / b·b) b'],
      example: { code: run.projection, observed: '1 60.0\n[0.5, 0.0, 0.5]', label: 'Find an angle and a projection' },
      questions: [['Split F = (3, 4, 5) N into the part along u = (0.6, 0.8, 0) and the part across it.', 'F·u = 1.8 + 3.2 = 5 N, so the part along u is 5 u = (3, 4, 0) N. The rest is F − (3, 4, 0) = (0, 0, 5) N, which is perpendicular to u because (0, 0, 5)·(0.6, 0.8, 0) = 0.']],
      source: ila('projections', 'Orthogonal Projection')
    },
    {
      id: 'cross-as-area-and-torque', title: 'Read torque and area off the cross product',
      prose: [
        'The cross product a × b is perpendicular to both a and b, has length |a||b| sin θ, which is the area of the parallelogram the two arrows span, and follows the right-hand rule: curl the fingers of the right hand from a toward b, and the thumb points along a × b. Swapping the arguments reverses it, so the order is part of the answer.',
        'For a force F applied at the position r, the torque about the origin is r × F. The program computes the torque of a 20 N push along y at 0.3 m along x, which points along z, and the area of a triangle from two edge vectors: half the length of the cross product.'
      ],
      math: ['a × b = (a₂b₃ − a₃b₂, a₃b₁ − a₁b₃, a₁b₂ − a₂b₁)', '|a × b| = |a||b| sin θ'],
      example: { code: run.torque, observed: '[0, 0.0, 6.0]\n[-3, 6, -3] 3.674235', label: 'Compute a torque and a triangle’s area' },
      questions: [['Which way does a 20 N push along +y at 0.3 m along +x turn a bolt on the z axis, seen from +z?', 'x × y = z, so the torque (0, 0, 6) N·m points up out of the page, and from above the bolt turns anticlockwise.'],
        ['Check that (−3, 6, −3) is perpendicular to (1, 2, 3).', '(−3)(1) + (6)(2) + (−3)(3) = −3 + 12 − 9 = 0.']],
      source: ila('determinants-volumes', 'Determinants and Volumes')
    },
    {
      id: 'triple-product-volume', title: 'Get a volume, and test for a flat set of three vectors',
      prose: [
        'The triple product a·(b × c) is a single number. Its size is the volume of the box spanned by a, b and c, because |b × c| is the area of the base and a·(unit normal) is the height. It is also the determinant of the matrix with the three vectors as rows. It is 0 exactly when the three vectors lie in one plane, which is how a tangled set of axes is detected before it is used as a frame.',
        'Reading the run: (1, 0, 0), (1, 2, 0) and (1, 1, 3) span a box of volume 6. The second line uses (1, 2, 3), (4, 5, 6) and (7, 8, 9), whose rows differ by a constant step, so they are coplanar and the volume is 0.'
      ],
      example: { code: run.triple, observed: '6\n0', label: 'Measure two boxes' },
      questions: [['Why is the triple product of three coplanar vectors zero?', 'The cross product b × c is perpendicular to the plane of b and c. A vector a in that plane has no component along it, so a·(b × c) = 0.']],
      source: ila('determinants-volumes', 'Determinants and Volumes')
    }
  ])

const orthonormalChapter = chapter(lin.orthonormal,
  'The deck display recovered the correct speed because the axes were perpendicular unit vectors. Try to identify exactly where that assumption enters the reconstruction.',
  'Recall the dot product as a signed projection onto a unit direction.',
  [
    {
      id: 'coordinates-by-dot-product', title: 'Find the coordinates by taking dot products',
      prose: [
        'If e₁, e₂, e₃ are orthonormal, every vector is v = c₁e₁ + c₂e₂ + c₃e₃, and dotting both sides with e₁ kills the other two terms, so c₁ = e₁·v. That is the recipe: one dot product per coordinate, no system of equations. In matrix form, with the frame as the columns of Q, c = Qᵀv and v = Qc.',
        'Two checks come free. The lengths agree, c₁² + c₂² + c₃² = |v|², and the dot products among the frame vectors are the identity: 1 on the diagonal and 0 off it. The frame below has entries in thirds, so the program prints rounded values.'
      ],
      math: ['cᵢ = eᵢ·v,   v = Σ cᵢ eᵢ', '|v|² = c₁² + c₂² + c₃²'],
      example: { code: run.coordinates, observed: '[11.0, -2.0, 1.0]\n126.0 126\n[1.0, 0.0, 0.0, 1.0, 0.0, 1.0]', label: 'Read coordinates in a frame of thirds' },
      questions: [['In the frame e₁ = (0.6, 0.8, 0), e₂ = (−0.8, 0.6, 0), e₃ = (0, 0, 1), find the coordinates of v = (5, 5, 2).', 'c₁ = 3 + 4 = 7, c₂ = −4 + 3 = −1, c₃ = 2. The lengths agree: 49 + 1 + 4 = 54 = 25 + 25 + 4.'],
        ['Why does the dot-product recipe fail for the basis (1, 0), (1, 1)?', 'The vectors are not perpendicular, so dotting v = (1, 1) with them gives 1 and 2, and 1·(1, 0) + 2·(1, 1) = (3, 2), not (1, 1). The true coordinates are 0 and 1.']],
      source: ila('orthogonal-sets', 'Orthogonal Sets')
    },
    {
      id: 'boost-is-not-a-basis-change', title: 'Tell a new frame from a moving observer',
      prose: [
        'Changing the basis keeps the origin and the observer fixed and relabels the directions: v → Qᵀv. A different observer, moving at a constant velocity u, sees every velocity shifted: v → v − u. That is a Galilean boost. It is not a basis change, because a basis change sends the zero vector to zero and a boost does not: a particle at rest for the first observer moves at −u for the second.',
        'The boost is an affine map, a linear map plus a constant. What it keeps are the differences between velocities. The program gives two particles velocities (5, 1, 0) and (1, −1, 0) and shifts both by u = (3, 0, 0). The total momentum changes, from (11, 1, 0) to (2, 1, 0), but the relative velocity stays (−4, −2, 0). Collision physics works with exactly that fact.'
      ],
      example: { code: run.boost, observed: '[11, 1, 0] [2, 1, 0]\n[-4, -2, 0] [-4, -2, 0]', label: 'Boost two particles and compare' },
      questions: [['Why can the map v → v − u not be written as v → Qv for any matrix Q?', 'Every matrix sends 0 to 0, but v = 0 goes to −u, which is not 0 unless u = 0. The map is linear plus a constant.']],
      source: taylor('the chapter on Newton’s laws, Galilean relativity')
    }
  ])

const rotationChapter = chapter(lin.rotation,
  'In the groove calculation one matrix carried both rotating arrows. To keep track of which way that matrix acts, start by following just one unit arrow.',
  'Recall how a matrix acts on the two coordinate unit vectors. Keep the viewing direction fixed.',
  [
    {
      id: 'rotation-columns', title: 'Read the columns of a rotation matrix',
      prose: [
        'A rotation sends the unit arrows e₁, e₂, e₃ to a new orthonormal triple, and the images are the columns of R. So the columns are orthonormal, RᵀR = I, and R⁻¹ = Rᵀ: undoing a turn is the transpose, with no elimination. The determinant is +1 for a rotation and −1 for a reflection, which is orthogonal but turns the frame inside out.',
        'The program builds the matrix for a 30° turn about z and prints its columns and their dot products. The first two columns are the image of x and y, and the third column stays (0, 0, 1), because the axis does not move.'
      ],
      math: ['Rᵀ R = I,   R⁻¹ = Rᵀ,   det R = +1'],
      example: { code: run.columns, observed: '[[0.866, 0.5, 0.0], [-0.5, 0.866, 0.0], [0.0, 0.0, 1.0]]\n[1.0, 0.0, 0.0, 1.0, 0.0, 1.0]', label: 'Print the columns of a 30° rotation' },
      questions: [['Is [[0, 1], [1, 0]] a rotation?', 'Its columns (0, 1) and (1, 0) are orthonormal, so it is orthogonal, but the determinant is 0 − 1 = −1. It swaps x and y, which is a reflection across the line y = x, not a rotation.'],
        ['What is the inverse of [[0, −1], [1, 0]]?', 'Its transpose, [[0, 1], [−1, 0]]. This turns by −90° and undoes the 90° turn.']],
      source: ila('orthogonal-sets', 'Orthogonal Sets')
    },
    {
      id: 'rotations-do-not-commute', title: 'See that the order of two rotations matters',
      prose: [
        'With column vectors, RyRx means: turn by Rx first, then by Ry. The program composes two quarter turns, one about x and one about y, in both orders and prints the two matrices. They differ, so there is no single answer to “turn 90° about x and 90° about y”.',
        'Watch the third axis e₃ = (0, 0, 1). Turning about x first takes it to (0, −1, 0), which the turn about y leaves alone. Turning about y first takes it to (1, 0, 0), which the turn about x leaves alone. Small angles nearly commute, which is why angular velocity can be added as a vector while finite angles cannot.'
      ],
      example: { code: run.order, observed: '[[0, 1, 0], [0, 0, -1], [-1, 0, 0]]\n[[0, 0, 1], [1, 0, 0], [0, 1, 0]]', label: 'Compose two quarter turns in both orders' },
      questions: [['Where does e₃ = (0, 0, 1) end up if the turn about x happens first, and if the turn about y happens first?', 'x first: the third column of RyRx is (0, −1, 0). y first: the third column of RxRy is (1, 0, 0). The ends differ.']],
      source: taylor('the chapter on rotational motion of rigid bodies')
    },
    {
      id: 'rotating-position', title: 'Get the velocity of a turning point from the rotation',
      prose: [
        'A point on a circle of radius R turning at the angular speed ω has the position r(t) = R (cos ωt, sin ωt). The velocity is its derivative, ωR (−sin ωt, cos ωt), which is ω times r turned a further quarter turn: perpendicular to r, with speed ωR. In 3D this is v = ω × r, a cross product.',
        'The program differentiates the position numerically with a central difference and compares it with the formula, for R = 3 m, ω = 2 rad/s at t = 0.5 s. Both give (−5.0488, 3.2418) m/s with speed 6 m/s.'
      ],
      math: ['r(t) = R (cos ωt, sin ωt)', 'v = ω ẑ × r = ωR (−sin ωt, cos ωt)'],
      example: { code: run.velocity, observed: '[-5.0488, 3.2418] [-5.0488, 3.2418]\n6.0 6.0', label: 'Compare a numerical derivative with ω × r' },
      questions: [['A point goes round a circle of radius 3 m at 2 rad/s. What are its speed and the size of its acceleration?', 'Speed ωR = 6 m/s. The velocity turns at ω, so the acceleration has size ω v = ω²R = 12 m/s², pointing to the centre.']],
      source: university(1, '4-4-uniform-circular-motion', '§4.4, circular motion')
    }
  ])

const gramChapter = chapter(lin.gramSchmidt,
  'The plumb line gave us one trustworthy direction. A third reading might still contain parts along both of the first two axes. Remove each of those parts before deciding whether the reading contains anything new.',
  'Recall how to project onto a unit vector and how to check the handedness of three axes.',
  [
    {
      id: 'subtract-and-normalise', title: 'Subtract the part already in the frame, then rescale',
      prose: [
        'Start with a nonzero vector and keep its direction by setting q₁ = v₁ / |v₁|. From the next vector subtract its projection (q₁·v₂)q₁. The remainder is perpendicular to q₁. Divide by its length to get q₂. A zero remainder means the vector supplied no new direction. For each further vector subtract all the projections onto the frame built so far before normalising.',
        'For v₁ = (3, 4) and v₂ = (1, 1) the program finds q₁ = (0.6, 0.8), then q₁·v₂ = 1.4, leftover (0.16, −0.12) of length 0.2, and q₂ = (0.8, −0.6). The two frame vectors are perpendicular, and 1.4 and 0.2 are the numbers that rebuild v₂ = 1.4 q₁ + 0.2 q₂.'
      ],
      math: ['uₖ = vₖ − Σⱼ<ₖ (qⱼ·vₖ) qⱼ,   qₖ = uₖ / |uₖ|'],
      example: { code: run.gram, observed: '[0.6, 0.8] 1.4 [0.16, -0.12]\n[0.8, -0.6] 0.2\n0.0', label: 'Orthonormalise two plane vectors' },
      questions: [['Apply the procedure to (1, 0, 0), (1, 1, 0), (1, 1, 1).', 'q₁ = (1, 0, 0). The second leftover is (1, 1, 0) − 1·q₁ = (0, 1, 0). The third is (1, 1, 1) − 1·q₁ − 1·q₂ = (0, 0, 1). The result is the standard frame.'],
        ['What happens if v₂ is a multiple of v₁?', 'The leftover is the zero vector, its length is 0, and there is nothing to divide by. The vector adds no direction, so skip it. This is also how the rank is found.']],
      source: vmls('the Gram–Schmidt algorithm')
    },
    {
      id: 'qr-and-volume', title: 'Read the volume from the lengths you divided by',
      prose: [
        'The lengths |uₖ| are the leftovers: how much new direction each vector brings. Collecting them with the dot products gives A = QR, where Q has the frame as its columns and R is upper triangular with the lengths on its diagonal. Since Q is orthogonal, |det A| = |det R| = |u₁||u₂||u₃|: the volume of the box is the base times the height times the next height, which is exactly what the leftovers are.',
        'For (1, 1, 0), (1, 0, 1) and (0, 1, 1) the program prints the three leftover lengths and their product, 2, which is the absolute value of the determinant. The same factorisation is the standard route to least squares in numerical libraries.'
      ],
      example: { code: run.qr, observed: '[1.414214, 1.224745, 1.154701]\n2.0', label: 'Multiply the leftover lengths' },
      questions: [['What does a leftover length near 0 tell you about the list?', 'That vector is nearly a combination of the earlier ones, so the box is nearly flat and the determinant is small. Dividing by that length magnifies rounding error, which is why the lesson also compares classical and modified Gram–Schmidt.']],
      source: fnc('the chapter on linear least squares, QR factorisation')
    }
  ])

const eliminationChapter = chapter(lin.elimination,
  'Taking moments about a support removed an unknown from the plank problem. With several cables meeting at a joint, it may be hard to spot a comparable shortcut by eye. The rows of a force balance let us make the same choices systematically.',
  'Recall matrix multiplication. Give each column a physical meaning before writing the first equation.',
  [
    {
      id: 'pivot-and-substitute', title: 'Eliminate with a good pivot, then substitute back',
      prose: [
        'Elimination subtracts multiples of a pivot row to clear the entries below it. For partial pivoting, choose the largest absolute value among the remaining entries in that column. If the candidates are −8 and +1, use −8 so the multiplier has magnitude 1/8. If all candidates are zero, skip that column and check the rank.',
        'The system below has 0 in the first pivot position, so the first step must swap. The program solves it with the lesson’s solver, prints the answer, the determinant, and the rank, then substitutes the solution back into each equation, which is the check that does not depend on the method.'
      ],
      example: { code: run.pivot, observed: '[1.4375, -0.1875, 1.875] -4.0 3\n[1.5, 1.25, 4.75]', label: 'Solve a system that needs a swap' },
      questions: [['Why does the first step have to swap rows?', 'The first column is (0, 1, 2), so the entry in the first pivot position is 0 and the multipliers would divide by 0. Swapping in the row with the largest entry, 2, fixes that and keeps every multiplier at most 1.']],
      source: fnc('the chapter on linear systems, LU factorisation and pivoting')
    },
    {
      id: 'rank-and-statics', title: 'Decide from the rank whether the load can be held',
      prose: [
        'Three cables support a load in space. Put their unit pull directions in the columns of A. The tensions T must satisfy AT = F, where F is the force needed to balance the load. A unique algebraic solution requires three linearly independent columns. Three distinct directions can still lie in a plane. Also check that each tension is nonnegative because a cable can only pull.',
        'The tripod example needs forces (10, 0, 100) N and gives positive tensions of 52.778, 36.111 and 36.111 N. In the flat example the rank is two. The requested force lies outside the column plane, so there is no solution. For a force in that plane, rank two would instead allow infinitely many algebraic solutions.'
      ],
      example: { code: run.cables, observed: '[52.778, 36.111, 36.111] 3\n(0.0, 2)', label: 'Solve a tripod, then a flat set of cables' },
      questions: [['Why can the flat cables not hold a load with a y component?', 'Every cable pulls in the xz plane, so any combination of tensions has zero y component. The load asks for 20 N in y, which no combination provides.']],
      source: ila('rank-thm', 'The Rank Theorem')
    },
    {
      id: 'determinant-volume', title: 'Read the determinant as the volume of the three columns',
      prose: [
        'The determinant is the signed volume of the box spanned by the columns, and elimination gives it for free: the product of the pivots, times −1 for every row swap. It is 0 exactly when the columns lie in a plane, which is exactly when elimination runs out of pivots.',
        'Cramer’s rule shows how the determinant enters: each unknown is a ratio of two volumes, cᵢ = det Aᵢ / det A, where Aᵢ has the load in place of column i. When the cables are nearly coplanar the denominator is small. A load with a part out of that nearly flat plane then makes the numerator large compared with it, and the cable forces are huge. A load that lies in the plane makes the numerators small too, so the determinant alone does not fix the size of the forces: it says where they can blow up.'
      ],
      math: ['det A = (−1)^(swaps) × (product of the pivots)', 'cᵢ = det Aᵢ / det A'],
      table: { caption: 'What the determinant of a cable matrix says', columns: ['det A', 'Cables', 'What happens to the forces'],
        rows: [['Not small', 'Spread widely apart', 'Every load direction is held by moderate forces'], ['Small', 'Nearly in one plane', 'Forces become large for loads with a part out of that plane'], ['0', 'Exactly in one plane', 'No solution for loads with a part out of the plane']] },
      check: { prompt: 'The matrix whose columns are three cable directions has determinant exactly 0. What follows?', choices: ['The cables can hold any load, with larger forces than usual', 'The cables lie in one plane, so no forces balance a load with a part out of that plane', 'The cables can hold any load if one of the forces is allowed to be negative'], correct: 1,
        mistakes: { 0: 'Larger coefficients cannot add a direction outside the column span.', 2: 'Reversing a pull still leaves the force in the same subspace.' },
        explain: 'A zero determinant means the three columns span a flat box with no volume. Every combination of the cables stays in their plane, so a load with a part out of it cannot be balanced, whatever the signs of the forces.' },
      source: ila('determinants-volumes', 'Determinants and Volumes')
    }
  ])

const symmetricChapter = chapter(lin.symmetric,
  'For the two carts, symmetry suggested perpendicular directions before we solved anything. Will perpendicular modes still exist when the wall springs differ and we can no longer guess the directions?',
  'Recall how to test an eigenvector by multiplication. A normal mode is a motion in which the ratio of the two displacements stays fixed whenever they are nonzero.',
  [
    {
      id: 'why-perpendicular', title: 'Show that eigenvectors of a symmetric matrix are perpendicular',
      prose: [
        'Take Au = λu and Av = μv with λ ≠ μ, and A = Aᵀ. Then λ(u·v) = (Au)·v = u·(Av) = μ(u·v), because moving a symmetric matrix across the dot product changes nothing. Hence (λ − μ)(u·v) = 0, and since λ ≠ μ the dot product is 0. The eigenvectors of different eigenvalues are perpendicular, with no computation. The spectral theorem adds that a full orthonormal set always exists, even when eigenvalues repeat.',
        'Without symmetry the conclusion can fail. For [[1, 1], [0, 2]], the directions (1, 0) and (1, 1) have eigenvalues 1 and 2 but their dot product is 1. The program diagonalises the chain matrix, the stiffness matrix of three equal masses joined in a chain by springs, finds eigenvalues 0.5858, 2 and 3.4142, and checks that every pair of eigenvectors has a dot product of 0.'
      ],
      math: ['A = Aᵀ,  Au = λu,  Av = μv,  λ ≠ μ   ⇒   u·v = 0'],
      example: { code: run.chain, observed: '[0.5858, 2.0, 3.4142]\n[0.0, 0.0, 0.0]', label: 'Diagonalise the chain matrix' },
      questions: [['Where in the proof is the symmetry of A used?', 'In (Au)·v = u·(Av). For a general matrix the right side is u·(Aᵀv), so the argument gives nothing.'],
        ['The shear [[1, 1], [0, 1]] has the single eigenvalue 1 with eigenvector (1, 0). Why is that no contradiction?', 'The matrix is not symmetric, so the theorem does not apply. It also has only one independent eigenvector, so there is no orthogonal pair to look for.']],
      source: ['Riley, Hobson & Bence · ch. 8, Matrices and vector spaces', 'https://assets.cambridge.org/97805218/61533/frontmatter/9780521861533_frontmatter.pdf']
    },
    {
      id: 'rotate-to-diagonal', title: 'Rotate into the frame where the matrix is diagonal',
      prose: [
        'For a real symmetric matrix A, put an orthonormal basis of eigenvectors in the columns of Q. If a state v has coordinates c in that basis, v = Qc and c = Qᵀv. The transformed matrix QᵀAQ is diagonal because A scales each column without mixing it with the others. In v′ = Av with constant A, each new coordinate now satisfies its own scalar equation cᵢ′ = λᵢcᵢ.',
        'For [[3, 1], [1, 3]] the program finds eigenvalues 2 and 4, eigenvectors (1, −1)/√2 and (1, 1)/√2 as printed (a column may come out with the opposite sign, which is also an eigenvector), and builds QᵀAQ, which is diag(2, 4). The Jacobi method used here does this by a sequence of plane rotations, each killing one off-diagonal entry.'
      ],
      math: ['A = Q Λ Qᵀ,   Qᵀ A Q = Λ,   Qᵀ Q = I'],
      example: { code: run.diagonal, observed: '[2.0, 4.0]\n[[0.7071, -0.7071], [0.7071, 0.7071]]\n[[2.0, 0.0], [0.0, 4.0]]', label: 'Check that QᵀAQ is diagonal' },
      questions: [['Why is Qᵀ AQ built from the eigenvectors diagonal?', 'The entry (i, j) is eᵢᵀ A eⱼ = λⱼ eᵢ·eⱼ. This is λⱼ when i = j and 0 otherwise, because the eigenvectors are orthonormal.']],
      source: fnc('the chapter on matrix analysis, eigenvalues and the symmetric case')
    },
    {
      id: 'quadratic-form', title: 'Read the quadratic form as a stretch along each axis',
      prose: [
        'The number xᵀAx is the quadratic form of A. In the eigenvector frame with coordinates c it equals λ₁c₁² + λ₂c₂² + λ₃c₃², so on unit vectors it ranges from the smallest eigenvalue to the largest, and it takes those extremes exactly along the eigenvectors. Kinetic energy ½ωᵀIω of a spinning body is this form, so the principal axes are where the energy for a given spin rate is least and greatest.',
        'The program scans unit vectors at every degree from 0° to 179° for [[3, 1], [1, 3]]. The largest value is 4 at 45°, along (1, 1), and the smallest is 2 at 135°, along (1, −1): the eigenvalues, along the eigenvectors.'
      ],
      math: ['xᵀ A x = Σ λᵢ cᵢ²,   λ_min ≤ xᵀ A x ≤ λ_max  for |x| = 1'],
      example: { code: run.quadratic, observed: '(4.0, 45) (2.0, 135)', label: 'Scan the quadratic form around the circle' },
      questions: [['A body is spun at the same rate about two axes. Which axis stores more kinetic energy, the one with the larger or smaller moment of inertia?', 'T = ½ I ω², so the larger moment stores more energy at the same ω.']],
      source: ['Riley, Hobson & Bence · ch. 8, Matrices and vector spaces', 'https://assets.cambridge.org/97805218/61533/frontmatter/9780521861533_frontmatter.pdf']
    }
  ])

const principalChapter = chapter(lin.principalAxes,
  'The opposite beads made the product of x and z especially conspicuous. A general rotor can mix all three pairs of coordinates. We can still construct its tensor one small mass at a time.',
  'Recall the cross product and how a real symmetric matrix selects perpendicular axes. Use the centre of mass as origin.',
  [
    {
      id: 'inertia-tensor', title: 'Build the inertia tensor from the masses',
      prose: [
        'Angular momentum is L = Σ m r × (ω × r). The identity a × (b × c) = b(a·c) − c(a·b) turns each term into m (r²ω − r(r·ω)), so L = Iω with the symmetric matrix I whose entries are Iᵢⱼ = Σ m (r² δᵢⱼ − rᵢrⱼ). The diagonal entries are the familiar moments of inertia about the axes, and the off-diagonal ones, the products of inertia, measure how lopsided the mass is.',
        'The program takes four masses, two of 1 kg at ±(1, 1, 0) m and two of 3 kg at (0, 0, ±1) m. The tensor has the off-diagonal entries −2 in the xy corner. Spinning about z gives L = (0, 0, 4), and the kinetic energy ½ω·L is 2 J.'
      ],
      math: ['L = I ω,   Iᵢⱼ = Σ m (r² δᵢⱼ − rᵢ rⱼ),   T = ½ ωᵀ I ω'],
      example: { code: run.tensor, observed: '[[8.0, -2.0, 0.0], [-2.0, 8.0, 0.0], [0.0, 0.0, 4.0]]\n[0.0, 0.0, 4.0] 2.0', label: 'Build a tensor and spin it about z' },
      questions: [['Why is the inertia tensor symmetric?', 'Iᵢⱼ = Σ m (r² δᵢⱼ − rᵢrⱼ) is unchanged when i and j are swapped, since δᵢⱼ and rᵢrⱼ are symmetric in i and j.']],
      source: taylor('the chapter on rotational motion of rigid bodies, the inertia tensor')
    },
    {
      id: 'principal-frame', title: 'Find the axes where L points along ω',
      prose: [
        'In general L = Iω points in a different direction from ω. When ω lies along an eigenvector of I, Iω = λω, so L is parallel to ω and the body spins about a fixed axis with no wobble. The eigenvectors are the principal axes and the eigenvalues the principal moments; since I is symmetric, there are three perpendicular axes, and in that frame the tensor is diagonal.',
        'The program takes two 1 kg masses on the x axis and two 2 kg masses along a diagonal of the yz plane, diagonalises the tensor, and finds principal moments 2, 8 and 10 kg·m². It then reports the angle between L and ω: 0° for ω along the first and third principal axes, and 33.69° for ω halfway between them, a skew spin.'
      ],
      example: { code: run.axes, observed: '[2.0, 8.0, 10.0]\n0.0\n0.0\n33.69', label: 'Compare L and ω on and off a principal axis' },
      questions: [['Spin an object about the principal axes with moments 2 and 10, equally in both. Why does L tilt away from ω toward the axis with moment 10?', 'ω = a + b (two unit axes) gives L = 2a + 10b, so the part of ω along the heavy axis is weighted five times as much.']],
      source: taylor('the chapter on rotational motion of rigid bodies, principal axes')
    },
    {
      id: 'free-spin', title: 'See which free spins are stable',
      prose: [
        'With no torque the spin obeys Euler’s equations, I₁ω̇₁ = (I₂ − I₃)ω₂ω₃ and its cyclic partners. Spin almost entirely about axis k and keep the other two components small. To first order ω_k is constant because its derivative contains a product of two small terms. Differentiate the equation for ω_i and substitute the one for ω_j. This gives ω̈_i + aω_i = 0 with a = (I_k − I_i)(I_k − I_j) ω_k² / (I_i I_j), where i and j are the other two axes.',
        'The constant is positive, so the small components oscillate, when I_k is the largest or the smallest of the three. When I_k is the middle one it is negative, allowing both growing and decaying exponentials. A free body spins stably about its largest and smallest axes and unstably about the middle one. An exact spin remains steady in all three cases. Stability describes the response to a small error in that spin.'
      ],
      table: { caption: 'Free spin about each principal axis, with I₁ < I₂ < I₃', columns: ['Spin about', 'Sign of the constant', 'Small disturbance'],
        rows: [['Axis 1 (smallest I)', 'Positive', 'Oscillates and stays small'], ['Axis 2 (middle I)', 'Negative', 'Has a growing mode'], ['Axis 3 (largest I)', 'Positive', 'Oscillates and stays small']] },
      questions: [['Check the sign for spin about the middle axis, with I₁ = 1, I₂ = 2, I₃ = 3.', '(I₂ − I₁)(I₂ − I₃) / (I₁I₃) = (1)(−1) / 3 < 0, so a generic disturbance initially grows. For axis 1, (I₁ − I₂)(I₁ − I₃) / (I₂I₃) = (−1)(−2) / 6 > 0, so it oscillates.']],
      source: taylor('the chapter on rotational motion of rigid bodies, free rotation')
    }
  ])

// ---- Applied parts for the shared supplement chapter (ids carry the lin- prefix so they cannot clash with the calculus parts) ----
const applied = [
  {
    id: 'lin-choose-the-tool', title: 'Choose the tool before you compute',
    prose: [
      'A rope pulls a door. To predict work you need the displacement of the handle. To predict the turning effect you need its position relative to the hinge. What would you measure in each case? “How much of this force acts along the rod?” asks for a component, so take a dot product. “What turns the bolt, and about which axis?” asks for a vector perpendicular to two others, so take a cross product. “What does this look like from a tilted frame?” asks for coordinates, so use orthonormal columns and a transpose. “Where do the loads and tensions balance?” is a linear system. “Which axes does the body spin about without wobbling?” is an eigenvalue problem for a symmetric matrix.',
      'Cover the last two columns. For each quantity decide whether you need a number, a direction or a whole coordinate frame.'
    ],
    table: { caption: 'From the wording of a mechanics question to the linear algebra tool', columns: ['The question asks for', 'Tool', 'Why it fits'],
      rows: [['How much of a vector lies along a direction', 'Dot product with a unit vector', 'Projection onto a line'],
        ['Torque, area, a direction normal to two others', 'Cross product', 'Perpendicular to both, length is an area'],
        ['Components in a rotated frame', 'c = Qᵀv', 'Orthonormal columns invert by transposing'],
        ['An orthonormal frame from a given set of directions', 'Gram–Schmidt', 'Subtract what the frame already holds'],
        ['Unknown forces from balance conditions', 'Elimination with pivoting', 'A linear system; the rank says if it is solvable'],
        ['Axes with no wobble, or independent modes', 'Eigenvectors of a symmetric matrix', 'Orthogonal axes where the matrix is diagonal']] },
    check: { prompt: 'A constant rope force pulls a box at 30° above the horizontal. You want the work done by the rope over a 5 m horizontal move. Which tool?', choices: ['The dot product of the force with the displacement', 'The cross product of the force with the displacement', 'An eigenvector of the force matrix'], correct: 0,
      mistakes: { 1: 'Work is a scalar. What kind of object would this operation return?', 2: 'There is a force vector and a displacement here. Which linear map would have that eigenvector?' },
      explain: 'Work is the component of the force along the motion times the distance, which is F·d. A cross product would give a vector perpendicular to both, which is not work.' },
    source: vmls('the applications chapters on vectors, matrices and linear equations')
  },
  {
    id: 'lin-moment-about-an-axis', title: 'Take the moment of a force about a line',
    prose: [
      'A door swings on a hinge, so only the component of the torque along the hinge line matters; the other components are resisted by the hinge. The recipe has two steps: form τ = r × F, where r is the vector from a point on the axis to a point on the line of action of F, then take τ·û for the unit vector û along the axis. The result does not depend on which point of the axis you measure from.',
      'The program pushes with F = (30, 0, 40) N at r = (0, 0.5, 0) m. The torque vector is (20, 0, −15) N·m, so the moments about the three axes are 20, 0 and −15 N·m. The axis along y feels nothing, because τ has no y component.'
    ],
    example: { code: run.moment, observed: '[20.0, 0, -15.0]\n[1, 0, 0] 20.0\n[0, 1, 0] 0.0\n[0, 0, 1] -15.0', label: 'Resolve a torque onto each axis' },
    questions: [['A force (0, 0, 10) N acts at (2, 0, 0) m. Find the moment about the axis along y.', 'τ = r × F = (0, −20, 0) N·m, since (2, 0, 0) × (0, 0, 10) has y component 0·0 − 2·10 = −20. The moment about y is −20 N·m: the sign says the turn is opposite to the right-hand sense about +y.']],
    source: taylor('the chapter on rotational motion of rigid bodies, torque about an axis')
  },
  {
    id: 'lin-intermediate-axis', title: 'Why the middle axis is unstable',
    prose: [
      'A thin rectangular plate has principal moments 1, 2 and 3 kg·m². In a torque-free flight can it spin exactly about the middle axis? Would a small launch error stay small? Those are two different questions.',
      'Compare flights at fixed |L|. Resolve the angular momentum along body axes. Each component contributes Lᵢ²/(2Iᵢ) to the rotational energy because Lᵢ = Iᵢωᵢ. If you move some squared angular momentum to an axis of smaller moment, what does it cost?'
    ],
    questions: [
      ['Recover the two curves from the launch angle θ.', 'Starting along i and tilting toward j gives components L cos θ and L sin θ. Subtract the initial energy L²/(2Iᵢ) to get ΔE = (L²/2)(1/Iⱼ − 1/Iᵢ) sin² θ. At the middle moment either sign is possible, however small the tilt. This is a saddle.'],
      ['Can a free spin stay on the middle axis?', 'Yes. For an exact principal spin L and ω are parallel. The torque-free Euler equations then give constant body components. Stability asks what happens to nearby launches. Linearisation at the middle spin gives a growing and a decaying mode. A generic disturbance excites the growing one.'],
      ['What stops the exponential growth?', 'Linearisation fails once the transverse components become appreciable. In the body frame L moves on a sphere of fixed radius and a surface of fixed energy. Each component is bounded by |L|. The energy plot compares different launches and cannot give a flip time.'],
      ['A disk has two equal moments. Which claim needs revisiting?', 'Transfer between the equal axes costs zero energy at every angle. There is no distinct middle moment and the distinct-axis instability argument no longer applies.']
    ],
    source: taylor('the chapter on rotational motion of rigid bodies, free rotation')
  }
]

export const linearBook = {
  chapters: [dotCrossChapter, orthonormalChapter, rotationChapter, gramChapter, eliminationChapter, symmetricChapter, principalChapter]
    .map(chapter => expandChapter(chapter, linearCases[chapter.id], [...extensionFor(chapter.id), ...transferFor(chapter.id)])),
  practice: [torquePractice, framePractice, rotatePractice, orthonormalPractice, solvePractice, principalDirectionPractice, middleMomentPractice],
  applied
}
