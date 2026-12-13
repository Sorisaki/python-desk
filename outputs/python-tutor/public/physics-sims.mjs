// Physics B3 (slice P1c): Pyodide simulations for Mechanics. Plain data plus the Python that defines each model.
//
// An entry is { id, title, chapter, part, python, params, quantities, model, breakIt, ... }. The Python defines
// simulate(**params) -> { t, series, events }: t is a list of times, series maps a name to a list the same length as t,
// and events is a list of dicts with a 'kind' (an apex, an impact, a measured period, a conservation ledger).
// The practice runner offers only the math module and a handful of builtins, so every model is pure Python,
// and it prints at most 8000 characters, so simProgram() asks the model for only the series a chart needs and
// thins them to fit. Other fields: plots (what to draw), predict (a prompt shown before the run), summarize(events, values)
// (sentences read from the events) and, on each breakIt, `baseline` (settings where the named property holds).
// tests/physics-sims.test.mjs runs every model in the real Pyodide runner and checks it against closed forms.
//
// Quantity ids are the shared colour language of physics-stage.mjs: position, velocity, acceleration, force,
// momentum, kinetic, potential, thermal, energy, charge, current, voltage, efield, bfield, displacement, time.

const range = (key, label, unit, min, max, step, value, note) => ({ key, label, unit, kind: 'range', min, max, step, value, ...(note && { note }) })
const pick = (key, label, options, value, note) => ({ key, label, kind: 'select', options, value, ...(note && { note }) })
const num = (value, digits = 3) => Math.abs(value) < 1e-9 ? '0' : Number(Number(value).toPrecision(digits)).toString().replace('-', '−')
const methodName = { euler: 'Euler', rk4: 'RK4', verlet: 'Verlet' }
const find = (events, kind) => events.find(event => event.kind === kind)
const all = (events, kind) => events.filter(event => event.kind === kind)

// ---- Drag: fall (or throw) with linear or quadratic drag ---------------------------------------------------------
const dragPython = String.raw`
import math

def simulate(model='quadratic', vt=30.0, v0=0.0, h0=150.0, g=9.81, dt=0.05, t_max=20.0, method='rk4'):
    # Vertical motion with drag, up positive: dv/dt = -g - g*(v/vt) (linear) or -g - g*v*|v|/vt^2 (quadratic).
    # vt is the terminal speed, where drag balances weight.
    def accel(v):
        if model == 'linear':
            return -g * (1.0 + v / vt)
        if model == 'quadratic':
            return -g * (1.0 + v * abs(v) / (vt * vt))
        return -g

    def step(y, v):
        if method == 'euler':
            return y + v * dt, v + accel(v) * dt
        k1v = accel(v)
        k2v = accel(v + 0.5 * dt * k1v)
        k3v = accel(v + 0.5 * dt * k2v)
        k4v = accel(v + dt * k3v)
        v2 = v + dt * (k1v + 2.0 * k2v + 2.0 * k3v + k4v) / 6.0
        # position moves with the average of the four velocity stages (y' = v, so RK4 on y uses the stage velocities)
        s1 = v
        s2 = v + 0.5 * dt * k1v
        s3 = v + 0.5 * dt * k2v
        s4 = v + dt * k3v
        return y + dt * (s1 + 2.0 * s2 + 2.0 * s3 + s4) / 6.0, v2

    # Closed-form solutions to compare with (they come from separating variables and integrating).
    tau = vt / g
    if model == 'quadratic' and v0 > 0:
        t_up = tau * math.atan(v0 / vt)
        y_up = h0 + 0.5 * tau * vt * math.log(1.0 + (v0 / vt) ** 2)
    else:
        t_up = 0.0
        y_up = h0
    if model == 'quadratic' and v0 < 0:
        s0 = abs(v0) / vt

    def exact(t):
        if model == 'none':
            return h0 + v0 * t - 0.5 * g * t * t, v0 - g * t
        if model == 'linear':
            f = math.exp(-t / tau)
            return h0 + tau * (v0 + vt) * (1.0 - f) - vt * t, (v0 + vt) * f - vt
        if v0 > 0 and t < t_up:
            phi0 = math.atan(v0 / vt)
            phi = phi0 - t / tau
            return h0 + tau * vt * math.log(math.cos(phi) / math.cos(phi0)), vt * math.tan(phi)
        s = (t - t_up) / tau
        if v0 >= 0:
            return y_up - tau * vt * math.log(math.cosh(s)), -vt * math.tanh(s)
        if s0 < 1.0:
            c = math.atanh(s0)
            return h0 - tau * vt * (math.log(math.cosh(s + c)) - math.log(math.cosh(c))), -vt * math.tanh(s + c)
        if s0 == 1.0:
            return h0 - vt * (t), -vt
        c = math.atanh(1.0 / s0)
        return h0 - tau * vt * (math.log(math.sinh(s + c)) - math.log(math.sinh(c))), -vt / math.tanh(s + c)

    n = int(round(t_max / dt))
    ts, ys, vs, accs, v_ex, y_ex, errs, slope, vac, ratio = [0.0], [h0], [v0], [accel(v0)], [], [], [0.0], [0.0], [v0], []
    ye, ve = exact(0.0)
    v_ex.append(ve)
    y_ex.append(ye)
    ratio.append(abs(accs[0] + g) / g)
    events = []
    y, v = h0, v0
    t_prev = 0.0
    terminal_seen = model == 'none'
    if model != 'none' and abs(v0 + vt) <= 0.05 * vt:
        events.append({'kind': 'terminal', 't': 0.0, 'fraction': 0.95})
        terminal_seen = True
    apex_seen = False
    landed = False
    for k in range(1, n + 1):
        y_new, v_new = step(y, v)
        t = k * dt
        if not (abs(v_new) < 1e150):
            events.append({'kind': 'diverged', 't': t})
            break
        if v > 0 >= v_new and not apex_seen:
            frac = v / (v - v_new)
            events.append({'kind': 'apex', 't': t_prev + frac * dt, 'y': y + frac * (y_new - y)})
            apex_seen = True
        if y_new <= 0.0 and not landed:
            frac = y / (y - y_new)
            events.append({'kind': 'impact', 't': t_prev + frac * dt, 'v': v + frac * (v_new - v)})
            landed = True
        if model != 'none' and not terminal_seen and abs(v_new + vt) <= 0.05 * vt:
            gap, gap_new = abs(v + vt), abs(v_new + vt)
            frac = (gap - 0.05 * vt) / (gap - gap_new) if gap > gap_new else 0.0
            events.append({'kind': 'terminal', 't': t_prev + frac * dt, 'fraction': 0.95})
            terminal_seen = True
        y, v = y_new, v_new
        t_prev = t
        ts.append(t)
        ys.append(y)
        vs.append(v)
        accs.append(accel(v))
        ye, ve = exact(t)
        y_ex.append(ye)
        v_ex.append(ve)
        errs.append(v - ve)
        slope.append((vs[-1] - vs[-2]) / dt)
        vac.append(v0 - g * t)
        ratio.append(abs(accs[-1] + g) / g)
        if landed:
            break
    events.append({'kind': 'check', 'v_error_max': max(abs(x) for x in errs), 'dt_limit': 2.0 * tau if model == 'linear' else tau, 'steps': len(ts) - 1})
    return {'t': ts, 'series': {'y': ys, 'v': vs, 'a': accs, 'slope': slope, 'v_exact': v_ex, 'y_exact': y_ex, 'v_error': errs, 'v_vacuum': vac, 'drag_ratio': ratio},
            'events': events}
`

