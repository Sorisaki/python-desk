// C figures. The memory row shows an array as addressed cells, so indexing, pointer arithmetic and the
// one-past-the-end rule read as distances in bytes. Addresses are illustrative: the array is drawn at
// 0x1000, because real addresses change between platforms and runs while the distances do not.
import { arrow, label, svg } from './figure-kit.mjs'

export const memoryTypes = [
  { name: 'int', size: 4, values: ['12', '7', '9', '15'] },
  { name: 'char', size: 1, values: ['\'d\'', '\'e\'', '\'s\'', '\'k\''] },
  { name: 'double', size: 8, values: ['0.5', '1.25', '2.0', '3.75'] }
]
export const memoryBase = 0x1000
export const memoryLength = 4
const hex = address => '0x' + address.toString(16).padStart(4, '0')

// Where data + i points for an array of four elements of the chosen type.
export function memoryTrace(type, i) {
  const { name, size, values } = memoryTypes[type]
  const bytes = i * size, address = memoryBase + bytes
  const status = i >= 0 && i < memoryLength ? 'element' : i === memoryLength ? 'end' : 'outside'
  return { name, size, bytes, address, hex: hex(address), status, value: status === 'element' ? values[i] : null }
}

const pointerName = i => i < 0 ? 'data − ' + -i : 'data + ' + i

function memoryFigure(s) {
  const t = memoryTrace(s.type, s.i), { values } = memoryTypes[s.type]
  const x = k => 22 + (k + 1) * 44, top = 50
  const slot = (k, cls, dashed, text, name) => '<rect class="' + cls + '" x="' + x(k) + '" y="' + top + '" width="40" height="34" rx="3"' + (dashed ? ' stroke-dasharray="4 3"' : '') + '/>' +
    label(x(k) + 20, top + 22, text) + label(x(k) + 20, top + 52, name, 'middle', 'study-tick') +
    label(x(k) + 20, top + 68, (k < 0 ? '−' : '+') + Math.abs(k * t.size), 'middle', 'study-tick')
  let body = ''
  for (let k = 0; k < memoryLength; k++) body += slot(k, k === s.i ? 'study-below study-probe' : 'study-open', false, values[k], 'data[' + k + ']')
  // The end and outside slots stay dashed even when marked: the arrow says where data + i is.
  body += slot(memoryLength, 'study-open', true, '', 'end')
  if (t.status === 'outside') body += slot(s.i, 'study-open', true, '?', 'outside')
  const cx = x(s.i) + 20
  body += label(Math.min(Math.max(cx, 40), 330), 14, pointerName(s.i), 'middle') + arrow([cx, 20], [cx, top - 3], 'study-rule')
  const offset = s.i + ' × ' + t.size + ' = ' + t.bytes + ' bytes'
  const where = pointerName(s.i) + ' is ' + (s.i < 0 ? -s.i + ' × ' + t.size + ' = ' + -t.bytes + ' bytes before' : offset + ' past') + ' data, at address ' + t.hex + '. '
  const result = where + (t.status === 'element' ? '*(' + pointerName(s.i) + ') is data[' + s.i + '] = ' + t.value + '.'
    : t.status === 'end' ? 'It is one past the end. C lets you compute it and compare with it, as a loop’s end does, but not follow it: there is no element there.'
      : 'It is outside the array and is not the one-past-the-end position, so C gives even computing it no meaning. The address is shown only to make the arithmetic visible.')
  return { plot: svg(352, 140, 'Four ' + t.name + ' elements of ' + t.size + (t.size === 1 ? ' byte' : ' bytes') + ' each, with ' + pointerName(s.i) + ' marked', body), result,
    detail: '<p class="small">Each ' + t.name + ' occupies sizeof(' + t.name + ') = ' + t.size + (t.size === 1 ? ' byte' : ' bytes') + ', so element i starts i × ' + t.size + ' bytes after data[0]. Addresses are illustrative: the array is drawn at ' + hex(memoryBase) + '. Real addresses change between platforms and runs, but these distances do not.</p>' }
}

const choice = (key, name, options) => ({ type: 'select', key, name, options })
const slider = (key, name, min, max, value) => ({ type: 'range', key, name, min, max, value, step: 1 })

export const cFigures = {
  memory: { title: 'Find an element by its address', prompt: 'Choose an element type and move the pointer. Before each move, predict how many bytes past data it lands and what *(data + i) reads. What changes when the type changes, and what stays the same?',
    controls: [choice('type', 'Element type', memoryTypes.map(t => t.name + ', ' + t.size + (t.size === 1 ? ' byte' : ' bytes'))), slider('i', 'Offset i', -1, memoryLength + 1, 2)],
    draw: memoryFigure, key: 'Each cell is one element, labelled with its index and its distance in bytes from data[0]. The dashed cell marks one past the end, which may be computed but not read. The arrow is data + i.',
    places: { lesson: ['c-arrays', 'c-bounds', 'c-pointer-arithmetic'] } }
}
