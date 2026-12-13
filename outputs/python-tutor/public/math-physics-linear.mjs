import { mathBlock } from './math-linear.mjs'
import { linearFigures } from './math-figures-physics-linear.mjs'

// Mathematics for Physics, tranche M2: vectors in three dimensions, bases, rotations, orthogonalisation,
// elimination and the spectral theorem. Plan: research/roadmap-plan/physics-rework.md, section 0b.
// The tranche ends in the inertia tensor, because the Rigid bodies chapter of Physics needs its principal axes.
// Every example below was run in the bundled Python (Pyodide) before its output was written down.
export const lin = {
  dotCross: 'mp-lin-dot-cross', orthonormal: 'mp-lin-orthonormal', rotation: 'mp-lin-rotation',
  gramSchmidt: 'mp-lin-gram-schmidt', elimination: 'mp-lin-elimination', symmetric: 'mp-lin-symmetric',
  principalAxes: 'mp-lin-principal-axes'
}

export const dotCrossDef = `def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1],
            a[2] * b[0] - a[0] * b[2],
            a[0] * b[1] - a[1] * b[0]]
`

export const frameDef = `import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))
`

export const rotationDef = `import math

def matmul(a, b):
    return [[sum(a[i][k] * b[k][j] for k in range(len(b))) for j in range(len(b[0]))] for i in range(len(a))]

def matvec(a, v):
    return [sum(a[i][k] * v[k] for k in range(len(v))) for i in range(len(a))]

def transpose(a):
    return [list(col) for col in zip(*a)]

def rot_x(t):
    c, s = math.cos(t), math.sin(t)
    return [[1, 0, 0], [0, c, -s], [0, s, c]]

def rot_y(t):
    c, s = math.cos(t), math.sin(t)
    return [[c, 0, s], [0, 1, 0], [-s, 0, c]]

def rot_z(t):
    c, s = math.cos(t), math.sin(t)
    return [[c, -s, 0], [s, c, 0], [0, 0, 1]]

def clean(m):
    return [[round(x, 6) + 0.0 for x in row] for row in m]
`

export const gramSchmidtDef = `import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def gram_schmidt(vectors, tol=1e-10):
    basis = []
    for v in vectors:
        u = list(v)
        for q in basis:
            c = dot(q, u)
            u = [ui - c * qi for ui, qi in zip(u, q)]
        length = math.sqrt(dot(u, u))
        if length > tol:
            basis.append([ui / length for ui in u])
    return basis
`

export const eliminateDef = `def eliminate(a, b, pivot=True, tol=1e-12):
    n = len(a)
    m = [list(row) + [rhs] for row, rhs in zip(a, b)]
    sign, rank = 1, 0
    det = 1.0
    for col in range(n):
        best = max(range(rank, n), key=lambda r: abs(m[r][col])) if pivot else rank
        if abs(m[best][col]) <= tol:
            det = 0.0
            continue
        if best != rank:
            m[rank], m[best] = m[best], m[rank]
            sign = -sign
        det *= m[rank][col]
        for r in range(rank + 1, n):
            factor = m[r][col] / m[rank][col]
            m[r] = [x - factor * y for x, y in zip(m[r], m[rank])]
        rank += 1
    return m, sign * det + 0.0, rank
`

export const solveDef = eliminateDef + `
def solve(a, b):
    m, det, rank = eliminate(a, b)
    n = len(a)
    if rank < n:
        return None, det, rank
    x = [0.0] * n
    for i in reversed(range(n)):
        x[i] = (m[i][n] - sum(m[i][j] * x[j] for j in range(i + 1, n))) / m[i][i]
    return x, det, rank
`

export const jacobiDef = `import math

def jacobi(a, sweeps=20):
    n = len(a)
    a = [list(row) for row in a]
    q = [[1.0 if i == j else 0.0 for j in range(n)] for i in range(n)]
    for _ in range(sweeps):
        off = sum(a[i][j] ** 2 for i in range(n) for j in range(n) if i != j)
        if off < 1e-24:
            break
        for p in range(n - 1):
            for r in range(p + 1, n):
                if abs(a[p][r]) < 1e-300:
                    continue
                theta = 0.5 * math.atan2(2 * a[p][r], a[r][r] - a[p][p])
                c, s = math.cos(theta), math.sin(theta)
                for k in range(n):
                    a[k][p], a[k][r] = c * a[k][p] - s * a[k][r], s * a[k][p] + c * a[k][r]
                for k in range(n):
                    a[p][k], a[r][k] = c * a[p][k] - s * a[r][k], s * a[p][k] + c * a[r][k]
                for k in range(n):
                    q[k][p], q[k][r] = c * q[k][p] - s * q[k][r], s * q[k][p] + c * q[k][r]
    values = [a[i][i] for i in range(n)]
    order = sorted(range(n), key=lambda i: values[i])
    return [values[i] for i in order], [[q[k][i] for k in range(n)] for i in order]
`

export const inertiaDef = `def inertia(bodies):
    tensor = [[0.0] * 3 for _ in range(3)]
    for m, r in bodies:
        r2 = sum(x * x for x in r)
        for i in range(3):
            for j in range(3):
                tensor[i][j] += m * ((r2 if i == j else 0) - r[i] * r[j])
    return tensor

def matvec(a, v):
    return [sum(x * y for x, y in zip(row, v)) for row in a]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

body = [(1, [1, 1, 0]), (1, [-1, -1, 0]), (3, [0, 0, 1]), (3, [0, 0, -1])]
`

export const eulerDef = `def step(w, moments, h):
    i1, i2, i3 = moments
    def rate(w):
        return [(i2 - i3) / i1 * w[1] * w[2], (i3 - i1) / i2 * w[2] * w[0], (i1 - i2) / i3 * w[0] * w[1]]
    k1 = rate(w)
    k2 = rate([x + h / 2 * k for x, k in zip(w, k1)])
    k3 = rate([x + h / 2 * k for x, k in zip(w, k2)])
    k4 = rate([x + h * k for x, k in zip(w, k3)])
    return [x + h / 6 * (a + 2 * b + 2 * c + d) for x, a, b, c, d in zip(w, k1, k2, k3, k4)]
`