const drag = {
  id: 'sim-drag', title: 'Fall with drag: how a closed form and a step-by-step method agree',
  chapter: 'physics-motion', part: 'physics-acceleration',
  python: dragPython,
  quantities: ['position', 'velocity', 'acceleration', 'force'],
  params: [
    pick('model', 'Drag law', [['none', 'No drag'], ['linear', 'Linear, a ∝ v'], ['quadratic', 'Quadratic, a ∝ v²']], 'quadratic',
      'Linear drag fits slow, small objects in thick fluid. Quadratic drag fits a ball or a skydiver in air.'),
    range('vt', 'Terminal speed', ' m/s', 5, 60, 1, 30, 'Where drag balances weight. A lower value means stronger drag.'),
    range('v0', 'Launch velocity (up is positive)', ' m/s', -60, 60, 1, 0),
    range('h0', 'Starting height', ' m', 10, 400, 5, 150),
    pick('method', 'Step method', [['rk4', 'RK4, four slopes per step'], ['euler', 'Euler, one slope per step']], 'rk4'),
    pick('dt', 'Time step', [[0.01, '0.01 s'], [0.05, '0.05 s'], [0.2, '0.2 s'], [0.5, '0.5 s'], [1, '1 s'], [1.5, '1.5 s'], [2, '2 s']], 0.05)
  ],
  predict: 'Before you run it: a dropped ball reaches 95% of its terminal speed after about how many multiples of τ = v_t/g? Sketch v(t) first, then compare with the curve.',
  model: {
    title: 'The model: a first-order ODE for v(t)',
    lines: [
      'Up is positive, so gravity gives $dv/dt = −g$ and drag opposes the motion.',
      'Linear drag: $dv/dt = −g(1 + v/v_t)$. Separate variables and integrate to get $v(t) = (v₀ + v_t)e^(−t/τ) − v_t$, with $τ = v_t/g$.',
      'Quadratic drag: $dv/dt = −g(1 + v|v|/v_t²)$. Falling, this integrates to $v = −v_t tanh(gt/v_t)$. Rising, it gives $v = v_t tan(φ₀ − gt/v_t)$.',
      'Position is the integral of velocity: $y(t) = y₀ + ∫₀ᵗ v dt′$. The model steps the ODE forward and the closed form is drawn beside it.',
      'Euler steps $v → v + (dv/dt)Δt$. On the linear law that multiplies the error by $1 − Δt/τ$ each step, so it blows up when $Δt > 2τ$.'
    ]
  },
  breakIt: [
    { id: 'euler-large-step', label: 'Euler with a 1.5 s step', set: { model: 'linear', vt: 5, v0: 0, h0: 150, method: 'euler', dt: 1.5 }, breaks: 'monotone-fall', baseline: { model: 'linear', vt: 5, method: 'euler', dt: 0.05 },
      why: 'Here τ = v_t/g ≈ 0.51 s, so the stability limit is 2τ ≈ 1.0 s. With a 1.5 s step the error is multiplied by −1.94 each step. The ball "falls" upward with growing speed, which no real ball does.' },
    { id: 'ignore-drag', label: 'Ignore drag', set: { model: 'none', vt: 30, v0: 0, h0: 150, method: 'rk4', dt: 0.05 }, breaks: 'speed-below-terminal', baseline: {},
      why: 'With drag the speed can never pass v_t = 30 m/s. Without it the same drop from 150 m ends near 54 m/s. A prediction that ignores drag fails by almost a factor of two.' }
  ],
  plots: [
    { id: 'speed', title: 'Speed against time', x: 't', xLabel: 't (s)', yLabel: 'v (m/s)', curves: [
      { series: 'v', label: 'simulated v', q: 'velocity' },
      { series: 'v_exact', label: 'closed form', q: 'neutral', dash: 'dashed' },
      { series: 'v_vacuum', label: 'no drag, v₀ − gt', q: 'time', dash: 'dotted' }] },
    { id: 'slope', title: 'The slope of v is the acceleration', x: 't', xLabel: 't (s)', yLabel: 'a (m/s²)', curves: [
      { series: 'a', label: 'a from the law', q: 'acceleration' },
      { series: 'slope', label: 'slope of the simulated v', q: 'neutral', dash: 'dashed' }] },
    { id: 'error', title: 'Simulated minus closed form', x: 't', xLabel: 't (s)', yLabel: 'v − v_exact (m/s)', curves: [
      { series: 'v_error', label: 'error in v', q: 'force' }] }
  ],
  summarize(events, values) {
    const out = [], terminal = find(events, 'terminal'), impact = find(events, 'impact'), apex = find(events, 'apex'), check = find(events, 'check')
    const vacuum = Math.sqrt(values.v0 ** 2 + 2 * 9.81 * values.h0)
    if (find(events, 'diverged')) out.push(`The step method diverged at t = ${num(find(events, 'diverged').t)} s. The velocity is no longer following the true solution.`)
    if (apex) out.push(`Highest point: ${num(apex.y)} m at t = ${num(apex.t)} s${values.model === 'none' ? '' : ` (without drag it would reach ${num(values.h0 + values.v0 ** 2 / (2 * 9.81))} m)`}.`)
    if (terminal) out.push(`Within 5% of terminal speed (${num(values.vt)} m/s) at t = ${num(terminal.t)} s, which is ${num(terminal.t / (values.vt / 9.81))} τ with τ = v_t/g = ${num(values.vt / 9.81)} s.`)
    if (impact) out.push(`Hits the ground at t = ${num(impact.t)} s moving at ${num(Math.abs(impact.v))} m/s. A no-drag prediction says ${num(vacuum)} m/s.`)
    else out.push('It has not reached the ground by the end of the run.')
    if (check) out.push(`Largest gap between the simulated and the closed-form v: ${num(check.v_error_max)} m/s.`)
    if (check && values.model !== 'none' && values.method === 'euler') out.push(`Euler is stable near terminal speed only for Δt < ${num(check.dt_limit)} s (this is the linearised bound there). A fast launch can need a smaller step.`)
    else if (check && values.model !== 'none') out.push(`RK4 tolerates a longer step than Euler, but no fixed step is safe: when Δt is long compared with τ = ${num(values.vt / 9.81)} s it can still diverge.`)
    return out
  }
}

