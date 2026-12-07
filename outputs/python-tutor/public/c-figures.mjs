// C figures. Pure exported trace models paired with CSP-clean SVG renderers and text equivalents.
// Addresses are illustrative (e.g. 0x1000) because real addresses vary across platforms and runs,
// while byte strides, widths, storage durations, and parser boundaries are invariant.
import { arrow, dot, escapeText, label, line, svg } from './figure-kit.mjs'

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

const choice = (key, name, options, value = 0) => ({ type: 'select', key, name, options, value })
const slider = (key, name, min, max, value) => ({ type: 'range', key, name, min, max, value, step: 1 })

export const cFigures = {
  memory: { title: 'Find an element by its address', prompt: 'Choose an element type and move the pointer. Before each move, predict how many bytes past data it lands and what *(data + i) reads. What changes when the type changes, and what stays the same?',
    presets: [
      { label: 'Valid element (int + 2)', values: { type: 0, i: 2 } },
      { label: 'One past end (data + 4)', values: { type: 0, i: 4 } },
      { label: 'Before start (data − 1 · UB)', values: { type: 0, i: -1 } },
      { label: '8-byte stride (double + 3)', values: { type: 2, i: 3 } }
    ],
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
  presets: [
    { label: 'Truncated snprintf ("station" in 4)', values: { text: 1, size: 4, mode: 0 } },
    { label: 'Overrun with strcpy ("station" in 4)', values: { text: 1, size: 4, mode: 1 } },
    { label: 'Exact fit ("oak" in 4)', values: { text: 0, size: 4, mode: 0 } },
    { label: 'Terminator only (size 1)', values: { text: 0, size: 1, mode: 0 } }
  ],
  controls: [choice('text', 'Text', stringTexts.map(t => '"' + t + '"')), slider('size', 'Buffer size (chars)', 1, 9, 4), choice('mode', 'Copy with', copyModes)],
  draw: stringFigure, key: 'Each cell is one char of buf, numbered from 0. The outlined box is the array. Filled cells hold text and the \\0 cell is the terminator. Dashed cells are writes past the end of the array.',
  places: { lesson: ['c-strings', 'c-string-copy'] } }

// ---------- 1. printf conversion and argument bit/byte layout (c-printf-types) ------------------
export const formatValues = [
  { label: "'C' (char, promoted to int)", cType: 'char -> int', bytes: ['43', '00', '00', '00'], bits: 'byte 0 = 0100 0011 (67)', isDouble: false, code: 67, glyph: 'C', numericText: '67' },
  { label: '67 (int, 4 bytes)', cType: 'int', bytes: ['43', '00', '00', '00'], bits: 'byte 0 = 0100 0011 (67)', isDouble: false, code: 67, glyph: 'C', numericText: '67' },
  { label: '3.5 (double, 8 bytes)', cType: 'double', bytes: ['00', '00', '00', '00', '00', '00', '0c', '40'], bits: 'IEEE-754: 0 | exp 1024 | frac .75', isDouble: true, code: null, glyph: null, numericText: '3.500000' }
]
export const formatSpecifiers = [
  { spec: '%d', expects: '4-byte signed int', expectsBytes: 4, kind: 'int' },
  { spec: '%c', expects: 'int -> low byte as char', expectsBytes: 1, kind: 'char' },
  { spec: '%f', expects: '8-byte IEEE-754 double', expectsBytes: 8, kind: 'double' }
]

export function formatBitsTrace(valueIndex, specIndex) {
  const val = formatValues[valueIndex], sp = formatSpecifiers[specIndex]
  const valid = val.isDouble ? sp.kind === 'double' : sp.kind !== 'double'
  const answerIndex = !valid ? 2 : sp.kind === 'char' ? 1 : 0
  const output = !valid ? 'UB mismatch' : sp.kind === 'char' ? val.glyph : val.numericText
  const mismatchReason = !val.isDouble && sp.kind === 'double'
    ? 'Caller pushed 4 bytes (' + val.cType + '), but %f reads 8 bytes as an IEEE-754 double, reading unpassed stack/register bytes.'
    : val.isDouble && sp.kind !== 'double'
      ? 'Caller pushed an 8-byte IEEE-754 double, but ' + sp.spec + ' reads a 4-byte integer from raw floating-point bits.'
      : ''
  return { val, sp, valid, answerIndex, output, mismatchReason }
}

function formatBitsFigure(s) {
  const t = formatBitsTrace(s.value, s.spec)
  const w = 36, gap = 6, x = k => 20 + k * (w + gap)
  let body = label(20, 18, escapeText('Passed (little-endian): ' + t.val.cType + ' · ' + t.val.bits), 'start', 'study-tick')
  for (let k = 0; k < 8; k++) {
    const supplied = k < t.val.bytes.length
    const cls = supplied ? 'study-below' : 'study-open'
    body += '<rect class="' + cls + '" x="' + x(k) + '" y="28" width="' + w + '" height="30" rx="3"' + (supplied ? '' : ' stroke-dasharray="4 3"') + '/>' +
      label(x(k) + w / 2, 48, supplied ? t.val.bytes[k] : '—', 'middle', supplied ? '' : 'study-tick') +
      label(x(k) + w / 2, 72, '+' + k, 'middle', 'study-tick')
  }
  body += label(20, 96, escapeText('printf("' + t.sp.spec + '", x) reads ' + t.sp.expectsBytes + (t.sp.expectsBytes === 1 ? ' byte (from 4-byte int):' : ' bytes:')), 'start', 'study-tick')
  for (let k = 0; k < t.sp.expectsBytes; k++) {
    const supplied = k < t.val.bytes.length
    const mismatch = !t.valid || !supplied
    const cls = mismatch ? 'study-above study-probe' : 'study-carried study-probe'
    body += '<rect class="' + cls + '" x="' + x(k) + '" y="106" width="' + w + '" height="30" rx="3"/>' +
      label(x(k) + w / 2, 126, supplied ? t.val.bytes[k] : '?', 'middle', mismatch ? 'study-tick' : '')
  }
  const boxText = s.revealed ? (t.valid ? 'Prints: ' + t.output : 'Mismatch (UB)') : 'Predict output, then reveal'
  body += '<rect class="' + (s.revealed ? (t.valid ? 'study-below' : 'study-above') : 'study-open') + '" x="20" y="150" width="372" height="28" rx="4"/>' +
    label(206, 169, escapeText(boxText), 'middle')
  const byteHex = t.val.bytes.join(' ')
  const result = !s.revealed
    ? 'Argument ' + t.val.label + ' supplies ' + t.val.bytes.length + ' bytes (' + byteHex + '). printf conversion ' + t.sp.spec + ' expects ' + t.sp.expects + '. Choose what happens, then reveal.'
    : t.valid
      ? 'Match: ' + t.val.label + ' (' + byteHex + ') with ' + t.sp.spec + ' prints "' + t.output + '". ' + (t.sp.kind === 'char' ? 'The low byte 0x43 (67) is shown as glyph \'C\'.' : t.val.isDouble ? 'All 8 IEEE-754 bytes decode to 3.500000.' : 'All 4 integer bytes decode to 67.')
      : 'Type mismatch (no defined C meaning / UB): ' + t.mismatchReason
  const checkNote = s.revealed && Number.isInteger(s.prediction)
    ? (s.prediction === t.answerIndex ? ' Your prediction matches.' : ' Your prediction differs: inspect the byte counts above.')
    : ''
  return {
    plot: svg(412, 188, 'Bytes passed for ' + t.val.label + ' compared with bytes read by ' + t.sp.spec, body),
    result,
    detail: '<p class="small">Variadic arguments carry no runtime type tag in C; <code>char</code> promotes to 4-byte <code>int</code>, while <code>double</code> stays 8 bytes. Supplied bytes: <code>' + escapeText(byteHex) + '</code>.' + escapeText(checkNote) + '</p>'
  }
}

cFigures.cFormatBits = {
  title: 'Inspect how printf reads argument bytes',
  prompt: 'Compare the bytes passed for \'C\', 67, and 3.5 with what %d, %c, and %f read. Predict what prints (or whether it causes a type mismatch), then reveal.',
  presets: [
    { label: '\'C\' as %d (code 67)', values: { value: 0, spec: 0 } },
    { label: '\'C\' as %c (glyph C)', values: { value: 0, spec: 1 } },
    { label: '67 as %c (same bytes)', values: { value: 1, spec: 1 } },
    { label: '3.5 as %f (8-byte double)', values: { value: 2, spec: 2 } },
    { label: '3.5 as %d (4-vs-8 byte UB)', values: { value: 2, spec: 0 } },
    { label: '\'C\' as %f (reads past 4 bytes)', values: { value: 0, spec: 2 } }
  ],
  controls: [
    choice('value', 'Argument value', formatValues.map(v => v.label)),
    choice('spec', 'Format specifier', formatSpecifiers.map(sp => sp.spec + ' (' + sp.expects + ')'))
  ],
  predict: {
    kind: 'choice',
    prompt: 'What does printf do with these argument bytes and conversion?',
    options: [
      'Prints numeric value (67 or 3.500000)',
      'Prints the character glyph C',
      'Type mismatch: reads wrong width or encoding (UB)'
    ],
    button: 'Reveal interpretation'
  },
  draw: formatBitsFigure,
  key: 'Top row: little-endian argument bytes placed on the call. Bottom row: bytes read by the conversion specifier. Outlined dashed boxes mark mismatched widths or raw floating-point bits read as an integer.',
  places: { lesson: ['c-printf-types'] }
}

// ---------- 2. Width, unsigned modular wrap, signed UB boundary, and platform sizeof (c-sizes) ---
export const widthArchs = [
  { name: '32-bit WASI (this app)', sizes: [['char', 1], ['int', 4], ['long', 4], ['void *', 4], ['int32_t', 4], ['double', 8]] },
  { name: '64-bit LP64 (Linux PC)', sizes: [['char', 1], ['int', 4], ['long', 8], ['void *', 8], ['int32_t', 4], ['double', 8]] }
]
export const widthKinds = ['uint8_t (unsigned 8-bit)', 'int (signed 32-bit)']
export const widthBases = [
  { label: 'Upper boundary (250 or INT_MAX − 5)', uStart: 250, iStart: 2147483642 },
  { label: 'Lower boundary (3 or INT_MIN + 2)', uStart: 3, iStart: -2147483646 }
]
const INT_MAX = 2147483647
const INT_MIN = -2147483648
const fmtSigned = value => String(value).replaceAll('-', '−')

export function widthWrapTrace(arch, kind, base, add) {
  const archInfo = widthArchs[arch]
  const baseInfo = widthBases[base]
  if (kind === 0) {
    const start = baseInfo.uStart
    const promotedSum = start + add
    const stored = ((promotedSum % 256) + 256) % 256
    const wrapped = promotedSum < 0 || promotedSum > 255
    const bitsStart = start.toString(2).padStart(8, '0')
    const bitsEnd = stored.toString(2).padStart(8, '0')
    return { archInfo, unsigned: true, start, add, promotedSum, stored, wrapped, ub: false, bitsStart, bitsEnd }
  }
  const start = baseInfo.iStart
  const trueSum = start + add
  const overflowHigh = trueSum > INT_MAX
  const overflowLow = trueSum < INT_MIN
  const ub = overflowHigh || overflowLow
  const guardShort = add > 0 ? 'Check: a > INT_MAX − b' : add < 0 ? 'Check: a < INT_MIN − b' : 'b == 0 (safe)'
  const guard = add > 0 ? 'a > INT_MAX - b (' + start + ' > ' + (INT_MAX - add) + ')'
    : add < 0 ? 'a < INT_MIN - b (' + start + ' < ' + (INT_MIN - add) + ')'
      : 'b == 0 (cannot overflow)'
  return { archInfo, unsigned: false, start, add, promotedSum: trueSum, stored: ub ? null : trueSum, wrapped: false, ub, overflowHigh, overflowLow, guardShort, guard }
}

function widthWrapFigure(s) {
  const t = widthWrapTrace(s.arch, s.kind, s.base, s.add)
  const addText = s.add < 0 ? '− ' + -s.add : '+ ' + s.add
  let body = ''
  if (t.unsigned) {
    body += label(16, 18, 'uint8_t arithmetic: promote to int, then store mod 256', 'start', 'study-tick')
    body += '<rect class="study-open" x="16" y="28" width="96" height="44" rx="4"/>' +
      label(64, 47, String(t.start), 'middle') + label(64, 64, t.bitsStart, 'middle', 'study-tick')
    body += arrow([116, 50], [142, 50], 'study-rule')
    body += '<rect class="study-carried" x="146" y="28" width="128" height="44" rx="4"/>' +
      label(210, 47, escapeText(t.start + ' ' + addText + ' = ' + fmtSigned(t.promotedSum)), 'middle') + label(210, 64, 'computed as int', 'middle', 'study-tick')
    body += arrow([278, 50], [304, 50], 'study-rule')
    body += '<rect class="' + (t.wrapped ? 'study-above study-probe' : 'study-below study-probe') + '" x="308" y="28" width="118" height="44" rx="4"/>' +
      label(367, 47, String(t.stored), 'middle') + label(367, 64, escapeText(t.bitsEnd + (t.wrapped ? ' wrap' : '')), 'middle', 'study-tick')
  } else {
    body += label(16, 18, 'Signed int boundary: check BEFORE adding (signed overflow is UB)', 'start', 'study-tick')
    body += '<rect class="study-open" x="16" y="28" width="124" height="44" rx="4"/>' +
      label(78, 47, escapeText(fmtSigned(t.start)), 'middle') + label(78, 64, escapeText('a (' + (s.base === 0 ? 'INT_MAX − 5' : 'INT_MIN + 2') + ')'), 'middle', 'study-tick')
    body += arrow([144, 50], [166, 50], 'study-rule')
    body += '<rect class="' + (t.ub ? 'study-above study-probe' : 'study-below study-probe') + '" x="170" y="28" width="256" height="44" rx="4"/>' +
      label(298, 47, escapeText(t.ub ? 'Crosses ' + (t.overflowHigh ? 'INT_MAX' : 'INT_MIN') + ' -> UB!' : 'True sum = ' + fmtSigned(t.promotedSum)), 'middle') +
      label(298, 64, escapeText(t.ub ? t.guardShort : 'Fits inside [INT_MIN, INT_MAX]'), 'middle', 'study-tick')
  }
  body += line(16, 92, 426, 92, 'study-grid')
  body += label(16, 110, escapeText('Platform sizeof table: ' + t.archInfo.name), 'start', 'study-tick')
  t.archInfo.sizes.forEach(([typeName, bytes], idx) => {
    const y = 122 + idx * 18
    const differs = typeName === 'long' || typeName === 'void *'
    const barW = bytes * 26
    body += label(74, y + 11, typeName, 'end', 'study-tick') +
      '<rect class="' + (differs ? 'study-carried study-probe' : 'study-below') + '" x="82" y="' + y + '" width="' + barW + '" height="13" rx="2"/>' +
      label(88 + barW, y + 11, escapeText(bytes + (bytes === 1 ? ' byte' : ' bytes') + (differs && s.arch === 1 ? ' (8 on LP64!)' : '')), 'start', 'study-tick')
  })
  const sizeSummary = t.archInfo.sizes.map(([n, b]) => n + ' = ' + b).join(', ')
  const result = t.unsigned
    ? 'uint8_t starts at ' + t.start + ' (' + t.bitsStart + '), promotes to int for ' + t.start + ' ' + addText + ' = ' + fmtSigned(t.promotedSum) + ', and stores ' + t.stored + ' (' + t.bitsEnd + ')' + (t.wrapped ? ' after wrapping modulo 256.' : ' cleanly inside 0..255.')
    : 'int starts at ' + fmtSigned(t.start) + '. Adding ' + fmtSigned(s.add) + ' gives mathematical sum ' + fmtSigned(t.promotedSum) + (t.ub ? ', which crosses ' + (t.overflowHigh ? 'INT_MAX' : 'INT_MIN') + ' and has no defined C meaning (UB). Check ' + fmtSigned(t.guard) + ' before adding.' : ', which fits safely in 32 signed bits.')
  return {
    plot: svg(442, 238, 'Integer width behaviour and sizeof bars on ' + t.archInfo.name, body),
    result,
    detail: '<p class="small"><code>' + escapeText(t.archInfo.name) + '</code> sizes (bytes): ' + escapeText(sizeSummary) + '. <code>long</code> and pointers double on 64-bit LP64 Linux while <code>int32_t</code> stays 4 bytes everywhere.</p>'
  }
}

cFigures.cWidthWrap = {
  title: 'Compare exact-width wrap, signed UB, and platform sizes',
  prompt: 'Switch between uint8_t (which promotes to int and wraps modulo 256) and signed int (where crossing INT_MAX/INT_MIN has no defined C meaning). Compare 32-bit WASI against 64-bit LP64 Linux.',
  presets: [
    { label: 'uint8_t wrap (250 + 10)', values: { arch: 0, kind: 0, base: 0, add: 10 } },
    { label: 'uint8_t wrap down (3 − 5)', values: { arch: 0, kind: 0, base: 1, add: -5 } },
    { label: 'int safe edge (INT_MAX − 5 + 5)', values: { arch: 0, kind: 1, base: 0, add: 5 } },
    { label: 'int overflow UB (INT_MAX + 1)', values: { arch: 0, kind: 1, base: 0, add: 6 } },
    { label: 'Compare 64-bit LP64 sizes', values: { arch: 1, kind: 1, base: 0, add: 5 } }
  ],
  controls: [
    choice('arch', 'Target ABI', widthArchs.map(a => a.name)),
    choice('kind', 'Integer type', widthKinds),
    choice('base', 'Starting boundary', widthBases.map(b => b.label)),
    slider('add', 'Add Δ', -5, 15, 10)
  ],
  draw: widthWrapFigure,
  key: 'Top: value before operation, int-promoted expression, and stored value. Bottom: sizeof in bytes per type; outlined bars highlight long and pointers, which change from 4 bytes on WASI to 8 bytes on 64-bit Linux.',
  places: { lesson: ['c-sizes'] }
}

// ---------- 3. Pointer addresses, rebinding, and caller vs callee stack frames (c-pointer-address, c-pointer-params)
export const pointerModes = [
  'Alias & rebind: p = &b; *p = 1;',
  'swap_copies(x, y) — pass by value',
  'swap(&x, &y) — pass pointers',
  'split(17, 0, &boxes, &left) — refused out-params'
]

export function pointerIndirectionTrace(mode, step) {
  const tables = [
    {
      finalPair: [3, 1],
      steps: [
        { stmt: 'int a = 3, b = 7;', caller: [['a', '0x1000', '3'], ['b', '0x1004', '7'], ['int *p', '0x1008', '—']], callee: [], arrows: [], note: 'a and b live at separate addresses in main.' },
        { stmt: 'int *p = &a;', caller: [['a', '0x1000', '3'], ['b', '0x1004', '7'], ['int *p', '0x1008', '0x1000']], callee: [], arrows: [['caller', 2, 'caller', 0]], note: 'p holds the address of a; *p and a name the same int.' },
        { stmt: 'p = &b;', caller: [['a', '0x1000', '3'], ['b', '0x1004', '7'], ['int *p', '0x1008', '0x1004']], callee: [], arrows: [['caller', 2, 'caller', 1]], note: 'Assigning p changes only where p points; a is still 3.' },
        { stmt: '*p = 1;', caller: [['a', '0x1000', '3'], ['b', '0x1004', '1'], ['int *p', '0x1008', '0x1004']], callee: [], arrows: [['caller', 2, 'caller', 1]], note: '*p follows p to b and stores 1 there; a stays 3.' }
      ]
    },
    {
      finalPair: [1, 2],
      steps: [
        { stmt: 'int x = 1, y = 2;', caller: [['x', '0x1000', '1'], ['y', '0x1004', '2']], callee: [], arrows: [], note: 'Caller variables x and y sit in main’s stack frame.' },
        { stmt: 'swap_copies(x, y) entered', caller: [['x', '0x1000', '1'], ['y', '0x1004', '2']], callee: [['a (copy)', '0x0fec', '1'], ['b (copy)', '0x0fe8', '2']], arrows: [], note: 'Arguments are passed by value: a and b hold copies, with no link to x or y.' },
        { stmt: 'int t = a; a = b; b = t;', caller: [['x', '0x1000', '1'], ['y', '0x1004', '2']], callee: [['a (copy)', '0x0fec', '2'], ['b (copy)', '0x0fe8', '1']], arrows: [], note: 'Swapping a and b modifies only swap_copies’ local copies.' },
        { stmt: 'swap_copies returns', caller: [['x', '0x1000', '1'], ['y', '0x1004', '2']], callee: [], arrows: [], note: 'Callee frame is destroyed on return; caller x = 1 and y = 2 are unchanged.' }
      ]
    },
    {
      finalPair: [2, 1],
      steps: [
        { stmt: 'int x = 1, y = 2;', caller: [['x', '0x1000', '1'], ['y', '0x1004', '2']], callee: [], arrows: [], note: 'Caller variables x and y sit in main’s stack frame.' },
        { stmt: 'swap(&x, &y) entered', caller: [['x', '0x1000', '1'], ['y', '0x1004', '2']], callee: [['int *a', '0x0fec', '0x1000'], ['int *b', '0x0fe8', '0x1004']], arrows: [['callee', 0, 'caller', 0], ['callee', 1, 'caller', 1]], note: 'Pointers a and b hold copies of &x and &y, pointing back into main.' },
        { stmt: 'int t = *a; *a = *b; *b = t;', caller: [['x', '0x1000', '2'], ['y', '0x1004', '1']], callee: [['int *a', '0x0fec', '0x1000'], ['int *b', '0x0fe8', '0x1004']], arrows: [['callee', 0, 'caller', 0], ['callee', 1, 'caller', 1]], note: 'Writing *a and *b follows the arrows straight into main’s x and y.' },
        { stmt: 'swap returns', caller: [['x', '0x1000', '2'], ['y', '0x1004', '1']], callee: [], arrows: [], note: 'Callee frame pops, and caller x = 2, y = 1 keep the swapped values.' }
      ]
    },
    {
      finalPair: [3, 2],
      steps: [
        { stmt: 'boxes = 3, left = 2;', caller: [['boxes', '0x1000', '3'], ['left', '0x1004', '2']], callee: [], arrows: [], note: 'Caller already holds valid values from split(17, 5, ...).' },
        { stmt: 'split(17, 0, &boxes, &left)', caller: [['boxes', '0x1000', '3'], ['left', '0x1004', '2']], callee: [['per_box', '0x0ff0', '0'], ['int *boxes', '0x0fec', '0x1000'], ['int *left', '0x0fe8', '0x1004']], arrows: [['callee', 1, 'caller', 0], ['callee', 2, 'caller', 1]], note: 'Out-parameters hold the addresses of caller variables boxes and left.' },
        { stmt: 'if (per_box <= 0) return 0;', caller: [['boxes', '0x1000', '3'], ['left', '0x1004', '2']], callee: [['per_box', '0x0ff0', '0'], ['int *boxes', '0x0fec', '0x1000'], ['int *left', '0x0fe8', '0x1004']], arrows: [['callee', 1, 'caller', 0], ['callee', 2, 'caller', 1]], note: 'Precondition guard returns 0 immediately without writing *boxes or *left.' },
        { stmt: 'split returns 0 (refused)', caller: [['boxes', '0x1000', '3'], ['left', '0x1004', '2']], callee: [], arrows: [], note: 'Caller receives return code 0, and boxes = 3, left = 2 remain intact.' }
      ]
    }
  ]
  const spec = tables[mode]
  const current = spec.steps[step]
  return { mode, step, modeName: pointerModes[mode], finalPair: spec.finalPair, ...current }
}

function pointerIndirectionFigure(s) {
  const t = pointerIndirectionTrace(s.mode, s.step)
  const hideFinal = s.step === 3 && !s.revealed
  const boxW = 192, rowW = 176
  const frameBox = (title, rows, x0, maskFirstTwo) => {
    let g = '<rect class="study-open" x="' + x0 + '" y="26" width="' + boxW + '" height="' + (Math.max(rows.length, 1) * 34 + 26) + '" rx="5"/>' +
      label(x0 + boxW / 2, 42, escapeText(title), 'middle', 'study-tick')
    rows.forEach(([name, addr, val], i) => {
      const y = 50 + i * 34
      const shownVal = maskFirstTwo && i < 2 ? '?' : val
      g += '<rect class="' + (maskFirstTwo && i < 2 ? 'study-open' : val.startsWith('0x') ? 'study-carried' : 'study-below') + '" x="' + (x0 + 8) + '" y="' + y + '" width="' + rowW + '" height="28" rx="3"/>' +
        label(x0 + 14, y + 18, escapeText(name + ' @ ' + addr), 'start', 'study-tick') +
        label(x0 + boxW - 14, y + 18, escapeText(shownVal), 'end')
    })
    return g
  }
  let body = label(12, 16, escapeText('Step ' + (s.step + 1) + ' of 4: ' + t.stmt), 'start')
  body += frameBox('Caller frame (main)', t.caller, 12, hideFinal)
  if (t.callee.length) body += frameBox('Callee frame', t.callee, 250, false)
  else body += '<rect class="study-open" x="250" y="26" width="' + boxW + '" height="58" rx="5" stroke-dasharray="4 3"/>' +
    label(250 + boxW / 2, 58, s.step === 3 && s.mode > 0 ? 'Callee popped' : 'No callee active', 'middle', 'study-tick')
  for (const [fromFrame, fi, toFrame, ti] of t.arrows) {
    const fx = fromFrame === 'caller' ? 196 : 258
    const fy = 64 + fi * 34
    const tx = toFrame === 'caller' ? (fromFrame === 'caller' ? 196 : 204) : 250
    const ty = 64 + ti * 34
    if (fromFrame === 'caller') {
      const mx = 224
      body += '<polyline class="study-arrow study-rule" points="' + fx + ',' + fy + ' ' + mx + ',' + fy + ' ' + mx + ',' + ty + '"/>' +
        arrow([mx, ty], [tx + 2, ty], 'study-rule')
    } else {
      body += arrow([fx, fy], [tx, ty], 'study-vector')
    }
  }
  let result = t.stmt + ' — ' + t.note
  if (hideFinal) result = 'Step 4 reached (' + t.stmt + '). Enter your predicted final caller pair and click Reveal caller outcome.'
  const hasPred = Array.isArray(s.prediction) && s.prediction.length >= 2 && Number.isFinite(s.prediction[0]) && Number.isFinite(s.prediction[1])
  const matches = s.revealed && hasPred && s.prediction[0] === t.finalPair[0] && s.prediction[1] === t.finalPair[1]
  const verdict = !s.revealed ? '' : !hasPred ? ' Revealed final caller values: (' + t.finalPair[0] + ', ' + t.finalPair[1] + ').'
    : matches ? ' Your prediction (' + t.finalPair[0] + ', ' + t.finalPair[1] + ') matches.' : ' Your prediction differs: the final caller values are (' + t.finalPair[0] + ', ' + t.finalPair[1] + ').'
  const slotList = t.caller.map(([n, a, v], i) => n + ' @ ' + a + ' = ' + (hideFinal && i < 2 ? '?' : v)).join(', ')
  return {
    plot: svg(454, 174, t.modeName + ', step ' + (s.step + 1) + ': ' + t.stmt, body),
    result: result + verdict,
    detail: '<p class="small">Pass-by-value copies an ordinary value; passing <code>&amp;var</code> copies the address so <code>*param</code> aliases the caller’s storage across frames. Caller slots: <code>' + escapeText(slotList) + '</code>.</p>'
  }
}

cFigures.cPointerIndirection = {
  title: 'Follow pointer arrows across caller and callee frames',
  prompt: 'Step through pointer rebinding, swap_copies vs swap, and guarded out-parameters. Predict the final two caller values before revealing step 4.',
  presets: [
    { label: 'Rebind p = &b; *p = 1', values: { mode: 0, step: 3 } },
    { label: 'swap_copies fails', values: { mode: 1, step: 3 } },
    { label: 'swap(&x, &y) swaps', values: { mode: 2, step: 3 } },
    { label: 'split refuses safely', values: { mode: 3, step: 3 } }
  ],
  controls: [
    choice('mode', 'Scenario', pointerModes),
    slider('step', 'Execution step', 0, 3, 1)
  ],
  predict: {
    fields: [
      { key: 'first', name: 'Final 1st caller (a/x/boxes)', min: 0, max: 10 },
      { key: 'second', name: 'Final 2nd caller (b/y/left)', min: 0, max: 10 }
    ],
    button: 'Reveal caller outcome'
  },
  draw: pointerIndirectionFigure,
  key: 'Left: caller stack frame in main. Right: callee frame while the helper runs. Arrows trace addresses held by pointers back to the variables they name.',
  places: { lesson: ['c-pointer-address', 'c-pointer-params'] }
}

// ---------- 4. Storage durations: automatic stack, static, and malloc/free heap (c-lifetime) -----
export const lifetimeModes = [
  'Automatic local (return &local — dangling!)',
  'static local (single program-wide slot)',
  'Heap malloc + free (caller owns lifetime)'
]
export const lifetimePhases = ['Inside helper call', 'Helper returns to main', 'Next call or free()', 'Use or nullify in main']

export function lifetimeTrace(storage, phase) {
  const cases = [
    [
      { code: 'int local = 42; return &local;', ptr: '0x0fe0', stackAlive: true, stackOwner: 'bad_ptr: local=42', staticVal: '—', heapState: 'unused', answerIdx: 0, status: 'alive', explain: 'Inside bad_ptr(), its stack frame is active, so 0x0fe0 holds 42.' },
      { code: 'int *p = bad_ptr(); // returned', ptr: '0x0fe0', stackAlive: false, stackOwner: 'popped (stale 42)', staticVal: '—', heapState: 'unused', answerIdx: 1, status: 'dangling', explain: 'bad_ptr() returned and popped its frame. p still holds 0x0fe0, now dangling!' },
      { code: 'other_call(); // new stack frame', ptr: '0x0fe0', stackAlive: false, stackOwner: 'other_call wrote 99', staticVal: '—', heapState: 'unused', answerIdx: 1, status: 'dangling', explain: 'The next call reused 0x0fe0 for its own variables, overwriting the old bytes.' },
      { code: 'printf("%d", *p); // UB!', ptr: '0x0fe0', stackAlive: false, stackOwner: 'unowned stack slot', staticVal: '—', heapState: 'unused', answerIdx: 1, status: 'dangling', explain: 'Reading *p reads unowned stack memory: not defined by C (UB).' }
    ],
    [
      { code: 'static int issued = 0; issued++;', ptr: '0x0400', stackAlive: true, stackOwner: 'next_ticket (call 1)', staticVal: 'issued = 1', heapState: 'unused', answerIdx: 0, status: 'alive', explain: 'issued lives in static storage (0x0400), initialized once before main runs.' },
      { code: 'next_ticket() returns 1', ptr: '0x0400', stackAlive: false, stackOwner: 'frame popped', staticVal: 'issued = 1 (lives)', heapState: 'unused', answerIdx: 0, status: 'alive', explain: 'The stack frame pops, but static storage 0x0400 stays alive with value 1.' },
      { code: 'next_ticket() called again', ptr: '0x0400', stackAlive: true, stackOwner: 'next_ticket (call 2)', staticVal: 'issued = 2', heapState: 'unused', answerIdx: 0, status: 'alive', explain: 'The second call finds the same static slot 0x0400 and increments 1 -> 2.' },
      { code: 'main prints 1 2', ptr: '0x0400', stackAlive: false, stackOwner: 'main active', staticVal: 'issued = 2 (lives)', heapState: 'unused', answerIdx: 0, status: 'alive', explain: 'Static storage survives for the entire run of the program.' }
    ],
    [
      { code: 'int *s = malloc(4 * sizeof *s);', ptr: '0x2000', stackAlive: true, stackOwner: 'make_squares(4)', staticVal: '—', heapState: 'alive: [0, 1, 4, 9]', answerIdx: 0, status: 'alive', explain: 'malloc reserves 16 bytes on the heap at 0x2000 and fills [0, 1, 4, 9].' },
      { code: 'int *squares = make_squares(4);', ptr: '0x2000', stackAlive: false, stackOwner: 'frame popped', staticVal: '—', heapState: 'alive: [0, 1, 4, 9]', answerIdx: 0, status: 'alive', explain: 'make_squares’ stack frame pops, but heap block 0x2000 survives until free().' },
      { code: 'free(squares);', ptr: '0x2000', stackAlive: false, stackOwner: 'main owns ptr', staticVal: '—', heapState: 'freed (returned!)', answerIdx: 1, status: 'dangling', explain: 'free(squares) releases 0x2000 back to the allocator, yet squares still holds 0x2000 (dangling!).' },
      { code: 'squares = NULL;', ptr: 'NULL', stackAlive: false, stackOwner: 'main owns ptr', staticVal: '—', heapState: 'freed', answerIdx: 2, status: 'null', explain: 'Setting squares = NULL clears the stale address so a NULL check catches later misuse (never read or free again).' }
    ]
  ]
  return { modeName: lifetimeModes[storage], phaseName: lifetimePhases[phase], ...cases[storage][phase] }
}

function lifetimeFigure(s) {
  const t = lifetimeTrace(s.storage, s.phase)
  let body = label(12, 16, escapeText('Phase ' + (s.phase + 1) + ': ' + t.code), 'start')
  const regW = 136
  const region = (x, title, cls, line1, line2, dashed = false) =>
    '<rect class="' + cls + '" x="' + x + '" y="28" width="' + regW + '" height="72" rx="5"' + (dashed ? ' stroke-dasharray="4 3"' : '') + '/>' +
    label(x + regW / 2, 45, escapeText(title), 'middle', 'study-tick') +
    label(x + regW / 2, 68, escapeText(line1), 'middle') +
    label(x + regW / 2, 86, escapeText(line2), 'middle', 'study-tick')
  const stackCls = t.stackAlive ? 'study-below' : 'study-open'
  const staticCls = s.storage === 1 ? 'study-below' : 'study-open'
  const heapCls = s.storage === 2 ? (t.status === 'alive' ? 'study-below' : 'study-above') : 'study-open'
  body += region(12, 'Stack (0x0fe0)', stackCls, t.stackAlive ? 'Frame active' : 'Frame popped', t.stackOwner, !t.stackAlive)
  body += region(158, 'Static (0x0400)', staticCls, s.storage === 1 ? t.staticVal : 'unused', s.storage === 1 ? 'whole program' : '—')
  body += region(304, 'Heap (0x2000)', heapCls, t.heapState, s.storage === 2 ? 'explicit free' : '—', s.storage === 2 && t.status !== 'alive')
  const targetX = s.storage === 0 ? 80 : s.storage === 1 ? 226 : 372
  body += '<rect class="study-carried" x="12" y="122" width="180" height="32" rx="4"/>' +
    label(102, 142, escapeText('main pointer: ' + t.ptr), 'middle')
  if (t.ptr !== 'NULL') body += arrow([102, 122], [targetX, 102], t.status === 'alive' ? 'study-rule' : 'study-second')
  const badge = s.revealed ? (t.status === 'alive' ? 'ALIVE & SAFE' : t.status === 'null' ? 'NULL (DO NOT DEREF)' : 'DANGLING (UB!)') : 'Predict safety, then reveal'
  body += '<rect class="' + (s.revealed ? (t.status === 'alive' ? 'study-below study-probe' : 'study-above study-probe') : 'study-open') + '" x="204" y="122" width="236" height="32" rx="4"/>' +
    label(322, 142, escapeText(badge), 'middle')
  const result = s.revealed
    ? t.explain + (Number.isInteger(s.prediction) ? (s.prediction === t.answerIdx ? ' Your prediction matches.' : ' Your prediction differs: inspect which region owns the bytes at this phase.') : '')
    : 'Phase ' + (s.phase + 1) + ' (' + t.phaseName + '): pointer holds ' + t.ptr + '. Predict whether that target storage is alive and safe to read, then reveal.'
  return {
    plot: svg(452, 168, t.modeName + ', ' + t.phaseName + ': pointer ' + t.ptr, body),
    result,
    detail: '<p class="small">Automatic locals die when their stack frame pops; <code>static</code> storage lasts the whole run; <code>malloc</code> blocks live on the heap until a single <code>free</code>. Stack: ' + escapeText(t.stackOwner) + '; Static: ' + escapeText(t.staticVal) + '; Heap: ' + escapeText(t.heapState) + '.</p>'
  }
}

cFigures.cLifetimeMap = {
  title: 'Track storage lifetimes across stack, static, and heap',
  prompt: 'Compare returning &local from the stack, keeping a static variable, and owning malloc/free memory on the heap. Predict whether the target storage is safe to read at each phase.',
  presets: [
    { label: 'Dangling stack return', values: { storage: 0, phase: 1 } },
    { label: 'Stack overwritten by next call', values: { storage: 0, phase: 2 } },
    { label: 'static survives call', values: { storage: 1, phase: 1 } },
    { label: 'Heap malloc survives return', values: { storage: 2, phase: 1 } },
    { label: 'Use-after-free hazard', values: { storage: 2, phase: 2 } },
    { label: 'Pointer nulled safely', values: { storage: 2, phase: 3 } }
  ],
  controls: [
    choice('storage', 'Storage duration', lifetimeModes),
    slider('phase', 'Execution phase', 0, 3, 1)
  ],
  predict: {
    kind: 'choice',
    prompt: 'At this phase, is the target storage alive and safe to use?',
    options: [
      'Alive and safe to read',
      'Dangling — lifetime ended (UB if read)',
      'Cleared to NULL — safe to test, never dereference'
    ],
    button: 'Reveal lifetime status'
  },
  draw: lifetimeFigure,
  key: 'Stack frames appear and pop per call. Static storage persists across the whole program. Heap memory lives from malloc until free, after which the pointer dangles until set to NULL.',
  places: { lesson: ['c-lifetime'] }
}

// ---------- 5. Record parsing cursors, endptr validation, and EOF timing (c-parse-record, c-stream-report)
export const recordLines = [
  { text: '  Mesa   -2  ', note: 'valid with spaces' },
  { text: 'Mesa 3.5', note: 'decimal after integer' },
  { text: 'abcdefghijklmno7', note: '16 chars ending in digit' },
  { text: 'Mesa 3 extra', note: 'trailing token' },
  { text: '', note: 'blank line' },
  { text: '<EOF after line 4>', note: 'end of input stream', isEof: true }
]
export const recordParsers = [
  'Guarded (%16s %ld %c + strlen <= 15 / strtol endptr)',
  'Naive (%15s %ld without trailing/width guard)'
]
export const recordLoops = [
  'while (fgets(line, sizeof line, in) != NULL)',
  'while (!feof(in))  [checks before reading]'
]

export function recordParserTrace(lineIdx, parser, loopMode) {
  const entry = recordLines[lineIdx], lineText = entry.text, guarded = parser === 0
  if (entry.isEof) {
    const bug = loopMode === 1
    return {
      isEof: true, isBlank: false, bug, tok: '—', tokStart: -1, tokEnd: -1, numStart: -1, numEnd: -1, badPos: -1,
      amount: '—', extra: '—', endptrDesc: 'EOF', count: 0, accepted: false, outModified: false,
      summary: bug
        ? 'feof(in) is still 0 before the failed read, so the loop enters one time too many, fgets returns NULL leaving the stale previous line in buf, and line 4 is double-counted!'
        : 'fgets(line, sizeof line, in) attempts the read, hits EOF, and returns NULL immediately; the loop exits cleanly with no phantom iteration.'
    }
  }
  const trimmed = lineText.trim()
  if (!trimmed) {
    return {
      isEof: false, isBlank: true, bug: false, tok: 'none', tokStart: -1, tokEnd: -1, numStart: -1, numEnd: -1, badPos: -1,
      amount: '—', extra: '—', endptrDesc: 'skipped', count: 0, accepted: false, outModified: false,
      summary: 'Blank line: physical line number still increments before skipping via sscanf(line, " %c", &first) != 1, so later line numbers stay exact.' +
        (loopMode === 1 ? ' (Note: while (!feof(in)) only misfires once the stream reaches EOF.)' : '')
    }
  }
  const width = guarded ? 16 : 15
  const wordMatch = lineText.match(new RegExp('^(\\s*)(\\S{1,' + width + '})'))
  const leadLen = wordMatch ? wordMatch[1].length : 0
  const tok = wordMatch ? wordMatch[2] : ''
  const tokStart = tok ? leadLen : -1
  const tokEnd = tok ? leadLen + tok.length : -1
  const afterWord = wordMatch ? lineText.slice(wordMatch[0].length) : lineText
  const numMatch = afterWord.match(/^(\s*)([+-]?\d+)/)
  const amount = numMatch ? numMatch[2] : null
  const numStart = numMatch ? tokEnd + numMatch[1].length : -1
  const numEnd = numMatch ? numStart + amount.length : -1
  const afterNum = numMatch ? afterWord.slice(numMatch[0].length) : afterWord
  const extraMatch = afterNum.match(/^(\s*)(\S)/)
  const extra = extraMatch ? extraMatch[2] : null
  const badPos = tok.length > 15 ? tokStart + 15 : extra ? numEnd + extraMatch[1].length : -1
  const endptrDesc = amount === null ? 'no digits' : extra ? '*endptr=\'' + afterNum[0] + '\'' : '*endptr=end'
  const count = (tok ? 1 : 0) + (amount !== null ? 1 : 0) + (guarded && amount !== null && extra !== null ? 1 : 0)
  const accepted = guarded ? (count === 2 && tok.length <= 15) : (tok.length > 0 && amount !== null)
  const outModified = accepted || (!guarded && tok.length > 0)
  let summary
  if (accepted) {
    if (guarded) {
      summary = 'Accepted: word="' + tok + '" (len ' + tok.length + ' <= 15), amount=' + amount + ', endptr/trailing check sees end of line (sscanf count = 2). Local struct copied to *out atomically.'
    } else if (tok.length === 15 && /^\S/.test(afterWord)) {
      summary = 'BUGGY ACCEPT: %15s stopped mid-word at "' + tok + '", and %ld/strtol read "' + amount + '" from the unconsumed tail "' + afterWord + '"!'
    } else {
      summary = 'BUGGY ACCEPT: %ld (and strtol without checking *endptr) parsed "' + amount + '" and ignored trailing "' + afterNum + '"!'
    }
  } else {
    summary = 'Refused (count = ' + count + (tok.length > 15 ? ', strlen(word) = ' + tok.length + ' > 15' : '') + (extra ? ', trailing char \'' + extra + '\' at endptr' : '') + '). ' +
      (guarded ? '*out stays unchanged because local struct r is written to *out only on success.' : 'Naive parser left partial fields in *out!')
  }
  return { isEof: false, isBlank: false, bug: false, tok, tokStart, tokEnd, numStart, numEnd, badPos, amount: amount ?? 'none', extra: extra ?? 'end', endptrDesc, count, accepted, outModified, summary }
}

function recordParserFigure(s) {
  const t = recordParserTrace(s.lineIdx, s.parser, s.loopMode)
  const raw = recordLines[s.lineIdx].text
  const shown = t.isEof ? 'EOF' : (raw || '(empty)')
  let body = label(14, 18, escapeText('Input: ' + (t.isEof ? '<EOF after line 4>' : '"' + shown + '"')), 'start')
  const w = 21, x = k => 14 + k * 23
  if (t.isEof) {
    body += '<rect class="' + (t.bug ? 'study-above study-probe' : 'study-open') + '" x="14" y="28" width="64" height="26" rx="3"/>' +
      label(46, 45, escapeText('<EOF>'), 'middle')
  } else {
    const cells = [...(raw || ' ')].slice(0, 16)
    cells.forEach((ch, k) => {
      const cls = k === t.badPos ? 'study-above study-probe'
        : (k >= t.numStart && k < t.numEnd) ? 'study-carried'
          : (k >= t.tokStart && k < t.tokEnd) ? 'study-below' : 'study-open'
      body += '<rect class="' + cls + '" x="' + x(k) + '" y="28" width="' + w + '" height="26" rx="2"/>' +
        label(x(k) + w / 2, 45, escapeText(ch === ' ' ? '·' : ch), 'middle')
    })
    if (raw.length > 16) body += label(x(16) + 4, 45, '…', 'start')
  }
  const boxes = [
    ['Token / word', t.tok, t.tok.length > 15 ? 'study-above' : 'study-below'],
    ['Amount / endptr', t.isEof ? '—' : String(t.amount) + ' (' + t.endptrDesc + ')', t.amount === 'none' ? 'study-above' : 'study-below'],
    ['Trailing / EOF', t.isEof ? (t.bug ? 'stale repeat!' : 'clean stop') : String(t.extra), (t.extra !== 'end' && t.extra !== '—') || t.bug ? 'study-above study-probe' : 'study-open']
  ]
  boxes.forEach(([title, val, cls], idx) => {
    const bx = 14 + idx * 136
    body += '<rect class="' + cls + '" x="' + bx + '" y="70" width="128" height="44" rx="4"/>' +
      label(bx + 64, 86, escapeText(title), 'middle', 'study-tick') +
      label(bx + 64, 104, escapeText(val.length > 16 ? val.slice(0, 15) + '…' : val), 'middle')
  })
  const verdict = t.isEof ? (t.bug ? 'feof() BUG: extra iteration with stale line' : 'fgets() returns NULL -> stops cleanly')
    : t.isBlank ? 'Blank line: increment line#, skip'
      : (t.accepted ? 'ACCEPTED (*out updated)' : 'REFUSED (*out preserved)')
  body += '<rect class="' + (t.bug || (!t.accepted && !t.isBlank) ? 'study-above' : 'study-below') + '" x="14" y="126" width="400" height="28" rx="4"/>' +
    label(214, 144, escapeText(verdict), 'middle')
  return {
    plot: svg(428, 166, 'Record parser and stream loop state for ' + shown, body),
    result: t.summary,
    detail: '<p class="small">Guarded parsing reads 16 chars into <code>char word[17]</code>, rejects <code>strlen(word) &gt; 15</code>, checks trailing text via <code>%c</code> or <code>strtol(..., &amp;endptr, 10)</code> (<code>' + escapeText(t.endptrDesc) + '</code>), and drives the loop on <code>fgets(...) != NULL</code>.</p>'
  }
}

cFigures.cRecordParser = {
  title: 'Trace record cursors, endptr guards, and EOF timing',
  prompt: 'Inspect tricky lines with both the guarded and naive parsers, then test EOF with fgets() != NULL against !feof(in). Which inputs fool a naive %15s %ld parser?',
  presets: [
    { label: 'Valid: "  Mesa   -2  "', values: { lineIdx: 0, parser: 0, loopMode: 0 } },
    { label: 'Decimal trap: "Mesa 3.5"', values: { lineIdx: 1, parser: 0, loopMode: 0 } },
    { label: 'Naive %15s splits word!', values: { lineIdx: 2, parser: 1, loopMode: 0 } },
    { label: 'Guarded rejects 16-char token', values: { lineIdx: 2, parser: 0, loopMode: 0 } },
    { label: 'Trailing token: "Mesa 3 extra"', values: { lineIdx: 3, parser: 0, loopMode: 0 } },
    { label: 'feof() before-read bug', values: { lineIdx: 5, parser: 0, loopMode: 1 } }
  ],
  controls: [
    choice('lineIdx', 'Stream input', recordLines.map(l => (l.isEof ? l.text : '"' + l.text + '"') + ' — ' + l.note)),
    choice('parser', 'Parser rule', recordParsers),
    choice('loopMode', 'Stream EOF check', recordLoops)
  ],
  draw: recordParserFigure,
  key: 'Top row: character cells of the line (word token, number digits, and offending cursor). Middle boxes: scanned word token, parsed number/endptr cursor, and trailing character or EOF state. Bottom bar: accept/refuse and *out safety.',
  places: { lesson: ['c-parse-record', 'c-stream-report'] }
}
