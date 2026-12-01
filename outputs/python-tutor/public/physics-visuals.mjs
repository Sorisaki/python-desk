// Local models used by the Physics figures. Positions and times retain their
// authored physical units. The shared reader handles projection to the screen.
export function intervalSlopes(samples, multiplier = 1) {
  return samples.slice(1).map(([end, last], index) => {
    const [start, first] = samples[index]
    const change = last - first
    return { start, end, change, rate: change === 0 ? 0 : multiplier * change / (end - start) }
  })
}

export function slopeGraph(intervals, labels, y) {
  const { caption, description, xLabel, yLabel, quantity } = labels
  return { caption, description, xLabel, yLabel, y, referenceY: 0,
    x: [intervals[0].start, ...intervals.map(interval => interval.end)],
    curves: intervals.map(({ start, end, rate }) => ({ label: quantity, points: [[start, rate], [end, rate]] })),
    separateSegments: true
  }
}

export const pulse = { start: 4, speed: 2, halfWidth: 1, height: 2, sensor: 6 }

export function pulseState(time) {
  const { start, speed, halfWidth, height, sensor } = pulse
  const crest = start + speed * time
  const displacement = height * Math.max(0, 1 - Math.abs(sensor - crest) / halfWidth)
  return { time, crest, sensor, displacement,
    snapshot: [[0, 0], [crest - halfWidth, 0], [crest, height], [crest + halfWidth, 0], [12, 0]] }
}

export function pulseViews(time) {
  const { crest, sensor, displacement, snapshot } = pulseState(time)
  const arrival = (sensor - pulse.start) / pulse.speed
  const halfDuration = pulse.halfWidth / pulse.speed
  return {
    graph: {
      caption: 'Same instant, across the string',
      description: 'At ' + time + ' s the crest is at ' + crest + ' m. The marker stays at ' + sensor + ' m and reads ' + displacement + ' cm.',
      xLabel: 'Position (m)', yLabel: 'Displacement (cm)', x: [0, 2, 4, 6, 8, 10, 12], y: [0, 1, 2], referenceY: 0,
      curves: [{ label: 'Pulse snapshot', points: snapshot }],
      guides: [{ x: sensor, label: 'Marker' }], dots: [[sensor, displacement]]
    },
    secondaryGraph: {
      caption: 'Same marker, over time',
      description: 'The marker peaks at ' + arrival + ' s. The selected reading at ' + time + ' s is ' + displacement + ' cm.',
      xLabel: 'Time (s)', yLabel: 'Displacement (cm)', x: [0, 0.5, 1, 1.5, 2], y: [0, 1, 2], referenceY: 0,
      curves: [{ label: 'Fixed marker record', points: [[0, 0], [arrival - halfDuration, 0], [arrival, pulse.height], [arrival + halfDuration, 0], [2, 0]] }],
      guides: [{ x: time, label: 'Now' }], dots: [[time, displacement]]
    }
  }
}

export function standingNodes(modes, length) {
  return Array.from({ length: modes + 1 }, (_, i) => [i * length / modes, 0])
}

export const circuit = { source: 12, series: 2, left: 6, right: 3 }
// The switch is in series with the right resistor. Its lower terminal remains at B.
export function parallelState(closed) {
  const { source, series, left, right } = circuit
  const conductance = 1 / left + (closed ? 1 / right : 0)
  const between = source / (1 + series * conductance)
  const currents = [between / left, closed ? between / right : 0]
  return {
    closed, between, currents, total: currents[0] + currents[1],
    connections: [['source+', 'A', series], ['A', 'B', left], [closed ? 'A' : 'open terminal', 'B', right]]
  }
}

export function latchState(carts) {
  const momentum = carts.reduce((total, [mass, velocity]) => total + mass * velocity, 0)
  const mass = carts.reduce((total, [value]) => total + value, 0)
  return { mass, momentum, velocity: momentum / mass,
    beforeEnergy: carts.reduce((total, [m, v]) => total + m * v ** 2 / 2, 0),
    afterEnergy: momentum ** 2 / (2 * mass) }
}

export function electricProbe(sources, testMicrocoulombs) {
  const contributions = sources.map(([x, y, chargeMicrocoulombs]) => {
    const distance = Math.hypot(x, y)
    return [x, y].map(component => -9000 * chargeMicrocoulombs * component / distance ** 3 || 0)
  })
  const field = [0, 1].map(axis => contributions.reduce((sum, term) => sum + term[axis], 0))
  return { contributions, field, force: field.map(value => value * testMicrocoulombs / 1000) }
}

export const intoPageForce = chargeSign => [0, chargeSign]