// ---- Spring: Hooke, a nonlinear knob, and the harmonic (Taylor) model --------------------------------------------
const springPython = String.raw`
import math

def simulate(m=0.5, k=50.0, beta=2000.0, x0=0.1, dt=0.002, t_max=2.0, method='verlet'):
    # A mass on a spring whose restoring force is F(x) = -k x - beta x^3, started at rest at x0.
    # beta = 0 is Hooke's law: the first term of the Taylor series of any smooth restoring force.
    def force(x):
        return -k * x - beta * x * x * x

    def potential(x):
        return 0.5 * k * x * x + 0.25 * beta * x ** 4

    def step(x, v, kk, bb):
        def f(u):
            return (-kk * u - bb * u * u * u) / m
        if method == 'euler':
            return x + v * dt, v + f(x) * dt
        if method == 'verlet':
            a0 = f(x)
            x1 = x + v * dt + 0.5 * a0 * dt * dt
            return x1, v + 0.5 * (a0 + f(x1)) * dt
        k1x, k1v = v, f(x)
        k2x, k2v = v + 0.5 * dt * k1v, f(x + 0.5 * dt * k1x)
        k3x, k3v = v + 0.5 * dt * k2v, f(x + 0.5 * dt * k2x)
        k4x, k4v = v + dt * k3v, f(x + dt * k3x)
        return x + dt * (k1x + 2 * k2x + 2 * k3x + k4x) / 6.0, v + dt * (k1v + 2 * k2v + 2 * k3v + k4v) / 6.0

    w0 = math.sqrt(k / m)
    t0 = 2.0 * math.pi / w0
    amp = abs(x0)
    # Lindstedt first correction for the cubic term: omega = w0 (1 + 3 beta A^2 / (8 k)).
    w1 = w0 * (1.0 + 3.0 * beta * amp * amp / (8.0 * k))
    barrier = math.sqrt(k / -beta) if beta < 0 else None

    n = int(round(t_max / dt))
    ts, xs, vs, accs, forces, kes, pes, es = [0.0], [x0], [0.0], [force(x0) / m], [force(x0)], [0.0], [potential(x0)], [potential(x0)]
    harm, corr, err = [x0], [x0], [0.0]
    events = []
    x, v = x0, 0.0
    e0 = potential(x0)
    drift_max = 0.0
    crossings = []
    escaped = False
    for i in range(1, n + 1):
        x_new, v_new = step(x, v, k, beta)
        t = i * dt
        if barrier is not None and abs(x_new) > 5.0 * barrier:
            events.append({'kind': 'escape', 't': t, 'barrier': barrier})
            escaped = True
            break
        if not (abs(x_new) < 1e6):
            events.append({'kind': 'diverged', 't': t})
            break
        if x < 0.0 <= x_new:
            crossings.append(t - dt + dt * (-x) / (x_new - x))
        x, v = x_new, v_new
        ke = 0.5 * m * v * v
        pe = potential(x)
        ts.append(t)
        xs.append(x)
        vs.append(v)
        accs.append(force(x) / m)
        forces.append(force(x))
        kes.append(ke)
        pes.append(pe)
        es.append(ke + pe)
        harm.append(x0 * math.cos(w0 * t))
        corr.append(x0 * math.cos(w1 * t))
        err.append(x - harm[-1])
        if e0 != 0:
            drift_max = max(drift_max, abs((ke + pe - e0) / e0))
    for j in range(1, len(crossings)):
        events.append({'kind': 'period', 'n': j, 't': crossings[j], 'measured': crossings[j] - crossings[j - 1], 'harmonic': t0, 'corrected': 2.0 * math.pi / w1})
    # One step of the method on the straight-line (beta = 0) spring is a 2 x 2 matrix acting on (x, v).
    c1x, c1v = step(1.0, 0.0, k, 0.0)
    c2x, c2v = step(0.0, 1.0, k, 0.0)
    det = c1x * c2v - c2x * c1v
    tr = c1x + c2v
    radius = math.sqrt(det) if tr * tr < 4.0 * det else max(abs(0.5 * tr + math.sqrt(tr * tr / 4.0 - det)), abs(0.5 * tr - math.sqrt(tr * tr / 4.0 - det)))
    events.append({'kind': 'step_map', 'method': method, 'det': det, 'trace': tr, 'radius': radius, 'w_dt': w0 * dt})
    events.append({'kind': 'energy', 'start': e0, 'end': es[-1], 'drift_max': drift_max})
    events.append({'kind': 'model', 'w0': w0, 'period': t0, 'amplitude': amp})
    return {'t': ts, 'series': {'x': xs, 'v': vs, 'a': accs, 'F': forces, 'ke': kes, 'pe': pes, 'E': es, 'x_harmonic': harm, 'x_corrected': corr, 'x_error': err},
            'events': events}
`