const blocks = [
  mathBlock(lin.dotCross, 'Combine vectors in 3D with dot and cross products', [
    'A wrench handle r = (2, 0, 0) m is pushed with the force F = (0, 3, 4) N. Two questions follow. How much of the force acts along the handle, where it only squeezes the bolt, and how much turns it? And about which axis, and in which sense, does the bolt want to turn? The first answer is a single number and the second is a direction, so you need two different products of vectors.',
    'The dot product a·b = a₁b₁ + a₂b₂ + a₃b₃ equals |a||b|cos θ, where θ is the angle between the arrows. It measures how much one vector points along the other. For a unit vector u, F·u is the component of F along u, and the work done by a constant force over a displacement d is F·d. It is 0 for perpendicular vectors, positive when they lean the same way and negative when they lean apart.',
    'The cross product a × b = (a₂b₃ − a₃b₂, a₃b₁ − a₁b₃, a₁b₂ − a₂b₁) is a vector. It is perpendicular to both a and b, its length |a||b| sin θ is the area of the parallelogram they span, and the right-hand rule fixes which side it points to. The torque of a force at position r about the origin is τ = r × F. Swapping the order flips the sign, b × a = −(a × b), and two parallel vectors give the zero vector because they span no area. For the wrench, τ = (0, −8, 6) N·m: the push has an out-of-plane part, and the part of F along the handle does nothing.',
    'Three vectors give one more number, the triple product a·(b × c). Its absolute value is the volume of the box (parallelepiped) the three arrows span, and it is 0 exactly when they lie in one plane. The cross product is not associative, so (a × b) × c and a × (b × c) differ, and the identity a × (b × c) = b(a·c) − c(a·b) decides what the second grouping equals. We use that identity in the last lesson of this tranche to turn L = Σ m r × (ω × r) into a matrix times ω.'
  ], dotCrossDef + `
r = [2, 0, 0]  # a 2 m wrench handle along x
f = [0, 3, 4]  # the force in newtons
tau = cross(r, f)
print(tau)
print(dot(tau, r), dot(tau, f))
print(cross(f, r))
`.replace(/\n$/, ''),
  '[0, -8, 6]\n0 0\n[0, 8, -6]',
  ['A force F = (5, 0, 0) N acts at r = (2, 0, 0) m, along the line of the handle. What is the torque r × F?', ['The zero vector, because r and F are parallel', '(10, 0, 0) N·m, the product of the two lengths along x', 'A vector of length 10 N·m perpendicular to the handle'], 0,
    'Parallel vectors span no area, and |r||F| sin 0 = 0. A force along the line of the handle cannot turn the bolt about the origin.'],
  { predict: 'Before running, compute r × F by hand from the three-component formula. Which component do you expect to vanish, and why must both dot products on the second line be 0?',
    columns: ['Component of r × F', 'Formula', 'Value'],
    rows: [['x', 'r_y F_z − r_z F_y', '0 × 4 − 0 × 3 = 0'], ['y', 'r_z F_x − r_x F_z', '0 × 0 − 2 × 4 = −8'], ['z', 'r_x F_y − r_y F_x', '2 × 3 − 0 × 0 = 6']],
    subgoals: [
      { lines: [1, 2], label: 'Write the dot product as a sum over matching components', note: 'zip pairs a[i] with b[i], and sum adds the products.' },
      { lines: [4, 7], label: 'Write the cross product from the three 2 × 2 cofactors', note: 'Each component uses the other two indices, in cyclic order.' },
      { lines: [9, 11], label: 'Set up the wrench and take r × F', note: 'The order of the arguments decides the sign.' },
      { lines: [12, 14], label: 'Check perpendicularity and the sign flip', note: 'Both dot products must be 0, and swapping the arguments negates the result.' }
    ],
    mistakes: { 1: '(10, 0, 0) is not even a cross product: 2 × 5 = 10 is the dot product r·F, a number, and it measures overlap, which is the opposite of what turns a bolt.', 2: 'The torque is perpendicular to both r and F, but for parallel vectors its length |r||F| sin θ is 0, so no such vector of length 10 exists.' },
    experiment: { prompt: 'Each program tests a rule of the cross product. Before running, predict which lines agree and which differ.', inputs: [
      { id: 'order-and-grouping', label: 'Swap the order, then group three vectors both ways', code: dotCrossDef + `
a, b, c = [1, 2, 3], [4, 5, 6], [7, 8, 10]
print(cross(a, b), cross(b, a))
print(cross(cross(a, b), c))
print(cross(a, cross(b, c)))
print([dot(a, c) * y - dot(a, b) * z for y, z in zip(b, c)])`, observed: '[-3, 6, -3] [3, -6, 3]\n[84, 9, -66]\n[-12, 9, -2]\n[-12, 9, -2]',
        explanation: 'Swapping the arguments negates every component. The two groupings of three vectors give different answers, so the cross product is not associative. The last line evaluates b(a·c) − c(a·b) and reproduces a × (b × c), which lies in the plane of b and c.' },
      { id: 'area-and-volume', label: 'Read an area and a volume off the products', code: dotCrossDef + `
a, b, c = [2, 0, 0], [1, 3, 0], [1, 1, 4]
n = cross(a, b)
print(n, dot(n, c))
print(dot(n, n), dot(a, a) * dot(b, b) - dot(a, b) ** 2)
flat = [3, 3, 0]
print(dot(cross(a, b), flat))`, observed: '[0, 0, 6] 24\n36 36\n0',
        explanation: 'The parallelogram on a and b has base 2 and height 3, so its area is 6, and a × b = (0, 0, 6). The triple product with c is 24, the volume of a box 2 by 3 by 4. The second line checks |a × b|² = |a|²|b|² − (a·b)². A vector in the plane of a and b, such as (3, 3, 0), gives triple product 0.' }
    ] },
    reflection: { question: 'Why must a × b be perpendicular to both a and b, and what does it return for two parallel vectors?', answer: 'Each component of a × b is built so that a·(a × b) and b·(a × b) cancel term by term, as the second line of the example shows for r and F. Its length is |a||b| sin θ, which is 0 when θ is 0 or 180 degrees, so parallel vectors give the zero vector.' } }),
  mathBlock(lin.orthonormal, 'Read a vector’s coordinates in an orthonormal frame', [
    'A 50 N crate sits on a ramp tilted at 30°. Axes along the slope and out of the slope fit the problem better than horizontal and vertical ones: in them the weight splits into the part that pulls the crate down the slope and the part that presses it into the ramp. Choosing those axes is choosing a basis, and this lesson shows how to read a vector’s coordinates in any such basis with one dot product each.',
    'A basis e₁, e₂, e₃ is orthonormal when every vector has length 1 and every pair is perpendicular: eᵢ·eⱼ is 1 if i = j and 0 otherwise. Write v = c₁e₁ + c₂e₂ + c₃e₃ and dot both sides with e₁. Every term except the first vanishes, so c₁ = e₁·v, and likewise for the others. The coordinates need no system of equations, each one is a single dot product. For the crate, with e₁ along the slope, c₁ = −25 N and c₂ = −43.301 N.',
    'Three facts follow. Rebuilding is the sum v = Σ cᵢeᵢ, each term being the projection of v onto one axis. The length is |v|² = c₁² + c₂² + c₃², which is Pythagoras in any orthonormal frame, so the coordinates change when you turn the axes but |v| does not. And in matrix form, if the columns of Q are the basis vectors, the coordinates are c = Qᵀv and the vector is v = Qc, because QᵀQ = I.',
    'Orthonormality is what makes the recipe cᵢ = eᵢ·v work, and the experiment below breaks it on a slanted basis. A change of frame is a different thing from a change of basis. Turning the axes keeps the origin and every length. A Galilean boost to a frame moving at velocity u gives r′ = r − ut, which moves the origin: separations r₂ − r₁ stay the same, distances from the origin do not, and every velocity shifts by −u. That map is affine, not linear, so no choice of basis produces it.'
  ], frameDef + `
theta = math.radians(30)
e1 = [math.cos(theta), math.sin(theta), 0]
e2 = [-math.sin(theta), math.cos(theta), 0]
e3 = [0, 0, 1]
frame = [e1, e2, e3]
weight = [0, -50, 0]
coords = [dot(e, weight) for e in frame]
print([round(c, 3) for c in coords])
print(round(sum(c * c for c in coords), 6), dot(weight, weight))
back = [sum(c * e[i] for c, e in zip(coords, frame)) for i in range(3)]
print([round(x, 6) for x in back])`,
  '[-25.0, -43.301, 0]\n2500.0 2500\n[0.0, -50.0, 0.0]',
  ['In an orthonormal frame the coordinates of v are 3, −4 and 12. What is |v|?', ['13', '11', '169'], 0,
    '|v|² = 9 + 16 + 144 = 169, so |v| = 13. The coordinates are the sides of a box whose diagonal is v.'],
  { predict: 'Before running, predict the three coordinates of the weight in the tilted frame. Which one is 0, and what must the sum of their squares equal?',
    columns: ['Axis', 'Direction e', 'Coordinate c = e·w', 'Meaning'],
    rows: [['Along the slope, e₁', '(0.866, 0.5, 0)', '−25', 'Pulls the crate down the slope'], ['Out of the slope, e₂', '(−0.5, 0.866, 0)', '−43.301', 'Presses the crate into the ramp'], ['Third axis, e₃', '(0, 0, 1)', '0', 'No sideways force']],
    subgoals: [
      { lines: [6, 10], label: 'Build the tilted orthonormal frame', note: 'e₁ and e₂ are the unit arrows turned by 30°. e₃ is untouched.' },
      { lines: [11, 13], label: 'Read each coordinate with one dot product', note: 'No equations are solved. c = e·w, axis by axis.' },
      { lines: [14, 16], label: 'Check the length and rebuild the vector', note: 'Σc² equals |w|², and Σ c e returns w.' }
    ],
    mistakes: { 1: 'Adding the coordinates gives 3 − 4 + 12 = 11, which is not a length. Squares, not signed values, add up.', 2: '169 is |v|², the sum of the squares. The length is its square root, 13.' },
    experiment: { prompt: 'Each program changes what the frame is. Before running, predict which coordinates still rebuild the vector.', inputs: [
      { id: 'slanted-basis', label: 'Use the dot-product recipe on a slanted basis', code: `def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

v = [3, 2]
square = [[1, 0], [0, 1]]
slanted = [[1, 0], [1, 1]]
for name, frame in (("orthonormal", square), ("slanted", slanted)):
    coords = [dot(e, v) for e in frame]
    rebuilt = [sum(c * e[i] for c, e in zip(coords, frame)) for i in range(2)]
    print(name, coords, rebuilt)`, observed: 'orthonormal [3, 2] [3, 2]\nslanted [3, 5] [8, 5]',
        explanation: 'The recipe c = e·v rebuilds (3, 2) for the orthonormal frame and fails for the slanted one: (3, 5) rebuilds (8, 5). The true coordinates in the slanted basis are (1, 2), because 1·(1, 0) + 2·(1, 1) = (3, 2), and finding them needs a system of equations. Orthonormality is what turns that system into dot products.' },
      { id: 'frame-versus-boost', label: 'Boost the frame, then turn the vector', code: `import math

def length(r):
    return math.sqrt(sum(x * x for x in r))

u, t = [2, 0, 0], 3
r1, r2 = [4, 1, 0], [7, 5, 0]
shift = lambda r: [r[i] - u[i] * t for i in range(3)]
q1, q2 = shift(r1), shift(r2)
print(q1, q2)
print([r2[i] - r1[i] for i in range(3)], [q2[i] - q1[i] for i in range(3)])
print(round(length(r1), 3), round(length(q1), 3))
c, s = math.cos(0.5), math.sin(0.5)
spun = [c * r1[0] - s * r1[1], s * r1[0] + c * r1[1], 0]
print(round(length(r1), 6), round(length(spun), 6))`, observed: '[-2, 1, 0] [1, 5, 0]\n[3, 4, 0] [3, 4, 0]\n4.123 2.236\n4.123106 4.123106',
        explanation: 'A boost at u = (2, 0, 0) for 3 s shifts every position by (−6, 0, 0). The separation (3, 4, 0) between the particles is unchanged, but the distance of the first particle from the origin falls from 4.123 to 2.236, because the origin moved. Turning the vector (or the axes) by 0.5 rad keeps its length, 4.123106. A rotation of axes preserves lengths from the origin, and a boost preserves separations only.' }
    ] },
    reflection: { question: 'A rotation of the axes and a Galilean boost both relate two observers. Which quantities do both observers agree on, and which does only the rotation preserve?', answer: 'Both preserve the separation of two events at the same time, r₂ − r₁, as a physical arrow: after a rotation its length is the same but its components change, after a boost it is the same vector. Only the rotation preserves |r|, the distance from the origin, because only the boost moves the origin. The boost also changes every velocity by −u, which a rotation never does to a length.' } }),
  mathBlock(lin.rotation, 'Turn a frame with rotation matrices', [
    'Turn the frame about the z axis by θ. The unit arrow e₁ lands on (cos θ, sin θ, 0), e₂ lands on (−sin θ, cos θ, 0) and e₃ stays put. A matrix sends its unit arrows to its columns, so the rotation is R_z(θ) = [[cos θ, −sin θ, 0], [sin θ, cos θ, 0], [0, 0, 1]]. The matrices R_x and R_y turn about the other two axes in the same way.',
    'The columns of a rotation are orthonormal, so RᵀR = I and the inverse is just the transpose, R⁻¹ = Rᵀ. Then (Ra)·(Rb) = aᵀRᵀRb = a·b: lengths and angles survive. The determinant is +1, which separates a turn from a mirror image: a reflection has orthonormal columns too, with determinant −1, and no angle produces it. In three dimensions every orthogonal matrix with determinant +1 is a rotation about some axis.',
    'In two dimensions rotations commute. In three they do not. A quarter turn about x followed by a quarter turn about y sends (1, 2, 3) to (2, −3, −1), and the other order sends it to (3, 1, 2). Matrices multiply right to left, so R_y R_x means x first. Turning the axes instead of the vector uses the transpose: the new coordinates of v are Rᵀv.',
    'Let the angle depend on time, r(t) = R_z(ωt) r₀. Differentiating the columns gives dR/dt = ωKR, where K = [[0, −1, 0], [1, 0, 0], [0, 0, 0]] satisfies Kv = ẑ × v. So the velocity is ṙ = ω ẑ × r, and differentiating again gives K² = −diag(1, 1, 0), so r̈ = −ω² r for a position in the xy plane. The centripetal acceleration of circular motion drops out of the rotation matrix, with no geometry of similar triangles. Rotating frames in the Forces chapter use exactly this derivative.'
  ], rotationDef + `
quarter = math.pi / 2
rx, ry = rot_x(quarter), rot_y(quarter)
v = [1, 2, 3]
print([round(x, 6) + 0.0 for x in matvec(ry, matvec(rx, v))])
print([round(x, 6) + 0.0 for x in matvec(rx, matvec(ry, v))])
q = rot_z(0.6)
print(clean(matmul(transpose(q), q)))`,
  '[2.0, -3.0, -1.0]\n[3.0, 1.0, 2.0]\n[[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]',
  ['Which matrix is a rotation of the plane?', ['[[0, −1], [1, 0]]', '[[1, 1], [0, 1]]', '[[0, 1], [1, 0]]'], 0,
    'Its columns (0, 1) and (−1, 0) are perpendicular unit vectors and the determinant is +1: it is a quarter turn.'],
  { predict: 'Before running, apply the quarter turns by hand to (1, 2, 3), using R_x: (x, y, z) → (x, −z, y) and R_y: (x, y, z) → (z, y, −x). Do the two orders agree?',
    columns: ['Step', 'Rule', 'v afterwards'],
    rows: [['0', 'start', '(1, 2, 3)'], ['1, x first', 'R_x(90°): (x, y, z) → (x, −z, y)', '(1, −3, 2)'], ['2, then y', 'R_y(90°): (x, y, z) → (z, y, −x)', '(2, −3, −1)'], ['1′, y first', 'R_y(90°) on (1, 2, 3)', '(3, 2, −1)'], ['2′, then x', 'R_x(90°) on (3, 2, −1)', '(3, 1, 2)']],
    subgoals: [
      { lines: [3, 10], label: 'Write matrix products, products with vectors and the transpose', note: 'A matrix is a list of rows. zip(*a) turns rows into columns.' },
      { lines: [12, 22], label: 'Write the three axis rotations as unit arrows in columns', note: 'Column 1 of R_z is (cos t, sin t, 0).' },
      { lines: [27, 31], label: 'Apply the quarter turns in both orders', note: 'The inner matvec runs first.' },
      { lines: [32, 33], label: 'Check that RᵀR = I', note: 'clean rounds away 1e-17 noise and a minus zero.' }
    ],
    mistakes: { 1: 'The columns (1, 0) and (1, 1) are not perpendicular, and the second is not of unit length. This matrix is a shear, and it changes lengths.', 2: 'Its columns are perpendicular unit vectors, but the determinant is −1: this matrix swaps x and y, a reflection in the line y = x, which no angle θ produces.' },
    experiment: { prompt: 'Each program tests a property. Before running, predict what is printed.', inputs: [
      { id: 'circular-motion', label: 'Differentiate r(t) = R_z(ωt) r₀ numerically', code: rotationDef + `
w, h = 2.0, 0.001
r0 = [3, 0, 0]
pos = lambda t: matvec(rot_z(w * t), r0)
t = 0.7
p0, p1, p2 = pos(t - h), pos(t), pos(t + h)
acc = [(p0[i] - 2 * p1[i] + p2[i]) / h ** 2 for i in range(3)]
print([round(a, 3) + 0.0 for a in acc])
print([round(-w ** 2 * x, 3) + 0.0 for x in p1])`, observed: '[-2.04, -11.825, 0.0]\n[-2.04, -11.825, 0.0]',
        explanation: 'The central second difference of the position, which estimates r̈, agrees with −ω² r at t = 0.7 to three decimals. The acceleration of uniform circular motion points to the centre with size ω²r = 4 × 3 = 12, here split between x and y.' },
      { id: 'which-are-rotations', label: 'Test a rotation, a reflection and a shear', code: rotationDef + `
reflect = [[1, 0, 0], [0, 1, 0], [0, 0, -1]]
shear = [[1, 1, 0], [0, 1, 0], [0, 0, 1]]
identity = clean([[1, 0, 0], [0, 1, 0], [0, 0, 1]])
for name, m in (("rotation", rot_x(1.0)), ("reflection", reflect), ("shear", shear)):
    gram = clean(matmul(transpose(m), m))
    det = (m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
           - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
           + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))
    print(name, gram == identity, round(det, 6) + 0.0)`, observed: 'rotation True 1.0\nreflection True -1.0\nshear False 1.0',
        explanation: 'RᵀR = I holds for the rotation and the reflection, so both keep lengths. Only the determinant tells them apart: +1 for the turn, −1 for the mirror. The shear fails RᵀR = I, although its determinant is 1: it keeps area but not length.' }
    ] },
    reflection: { question: 'A matrix has orthonormal columns. What does its determinant tell you, and why can a determinant of 1 alone not prove a matrix is a rotation?', answer: 'With orthonormal columns the determinant is ±1, because lengths and volumes are preserved. +1 means a turn and −1 a reversal of orientation. Conversely a determinant of 1 only says volume is kept: a shear has determinant 1 and changes lengths. A rotation needs both RᵀR = I and det R = +1.' } })
]

