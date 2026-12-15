import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogue, levels, duration, matchingStudies, generate, parseQuantity, gradeFieldwork } from '../public/physics-fieldwork.mjs'
import { physicsBook } from '../public/physics-course.mjs'

// Independent reviewer calculations from the student-facing measurements.
// In particular: interval invariance, vis-viva, midpoint flight integration and RK4 coupled motion.
const expected = {
  flyby: [[2.133333333, 5.538672142, 427, 407, 233.5], [0.945, 5.135677618, 25.05375, -4.94625, 28.35125], [0.5277777778, 5.551562856, -140.8832463, -145.8832463, -23.467912]],
  incline: [[-6.604141842, 2.725562296, 4.180374653, 0.5145685489], [-8.184470448, 3.909843673, 5.883700491, 0.4590948208], [-5.479517056, 2.281222938, 3.582004075, 0.4867698722]],
  string: [[3, 96, 46.08, 81.92], [5, 90, 32.4, 46.656], [4, 120, 43.2, 67.5]],
  divider: [[8, 200, 277.2588722, 1800], [6, 200, 277.2588722, 1518.75], [6, 120, 166.3553233, 506.25]],
  pulley: [[3.67875, 26.9775, 30.65625, 14.85681662, 4.4145], [1.09, 32.7, 34.88, 6.603029608, 1.744], [2.4525, 18.39375, 22.0725, 11.0736173, 3.67875]],
  hoop: [[4.429446918, 0.9944072121, 3.018369759, 5.030616264, 1.248989185], [3.501785259, 1.058132904, 2.614323574, 4.357205957, 1.442021646], [5.718391382, 1.034521289, 4.126165744, 6.876942907, 0.9136596584]],
  rod: [[1, 2.5, 4.330127019, 0.7255197457, -1.304268279, 15.57472106], [0.5, 2.5, 9.682458366, 0.3244622941, -2.666065351, 14.44604777], [1.2, 2.4, 3.2, 0.9817477042, -0.9478022484, 19.82033418]],
  hall: [[1.3862943611, 1.0397207708, 19.9626388001, 17.4630581347, 22.6121216987], [1.4648163849, 0.585926554, 14.062237295, 12.2843684327, 15.9540263835], [1.4712438795, 1.8537672882, 33.3678111875, 28.8110280408, 38.3390005326]],
  echo: [[26.6, 66.7, -16.45], [34.2, 92.61, -20.97], [20.9, 52.56, -12.98]],
  snow: [[192, 380.1, 1.022888713], [162, 396.9, 0.979591837], [216, 386.4, 1.173913043]],
  landing: [[2.971363323, 1631.689589, 4.865458516], [2.505673562, 2004.697542, 5.023039210], [3.431034829, 1417.256584, 4.753476357]],
  elbow: [[16.98, 468.3839266, -364.5], [12.3, 375.388186, -259.5], [22.5, 598.599997, -489.5]],
  isotopes: [[19.99189837, 2.00003074, 162.2147724, 2727.168445], [23.98551641, 1.99684805, 136.2360699, 2307.865057], [34.96997103, 1.995066879, 144.4760486, 3784.113098]],
  cup: [[0.2350018146, 10.11928851, -57.20374271, 20.9430585], [0.2027325541, 11.02270384, -57.30185012, 18.35034191], [0.1115717757, 6.708203932, -56.84320174, 10.5572809]],
  binary: [[207.8460969, 11.43235598, 3.721761704, 2.233057022], [153.2415992, 12.64333951, 2.237403065, 1.398376915], [256.3626636, 10.57571903, 5.237795424, 3.142677254]],
  dock: [[0.2222222222, 0.05, -0.04090909091, 7.363636364], [0.3, 0.05833333333, -0.04861111111, 4.59375], [0.3428571429, 0.08571428571, -0.05555555556, 18]],
  muons: [[0.8, 0.4902463822, 12.28766747, 1193.106452, 146.4883391], [0.8, 0.4902463822, 14.32301162, 1408.242328, 146.6172098], [0.75, 0.6320375132, 7.979111939, 737.6921319, 187.9908455]],
  transfer: [[32.72898, 2.945896118, 2.649839019, 258.9328142, 44.36115376], [37.7374782, 2.710673889, 2.498887145, 146.0430794, 36.06864042], [34.9237615, 5.140677622, 4.20531401, 369.6392097, 68.36035216]],
  ascent: [[11.19, 680.3338099, 11.78797141, 35.37890377, -4.654676198], [9.19, 475.1375406, 7.289684863, 18.7960907, -3.069750811], [7.301111111, 506.2724154, 9.864858856, 22.92865899, -4.570004967]],
  modes: [[315.8273408, 197.392088, 2, 1.414213562, 7895.683521, 0.36], [1065.917275, 947.4820225, 5, 4.330127019, 83615.28849, 0.8852691218], [947.4820225, 592.1762641, 3, 2.121320344, 53295.86377, 0.36]]
}