const spring = {
  id: 'sim-spring', title: 'A spring beyond Hooke: where the harmonic model fails',
  chapter: 'physics-wave-motion', part: 'physics-spring-motion',
  python: springPython,
  quantities: ['position', 'velocity', 'acceleration', 'force', 'kinetic', 'potential', 'energy'],
  params: [
    range('x0', 'Starting displacement', ' m', 0.01, 0.25, 0.01, 0.1, 'The spring is released from rest here.'),
    range('beta', 'Cubic stiffness β', ' N/m³', -6000, 10000, 500, 2000, 'Zero is Hooke’s law. Positive stiffens the spring, negative softens it.'),
    pick('method', 'Step method', [['verlet', 'Velocity Verlet'], ['rk4', 'RK4'], ['euler', 'Euler']], 'verlet'),
    pick('dt', 'Time step', [[0.001, '1 ms'], [0.002, '2 ms'], [0.005, '5 ms'], [0.01, '10 ms'], [0.02, '20 ms'], [0.05, '50 ms']], 0.002)
  ],
  predict: 'Before you run it: with β = 0 the period does not depend on the starting displacement. With a stiffening spring, does a larger swing take longer or less time per cycle? Sketch x(t) for two amplitudes.',
  model: {
    title: 'The model: a Taylor series for the restoring force',
    lines: [
      'Any smooth restoring force has a Taylor series about equilibrium: $F(x) = F(0) + F′(0)x + ½F″(0)x² + …$. At equilibrium $F(0) = 0$, and Hooke’s law keeps one term, $F = −kx$.',
      'This spring keeps the next odd term: $F = −kx − βx³$, so $m ẍ = −kx − βx³$ and the potential energy is $U = ½kx² + ¼βx⁴$.',
      'The harmonic model has $ω₀ = √(k/m)$ and $x = x₀ cos ω₀t$, with a period that does not depend on the amplitude.',
      'A first correction (Lindstedt) for the cubic term is $ω ≈ ω₀(1 + 3βA²/(8k))$, valid for small $βA²/k$.',
      'One step of a method on the straight-line spring is a 2×2 matrix acting on $(x, v)$. Its determinant is the factor by which a step scales a patch of the $(x, v)$ plane. Euler has det = 1 + ω²Δt² > 1 (energy grows); Verlet has det = 1.'
    ]
  },
  breakIt: [
    { id: 'large-amplitude', label: 'Swing it far (x₀ = 0.2 m, β = 8000)', set: { x0: 0.2, beta: 8000, method: 'verlet', dt: 0.002 }, breaks: 'harmonic-period', baseline: { beta: 0 },
      why: 'The cubic term is now larger than the Hooke term at the turning points, so the spring is much stiffer than k says. The period falls from 0.63 s to about 0.26 s. The harmonic model is only the first term of a series.' },
    { id: 'escape', label: 'Soften it past the hilltop (β = −5000, x₀ = 0.15 m)', set: { x0: 0.15, beta: -5000, method: 'verlet', dt: 0.002 }, breaks: 'stays-bound', baseline: {},
      why: 'With negative β the potential ½kx² + ¼βx⁴ has a maximum at x = √(k/|β|) = 0.1 m. Starting beyond it, the mass rolls away and never returns. Harmonic oscillation needs a potential well.' },
    { id: 'euler-gains-energy', label: 'Euler with a 10 ms step', set: { x0: 0.1, beta: 0, method: 'euler', dt: 0.01 }, breaks: 'energy-conserved', baseline: { beta: 0, method: 'verlet' },
      why: 'The Euler step matrix has determinant 1 + ω²Δt² = 1.01. The phase-space ellipse grows by 1% per step, so over 200 steps the energy is multiplied by 1.01²⁰⁰ ≈ 7. Verlet’s determinant is exactly 1.' }
  ],
  plots: [
    { id: 'position', title: 'Position against time', x: 't', xLabel: 't (s)', yLabel: 'x (m)', curves: [
      { series: 'x', label: 'simulated x', q: 'position' },
      { series: 'x_harmonic', label: 'harmonic model', q: 'neutral', dash: 'dashed' },
      { series: 'x_corrected', label: 'with the cubic correction', q: 'force', dash: 'dotted' }] },
    { id: 'phase', title: 'Phase portrait: velocity against position', x: 'x', xLabel: 'x (m)', yLabel: 'v (m/s)', curves: [
      { series: 'v', x: 'x', label: 'path of (x, v)', q: 'velocity' }] },
    { id: 'energy', title: 'Energy against time', x: 't', xLabel: 't (s)', yLabel: 'energy (J)', curves: [
      { series: 'ke', label: 'kinetic', q: 'kinetic' }, { series: 'pe', label: 'potential', q: 'potential', dash: 'dashed' }, { series: 'E', label: 'total', q: 'energy', dash: 'dotted' }] }
  ],
  summarize(events, values) {
    const out = [], period = find(events, 'period'), escape = find(events, 'escape'), map = find(events, 'step_map'), energy = find(events, 'energy'), model = find(events, 'model')
    if (escape) out.push(`The mass escaped over the potential hilltop at x = ±${num(escape.barrier)} m (t = ${num(escape.t)} s). It never returns.`)
    else if (period) out.push(`Measured period ${num(period.measured, 4)} s. The harmonic model says ${num(period.harmonic, 4)} s. The cubic correction says ${num(period.corrected, 4)} s.`)
    else out.push('Less than one full cycle fits in this run.')
    if (model) out.push(`Natural frequency ω₀ = ${num(model.w0)} rad/s, so the harmonic period is ${num(model.period, 4)} s whatever the amplitude.`)
    if (map) out.push(`One ${values.method} step multiplies phase-space area by det = ${num(map.det, 6)}. The size of the largest eigenvalue is ${num(map.radius, 6)}.`)
    if (energy) out.push(`Energy went from ${num(energy.start)} J to ${num(energy.end)} J. The largest relative drift was ${num(energy.drift_max * 100)}%.`)
    return out
  }
}