const blocks2 = [
  mathBlock(lin.gramSchmidt, 'Build an orthonormal frame with Gram–Schmidt', [
    'A crystal has three edges that meet at awkward angles, or a lab records two magnetic-field directions that are not perpendicular. Dot-product coordinates need an orthonormal frame that spans the same space. Gram–Schmidt builds one from any independent list of vectors: it keeps the first direction and straightens each later vector against everything already placed.',
    'Take q₁ = v₁ / |v₁|. For the second vector, subtract the part that lies along q₁: u₂ = v₂ − (q₁·v₂) q₁. Check that it worked: q₁·u₂ = q₁·v₂ − (q₁·v₂)(q₁·q₁) = 0, so u₂ is perpendicular to q₁. Then q₂ = u₂ / |u₂|. For the third vector subtract the parts along both q₁ and q₂, and so on. Each leftover uₖ is what vₖ adds that the earlier vectors did not already cover.',
    'Collect the coefficients. Every vⱼ is a sum of the q’s up to j: vⱼ = Σ Rᵢⱼ qᵢ with Rᵢⱼ = qᵢ·vⱼ and Rⱼⱼ = |uⱼ|. In matrix form A = QR, where Q has orthonormal columns and R is upper triangular, which is the QR factorisation. Rⱼⱼ is the perpendicular distance from vⱼ to the span of the earlier vectors, so |det A| = R₁₁R₂₂R₃₃ is the volume of the box, base times height built up one direction at a time. If some uⱼ comes out as the zero vector, vⱼ was a combination of the earlier ones, and the procedure has detected a dependence. The order of the input matters: the first direction is kept exactly, and a reordering gives another orthonormal basis of the same space.',
    'In exact arithmetic the two common versions agree. Classical Gram–Schmidt subtracts the projections of the original vⱼ. The modified version, used here, subtracts each projection from the running leftover. With nearly dependent vectors the classical version loses orthogonality to rounding error, as the second experiment shows, while the modified version does better here. It too can lose orthogonality. Householder QR is backward stable, meaning the factors describe a nearby input to high accuracy. If the columns are nearly dependent, even a tiny input change can move the final direction substantially.'
  ], gramSchmidtDef + `
vectors = [[1, 1, 0], [1, 0, 1], [0, 1, 1]]
basis = gram_schmidt(vectors)
for q in basis:
    print([round(x, 4) for x in q])
gram = [[round(dot(p, q), 6) + 0.0 for q in basis] for p in basis]
print(gram)
r = [[round(dot(q, v), 4) if j >= i else 0 for j, v in enumerate(vectors)] for i, q in enumerate(basis)]
print(r)`,
  '[0.7071, 0.7071, 0.0]\n[0.4082, -0.4082, 0.8165]\n[-0.5774, 0.5774, 0.5774]\n[[1.0, 0.0, 0.0], [0.0, 1.0, 0.0], [0.0, 0.0, 1.0]]\n[[1.4142, 0.7071, 0.7071], [0, 1.2247, 0.4082], [0, 0, 1.1547]]',
  ['Gram–Schmidt is applied to (1, 0, 0), (2, 0, 0) and (0, 1, 0). What happens at the second vector?', ['Nothing is left after removing its (1, 0, 0) part, so it adds no direction and is skipped', 'What is left is (1, 0, 0), which becomes q₂', 'It is rescaled to length 2 and kept as q₂'], 0,
    'u₂ = (2, 0, 0) − 2·(1, 0, 0) = (0, 0, 0). A zero leftover means v₂ depended on the earlier vectors. The procedure skips it, and the third vector becomes the second direction.'],
  { predict: 'Before running, predict q₁ and the length of the leftover for the second vector. Then check by hand that the third leftover is perpendicular to both earlier directions.',
    columns: ['Step', 'Operation', 'Result'],
    rows: [['1', 'q₁ = v₁ / |v₁|', '(0.7071, 0.7071, 0), R₁₁ = 1.4142'], ['2', 'u₂ = v₂ − (q₁·v₂) q₁, with q₁·v₂ = 0.7071', 'u₂ = (0.5, −0.5, 1), length 1.2247, so q₂ = (0.4082, −0.4082, 0.8165)'], ['3', 'u₃ = v₃ − (q₁·v₃) q₁ − (q₂·v₃) q₂, with 0.7071 and 0.4082', 'u₃ = (−0.6667, 0.6667, 0.6667), length 1.1547, so q₃ = (−0.5774, 0.5774, 0.5774)']],
    subgoals: [
      { lines: [6, 16], label: 'Subtract the parts along the earlier q’s, then normalise', note: 'The test on the length skips a vector with nothing new in it.' },
      { lines: [18, 21], label: 'Run it on three independent vectors', note: 'The first q points the same way as the first vector.' },
      { lines: [22, 23], label: 'Check QᵀQ = I', note: 'The table of dot products between the q’s is the identity.' },
      { lines: [24, 25], label: 'Read R from the dot products q·v', note: 'Entries below the diagonal are 0 because later q’s are perpendicular to earlier vectors’ span.' }
    ],
    mistakes: { 1: 'If the leftover were (1, 0, 0), q₂ would equal q₁. The leftover is v₂ minus its (1, 0, 0) part, and 2 − 2 = 0.', 2: 'Normalising divides by the leftover’s length, and that length is 0 here, so there is nothing to rescale. A zero leftover means a dependent vector.' },
    experiment: { prompt: 'Each program changes the input. Before running, predict how many directions come out and whether the two bases agree.', inputs: [
      { id: 'dependent-and-reordered', label: 'Add a dependent vector, then reorder the inputs', code: gramSchmidtDef + `
print(len(gram_schmidt([[1, 1, 0], [1, 0, 1], [2, 1, 1]])))
print(len(gram_schmidt([[1, 1, 0], [1, 0, 1], [0, 1, 1]])))
first = gram_schmidt([[1, 1, 0], [1, 0, 1]])
swapped = gram_schmidt([[1, 0, 1], [1, 1, 0]])
print([round(x, 4) for x in first[0]], [round(x, 4) for x in swapped[0]])
print(round(abs(dot(first[1], swapped[1])), 4))`, observed: '2\n3\n[0.7071, 0.7071, 0.0] [0.7071, 0.0, 0.7071]\n0.5',
        explanation: '(2, 1, 1) is the sum of the first two vectors, so its leftover is zero and only two directions survive. Swapping two inputs changes the first direction kept, and the second basis vector changes too: the dot product of the two second vectors is 0.5, not 1. Both bases span the same plane.' },
      { id: 'classical-versus-modified', label: 'Orthogonalise three nearly dependent vectors both ways', code: `import math

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def unit(u):
    length = math.sqrt(dot(u, u))
    return [x / length for x in u]

def classical(vectors):
    basis = []
    for v in vectors:
        u = list(v)
        for q in basis:
            c = dot(q, v)
            u = [ui - c * qi for ui, qi in zip(u, q)]
        basis.append(unit(u))
    return basis

def modified(vectors):
    basis = []
    for v in vectors:
        u = list(v)
        for q in basis:
            c = dot(q, u)
            u = [ui - c * qi for ui, qi in zip(u, q)]
        basis.append(unit(u))
    return basis

e = 1e-8
nearly = [[1, e, 0, 0], [1, 0, e, 0], [1, 0, 0, e]]
for name, method in (("classical", classical), ("modified", modified)):
    q = method(nearly)
    print(name, round(abs(dot(q[1], q[2])), 4), round(abs(dot(q[0], q[1])), 4))`, observed: 'classical 0.5 0.0\nmodified 0.0 0.0',
        explanation: 'The three vectors point almost the same way, and the leftovers after the first step are tiny: of size 10⁻⁸, so rounding error from 1 − 1 is as big as the leftovers themselves. Classical Gram–Schmidt returns directions q₂ and q₃ with a dot product of 0.5, so they are not perpendicular. The modified version, which subtracts from the running leftover, keeps them perpendicular.' }
    ] },
    reflection: { question: 'Why does R₁₁R₂₂R₃₃ equal the volume of the box spanned by the three original vectors?', answer: 'Each Rⱼⱼ is the height of vⱼ above the span of the earlier vectors, measured perpendicularly. A box has volume length × height over the line × height over the plane. For the example 1.4142 × 1.2247 × 1.1547 = 2, and the matrix with these rows has determinant −2, so the volume is 2.' } }),
  mathBlock(lin.elimination, 'Solve n equations, find the rank and read volume from the determinant', [
    'A joint is held by three cables. Cable i pulls with the force cᵢdᵢ along its direction vector dᵢ, so its tension is cᵢ|dᵢ|, and the three pulls must supply the load: c₁d₁ + c₂d₂ + c₃d₃ = F. That is a 3 × 3 system whose columns are the cable directions. For a symmetric tripod with d₁ = (1, 0, 2), d₂ = (0, 1, 2) and d₃ = (−1, −1, 2) and a load that needs a total pull of (0, 0, 12), every coefficient is 2, so the tensions are 2√5, 2√5 and 2√6 newtons. If the three cables lie in one plane, for instance with d₃ = (1, 1, 4), no tensions can hold a load that has a component out of that plane.',
    'Gaussian elimination solves the system by subtracting multiples of a pivot row to clear the entries below it, then substituting back from the last row. Partial pivoting first swaps in the remaining row with the largest absolute entry in the pivot column. That is not tidiness: dividing by a tiny pivot amplifies rounding error until the answer is wrong (see the experiment, where a pivot of 10⁻²⁰ turns an answer of 1 into 0). The work is about n³/3 multiplications, and in practice one solves with elimination and does not form A⁻¹.',
    'Elimination also reports two numbers for free. The determinant is the product of the pivots, with a sign flip for every row swap. The rank is the number of nonzero pivots, which equals the number of independent columns. If the rank is below n the system either has no solution, because the load lies outside the span of the columns, or has infinitely many. These are signed solutions. A cable can pull only, so keep just the solutions with every tension nonnegative.',
    'The determinant has a geometric meaning from the first lesson: |det A| = |a·(b × c)| is the volume of the box spanned by the columns a, b and c, and its sign records handedness. It is 0 exactly when the columns lie in one plane, which is exactly when the rank drops. Volumes multiply under composition, det(AB) = det A det B, and a rotation has determinant 1 because it keeps both volume and handedness.'
  ], solveDef + `
# the cable direction vectors (not unit vectors) are the columns of a; the answers are the coefficients c
cols = [[1, 0, 2], [0, 1, 2], [-1, -1, 2]]
a = [[cols[j][i] for j in range(3)] for i in range(3)]
x, det, rank = solve(a, [0, 0, 12])
print([round(c, 6) for c in x], round(det, 6), rank)
flat = [[1, 0, 2], [0, 1, 2], [1, 1, 4]]
a2 = [[flat[j][i] for j in range(3)] for i in range(3)]
print(solve(a2, [0, 0, 12]))`,
  '[2.0, 2.0, 2.0] 6.0 3\n(None, 0.0, 2)',
  ['Three cables whose directions all lie in one plane hold a joint. Which statement is correct?', ['The 3 × 3 system is singular, so no tensions balance a load that points out of that plane', 'Elimination still finds the tensions, but one of them comes out negative', 'The determinant is large, because three vectors are involved'], 0,
    'Coplanar columns enclose no volume, so the determinant is 0 and the rank is at most 2. Here two columns are independent, giving rank 2. Combinations of the cables stay in their plane, so an out-of-plane load cannot be balanced.'],
  { predict: 'Before running, check the tripod answer by adding 2d₁ + 2d₂ + 2d₃. Then predict the determinant of the coplanar system, and say what rank means for the cables.',
    columns: ['Quantity', 'Symmetric tripod', 'Coplanar cables'],
    rows: [['Cable directions (columns)', '(1, 0, 2), (0, 1, 2), (−1, −1, 2)', '(1, 0, 2), (0, 1, 2), (1, 1, 4)'], ['Determinant = volume of the box', '6', '0'], ['Rank', '3', '2'], ['Coefficients cᵢ for the load (0, 0, 12)', '2, 2, 2', 'none: the system has no solution']],
    subgoals: [
      { lines: [1, 19], label: 'Eliminate with partial pivoting and count the pivots', note: 'The row swap flips the sign of the determinant. A pivot below 10⁻¹² counts as zero.' },
      { lines: [21, 29], label: 'Substitute back from the last row', note: 'Only possible when every pivot is nonzero, so rank equals n.' },
      { lines: [31, 35], label: 'Solve the tripod', note: 'The cable directions are the columns of the matrix, which is why a is built from cols.' },
      { lines: [36, 38], label: 'Ask the coplanar system the same question', note: 'Rank 2 means the answer is None and the determinant is 0.' }
    ],
    mistakes: { 1: 'Elimination reaches a zero pivot, not a negative tension. No sign choice helps, because the cables cannot produce any out-of-plane pull.', 2: 'Three coplanar vectors enclose no volume. A large determinant needs three directions that really span space.' },
    experiment: { prompt: 'Each program tests the elimination. Before running, predict what changes without a swap, and what the determinant of a dependent matrix is.', inputs: [
      { id: 'without-pivoting', label: 'Solve [[10⁻²⁰, 1], [1, 1]] with and without the row swap', code: eliminateDef + `
a = [[1e-20, 1], [1, 1]]
b = [1, 2]
for pivot in (False, True):
    m, det, rank = eliminate(a, b, pivot, 0)
    y = m[1][2] / m[1][1]
    x = (m[0][2] - m[0][1] * y) / m[0][0]
    print(pivot, x, y)`, observed: 'False 0.0 1.0\nTrue 1.0 1.0',
        explanation: 'The exact solution is x = 1 + 10⁻²⁰ and y = 1 − 10⁻²⁰ to first order, so very close to (1, 1). Without the swap the multiplier is 10²⁰, the second row becomes (0, −10²⁰, −10²⁰) because the 1s are lost beside 10²⁰, and back-substitution then gives y = 1 but x = (1 − 1) / 10⁻²⁰ = 0: a 100 % error from a perfectly good matrix. Swapping the rows first keeps every multiplier at most 1 in size.' },
      { id: 'det-volume-rank', label: 'Compare the determinant with a·(b × c) and a dependent matrix', code: eliminateDef + `
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def cross(a, b):
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

a, b, c = [2, 0, 1], [1, 3, 0], [0, 1, 4]
_, det, rank = eliminate([a, b, c], [0, 0, 0])
print(round(det, 6), dot(a, cross(b, c)), rank)
rows = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
_, det, rank = eliminate(rows, [0, 0, 0])
print(round(det, 6), rank)
print(round(eliminate([[2, 1, 0], [1, 2, 1], [0, 1, 2]], [0, 0, 0])[1], 6))`, observed: '25.0 25 3\n0.0 2\n4.0',
        explanation: 'The determinant from the pivots, 25, equals the triple product a·(b × c): the volume of the box. The rows 1 to 9 look unrelated, but the middle row is the average of the outer two, so the rank is 2 and the determinant 0. The last line is the determinant of the 3 × 3 chain matrix that returns in the symmetric-matrix lesson.' }
    ] },
    reflection: { question: 'In the flat example d₃ = d₁ + d₂. Does rank 2 guarantee several ways to pull along any direction in that plane?', answer: 'No. A required resultant d₃ allows coefficients (1 − s, 1 − s, s) for 0 ≤ s ≤ 1. For d₁ the coefficients (1 − s, −s, s) force s = 0. For −d₃ there is no nonnegative solution. Rank counts independent directions, while the signs decide whether cables can supply the force.' } })
]