for (const study of catalogue) test(study.id + ' · every variant matches the independent solution and gives partial credit', () => {
  assert.ok(physicsBook.chapters.some(c => c.parts.some(p => p.id === study.lesson)))
  assert.equal(study.data.length, expected[study.id].length)
  const stories = new Set()
  study.data.forEach((data, j) => {
    const problem = study.build(data)
    stories.add(problem.story)
    assert.ok(problem.hints.length >= 3 && problem.hints.length <= 5)
    assert.equal(new Set(problem.hints).size, problem.hints.length)
    assert.ok(problem.hints.every(hint => typeof hint === 'string' && hint.trim()))
    assert.doesNotMatch(JSON.stringify(problem), /undefined|NaN|Infinity/)
    const values = expected[study.id][j]
    assert.equal(problem.parts.length, values.length)
    assert.equal(problem.model.choices.length, 3)
    const response = { model: '0' }
    for (const [i, part] of problem.parts.entries()) {
      assert.ok(Math.abs(part.value / values[i] - 1) < 1e-7, study.id + ' ' + j + ' ' + part.label)
      response['p' + i] = values[i].toPrecision(3)
    }
    const grade = gradeFieldwork(problem, response)
    assert.equal(grade.score, grade.total)
    for (const [i, value] of values.entries()) {
      const miss = gradeFieldwork(problem, { ...response, model: '2', ['p' + i]: String(-value) })
      assert.equal(miss.score, grade.total - 2)
      assert.match(miss.results[i].feedback, /sign/)
    }
  })
  assert.equal(stories.size, study.data.length)
})

test('difficulty progresses from short foundations through multi-stage derivations', () => {
  assert.deepEqual([...new Set(catalogue.map(s => s.level))], levels)
  assert.equal(catalogue.length, Object.keys(expected).length)
  for (const study of matchingStudies({ level: 'Foundations' })) assert.ok(duration(study) >= 10 && duration(study) <= 30)
  assert.ok(catalogue.filter(s => s.level === 'Expert').every(s => duration(s) > 40))
})