// ---- Orbit: Euler, RK4 and velocity Verlet against the exact Kepler orbit ---------------------------------------
const orbitPython = String.raw`
import math

def simulate(speed=0.8, orbits=3.0, steps=100):
    # A planet around a fixed sun, in units of AU and years, so that GM = 4 pi^2 and a circular orbit at 1 AU takes 1 year.
    # It starts at 1 AU on the x-axis moving in +y with speed times the circular speed.
    mu = 4.0 * math.pi * math.pi
    vc = math.sqrt(mu)
    f2 = speed * speed
    e = abs(f2 - 1.0)
    a = 1.0 / (1.0 + e) if speed < 1.0 else 1.0 / (1.0 - e)
    b = a * math.sqrt(1.0 - e * e)
    period = a ** 1.5
    start_at_aphelion = speed < 1.0

    def exact(t):
        # Kepler's equation M = E - e sin E, solved by Newton's method; then a point on the ellipse.
        mean = (math.pi if start_at_aphelion else 0.0) + 2.0 * math.pi * t / period
        mean = math.fmod(mean, 2.0 * math.pi)
        big = mean if e < 0.8 else math.pi
        for _ in range(60):
            delta = (big - e * math.sin(big) - mean) / (1.0 - e * math.cos(big))
            big -= delta
            if abs(delta) < 1e-15:
                break
        px, py = a * (math.cos(big) - e), b * math.sin(big)
        return (-px, -py) if start_at_aphelion else (px, py)

    def accel(x, y):
        r2 = x * x + y * y
        r3 = r2 * math.sqrt(r2)
        return -mu * x / r3, -mu * y / r3

    def euler(s, dt):
        x, y, vx, vy = s
        ax, ay = accel(x, y)
        return (x + vx * dt, y + vy * dt, vx + ax * dt, vy + ay * dt)

    def verlet(s, dt):
        x, y, vx, vy = s
        ax, ay = accel(x, y)
        x1, y1 = x + vx * dt + 0.5 * ax * dt * dt, y + vy * dt + 0.5 * ay * dt * dt
        bx, by = accel(x1, y1)
        return (x1, y1, vx + 0.5 * (ax + bx) * dt, vy + 0.5 * (ay + by) * dt)

    def rk4(s, dt):
        def deriv(u):
            ax, ay = accel(u[0], u[1])
            return (u[2], u[3], ax, ay)
        k1 = deriv(s)
        k2 = deriv(tuple(s[i] + 0.5 * dt * k1[i] for i in range(4)))
        k3 = deriv(tuple(s[i] + 0.5 * dt * k2[i] for i in range(4)))
        k4 = deriv(tuple(s[i] + dt * k3[i] for i in range(4)))
        return tuple(s[i] + dt * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6.0 for i in range(4))

    methods = {'euler': euler, 'rk4': rk4, 'verlet': verlet}
    start = (1.0, 0.0, 0.0, speed * vc)

    def energy(s):
        return 0.5 * (s[2] * s[2] + s[3] * s[3]) - mu / math.sqrt(s[0] * s[0] + s[1] * s[1])

    def momentum(s):
        return s[0] * s[3] - s[1] * s[2]

    e0, l0 = energy(start), momentum(start)
    total = int(round(orbits * steps))
    dt = period / steps
    ts = [i * dt for i in range(total + 1)]
    xe, ye = [], []
    for t in ts:
        px, py = exact(t)
        xe.append(px)
        ye.append(py)
    series = {'x_exact': xe, 'y_exact': ye}
    events = [{'kind': 'orbit', 'a': a, 'e': e, 'period': period, 'perihelion': a * (1.0 - e), 'aphelion': a * (1.0 + e), 'energy': e0, 'momentum': l0, 'dt': dt}]
    for name in ('euler', 'rk4', 'verlet'):
        step = methods[name]
        s = start
        xs, ys, de, dl, er = [s[0]], [s[1]], [0.0], [0.0], [0.0]
        de_max, dl_max, r_end = 0.0, 0.0, 1.0
        for i in range(1, total + 1):
            s = step(s, dt)
            if not (abs(s[0]) < 1e100 and abs(s[1]) < 1e100):
                s = (1e100, 1e100, 0.0, 0.0)
            xs.append(s[0])
            ys.append(s[1])
            de.append((energy(s) - e0) / abs(e0))
            dl.append((momentum(s) - l0) / abs(l0))
            er.append(math.hypot(s[0] - xe[i], s[1] - ye[i]))
            de_max = max(de_max, abs(de[-1]))
            dl_max = max(dl_max, abs(dl[-1]))
        series['x_' + name], series['y_' + name], series['dE_' + name], series['dL_' + name], series['err_' + name] = xs, ys, de, dl, er
        events.append({'kind': 'drift', 'method': name, 'dE_end': de[-1], 'dE_max': de_max, 'dL_max': dl_max, 'err_end': er[-1], 'r_end': math.hypot(xs[-1], ys[-1])})
    # How the error scales with the step: measure it a quarter of an orbit in, halve dt, and watch it shrink by 2^p.
    counts = [50, 100, 200, 400]
    t_check = period / 4.0
    for name in ('euler', 'rk4', 'verlet'):
        step = methods[name]
        errors = []
        for count in counts:
            h = t_check / count
            s = start
            for _ in range(count):
                s = step(s, h)
            px, py = exact(t_check)
            errors.append(math.hypot(s[0] - px, s[1] - py))
        logs = [(math.log(t_check / count), math.log(max(err, 1e-300))) for count, err in zip(counts, errors)]
        mx = sum(p for p, q in logs) / len(logs)
        my = sum(q for p, q in logs) / len(logs)
        slope = sum((p - mx) * (q - my) for p, q in logs) / sum((p - mx) ** 2 for p, q in logs)
        events.append({'kind': 'order', 'method': name, 'order': slope, 'counts': counts, 'errors': errors, 't_check': t_check})
    return {'t': ts, 'series': series, 'events': events}
`

const orbit = {
  id: 'sim-orbit', title: 'An orbit three ways: why Euler spirals outward',
  chapter: 'physics-forces', part: 'physics-circular',
  python: orbitPython,
  quantities: ['position', 'velocity', 'kinetic', 'potential', 'energy', 'momentum'],
  params: [
    range('speed', 'Launch speed, in circular speeds', '×', 0.5, 1.35, 0.05, 0.8, '1 is a circle at 1 AU. Above 1.41 the planet escapes.'),
    range('orbits', 'Orbits to run', '', 1, 6, 1, 3),
    pick('steps', 'Steps per orbit', [[20, '20'], [25, '25'], [30, '30'], [50, '50'], [100, '100'], [200, '200'], [400, '400']], 100,
      'Each method takes the same step Δt = T/steps.')
  ],
  predict: 'Before you run it: which of the three methods will keep the planet on a closed orbit, and which will not? Think about what each does to the energy at every step.',
  model: {
    title: 'The model: an inverse-square force and three ways to step it',
    lines: [
      'Newton’s law of gravity: $r̈ = −GM r/|r|³$. Units are AU and years, so $GM = 4π²$ and a circular orbit at 1 AU has speed $2π$ AU/yr and period 1 yr.',
      'Two quantities are conserved: energy per unit mass $ε = ½|v|² − GM/|r|$, and angular momentum $L = x v_y − y v_x$ (a determinant), because the force is central. $L$ constant is Kepler’s equal-areas law.',
      'Euler: $x → x + vΔt$, $v → v + aΔt$. RK4 combines four slopes. Velocity Verlet moves with $a$ at both ends of the step: $v → v + ½(a₀ + a₁)Δt$.',
      'The exact orbit comes from Kepler’s equation $M = E − e sin E$, solved by Newton’s method. It is the reference for the error curves.',
      'A method of order $p$ has global error $∝ Δt^p$: halve the step and the error shrinks by $2^p$. The last chart fits the slope of log(error) against log(Δt).'
    ]
  },
  breakIt: [
    { id: 'coarse-eccentric', label: 'Elongated orbit, 30 steps', set: { speed: 0.5, orbits: 3, steps: 30 }, breaks: 'rk4-conserves-energy', baseline: {},
      why: 'Near the sun the planet moves fast and the force changes quickly, but a fixed step does not shorten. RK4 is fourth order only when the step resolves the motion. Here it gains energy and flies away. Verlet survives better because it conserves a nearby energy.' },
    { id: 'late-planet', label: 'Circular orbit, 30 steps, six orbits', set: { speed: 1.0, orbits: 6, steps: 30 }, breaks: 'verlet-tracks-planet', baseline: {},
      why: 'Velocity Verlet keeps the radius exactly right here, but it moves around the circle slightly too slowly, and the lag adds up with every orbit. After six orbits the Verlet planet is about half an AU behind the real one while still on the circle. Staying on the orbit and being in the right place on it are different properties.' }
  ],
  plots: [
    { id: 'path', title: 'The orbit three ways', x: 'x', xLabel: 'x (AU)', yLabel: 'y (AU)', equal: true, curves: [
      { series: 'y_exact', x: 'x_exact', label: 'exact', q: 'neutral', dash: 'dashed' },
      { series: 'y_euler', x: 'x_euler', label: 'Euler', q: 'force' },
      { series: 'y_rk4', x: 'x_rk4', label: 'RK4', q: 'energy', dash: 'dotted' },
      { series: 'y_verlet', x: 'x_verlet', label: 'Verlet', q: 'position', dash: 'dashdot' }] },
    { id: 'drift', title: 'Energy and angular-momentum drift', x: 't', xLabel: 't (yr)', yLabel: 'log₁₀ |relative energy error|', log: true, curves: [
      { series: 'dE_euler', label: 'Euler', q: 'force' }, { series: 'dE_rk4', label: 'RK4', q: 'energy', dash: 'dotted' }, { series: 'dE_verlet', label: 'Verlet', q: 'position', dash: 'dashed' }] },
    { id: 'order', title: 'Error against step size', kind: 'order', xLabel: 'log₁₀ Δt', yLabel: 'log₁₀ error', curves: [
      { method: 'euler', label: 'Euler', q: 'force' }, { method: 'verlet', label: 'Verlet', q: 'position', dash: 'dashed' }, { method: 'rk4', label: 'RK4', q: 'energy', dash: 'dotted' }] }
  ],
  summarize(events) {
    const out = [], info = find(events, 'orbit'), drifts = all(events, 'drift'), orders = all(events, 'order')
    if (info) out.push(`The exact orbit has semi-major axis ${num(info.a)} AU, eccentricity ${num(info.e)} and period ${num(info.period)} yr. Closest to the sun: ${num(info.perihelion)} AU. Farthest: ${num(info.aphelion)} AU.`)
    for (const d of drifts) out.push(`${methodName[d.method]}: largest energy error ${num(d.dE_max * 100)}%, largest angular-momentum error ${num(d.dL_max * 100)}%, final distance from the exact planet ${num(d.err_end)} AU.`)
    if (orders.length) out.push('Measured order (slope of log error against log step): ' + orders.map(o => `${methodName[o.method]} ${num(o.order, 2)}`).join(', ') + '.')
    return out
  }
}