const blocks3 = [
  mathBlock(lin.symmetric, 'Diagonalise a symmetric matrix with an orthonormal basis', [
    'Three equal masses in a row, joined to each other and to two walls by identical springs, have the stiffness matrix K = [[2, −1, 0], [−1, 2, −1], [0, −1, 2]] (in units of the spring constant). The inertia tensor of a rigid body, the stress at a point in a solid and the covariance of a cloud of data all share one property with K: the matrix equals its own transpose. The question for this lesson is whether such a matrix has a frame in which it acts as a plain stretch along three perpendicular axes.',
    'It does, and that is the spectral theorem. A real symmetric matrix has real eigenvalues, eigenvectors for different eigenvalues are perpendicular, and there is a whole orthonormal basis of eigenvectors. Collect it as the columns of Q and A = QΛQᵀ, with Λ diagonal and QᵀQ = I. The perpendicularity has a short proof. If Av₁ = λ₁v₁ and Av₂ = λ₂v₂, then λ₁ v₁·v₂ = (Av₁)·v₂ = v₁·(Av₂) = λ₂ v₁·v₂, because moving a symmetric A across a dot product changes nothing. So (λ₁ − λ₂) v₁·v₂ = 0, and v₁·v₂ = 0 when the eigenvalues differ. In the eigenbasis the same operator has the matrix QᵀAQ = Λ: that is a change of basis for a matrix, the counterpart of c = Qᵀv for a vector.',
    'Jacobi’s method finds Q using only rotations from the earlier lesson. A rotation in the plane of axes p and r, by a suitably chosen angle, turns A into RᵀAR with the entry in row p and column r equal to 0. It is the same operator seen from a turned frame, so the trace and the sum of the squares of all entries do not change, while the sum of squares of the off-diagonal entries drops. Sweeping over all pairs repeatedly drives them to zero, and the product of all the rotations is Q. For K the eigenvalues are 2 − √2 = 0.5858, 2 and 2 + √2 = 3.4142, and they add up to the trace 6.',
    'For a real symmetric matrix an eigenvalue of multiplicity two gives a two-dimensional eigenspace. Any orthonormal basis of that plane serves, and Gram–Schmidt can supply one. In eigen-coordinates the quadratic form is vᵀAv = Σ λᵢcᵢ², so over unit vectors its smallest and largest values are λ_min and λ_max. Symmetry is essential: for [[2, 1], [0, 3]] the eigenvectors (1, 0) and (1, 1) are not perpendicular, and no rotation diagonalises it.'
  ], jacobiDef + `
def matvec(a, v):
    return [sum(x * y for x, y in zip(row, v)) for row in a]

chain = [[2, -1, 0], [-1, 2, -1], [0, -1, 2]]
values, vectors = jacobi(chain)
print([round(x, 4) for x in values])
for lam, v in zip(values, vectors):
    resid = max(abs(x - lam * y) for x, y in zip(matvec(chain, v), v))
    print([round(x, 4) + 0.0 for x in v], resid < 1e-9)
print(round(sum(values), 6), sum(chain[i][i] for i in range(3)))`,
  '[0.5858, 2.0, 3.4142]\n[0.5, 0.7071, 0.5] True\n[-0.7071, 0.0, 0.7071] True\n[0.5, -0.7071, 0.5] True\n6.0 6',
  ['A symmetric 3 × 3 matrix has eigenvalues 1, 4 and 4. Which statement is guaranteed?', ['There is an orthonormal basis of eigenvectors, even though 4 appears twice', 'The two eigenvectors for 4 must point the same way', 'The eigenvectors for 1 and for 4 need not be perpendicular'], 0,
    'The spectral theorem gives an orthonormal eigenbasis for every real symmetric matrix. The eigenvalue 4 has a whole plane of eigenvectors, in which two perpendicular directions can be chosen.'],
  { predict: 'Before running, predict the sum of the three eigenvalues from the trace of the matrix. Then guess which eigenvector has all components of the same sign, and which one changes sign twice.',
    columns: ['Eigenvalue λ', 'Eigenvector (rounded)', 'Motion of the three masses', 'A v = λ v'],
    rows: [['2 − √2 = 0.5858', '(0.5, 0.7071, 0.5)', 'all three move the same way, the middle one most', 'True'], ['2', '(−0.7071, 0, 0.7071)', 'the ends move oppositely, the middle one stays', 'True'], ['2 + √2 = 3.4142', '(0.5, −0.7071, 0.5)', 'neighbours move oppositely', 'True']],
    subgoals: [
      { lines: [3, 25], label: 'Rotate away the off-diagonal entries, sweep by sweep', note: 'Each rotation changes only rows and columns p and r. q collects the rotations as columns.' },
      { lines: [30, 32], label: 'Diagonalise the chain matrix', note: 'jacobi returns the eigenvalues in increasing order, and an eigenvector for each.' },
      { lines: [33, 35], label: 'Check A v = λ v for each pair', note: 'The largest entry of Av − λv is 0 to rounding.' },
      { lines: [36, 36], label: 'Compare the eigenvalue sum with the trace', note: 'Rotations leave the trace unchanged, so both are 6.' }
    ],
    mistakes: { 1: 'A repeated eigenvalue gives a plane of eigenvectors, not a single line. Two perpendicular directions in that plane can always be chosen.', 2: 'For different eigenvalues of a symmetric matrix, the eigenvectors are always perpendicular: (λ₁ − λ₂) v₁·v₂ = 0 with λ₁ ≠ λ₂ forces v₁·v₂ = 0.' },
    experiment: { prompt: 'Each program tests the theorem’s hypotheses. Before running, predict which matrix has perpendicular eigenvectors.', inputs: [
      { id: 'symmetric-needed', label: 'Compare a non-symmetric and a symmetric matrix', code: jacobiDef + `
def matvec(a, v):
    return [sum(x * y for x, y in zip(row, v)) for row in a]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

m = [[2, 1], [0, 3]]
for lam in (2, 3):
    v = [1, 0] if lam == 2 else [1, 1]
    print(lam, matvec(m, v), [lam * x for x in v])
print(dot([1, 0], [1, 1]))
s = [[2, 1], [1, 3]]
values, vectors = jacobi(s)
print([round(x, 4) for x in values], round(dot(vectors[0], vectors[1]), 9) + 0.0)`, observed: '2 [2, 0] [2, 0]\n3 [3, 3] [3, 3]\n1\n[1.382, 3.618] 0.0',
        explanation: 'For [[2, 1], [0, 3]] the vectors (1, 0) and (1, 1) are eigenvectors, with eigenvalues 2 and 3, but their dot product is 1, so no orthonormal basis of eigenvectors exists and Jacobi’s method does not apply. Make the matrix symmetric, [[2, 1], [1, 3]], and the eigenvectors are perpendicular: their dot product is 0.' },
      { id: 'repeated-eigenvalue', label: 'Diagonalise a matrix with a repeated eigenvalue', code: jacobiDef + `
def matvec(a, v):
    return [sum(x * y for x, y in zip(row, v)) for row in a]

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

a = [[3, 1, 1], [1, 3, 1], [1, 1, 3]]
values, vectors = jacobi(a)
print([round(x, 6) for x in values])
for lam, v in zip(values, vectors):
    print(max(abs(x - lam * y) for x, y in zip(matvec(a, v), v)) < 1e-9)
print([round(dot(vectors[i], vectors[j]), 6) + 0.0 for i in range(3) for j in range(i + 1, 3)])`, observed: '[2.0, 2.0, 5.0]\nTrue\nTrue\nTrue\n[0.0, 0.0, 0.0]',
        explanation: 'The eigenvalue 2 appears twice: its eigenspace is the plane perpendicular to (1, 1, 1). Jacobi picks two perpendicular directions in that plane, so all three pairwise dot products are 0, although nothing forced the two vectors for the eigenvalue 2 apart.' }
    ] },
    reflection: { question: 'Why does the argument that gives (λ₁ − λ₂) v₁·v₂ = 0 fail for a matrix that is not symmetric?', answer: 'Its middle step, (Av₁)·v₂ = v₁·(Av₂), is the symmetry of A. For a general A, moving it across the dot product gives v₁·(Aᵀv₂), a different vector. For [[2, 1], [0, 3]] the eigenvectors (1, 0) and (1, 1) have dot product 1, so the conclusion is false.' } }),
  mathBlock(lin.principalAxes, 'Find the principal axes of a rigid body', [
    'Imagine a book spinning freely about each of its three principal axes. A small launch error stays small about the longest and shortest dimensions. Why can a launch near the middle axis lead to a dramatic flip? The tool that explains this is the inertia tensor, and it is a symmetric matrix, so the last lesson decides almost everything.',
    'A body turning at angular velocity ω moves each point at v = ω × r, so its angular momentum is L = Σ m r × (ω × r). The identity a × (b × c) = b(a·c) − c(a·b) from the first lesson turns each term into m(|r|² ω − (r·ω) r), and so L = Iω with I = Σ m(|r|² 1 − r rᵀ), a 3 × 3 matrix. It is symmetric, and its quadratic form is ωᵀIω = Σ m|ω × r|² ≥ 0, so the kinetic energy T = ½ ωᵀIω = ½ ω·L is never negative. For four point masses of 1, 1, 3 and 3 kg at (1, 1, 0), (−1, −1, 0), (0, 0, 1) and (0, 0, −1) m the tensor is I = [[8, −2, 0], [−2, 8, 0], [0, 0, 4]] kg·m². With ω = (1, 0, 0) rad/s the result is L = (8, −2, 0) kg·m²/s, oblique to ω. A single number I cannot describe a three-dimensional body.',
    'The spectral theorem gives the principal axes: the orthonormal eigenvectors of I. Here the principal moments are 4, 6 and 10 kg·m², with axes (0, 0, 1), (1, 1, 0)/√2 and (−1, 1, 0)/√2. Write ω in that frame as c = Qᵀω. Then L has coordinates Lᵢ = Iᵢcᵢ, one independent one-dimensional problem per axis, and L = Q(Λc) rebuilds it. L is parallel to ω only when ω lies along a principal axis, or inside the plane of a repeated moment.',
    'With no torque the angular momentum is constant in space, and in the frame of the principal axes the spin obeys Euler’s equations, I₁ω̇₁ = (I₂ − I₃)ω₂ω₃ and its two cyclic partners. Linearise about a spin Ω around axis 2: ω̈₁ = [(I₂ − I₃)(I₁ − I₂) / (I₁I₃)] Ω² ω₁. The bracket is positive, so generic small wobbles initially grow exponentially, exactly when I₂ lies between the other two moments. About the smallest or the largest axis the bracket is negative and the wobble only oscillates. Compare the three launches in the numerical experiment.'
  ], inertiaDef + `
tensor = inertia(body)
print(tensor)
omega = [1, 0, 0]
big_l = matvec(tensor, omega)
print(big_l, 0.5 * dot(omega, big_l))
axis = [1, 1, 0]
print(matvec(tensor, axis))`,
  '[[8.0, -2.0, 0.0], [-2.0, 8.0, 0.0], [0.0, 0.0, 4.0]]\n[8.0, -2.0, 0.0] 4.0\n[6.0, 6.0, 0.0]',
  ['A rigid body has principal moments 4, 6 and 10 kg·m². It spins with ω along the principal axis whose moment is 6. What is L?', ['6|ω| in the same direction as ω', 'Parallel to ω, but its size cannot be found without the other two moments', 'Not parallel to ω, because the other two axes also contribute'], 0,
    'In the principal frame Lᵢ = Iᵢωᵢ. With ω along axis 2 the other two coordinates of ω are 0, so L = 6ω.'],
  { predict: 'Before running, build I for the four masses from the formula and predict L for ω = (1, 0, 0). Is it parallel to ω? Then predict I(1, 1, 0).',
    columns: ['Quantity', 'Value', 'How it comes out'],
    rows: [['Inertia tensor I', '[[8, −2, 0], [−2, 8, 0], [0, 0, 4]]', 'sum of m(|r|² 1 − r rᵀ) over the four masses'], ['L for ω = (1, 0, 0)', '(8, −2, 0)', 'first column of I: not parallel to ω'], ['Kinetic energy ½ ω·L', '4 J', '½ × (1 × 8)'], ['I (1, 1, 0)', '(6, 6, 0) = 6 (1, 1, 0)', '(1, 1, 0) is a principal axis with moment 6'], ['Principal moments', '4, 6, 10', 'eigenvalues of I, found with Jacobi']],
    subgoals: [
      { lines: [1, 8], label: 'Add m(|r|² 1 − r rᵀ) one body at a time', note: 'The diagonal gets r² and every entry loses r_i r_j.' },
      { lines: [16, 19], label: 'Build the tensor of the four-mass body', note: 'The 3 kg pair on the z axis contributes only to the xx and yy entries.' },
      { lines: [20, 22], label: 'Spin about x: read L = Iω and the energy', note: 'L is the first column of I, so its direction differs from ω.' },
      { lines: [23, 24], label: 'Spin about the diagonal axis', note: 'The output is a multiple of the input, so this is a principal axis.' }
    ],
    mistakes: { 1: 'On a principal axis the other two coordinates of ω are 0, so they add nothing: L = I₂ω exactly, and its size is 6|ω|.', 2: 'Off a principal axis L is not parallel to ω. On one, it is, because only one term of Σ Iᵢcᵢ eᵢ survives.' },
    experiment: { prompt: 'Each program works in the principal frame. Before running, predict which axes keep a spin steady.', inputs: [
      { id: 'principal-frame', label: 'Diagonalise I and rebuild L from principal coordinates', code: jacobiDef + '\n' + inertiaDef + `
values, axes = jacobi(inertia(body))
print([round(x, 4) for x in values])
for v in axes:
    print([round(x, 4) + 0.0 for x in v])
omega = [1.0, 0.0, 0.0]
big_l = matvec(inertia(body), omega)
coords = [dot(v, omega) for v in axes]
print([round(c * lam, 4) + 0.0 for c, lam in zip(coords, values)], [round(dot(v, big_l), 4) + 0.0 for v in axes])`, observed: '[4.0, 6.0, 10.0]\n[0.0, 0.0, 1.0]\n[0.7071, 0.7071, 0.0]\n[-0.7071, 0.7071, 0.0]\n[0.0, 4.2426, -7.0711] [0.0, 4.2426, -7.0711]',
        explanation: 'Jacobi returns the principal moments 4, 6 and 10 with their axes. The spin ω = (1, 0, 0) has principal coordinates (0, 0.7071, −0.7071). Multiplying each by its moment gives (0, 4.2426, −7.0711), which equals the components of L = (8, −2, 0) along the axes, computed directly on the second list. Both routes agree.' },
      { id: 'free-spin', label: 'Spin freely about each axis with a small disturbance', code: eulerDef + `
moments = [4, 6, 10]
for spin in range(3):
    w = [0.01, 0.01, 0.01]
    w[spin] = 1.0
    drift = 0.0
    for _ in range(4000):
        w = step(w, moments, 0.005)
        others = [abs(x) for k, x in enumerate(w) if k != spin]
        drift = max(drift, max(others))
    print(moments[spin], round(drift, 3))`, observed: '4 0.024\n6 1.0\n10 0.014',
        explanation: 'Each run starts with a spin of 1 about one principal axis and 0.01 about the others, then integrates Euler’s equations for 20 s with fourth-order Runge–Kutta. Around the axes with moments 4 and 10 the other components stay near their starting size. Around the intermediate axis, with moment 6, they grow to order 1 and the body tumbles. Energy and |L| are conserved throughout.' }
    ] },
    reflection: { question: 'A body with three distinct moments can spin steadily about any principal axis. Why is the intermediate spin unstable even though energy and |L| are conserved in all three cases?', answer: 'Near a spin about axis 2, a small disturbance obeys ω̈₁ = κ ω₁ with κ = (I₂ − I₃)(I₁ − I₂)Ω² / (I₁I₃). For the intermediate axis κ > 0 and a generic disturbance has a term growing like e^(√κ t). For the extreme axes κ < 0 and it oscillates. The conservation laws only confine the motion to a curve, and near the intermediate axis the curve leaves the neighbourhood.' } })
]

