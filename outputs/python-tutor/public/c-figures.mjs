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

// ---------- Strings: a buffer of chars with a terminator --------------------------------------
export const stringTexts = ['oak', 'station', 'pine']
export const copyModes = ['snprintf(buf, sizeof buf, "%s", text)', 'strcpy(buf, text)']
// What a copy leaves in a buffer of `size` chars (at least 1). Cells past the buffer are writes into other memory.
export function stringCopyTrace(text, size, mode) {
  const full = [...text, '\0']
  const written = mode === 0 ? [...text.slice(0, size - 1), '\0'] : full
  return { written, inside: written.slice(0, size), outside: written.slice(size), length: text.length, returned: mode === 0 ? text.length : null,
    fits: text.length + 1 <= size, stringLength: mode === 0 ? Math.max(0, written.length - 1) : text.length }
}
const show = c => c === '\0' ? '\\0' : c

function stringFigure(s) {
  const text = stringTexts[s.text], t = stringCopyTrace(text, s.size, s.mode)
  const w = 30, x = k => 14 + k * (w + 4), top = 44
  const cells = Math.max(s.size, t.written.length)
  let body = label(14, 16, 'char buf[' + s.size + ']', 'start', 'study-tick')
  body += '<rect class="study-open" x="' + (x(0) - 4) + '" y="' + (top - 6) + '" width="' + (s.size * (w + 4) + 4) + '" height="' + (w + 12) + '" rx="5"/>'
  for (let k = 0; k < cells; k++) {
    const c = t.written[k], past = k >= s.size
    if (c === undefined) {
      body += '<rect class="study-open" x="' + x(k) + '" y="' + top + '" width="' + w + '" height="' + w + '" rx="3"/>' + label(x(k) + w / 2, top + 20, '?', 'middle', 'study-tick')
    } else {
      body += '<rect class="' + (past ? 'study-open' : c === '\0' ? 'study-open' : 'study-below') + '" x="' + x(k) + '" y="' + top + '" width="' + w + '" height="' + w + '" rx="3"' + (past ? ' stroke-dasharray="4 3"' : '') + '/>' +
        label(x(k) + w / 2, top + 20, show(c))
    }
    body += label(x(k) + w / 2, top + w + 22, String(k), 'middle', 'study-tick')
  }
  if (t.outside.length) body += label(x(s.size) - 2, top - 12, 'past the end of buf →', 'start', 'study-tick')
  const width = Math.max(340, x(cells) + 10)
  const wrote = t.written.map(show).join(' ')
  let result
  if (s.mode === 0) result = 'snprintf writes ' + wrote + ' into ' + s.size + (s.size === 1 ? ' char' : ' chars') + ' and returns ' + t.returned + '. ' +
    (t.fits ? '"' + text + '" needs ' + (text.length + 1) + ' chars with its terminator, so it fits: ' + t.returned + ' < ' + s.size + '.'
      : 'The full text needs ' + (text.length + 1) + ' chars with its terminator, so it was cut to "' + text.slice(0, s.size - 1) + '": ' + t.returned + ' ≥ ' + s.size + ' tells the caller.')
  else result = 'strcpy writes all ' + t.written.length + ' chars, ' + wrote + ', without looking at the size of buf. ' +
    (t.fits ? 'They fit in ' + s.size + ' chars.' : t.outside.length + (t.outside.length === 1 ? ' char lands' : ' chars land') + ' past the end of buf, on memory that belongs to something else. Nothing reports it.')
  return { plot: svg(width, 120, 'A buffer of ' + s.size + ' chars after ' + (s.mode === 0 ? 'snprintf' : 'strcpy') + ' of "' + text + '"', body), result,
    detail: '<p class="small">strlen(buf) would be ' + (t.fits || s.mode === 0 ? t.stringLength : t.length + ', read from memory past the array') + '. sizeof buf is ' + s.size + '. Filled cells hold text, the \\0 cell ends the string, ? cells were never written, and dashed cells lie outside buf.</p>' }
}

cFigures.string = { title: 'Copy a string into a fixed buffer', prompt: 'Pick a text and a buffer size. Before switching between snprintf and strcpy, predict which cells each one writes and where the terminator lands. Find the smallest buffer that holds each text.',
  controls: [choice('text', 'Text', stringTexts.map(t => '"' + t + '"')), slider('size', 'Buffer size (chars)', 1, 9, 4), choice('mode', 'Copy with', copyModes)],
  draw: stringFigure, key: 'Each cell is one char of buf, numbered from 0. The outlined box is the array. Filled cells hold text and the \\0 cell is the terminator. Dashed cells are writes past the end of the array.',
  places: { lesson: ['c-strings', 'c-string-copy'] } }