// ---- Collision: restitution, momentum and energy ledgers, and the mass-weighted reflection -----------------------
const collisionPython = String.raw`
import math

def simulate(m1=1.0, m2=2.0, v1=3.0, v2=-1.0, e=1.0, offset=0.0, radius=0.25, gap=2.0, t_after=1.0):
    # Two smooth discs on a frictionless table. Disc 1 starts at (-gap, 0) and disc 2 at (0, offset * 2 * radius),
    # both moving along x. At contact only the velocity components along the line of centres change:
    # the relative speed along it is multiplied by -e, and the total momentum is kept.
    big = 2.0 * radius
    r1 = [-gap, 0.0]
    r2 = [0.0, offset * big]
    u1 = [v1, 0.0]
    u2 = [v2, 0.0]
    total_mass = m1 + m2
    mu = m1 * m2 / total_mass
    dx, dy = r2[0] - r1[0], r2[1] - r1[1]
    dvx, dvy = u2[0] - u1[0], u2[1] - u1[1]
    qa = dvx * dvx + dvy * dvy
    qb = 2.0 * (dx * dvx + dy * dvy)
    qc = dx * dx + dy * dy - big * big
    t_hit = None
    if qa > 1e-12:
        disc = qb * qb - 4.0 * qa * qc
        if disc >= 0.0 and qb < 0.0:
            t_hit = (-qb - math.sqrt(disc)) / (2.0 * qa)
            if t_hit > 25.0:
                t_hit = None
    events = []
    if t_hit is None or t_hit < 0.0:
        t_end = 4.0
        t_hit = None
        events.append({'kind': 'miss'})
    else:
        t_end = min(t_hit + t_after, 30.0)

    def energy(a, b):
        return 0.5 * m1 * (a[0] * a[0] + a[1] * a[1]) + 0.5 * m2 * (b[0] * b[0] + b[1] * b[1])

    ke0 = energy(u1, u2)
    w1, w2 = list(u1), list(u2)
    if t_hit is not None:
        cx, cy = (dx + dvx * t_hit) / big, (dy + dvy * t_hit) / big
        closing = (u1[0] - u2[0]) * cx + (u1[1] - u2[1]) * cy
        impulse = (1.0 + e) * mu * closing
        w1 = [u1[0] - impulse / m1 * cx, u1[1] - impulse / m1 * cy]
        w2 = [u2[0] + impulse / m2 * cx, u2[1] + impulse / m2 * cy]
        ke1 = energy(w1, w2)
        # The same collision in mass-weighted velocities (sqrt(m) v): everything is kept except the part
        # along the unit vector n, which is multiplied by -e. S = I - (1 + e) n n^T has eigenvalues 1, 1, 1, -e.
        n = [math.sqrt(m2 / total_mass) * cx, math.sqrt(m2 / total_mass) * cy, -math.sqrt(m1 / total_mass) * cx, -math.sqrt(m1 / total_mass) * cy]
        before = [math.sqrt(m1) * u1[0], math.sqrt(m1) * u1[1], math.sqrt(m2) * u2[0], math.sqrt(m2) * u2[1]]
        after = [math.sqrt(m1) * w1[0], math.sqrt(m1) * w1[1], math.sqrt(m2) * w2[0], math.sqrt(m2) * w2[1]]
        n_before = sum(n[i] * before[i] for i in range(4))
        n_after = sum(n[i] * after[i] for i in range(4))
        s_matrix = [[(1.0 if i == j else 0.0) - (1.0 + e) * n[i] * n[j] for j in range(4)] for i in range(4)]
        events.append({'kind': 'contact', 't': t_hit, 'x': r1[0] + u1[0] * t_hit + radius * cx, 'y': r1[1] + u1[1] * t_hit + radius * cy,
                       'normal': [cx, cy], 'closing': closing, 'separation': (w2[0] - w1[0]) * cx + (w2[1] - w1[1]) * cy,
                       'impulse': impulse, 'v1_before': u1, 'v2_before': u2, 'v1_after': w1, 'v2_after': w2})
        events.append({'kind': 'eigen', 'n': n, 'n_before': n_before, 'n_after': n_after, 'eigenvalues': [1.0, 1.0, 1.0, -e], 'det': -e, 'S': s_matrix})
        events.append({'kind': 'budget', 'px_before': m1 * u1[0] + m2 * u2[0], 'px_after': m1 * w1[0] + m2 * w2[0],
                       'py_before': m1 * u1[1] + m2 * u2[1], 'py_after': m1 * w1[1] + m2 * w2[1],
                       'ke_before': ke0, 'ke_after': ke1, 'ke_lost': ke0 - ke1, 'predicted_lost': 0.5 * (1.0 - e * e) * mu * closing * closing})
    count = 100
    ts = [t_end * i / count for i in range(count + 1)]
    if t_hit is not None:
        ts = sorted(ts + [t_hit, t_hit])
    series = {'x1': [], 'y1': [], 'x2': [], 'y2': [], 'v1x': [], 'v1y': [], 'v2x': [], 'v2y': [], 'px': [], 'py': [], 'ke': [], 'thermal': []}
    seen_before = False
    for t in ts:
        after_hit = t_hit is not None and (t > t_hit or (t == t_hit and seen_before))
        if t_hit is not None and t == t_hit:
            seen_before = True
        a, b = (w1, w2) if after_hit else (u1, u2)
        if after_hit:
            p1 = [r1[0] + u1[0] * t_hit + w1[0] * (t - t_hit), r1[1] + u1[1] * t_hit + w1[1] * (t - t_hit)]
            p2 = [r2[0] + u2[0] * t_hit + w2[0] * (t - t_hit), r2[1] + u2[1] * t_hit + w2[1] * (t - t_hit)]
        else:
            p1 = [r1[0] + u1[0] * t, r1[1] + u1[1] * t]
            p2 = [r2[0] + u2[0] * t, r2[1] + u2[1] * t]
        series['x1'].append(p1[0])
        series['y1'].append(p1[1])
        series['x2'].append(p2[0])
        series['y2'].append(p2[1])
        series['v1x'].append(a[0])
        series['v1y'].append(a[1])
        series['v2x'].append(b[0])
        series['v2y'].append(b[1])
        series['px'].append(m1 * a[0] + m2 * b[0])
        series['py'].append(m1 * a[1] + m2 * b[1])
        ke = energy(a, b)
        series['ke'].append(ke)
        series['thermal'].append(ke0 - ke)
    return {'t': ts, 'series': series, 'events': events}
`