export const linPractice = {
  [lin.dotCross]: 'math-book-mp-lin-torque-axis', [lin.orthonormal]: 'math-book-mp-lin-frame-coordinates',
  [lin.rotation]: 'math-book-mp-lin-rotate-axis', [lin.gramSchmidt]: 'math-book-mp-lin-orthonormalise',
  [lin.elimination]: 'math-book-mp-lin-solve', [lin.symmetric]: 'math-book-mp-lin-principal-direction',
  [lin.principalAxes]: 'math-book-mp-lin-middle-moment'
}

const ila = section => ['Margalit and Rabinoff, Interactive Linear Algebra · ' + section + ' (section to check locally)', 'https://textbooks.math.gatech.edu/ila/']

const reading = {
  [lin.dotCross]: { heading: 'Combine vectors in 3D with dot and cross products', prose: ['The dot product a·b = |a||b| cos θ adds matching components and measures how far two arrows point the same way. With a unit vector u it gives the component along u, and with a force and a displacement it gives the work. The cross product a × b is a vector perpendicular to both, of length |a||b| sin θ, which is the area of the parallelogram they span. Torque τ = r × F is its standard use.', 'Together they give the triple product a·(b × c), the signed volume of a box, and the identity a × (b × c) = b(a·c) − c(a·b), which later turns angular momentum into a matrix times ω. Both products have matrix forms: a·b = aᵀb, and a × b is a matrix with entries 0, ±aᵢ acting on b.'],
    prompt: 'Compute (1, 0, 2) × (0, 3, 1) and check that the result is perpendicular to both vectors.',
    answer: 'The components are 0 × 1 − 2 × 3 = −6, 2 × 0 − 1 × 1 = −1 and 1 × 3 − 0 × 0 = 3, so the product is (−6, −1, 3). Its dot product with (1, 0, 2) is −6 + 0 + 6 = 0 and with (0, 3, 1) is 0 − 3 + 3 = 0.',
    source: ila('Chapter 6 (dot products and orthogonality) and Chapter 4 (the determinant as volume)') },
  [lin.orthonormal]: { heading: 'Read a vector’s coordinates in an orthonormal frame', prose: ['When the basis vectors have length 1 and are mutually perpendicular, each coordinate is one dot product, cᵢ = eᵢ·v, and the vector is rebuilt as Σ cᵢeᵢ. The length satisfies |v|² = Σ cᵢ². In matrix form c = Qᵀv with the basis vectors as the columns of Q, so a change of coordinates costs one multiplication.', 'Orthonormality is essential, and the cheap recipe is the reward for choosing the frame well. A frame change keeps the origin and every length. A Galilean boost r′ = r − ut moves the origin, so it is an affine map and not a change of basis: separations survive and distances from the origin do not.'],
    prompt: 'In the frame e₁ = (3/5, 4/5), e₂ = (−4/5, 3/5), find the coordinates of v = (10, 5), and check that |v| is unchanged.',
    answer: 'c₁ = (3/5)(10) + (4/5)(5) = 6 + 4 = 10 and c₂ = (−4/5)(10) + (3/5)(5) = −8 + 3 = −5. Then c₁² + c₂² = 125 = 10² + 5², so |v| = √125 either way.',
    source: ila('Chapter 6, orthogonal sets') },
  [lin.rotation]: { heading: 'Turn a frame with rotation matrices', prose: ['A rotation matrix sends the unit arrows to a new orthonormal triple, written as its columns. So RᵀR = I, R⁻¹ = Rᵀ, lengths and angles are kept, and det R = +1. An orthogonal matrix with determinant −1 reverses orientation. For instance, −I in three dimensions inverts every axis, whereas a plane reflection fixes two independent directions. Rotations about different axes generally do not commute (half-turns about x and y are an exception), and R_y R_x means x first.', 'For a time-dependent angle r(t) = R_z(ωt) r₀, dR/dt = ωKR with K the matrix of ẑ ×, so ṙ = ωẑ × r and r̈ = −ω² r in the plane of the motion. Uniform circular motion and the derivative of a rotating frame come from this one line.'],
    prompt: 'Show that R = [[0.6, −0.8], [0.8, 0.6]] is a rotation of the plane, and find where it sends (5, 0).',
    answer: 'Its columns (0.6, 0.8) and (−0.8, 0.6) have length 1 and dot product −0.48 + 0.48 = 0, and the determinant is 0.36 + 0.64 = 1. So R is a rotation, by about 53.13°. It sends (5, 0) to 5 × the first column, (3, 4).',
    source: ['MIT OpenCourseWare 8.01SC Classical Mechanics · rotation and circular motion units (unit to check locally)', 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/'] },
  [lin.gramSchmidt]: { heading: 'Build an orthonormal frame with Gram–Schmidt', prose: ['Gram–Schmidt keeps the first direction and, for each later vector, subtracts its projections on the directions already built, then normalises what is left. The coefficients form an upper triangular matrix R with A = QR, and Rⱼⱼ is the distance of vⱼ from the span of the earlier vectors, so |det A| = ΠRⱼⱼ.', 'A zero leftover signals a dependent vector. Subtracting each projection from the running leftover, the modified method, usually reduces loss of orthogonality on nearly dependent inputs.'],
    prompt: 'Apply Gram–Schmidt to v₁ = (3, 4) and v₂ = (1, 1). Find q₁, q₂ and R₂₂.',
    answer: 'q₁ = (0.6, 0.8). Then q₁·v₂ = 1.4, and u₂ = (1, 1) − 1.4(0.6, 0.8) = (0.16, −0.12), whose length is 0.2. So q₂ = (0.8, −0.6) and R₂₂ = 0.2. Check: q₁·q₂ = 0.48 − 0.48 = 0.',
    source: ['Boyd and Vandenberghe, Introduction to Applied Linear Algebra · Chapter 5, the Gram–Schmidt algorithm (section to check locally)', 'https://web.stanford.edu/~boyd/vmls/'] },
  [lin.elimination]: { heading: 'Solve n equations, find the rank and read volume from the determinant', prose: ['Elimination clears the entries below each pivot, selects the largest remaining absolute value in each pivot column so that no multiplier exceeds 1 in magnitude, and substitutes back. The determinant is the product of the pivots with a sign for each swap, and the rank is the number of nonzero pivots.', 'For an n × n system, rank below n means no signed solution or infinitely many. For cables, also test whether the tensions can all be nonnegative. In three dimensions |det A| is the volume of the box on the columns, so it is 0 exactly when the columns lie in a common plane through the origin.'],
    prompt: 'Eliminate x + y = 3 and 2x + 2y = 7, and say what the ranks tell you.',
    answer: 'Subtract twice the first row from the second: 0 = 1. That is impossible, so there is no solution. The coefficient matrix has rank 1 and the augmented matrix has rank 2. A system is consistent only when the two ranks agree.',
    source: ['Driscoll and Braun, Fundamentals of Numerical Computation · Chapter 2, linear systems and row pivoting (section to check locally)', 'https://fncbook.com/'] },
  [lin.symmetric]: { heading: 'Diagonalise a symmetric matrix with an orthonormal basis', prose: ['A real symmetric matrix has real eigenvalues and an orthonormal basis of eigenvectors, so A = QΛQᵀ. In that basis the matrix is a plain stretch along perpendicular axes. Eigenvectors for different eigenvalues are perpendicular because (Av₁)·v₂ = v₁·(Av₂).', 'Jacobi rotations remove one off-diagonal pair at a time, keep the trace, and accumulate Q. A repeated eigenvalue gives a plane of eigenvectors and any orthonormal basis of the plane works. Without symmetry the eigenvectors need not be perpendicular.'],
    prompt: 'Verify that (1, 1) and (1, −1) are eigenvectors of [[3, 1], [1, 3]] and write Q and Λ.',
    answer: 'A(1, 1) = (4, 4) = 4(1, 1) and A(1, −1) = (2, −2) = 2(1, −1). Normalising, Q = (1/√2)[[1, 1], [1, −1]] and Λ = diag(4, 2), and A = QΛQᵀ.',
    source: ['Beezer, A First Course in Linear Algebra · orthonormal diagonalisation (section to check locally)', 'https://linear.ups.edu/'] },
  [lin.principalAxes]: { heading: 'Find the principal axes of a rigid body', prose: ['L = Iω with I = Σ m(|r|² 1 − r rᵀ), a symmetric matrix, and the kinetic energy is ½ ωᵀIω. The eigenvectors of I are the principal axes and the eigenvalues the principal moments. L is parallel to ω only along a principal axis.', 'Free rotation obeys Euler’s equations in the principal frame. A spin about the axis with the intermediate moment is unstable, and a spin about the smallest or largest axis is stable.'],
    prompt: 'Two 1 kg masses sit at (1, 0, 0) and (−1, 0, 0) m. Find I and its principal moments.',
    answer: 'Each mass has |r|² = 1, so it contributes 1 × (identity − diag(1, 0, 0)) = diag(0, 1, 1). Two masses give I = diag(0, 2, 2) kg·m². The principal moments are 0, 2 and 2: a thin rod has no moment about its own axis, and the repeated 2 means any axis perpendicular to the rod is principal.',
    source: ['John R. Taylor, Classical Mechanics · Chapter 10, the inertia tensor, principal axes and Euler’s equations (restricted copy, section to check locally)', 'https://uscibooks.aip.org/books/classical-mechanics/'] }
}

const notes = {
  [lin.dotCross]: {
    key: 'The dot product is a **number**: a·b = a₁b₁ + a₂b₂ + a₃b₃ = |a||b| cos θ. The cross product is a **vector** perpendicular to both, of length |a||b| sin θ, the area of their parallelogram. Torque is τ = r × F.',
    terms: [['projection', 'the part of one vector along another: (a·u) u for a unit vector u'], ['torque', 'τ = r × F, the turning effect of a force F applied at position r'], ['triple product', 'a·(b × c), the signed volume of the box on a, b and c']],
    pitfall: 'Writing the cross product as a product of matching components. (a₁b₁, a₂b₂, a₃b₃) is neither product, and it changes when the axes turn.',
    contrast: {
      bad: 'r, f = [2, 0, 0], [0, 3, 4]\ntau = [r[i] * f[i] for i in range(3)]   # [0, 0, 0]',
      fixed: 'tau = cross(r, f)   # [0, -8, 6]',
      why: 'The componentwise product is 0 for the wrench, so it says no torque. The cross product mixes the other two indices, and gives (0, −8, 6).'
    },
    sources: ['`interactive-linear-algebra` (dot product, determinant as volume)', '`mit-8.01sc` (torque as r × F)']
  },
  [lin.orthonormal]: {
    key: 'In an **orthonormal** frame the coordinates are c = e·v, one dot product each, and |v|² = Σ cᵢ². Turning the axes changes the numbers, not the vector or its length.',
    terms: [['orthonormal basis', 'unit vectors that are mutually perpendicular: eᵢ·eⱼ is 1 for i = j and 0 otherwise'], ['coordinates', 'the numbers cᵢ with v = Σ cᵢeᵢ'], ['affine map', 'a linear map plus a shift, such as r′ = r − ut; it moves the origin']],
    pitfall: 'Using c = e·v when the basis is not orthonormal. The cross terms no longer cancel and the coordinates rebuild the wrong vector.',
    contrast: {
      bad: 'frame = [[1, 0], [1, 1]]   # slanted\ncoords = [dot(e, v) for e in frame]   # [3, 5] for v = [3, 2]',
      fixed: 'frame = [[1, 0], [0, 1]]   # orthonormal\ncoords = [dot(e, v) for e in frame]   # [3, 2]',
      why: 'For the slanted frame, (3, 5) rebuilds (8, 5). The dot-product recipe is valid only because orthonormality makes the cross terms vanish.'
    },
    sources: ['`interactive-linear-algebra` (orthogonal sets)', '`fcla-beezer` (orthonormal sets)']
  },
  [lin.rotation]: {
    key: 'A rotation matrix has orthonormal columns and determinant **+1**, so Rᵀ = R⁻¹ and lengths and angles are kept. In 3D the order of rotations matters, and R_y R_x applies x first.',
    terms: [['orthogonal matrix', 'a square matrix with QᵀQ = I; its columns are an orthonormal basis'], ['plane reflection', 'keeps the plane fixed and reverses its normal, giving determinant −1'], ['active and passive', 'R turns a vector; Rᵀ gives the components of the same vector in turned axes']],
    pitfall: 'Reading a product of rotations from left to right. In R_y R_x the matrix next to the vector, R_x, acts first.',
    contrast: {
      bad: '# "x then y", written as Rx Ry:\nresult = matvec(matmul(rx, ry), v)   # about [3, 1, 2]: y was applied first',
      fixed: 'result = matvec(matmul(ry, rx), v)   # about [2, -3, -1]: x first, then y',
      why: 'The matrix nearest the vector acts first, so the later rotation goes on the left. Swapping them gives the other order, and in 3D the two results differ.'
    },
    sources: ['`interactive-linear-algebra` (matrix transformations)', '`mit-8.01sc` (rotation, circular motion)']
  },
  [lin.gramSchmidt]: {
    key: '**Gram–Schmidt** subtracts from each vector its projections on the directions already built, then normalises. A = QR, and Rⱼⱼ is the distance of vⱼ from the span of the earlier vectors.',
    terms: [['projection', '(q·v) q, the part of v along the unit vector q'], ['QR factorisation', 'A = QR with orthonormal columns in Q and R upper triangular'], ['leftover', 'what remains of a vector after the earlier directions are removed']],
    pitfall: 'Normalising a leftover that is zero. It means the vector depended on earlier ones. Test its length against a tolerance and skip it.',
    contrast: {
      bad: 'q = [x / math.sqrt(dot(u, u)) for x in u]   # ZeroDivisionError when u is zero',
      fixed: 'length = math.sqrt(dot(u, u))\nif length > 1e-10:\n    basis.append([x / length for x in u])',
      why: 'A zero leftover is information, not an error: the vector adds no new direction. The length test turns it into a skipped vector and keeps the rank.'
    },
    sources: ['`boyd-vandenberghe-vmls` (Gram–Schmidt)', '`driscoll-braun-fnc` (QR and orthogonality)']
  },
  [lin.elimination]: {
    key: 'Elimination with **partial pivoting** solves n equations in about n³/3 steps. The determinant is the product of the pivots (± per swap), the rank is the number of nonzero pivots, and |det| is the volume of the box on the columns.',
    terms: [['pivot', 'the entry used to clear the rest of its column'], ['rank', 'the number of independent columns, equal to the number of nonzero pivots'], ['statically indeterminate', 'more unknown forces than statics alone can fix, because the rank is too low']],
    pitfall: 'Pivoting on a tiny entry, or counting rank as the number of equations. A pivot of 10⁻²⁰ wrecks the answer, and three coplanar cable directions have rank at most 2 even with three equations.',
    contrast: {
      bad: 'best = col   # never swap rows',
      fixed: 'best = max(range(col, n), key=lambda r: abs(m[r][col]))   # largest entry in the column',
      why: 'Dividing by a small pivot makes huge multipliers that swamp the other entries. Choosing the largest entry keeps every multiplier at most 1.'
    },
    sources: ['`driscoll-braun-fnc` (row pivoting)', '`interactive-linear-algebra` (rank, determinant)']
  },
  [lin.symmetric]: {
    key: 'A real **symmetric** matrix has an orthonormal basis of eigenvectors: A = QΛQᵀ. Eigenvalues are real, and eigenvectors for different eigenvalues are perpendicular.',
    terms: [['spectral theorem', 'every real symmetric matrix is orthogonally diagonalisable'], ['eigenbasis', 'a basis of eigenvectors; in it the matrix is diagonal'], ['quadratic form', 'vᵀAv, which equals Σ λᵢcᵢ² in eigen-coordinates']],
    pitfall: 'Assuming it for any matrix. [[2, 1], [0, 3]] has eigenvectors (1, 0) and (1, 1) at 45°: the theorem needs A = Aᵀ.',
    contrast: {
      bad: 'm = [[2, 1], [0, 3]]   # not symmetric\nvalues, vectors = jacobi(m)   # runs, but the answer means nothing',
      fixed: 'assert all(m[i][j] == m[j][i] for i in range(2) for j in range(2))\nvalues, vectors = jacobi(m)',
      why: 'Jacobi’s rotations treat entry (p, r) and entry (r, p) as equal. For a non-symmetric matrix that is false, so the result need not be eigenvectors.'
    },
    sources: ['`fcla-beezer` (orthonormal diagonalisation)', '`strang-linear-algebra-6e` (symmetric matrices; wishlist, not yet inspected)']
  },
  [lin.principalAxes]: {
    key: 'The **inertia tensor** I = Σ m(|r|² 1 − r rᵀ) is symmetric, L = Iω and T = ½ ω·L. Its eigenvectors are the principal axes and its eigenvalues the principal moments. L ∥ ω only along a principal axis.',
    terms: [['principal axes', 'the orthonormal eigenvectors of the inertia tensor'], ['principal moments', 'the eigenvalues of I, the moments of inertia about the principal axes'], ['intermediate axis', 'the axis whose moment lies between the other two; a free spin about it is unstable']],
    pitfall: 'Using one number for the moment of inertia of a 3D body. About an axis that is not principal, L points elsewhere.',
    contrast: {
      bad: 'L = [8 * w for w in omega]   # uses I_xx alone: [8, 0, 0]',
      fixed: 'L = matvec(tensor, omega)   # [8.0, -2.0, 0.0] for omega = [1, 0, 0]',
      why: 'The off-diagonal entries are the products of inertia. They tilt L away from ω unless ω lies along a principal axis.'
    },
    sources: ['`taylor-classical-mechanics` (inertia tensor and principal axes; restricted, section to check locally)', '`mit-8.01sc` (rigid body rotation)']
  }
}

const guides = {
  'python-zip-dot': {
    heading: 'Add matching products with zip', label: 'See how zip pairs two lists for a dot product', lesson: 'loops-total', objective: lin.dotCross,
    goal: 'Read sum(x * y for x, y in zip(a, b)) as a loop that adds one product per matching pair.',
    prose: ['zip(a, b) walks two lists together and hands out the pairs (a[0], b[0]), (a[1], b[1]) and so on. The loop below keeps a running total, like the loops that add a column of numbers: it starts at 0 and adds one product for every pair.', 'sum(x * y for x, y in zip(a, b)) is the same loop on one line. zip stops at the shorter list, so a mismatch in length is silently ignored: check the lengths when the vectors come from outside.'],
    example: { code: 'a, b = [2, 1, 3], [4, -1, 0]\ntotal = 0\nfor x, y in zip(a, b):\n    total += x * y\n    print(x, y, total)', observed: '2 4 8\n1 -1 7\n3 0 7' },
    prompt: 'Predict each line. What would the loop print if b had only two entries?',
    answer: 'It would print the first two lines, 8 and then 7, and stop, because zip ends with the shorter list. The third entry of a is ignored without any warning.',
    trace: { columns: ['Pair', 'x × y', 'Running total'], rows: [['(2, 4)', '8', '8'], ['(1, −1)', '−1', '7'], ['(3, 0)', '0', '7']] },
    practice: linPractice[lin.dotCross]
  },
  'python-frame-lookup': {
    heading: 'Read a frame as a list of lists', label: 'See how frame[i][j] reads a basis vector', lesson: 'lists-index', objective: lin.orthonormal,
    goal: 'Read frame[i] as the i-th basis vector and frame[i][j] as its j-th component, and compute one coordinate per vector.',
    prose: ['A frame is stored as a list of basis vectors, so frame[1] is the second vector and frame[1][0] is its first component. Indexing twice reads one number out of a list that sits inside another list.', 'The comprehension builds one coordinate per basis vector: for each i it multiplies the matching entries of frame[i] and v and adds them.'],
    example: { code: 'frame = [[0.6, 0.8], [-0.8, 0.6]]\nv = [10, 5]\nprint(frame[1][0], frame[1][1])\ncoords = [frame[i][0] * v[0] + frame[i][1] * v[1] for i in range(2)]\nprint(coords)', observed: '-0.8 0.6\n[10.0, -5.0]' },
    prompt: 'Predict both lines. Which two numbers make up the second coordinate?',
    answer: 'The second basis vector is (−0.8, 0.6). Its coordinate is (−0.8)(10) + (0.6)(5) = −8 + 3 = −5. The first coordinate uses frame[0] and gives 10.',
    trace: { columns: ['i', 'frame[i]', 'Products added', 'Coordinate'], rows: [['0', '[0.6, 0.8]', '6.0 + 4.0', '10.0'], ['1', '[−0.8, 0.6]', '−8.0 + 3.0', '−5.0']] },
    practice: linPractice[lin.orthonormal]
  },
  'python-matrix-columns': {
    heading: 'Turn rows into columns with zip', label: 'See how zip(*m) lists the columns of a matrix', lesson: 'py-combine-trace', objective: lin.rotation,
    goal: 'Use zip(*m) to read the columns of a matrix, and read column j as where the j-th unit arrow lands.',
    prose: ['A matrix is stored as a list of rows. The star in zip(*m) unpacks the rows into separate arguments, and zip then pairs up their first entries, their second entries and so on: those are the columns.', 'The first column of a matrix is the image of the first unit arrow. Applying the matrix to [1, 0] and printing the result shows the same numbers.'],
    example: { code: 'm = [[0, -1], [1, 0]]\ncolumns = [list(col) for col in zip(*m)]\nprint(columns)\nprint([sum(m[i][k] * [1, 0][k] for k in range(2)) for i in range(2)])', observed: '[[0, 1], [-1, 0]]\n[0, 1]' },
    prompt: 'Predict both lines. Where does this matrix send the second unit arrow [0, 1]?',
    answer: 'The second column is [−1, 0], so the matrix sends [0, 1] to [−1, 0]. This is a quarter turn: [1, 0] goes to [0, 1], and [0, 1] goes to [−1, 0].',
    trace: { columns: ['Unit arrow', 'Column read from zip(*m)', 'Image'], rows: [['[1, 0]', '[0, 1]', '[0, 1]'], ['[0, 1]', '[−1, 0]', '[−1, 0]']] },
    practice: linPractice[lin.rotation]
  },
  'python-running-leftover': {
    heading: 'Subtract a part and keep the leftover', label: 'See how a loop updates a running leftover vector', lesson: 'loops-total', objective: lin.gramSchmidt,
    goal: 'Read u = [u[0] − c·q[0], u[1] − c·q[1]] as removing one component from the running vector u, repeated for each direction q.',
    prose: ['The loop below keeps one vector u. On each pass it finds how much of u lies along q, with c = u·q, and replaces u by what is left after removing that part. Because u is updated on every pass, the second direction is applied to the already-reduced vector.', 'This is the modified Gram–Schmidt step, a running total with subtraction in place of addition. The classical version would use the original vector in every dot product, which is less accurate.'],
    example: { code: 'u = [3, 4]\nfor q in ([1, 0], [0, 1]):\n    c = u[0] * q[0] + u[1] * q[1]\n    u = [u[0] - c * q[0], u[1] - c * q[1]]\n    print(c, u)', observed: '3 [0, 4]\n4 [0, 0]' },
    prompt: 'Predict both lines. Why is the final u the zero vector?',
    answer: 'Removing the x part leaves [0, 4], and removing the y part of that leaves [0, 0]. The two directions span the whole plane, so nothing of u is left over.',
    trace: { columns: ['q', 'c = u·q', 'u after the pass'], rows: [['[1, 0]', '3', '[0, 4]'], ['[0, 1]', '4', '[0, 0]']] },
    practice: linPractice[lin.gramSchmidt]
  },
  'python-swap-rows': {
    heading: 'Swap rows without losing one', label: 'See how a tuple swap and a copy keep elimination safe', lesson: 'lists-shared-state', objective: lin.elimination,
    goal: 'Swap two rows with m[a], m[b] = m[b], m[a], and see why a working copy of each row is needed so the original matrix stays intact.',
    prose: ['m[0], m[1] = m[1], m[0] evaluates both sides first and then rebinds the two slots, so neither row is lost. The rows are lists, and assignment does not copy a list: a second name for the matrix sees every swap.', 'Elimination changes rows as it goes, so the code starts from a copy, [row[:] for row in m], or builds new rows. Without it, the caller’s matrix would be changed in place.'],
    example: { code: 'm = [[1, 2], [3, 4]]\nalias = m\ncopy = [row[:] for row in m]\nm[0], m[1] = m[1], m[0]\nprint(m, alias, copy)', observed: '[[3, 4], [1, 2]] [[3, 4], [1, 2]] [[1, 2], [3, 4]]' },
    prompt: 'Predict the three lists. Which names changed, and which did not?',
    answer: 'm and alias are the same list, so both show the swapped rows. copy holds separate row lists made before the swap, so it keeps the original order.',
    trace: { columns: ['Name', 'Refers to', 'After the swap'], rows: [['m', 'the original list', '[[3, 4], [1, 2]]'], ['alias', 'the same list', '[[3, 4], [1, 2]]'], ['copy', 'a new list of new rows', '[[1, 2], [3, 4]]']] },
    practice: linPractice[lin.elimination]
  },
  'python-paired-assignment': {
    heading: 'Update two names from the old pair', label: 'See why a paired assignment differs from two lines', lesson: 'py-search-half', objective: lin.symmetric,
    goal: 'Read p, r = 3p − r, p + 2r as one step that uses the old p and r on the right, and compare it with two separate lines.',
    prose: ['A paired assignment works out everything on the right using the current values and only then gives the names their new ones, like the pair of bounds in the halving search. Jacobi’s rotation updates two columns of a matrix from each other’s old values, so it needs exactly this form.', 'Two separate assignments change p first, and the second line then sees the new p. The results differ unless the second line does not use p.'],
    example: { code: 'p, r = 2.0, 1.0\np, r = 3 * p - r, p + 2 * r\nprint(p, r)\np, r = 2.0, 1.0\np = 3 * p - r\nr = p + 2 * r\nprint(p, r)', observed: '5.0 4.0\n5.0 7.0' },
    prompt: 'Predict both lines. Which value of p did r use in each version?',
    answer: 'In the paired version r = p + 2r uses the old p = 2, giving 2 + 2 = 4. In the two-line version p has already become 5, so r = 5 + 2 = 7. A rotation of two matrix columns needs the paired form.',
    trace: { columns: ['Version', 'p after', 'p used for r', 'r after'], rows: [['Paired', '5.0', '2.0 (old)', '4.0'], ['Two lines', '5.0', '5.0 (new)', '7.0']] },
    practice: linPractice[lin.symmetric]
  },
  'python-sum-tensor': {
    heading: 'Accumulate a matrix body by body', label: 'See how a loop builds the inertia tensor', lesson: 'loops-total', objective: lin.principalAxes,
    goal: 'Read total[i][j] += m * (…) inside nested loops as a running total kept separately for every matrix entry.',
    prose: ['The tensor is a table of nine running totals. For each body the loops over i and j add that body’s contribution to entry [i][j], like the loops that keep a running sum of a list, but with two indices.', 'The diagonal entries add r² and every entry subtracts rᵢrⱼ. Printing after each body shows the table growing.'],
    example: { code: 'total = [[0, 0], [0, 0]]\nfor m, (x, y) in [(1, (1, 0)), (2, (0, 1))]:\n    r2 = x * x + y * y\n    for i, ri in enumerate((x, y)):\n        for j, rj in enumerate((x, y)):\n            total[i][j] += m * ((r2 if i == j else 0) - ri * rj)\n    print(total)', observed: '[[0, 0], [0, 1]]\n[[2, 0], [0, 1]]' },
    prompt: 'Predict both lines. Why does the first body add nothing to entry [0][0]?',
    answer: 'The first body sits at (1, 0): r² = 1 and ri·rj = 1 for i = j = 0, so m(r² − 1) = 0. Its mass is on the first axis, so it adds nothing to the moment about that axis. The second body, at (0, 1), adds 2 to entry [0][0].',
    trace: { columns: ['Body', 'Entry [0][0] adds', 'Entry [1][1] adds', 'Table afterwards'], rows: [['m = 1 at (1, 0)', '1 × (1 − 1) = 0', '1 × (1 − 0) = 1', '[[0, 0], [0, 1]]'], ['m = 2 at (0, 1)', '2 × (1 − 0) = 2', '2 × (1 − 1) = 0', '[[2, 0], [0, 1]]']] },
    practice: linPractice[lin.principalAxes]
  }
}

const starts = [
  ['Know vectors in the plane and the dot product from Linear Algebra. Here a third component, a vector-valued product and the volume of a box are added.', 'python-zip-dot'],
  ['Know the dot product and the length of a 3D vector. Here the dot product reads off coordinates when the frame is orthonormal.', 'python-frame-lookup'],
  ['Know that the columns of a matrix are the images of the unit arrows, and the determinant as an area. Here the columns are orthonormal and the determinant is +1.', 'python-matrix-columns'],
  ['Know projection onto a unit vector and orthonormal coordinates. Here you build the frame yourself from vectors that are not perpendicular.', 'python-running-leftover'],
  ['Know the elimination of a 2 × 2 system and the determinant as a volume. Here the same moves solve n equations and report the rank.', 'python-swap-rows'],
  ['Know rotations, orthonormal bases, eigenvectors in the plane and the elimination count. Here they combine into the spectral theorem.', 'python-paired-assignment'],
  ['Know the cross product, the spectral theorem and the identity a × (b × c) = b(a·c) − c(a·b). Here they give the inertia tensor and its principal axes.', 'python-sum-tensor']
]

export const linearPart = {
  blocks: [...blocks, ...blocks2, ...blocks3], reading, notes, guides, starts, figures: linearFigures
}