test('combined filters intersect topics by default and never quietly broaden an empty pool', () => {
  const topics = ['Gravity', 'Energy']
  assert.deepEqual(matchingStudies({ topics }).map(s => s.id), ['transfer', 'ascent'])
  assert.deepEqual(matchingStudies({ topics, level: 'Expert' }).map(s => s.id), ['ascent'])
  assert.deepEqual(matchingStudies({ topics, match: 'any', setting: 'Astrophysics' }).map(s => s.id), ['binary', 'transfer'])
  assert.deepEqual(matchingStudies({ topics, setting: 'Biomechanics' }), [])
  assert.equal(generate([], {}), undefined)
  const pool = matchingStudies({ setting: 'Oceanography' })
  assert.equal(generate(pool, { 'echo/1': { submitted: true }, 'echo/2': {} }), 'echo/3')
  assert.equal(generate(pool, { 'echo/1': { submitted: true }, 'echo/2': {}, 'echo/3': { submitted: true } }), 'echo/2')
  assert.match(generate(catalogue, {}), /^echo\//)
  assert.match(generate(catalogue, { 'echo/2': {} }), /^snow\//)
})

test('reject empty, malformed and non-finite inputs and flag unit and scale mistakes', () => {
  for (const value of ['', ' ', '1,200', '1/2', '0xff', '3 km', 'NaN', 'Infinity', '1e999', null]) assert.equal(parseQuantity(value), null)
  assert.equal(parseQuantity(' −.5e+2 '), -50)
  const problem = catalogue[0].build(catalogue[0].data[0])
  const { results } = gradeFieldwork(problem, { p0: '26.601', p1: '66700', p2: '-32.9' })
  assert.ok(results[0].correct)
  assert.match(results[1].feedback, /unit/)
  assert.match(results[2].feedback, /factor of two/)
})

test('traditional exercises cover every level and require discrete mode numbers', () => {
  const traditional = matchingStudies({ format: 'Traditional' })
  assert.equal(traditional.length, 6)
  assert.deepEqual([...new Set(traditional.map(s => s.level))], levels)
  assert.equal(matchingStudies({ format: 'Real-world' }).length, 14)
  const [string] = matchingStudies({ format: 'Traditional', topics: ['Waves'] })
  const problem = string.build(string.data[0])
  assert.equal(gradeFieldwork(problem, { p0: '3.01' }).results[0].correct, false)
})

test('all variants grade the displayed answers, both tolerance boundaries and both distractors', () => {
  for (const study of catalogue) for (const data of study.data) {
    const p = study.build(data)
    const name = study.id + ' ' + data
    assert.doesNotMatch(JSON.stringify(p, (key, value) => typeof value === 'number' ? undefined : value), /\d+\.\d{12,}/, name)
    assert.equal(new Set(p.model.choices.map(([label]) => label)).size, 3)
    assert.ok(p.model.choices.every(([, reason]) => reason.trim()))
    assert.ok(p.context.trim() && p.check.trim())
    for (const [i, part] of p.parts.entries()) {
      const { value, unit } = part
      assert.ok(Number.isFinite(value) && value !== 0 && part.work.trim() && part.cue.trim(), name)
      const accepts = n => gradeFieldwork(p, { ['p' + i]: String(n) }).results[i].correct
      assert.ok(accepts(Number(value.toPrecision(5))), name)
      for (const sign of [-1, 1]) {
        assert.equal(accepts(value * (1 + sign * 0.005)), unit !== 'integer', name)
        assert.equal(accepts(value * (1 + sign * 0.00501)), false, name)
      }
      for (const wrong of [0, '', 'Infinity', value * 1000, value / 2]) assert.equal(accepts(wrong), false, name)
    }
    for (const model of ['1', '2', undefined]) assert.equal(gradeFieldwork(p, { model }).score, 0, name)
  }
})

test('physical limits and decisions hold across the reviewed parameter ranges', () => {
  const decisions = []
  for (const study of catalogue) for (const data of study.data) {
    const [a, b, c, d, e, f] = study.build(data).parts.map(p => p.value)
    const [x, y, z, w] = data
    const near = (left, right) => assert.ok(Math.abs(left - right) < 1e-8 * Math.max(1, Math.abs(right)), study.id)
    switch (study.id) {
      case 'flyby': {
        const dt = 4.2 / x - b
        const dx = 4.2 - x * b
        near((c / 365.25) ** 2, dt ** 2 - dx ** 2)
        near(d, (e - z) * Math.sqrt((1 + x) / (1 - x)))
        break
      }
      case 'echo': near(2000 * (a / 3800 + b / w) + z, y); break
      case 'snow': near(c * b, a * data[4] * 60 * w / 100000); break
      case 'landing': near((c / 2 + 0.25) * x * 9.81, b); break
      case 'incline':
        assert.ok(Math.tan(x * Math.PI / 180) > 0.35)
        near(c ** 2 + 4 * y * 9.81 * Math.cos(x * Math.PI / 180) * b, z ** 2)
        break
      case 'string': near(Math.sqrt(d * 1000 / y) * a / (2 * x), w); break
      case 'elbow': near(b * Math.sin(z * Math.PI / 180) + c, x + 18); break
      case 'isotopes': near((a + b) * 1.661e-27 * (c * 1000) ** 2 / (2 * 1.602e-19), x); near(d * (a + b), x * a); break
      case 'cup': near(b * Math.exp(-3 * a), y); break
      case 'divider': near(d, w * (a * (1 - Math.exp(-c / b))) ** 2 / 2); break
      case 'binary': near(d * y, (c - d) * z); break
      case 'pulley': near((y - x) * 9.81 * w, (x + y) * a * w + e); break
      case 'hall':
        assert.ok(d < c && c < e)
        decisions.push(data[7] < d ? 'short' : data[7] >= e ? 'enough' : 'uncertain')
        break
      case 'muons': near((299.8 * b) ** 2 + x ** 2, (299.8 * b * c) ** 2); near(x, c * e); break
      case 'dock': near(y * w ** 2, (x + y) * b ** 2 + (x * z ** 2 / 2 + x * a ** 2 + y * (z - a) ** 2) * c ** 2 + 2 * d); break
      case 'hoop': assert.ok(y > a && b > 0 && b < Math.PI / 2); near(d * e, 2 * Math.PI); break
      case 'transfer': near((a - b) ** 2 * x, (a * x / y + c) ** 2 * y); break
      case 'rod': near(f / 1000 + y * (e / 100) ** 2 / 2, y * (data[5] / 100) ** 2 / 2); break
      case 'ascent': assert.ok((a + 9.81) / 1.2 > 9.81 && e < 0); near((d - c) * 1000, b ** 2 / 19.62); break
      case 'modes': near(e * (1 - f), a * ((w + data[4]) / 2) ** 2); break
      default: assert.fail('Add a physical cross-check for ' + study.id)
    }
  }
  assert.deepEqual(decisions, ['uncertain', 'short', 'enough'])
})