const collision = {
  id: 'sim-collision', title: 'A collision with restitution, as a reflection in mass-weighted space',
  chapter: 'physics-conservation', part: 'physics-impulse',
  python: collisionPython,
  quantities: ['position', 'velocity', 'momentum', 'kinetic', 'thermal', 'energy'],
  params: [
    range('m1', 'Mass of disc 1', ' kg', 0.2, 5, 0.1, 1),
    range('m2', 'Mass of disc 2', ' kg', 0.2, 5, 0.1, 2),
    range('v1', 'Velocity of disc 1', ' m/s', -6, 6, 0.5, 3),
    range('v2', 'Velocity of disc 2', ' m/s', -6, 6, 0.5, -1),
    range('e', 'Restitution e', '', 0, 1, 0.05, 1, '1 bounces perfectly, 0 sticks along the line of centres.'),
    range('offset', 'Offset of disc 2 (fraction of the contact distance)', '', 0, 0.9, 0.05, 0, '0 is head-on in one dimension. Larger is a glancing blow.')
  ],
  predict: 'Before you run it: for e = 1 and unequal masses, predict the two velocities after the collision from momentum and energy alone. Which quantities does a bounce with e < 1 still conserve?',
  model: {
    title: 'The model: impulse along the line of centres',
    lines: [
      'Smooth discs push only along the unit vector $c$ from disc 1 to disc 2, so the velocity components perpendicular to $c$ do not change.',
      'Along $c$, define the closing speed $u = (v₁ − v₂)·c$. Restitution says the separation speed afterwards is $e u$, and momentum fixes the rest: the impulse is $J = (1 + e)μu$ with $μ = m₁m₂/(m₁ + m₂)$.',
      'Mass-weight the velocities: $w = (√m₁ v₁, √m₂ v₂)$ in $ℝ⁴$. Then $½|w|²$ is the kinetic energy and the collision is $w′ = S w$ with $S = I − (1 + e) n nᵀ$, where $n = (√m₂ c, −√m₁ c)/√M$.',
      '$S$ is symmetric with eigenvalues $1, 1, 1, −e$: it keeps the three directions that carry the centre-of-mass motion and the sliding, and multiplies the one direction $n$ by $−e$. For $e = 1$ it is an orthogonal reflection, so the energy is unchanged.',
      'The energy lost is $½(1 − e²)μu²$. It is the energy of the component along $n$ that the factor $−e$ shrinks.'
    ]
  },
  breakIt: [
    { id: 'lossy', label: 'e = 0.4', set: { e: 0.4 }, breaks: 'ke-conserved', baseline: { e: 1 },
      why: 'Momentum is still conserved, because it lives in the directions that S leaves alone. Kinetic energy is not: the component along n is multiplied by −0.4, which keeps only 16% of its energy. The rest becomes thermal energy.' },
    { id: 'sticky', label: 'e = 0, they stick along the normal', set: { e: 0 }, breaks: 'bounce-apart', baseline: { e: 1 },
      why: 'With e = 0 the factor on n is 0: the relative speed along the line of centres vanishes and the discs move together. This loses the most energy that momentum conservation allows.' },
    { id: 'glancing', label: 'A glancing blow (offset 0.8)', set: { offset: 0.8, e: 1 }, breaks: 'one-dimensional', baseline: { e: 1 },
      why: 'The line of centres is no longer the x axis, so the discs leave at angles. The one-dimensional velocity formulas give the wrong answer. The same matrix S still works, with n pointing along the new line of centres.' }
  ],
  plots: [
    { id: 'paths', title: 'Where the discs go', x: 'x', xLabel: 'x (m)', yLabel: 'y (m)', equal: true, curves: [
      { series: 'y1', x: 'x1', label: 'disc 1', q: 'position' }, { series: 'y2', x: 'x2', label: 'disc 2', q: 'force', dash: 'dashed' }] },
    { id: 'velocity', title: 'Velocity components', x: 't', xLabel: 't (s)', yLabel: 'v (m/s)', curves: [
      { series: 'v1x', label: 'disc 1, x', q: 'velocity' }, { series: 'v2x', label: 'disc 2, x', q: 'force', dash: 'dashed' },
      { series: 'v1y', label: 'disc 1, y', q: 'position', dash: 'dotted' }, { series: 'v2y', label: 'disc 2, y', q: 'momentum', dash: 'dashdot' }] },
    { id: 'ledger', title: 'The ledgers: momentum and energy', x: 't', xLabel: 't (s)', yLabel: 'p (kg·m/s), energy (J)', curves: [
      { series: 'px', label: 'total momentum, x', q: 'momentum' }, { series: 'ke', label: 'kinetic energy', q: 'kinetic', dash: 'dashed' },
      { series: 'thermal', label: 'energy gone to heat', q: 'thermal', dash: 'dotted' }] }
  ],
  summarize(events) {
    const out = [], contact = find(events, 'contact'), budget = find(events, 'budget'), eigen = find(events, 'eigen')
    if (find(events, 'miss')) return ['The discs do not touch: they miss or are moving apart.']
    if (contact) out.push(`They touch at t = ${num(contact.t)} s. Closing speed along the line of centres ${num(contact.closing)} m/s, separation speed afterwards ${num(contact.separation)} m/s.`)
    if (contact) out.push(`Disc 1 leaves at (${num(contact.v1_after[0])}, ${num(contact.v1_after[1])}) m/s and disc 2 at (${num(contact.v2_after[0])}, ${num(contact.v2_after[1])}) m/s.`)
    if (budget) out.push(`Momentum before (${num(budget.px_before)}, ${num(budget.py_before)}) and after (${num(budget.px_after)}, ${num(budget.py_after)}) kg·m/s. Kinetic energy ${num(budget.ke_before)} J before, ${num(budget.ke_after)} J after, so ${num(budget.ke_lost)} J is lost. The formula ½(1 − e²)μu² gives ${num(budget.predicted_lost)} J.`)
    if (eigen) out.push(`In mass-weighted space the component along n goes from ${num(eigen.n_before)} to ${num(eigen.n_after)}: multiplied by −e. The matrix S has eigenvalues 1, 1, 1, ${num(eigen.eigenvalues[3])} and determinant ${num(eigen.det)}.`)
    return out
  }
}

