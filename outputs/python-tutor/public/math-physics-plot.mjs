import { label, line, number, path } from './figure-kit.mjs'

// Shared continuous plot scales. The frame does not depend on the prediction.
export function axes(vertical, horizontal, ticks, end) {
  const low = ticks[0], high = ticks.at(-1)
  const x = t => 42 + 254*t/end
  const y = v => 174 - 142*(v-low)/(high-low)
  let frame = label(42, 17, vertical, 'start') + label(169, 217, horizontal)
  for (const v of ticks) frame += label(33, y(v)+4, number(v), 'end') + line(42, y(v), 296, y(v), 'study-grid')
  frame += line(42, 32, 42, 174, 'study-axis') + line(42, 174, 296, 174, 'study-axis')
  for (const t of [0, end/2, end]) frame += label(x(t), 194, number(t))
  const curve = (f, style = 'study-curve') => path(Array.from({ length: 101 }, (_, i) =>
    [x(i*end/100), y(f(i*end/100))]), style)
  return { x, y, frame, curve }
}