export const physicsSims = [drag, spring, orbit, collision]
export const physicsSimsByPart = Object.fromEntries(physicsSims.map(sim => [sim.part, sim]))
export const simQuantities = ['position', 'velocity', 'acceleration', 'force', 'momentum', 'kinetic', 'potential', 'thermal', 'energy', 'charge', 'current', 'voltage', 'efield', 'bfield', 'displacement', 'time']

// ---- Running a model -------------------------------------------------------------------------------------------
// A setting is clamped to its range, or must be one of its options, so a value from the page cannot change the program.
export function cleanSimParams(sim, values = {}) {
  const out = {}
  for (const param of sim.params) {
    const given = values[param.key] ?? param.value
    if (param.kind === 'select') out[param.key] = (param.options.find(([value]) => String(value) === String(given)) ?? param.options.find(([value]) => String(value) === String(param.value)))[0]
    else {
      const number = Number(given)
      out[param.key] = Number.isFinite(number) ? Math.min(param.max, Math.max(param.min, number)) : param.value
    }
  }
  return out
}

const SAFE_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/

// The Python that runs the model and prints one line: __SIM__ followed by JSON. `emit` names the series to keep.
// The runner prints at most 8000 characters, so the series are thinned to `points` samples, and again if the line is too long.
export function simProgram(sim, values = {}, { emit = [], points = 120, code = sim.python } = {}) {
  const names = [...new Set(emit)].filter(name => SAFE_NAME.test(name))
  return `${code}\n\n_PARAMS = ${JSON.stringify(cleanSimParams(sim, values))}\n_EMIT = ${JSON.stringify(names)}\n_RES = simulate(**_PARAMS)\n` + String.raw`def _num(v):
    if isinstance(v, bool):
        return 'true' if v else 'false'
    if isinstance(v, (int, float)):
        if v != v or v in (float('inf'), float('-inf')):
            return 'null'
        return '%.5g' % v
    return 'null'

def _js(v):
    if isinstance(v, dict):
        return '{' + ','.join('"' + str(k) + '":' + _js(x) for k, x in v.items()) + '}'
    if isinstance(v, (list, tuple)):
        return '[' + ','.join(_js(x) for x in v) + ']'
    if isinstance(v, str):
        return '"' + v.replace(chr(92), chr(92) * 2).replace(chr(34), chr(92) + chr(34)) + '"'
    return _num(v)

def _build(count):
    n = len(_RES['t'])
    rows = sorted(set(int(round(i * (n - 1) / (count - 1))) for i in range(count))) if n > count else list(range(n))
    if n > count and n > 1:
        # Keep both sides of a jump: two samples far closer in time than the usual spacing mark an instant change.
        mean_gap = (_RES['t'][-1] - _RES['t'][0]) / (n - 1)
        close = [i for i in range(1, n) if _RES['t'][i] - _RES['t'][i - 1] < 0.05 * mean_gap]
        rows = sorted(set(rows) | set(close) | set(i - 1 for i in close))
    body = {'t': [_RES['t'][i] for i in rows], 'series': {k: [_RES['series'][k][i] for i in rows] for k in _EMIT if k in _RES['series']}, 'events': _RES['events']}
    return _js(body)

_COUNT = ${Math.max(12, Math.min(400, Math.round(points)))}
_TEXT = _build(_COUNT)
while len(_TEXT) > 7400 and _COUNT > 12:
    _COUNT = max(12, int(_COUNT * 6800 / len(_TEXT)))
    _TEXT = _build(_COUNT)
print('__SIM__' + _TEXT)
`
}

export function readSimOutput(output) {
  const line = String(output ?? '').split('\n').reverse().find(row => row.startsWith('__SIM__'))
  if (!line) return null
  try {
    const data = JSON.parse(line.slice(7))
    return data && Array.isArray(data.t) && data.series && Array.isArray(data.events) ? data : null
  } catch { return null }
}

// The series a plot needs. An order plot reads only the events.
export const plotSeries = plot => plot.kind === 'order' ? [] : [...new Set(plot.curves.flatMap(curve => [curve.series, curve.x ?? plot.x]).filter(name => name !== 't'))]

// Plots are grouped into as few runs as the output limit allows (about nine series per run).
export function planSimRuns(sim, limit = 9) {
  const runs = []
  for (const plot of sim.plots) {
    const need = plotSeries(plot)
    const run = runs.find(item => new Set([...item.emit, ...need]).size <= limit)
    if (run) { run.emit = [...new Set([...run.emit, ...need])]; run.plots.push(plot.id) }
    else runs.push({ emit: need, plots: [plot.id] })
  }
  return runs
}
