// Typesets plain-text equations as MathML, so the equations written in lesson prose read like printed maths.
// The input is ordinary Unicode as an author types it: a/b becomes a fraction (each side is the run of symbols
// touching the slash, so "nv/(2L)" and "∂y/∂t" both work and a space ends a run), x² and x^(n+1) become
// superscripts, ω₀ and v_final subscripts, √(k/m) a radical, ∫₀ᴸ limits, [[a, b], [c, d]] a matrix, |…| a
// fenced group, and runs of English words stay upright text. Single letters are italic variables; sin, cos,
// det and friends are upright. Nothing is evaluated: the output only changes how the text is drawn.
const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const FUNCS = new Set(['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'det', 'gcd', 'lcm', 'proj', 'Re', 'Im', 'diag', 'tridiag', 'exp', 'ln', 'log', 'max', 'min', 'sinh', 'cosh', 'tanh', 'arctan', 'lim'])
const INDEX_PAIRS = new Set(['mn', 'nm', 'ij', 'ji', 'jk', 'kj', 'kl', 'ik', 'mk', 'nk'])
const SHORT_WORDS = new Set(['to', 'of', 'in', 'at', 'on', 'if', 'by', 'is', 'an', 'or', 'as', 'so', 'be', 'no'])
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', 'ⁿ': 'n', 'ⁱ': 'i', 'ᵏ': 'k', 'ᵗ': 't', 'ᴸ': 'L', 'ᵀ': 'T', 'ʳ': 'r', 'ˣ': 'x' }
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '−', 'ₙ': 'n', 'ₖ': 'k', 'ᵢ': 'i', 'ⱼ': 'j', 'ₓ': 'x', 'ᵧ': 'y', 'ₘ': 'm', 'ₜ': 't', 'ₚ': 'p', 'ₛ': 's', 'ₑ': 'e', 'ₐ': 'a', 'ₒ': 'o', 'ᵣ': 'r', 'ₗ': 'l', 'ₕ': 'h' }
const OPS = '=+−-·×÷±∓<>≤≥≈≠∝→⇒⇔↦∈∀,;:!∂∇∫∮∑Σ∏…⊥∥/°%'
const LARGE = new Set(['∫', '∮', '∑', 'Σ', '∏'])
const isLetter = c => /\p{L}/u.test(c) && !(c in SUP) && !(c in SUB)
const isAscii = c => /[A-Za-z]/.test(c)
const mark = c => /\p{M}/u.test(c)

const mi = (name, normal) => `<mi${normal || [...name].filter(c => !mark(c)).length > 1 ? ' mathvariant="normal"' : ''}>${esc(name)}</mi>`
const mo = (op, extra = '') => `<mo${extra}>${esc(op === '-' ? '−' : op)}</mo>`
const mrow = parts => parts.length === 1 ? parts[0] : `<mrow>${parts.join('')}</mrow>`

// Split "[[a, b], [c, d]]" into rows of cell strings, honouring nested brackets.
function splitTop(text, separator) {
  const out = []; let depth = 0, start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if ('([{⟨'.includes(c)) depth++
    else if (')]}⟩'.includes(c)) depth--
    else if (depth === 0 && text.startsWith(separator, i)) { out.push(text.slice(start, i)); start = i + separator.length; i += separator.length - 1 }
  }
  out.push(text.slice(start))
  return out
}

// Tokens: { k: 'atom' | 'op' | 'space' | 'word', ml, inner? }. An atom may take scripts and joins fraction runs.
function tokens(src, { inScript = false } = {}) {
  const out = []
  let i = 0
  const chars = [...src]
  // A word may carry internal hyphens ("right-going").
  const peekWord = j => { let k = j; while (k < chars.length && (isAscii(chars[k]) || (chars[k] === '-' && isAscii(chars[k - 1] ?? '') && isAscii(chars[k + 1] ?? '')))) k++; return chars.slice(j, k).join('') }
  // Read a script argument after ^ or _: a bracketed group, or a run of letters and digits.
  const scriptArg = () => {
    if (chars[i] === '(' || chars[i] === '{') {
      const open = chars[i], close = open === '(' ? ')' : '}'
      let depth = 0, j = i
      for (; j < chars.length; j++) { if (chars[j] === open) depth++; else if (chars[j] === close && --depth === 0) break }
      const inside = chars.slice(i + 1, j).join(''); i = j + 1
      return render(inside, { inScript: true })
    }
    let j = i
    while (j < chars.length && /[\p{L}\p{N}⊥′±∓]/u.test(chars[j]) && !(chars[j] in SUP) && !(chars[j] in SUB)) j++
    let run = chars.slice(i, j).join('')
    // "μ_sN" means μ_s times N: a lower-case subscript stops before a capital.
    if (/^[a-z][A-Z]/.test(run)) run = run[0]
    i += [...run].length
    if (/^\d+$/.test(run)) return `<mn>${esc(run)}</mn>`
    // Index pairs such as δ_mn are italic letters; other words (R_eq, v_final) are upright labels.
    if (INDEX_PAIRS.has(run)) return [...run].map(letter => mi(letter)).join('')
    return mi(run, run.length > 1)
  }
  const attach = (kind, arg) => {
    let last = out.length - 1
    if (last < 0 || out[last].k === 'space' || out[last].k === 'word') { out.push({ k: 'atom', ml: `<mrow/>` }); last = out.length - 1 }
    const base = out[last]
    if (kind === 'sup' && base.sub && !base.sup) base.ml = `<msubsup>${base.base}${base.sub}<mrow>${arg}</mrow></msubsup>`, base.sup = arg
    else if (kind === 'sub' && base.sup && !base.sub) base.ml = `<msubsup>${base.base}<mrow>${arg}</mrow>${base.sup}</msubsup>`, base.sub = arg
    else {
      base.base = base.ml
      base.ml = kind === 'sup' ? `<msup>${base.ml}<mrow>${arg}</mrow></msup>` : `<msub>${base.ml}<mrow>${arg}</mrow></msub>`
      base[kind] = `<mrow>${arg}</mrow>`
    }
    base.k = base.k === 'op' ? 'atom' : base.k
  }
  while (i < chars.length) {
    const c = chars[i]
    if (c === ' ' || c === ' ') { if (out.at(-1)?.k !== 'space') out.push({ k: 'space' }); i++; continue }
    if (c === '[' && chars[i + 1] === '[') {
      let depth = 0, j = i
      for (; j < chars.length; j++) { if (chars[j] === '[') depth++; else if (chars[j] === ']' && --depth === 0) break }
      const body = chars.slice(i + 1, j).join('')
      const rows = splitTop(body, ',').map(row => row.trim().replace(/^\[|\]$/g, '')).map(row => splitTop(row, ',').map(cell => render(cell.trim(), { inScript })))
      out.push({ k: 'atom', ml: `<mrow class="stage-mat"><mtable>${rows.map(row => '<mtr>' + row.map(cell => '<mtd>' + cell + '</mtd>').join('') + '</mtr>').join('')}</mtable></mrow>` })
      i = j + 1; continue
    }
    if (c === '|' && !chars.includes('|', i + 1)) {
      // An augmented matrix has a single divider, not an absolute value.
      out.push({ k: 'op', ml: mo(c) }); i++; continue
    }
    if ('([{⟨|'.includes(c)) {
      const close = { '(': ')', '[': ']', '{': '}', '⟨': '⟩', '|': '|' }[c]
      let depth = 0, j = i
      for (; j < chars.length; j++) {
        if (c === '|') { if (j > i && chars[j] === '|') break; continue }
        if (chars[j] === c) depth++; else if (chars[j] === close && --depth === 0) break
      }
      const inside = chars.slice(i + 1, j).join('')
      const fenceOpen = c === '{' ? '' : c, fenceClose = c === '{' ? '' : close
      out.push({ k: 'atom', inner: c === '(' ? inside : undefined, ml: mrow([...(fenceOpen ? [mo(fenceOpen, ' stretchy="false"')] : []), render(inside, { inScript, bare: true, inline: c === '(' }), ...(fenceClose ? [mo(fenceClose, ' stretchy="false"')] : [])]) })
      i = j + 1; continue
    }
    if (c === '^' || c === '_') { i++; attach(c === '^' ? 'sup' : 'sub', scriptArg()); continue }
    if (c in SUP && out.length && out.at(-1).k !== 'space') {
      let run = ''; while (i < chars.length && chars[i] in SUP) run += SUP[chars[i++]]
      attach('sup', run === '′' || run === '′′' ? `<mo>${run}</mo>` : render(run, { inScript: true })); continue
    }
    if (c in SUB && out.length && out.at(-1).k !== 'space') {
      let run = ''; while (i < chars.length && chars[i] in SUB) run += SUB[chars[i++]]
      attach('sub', render(run, { inScript: true })); continue
    }
    if (c === '√') {
      i++
      const before = out.length
      if (chars[i] === '(') {
        let depth = 0, j = i
        for (; j < chars.length; j++) { if (chars[j] === '(') depth++; else if (chars[j] === ')' && --depth === 0) break }
        out.push({ k: 'atom', ml: `<msqrt>${render(chars.slice(i + 1, j).join(''), { inScript, bare: true })}</msqrt>` }); i = j + 1
      } else {
        // The radicand is the letters and digits that follow, with their subscripts: √m₁ and √m_1 are roots of an indexed mass.
        let j = i; while (j < chars.length && (isLetter(chars[j]) || /\d/.test(chars[j]) || (j > i && chars[j] in SUB))) j++
        if (chars[j] === '_' && j > i) { j++; if (chars[j] === '(') { while (j < chars.length && chars[j] !== ')') j++; j++ } else while (j < chars.length && /[\p{L}\d]/u.test(chars[j])) j++ }
        out.push({ k: 'atom', ml: `<msqrt>${render(chars.slice(i, j).join(''), { inScript })}</msqrt>` }); i = j
      }
      if (out.length === before) out.push({ k: 'atom', ml: mo('√') })
      continue
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(chars[i + 1] ?? ''))) {
      let j = i; while (j < chars.length && /[\d.]/.test(chars[j])) j++
      if (chars[j - 1] === '.') j--
      out.push({ k: 'atom', ml: `<mn>${chars.slice(i, j).join('')}</mn>` }); i = j; continue
    }
    if ('½¼¾⅓'.includes(c)) { out.push({ k: 'atom', ml: `<mn>${c}</mn>` }); i++; continue }
    if (isAscii(c)) {
      const word = peekWord(i), spaced = (i === 0 || !/[\p{L}\p{N}]/u.test(chars[i - 1])) && !/[\p{L}\p{N}_^(]/u.test(chars[i + word.length] ?? ' ')
      // Function names are upright, with a thin space before and after (none before a bracket).
      if (FUNCS.has(word) && !isAscii(chars[i + word.length] ?? ' ')) {
        const gap = '<mspace width="0.17em"/>', next = (chars.slice(i + word.length).join('').match(/^\s*(.)/) ?? [])[1]
        const before = out.findLast(t => t.k !== 'space')?.k === 'atom'
        const after = next && !'(^_'.includes(next) && !(next in SUP) && !(next in SUB)
        out.push({ k: 'atom', func: true, ml: mrow([...(before ? [gap] : []), mi(word, true), ...(after ? [gap] : [])]) })
        i += word.length; continue
      }
      if (spaced && (word !== 'at' || out.findLast(t => t.k !== 'space')?.k !== 'op') && ((word.length >= 3 && /[aeiouy]/i.test(word)) || SHORT_WORDS.has(word))) {
        out.push({ k: 'word', ml: `<mtext> ${esc(word)} </mtext>` }); i += word.length; continue
      }
    }
    if (LARGE.has(c)) { out.push({ k: 'atom', ml: mo(c, ' largeop="false"') }); i++; continue }
    if (isLetter(c)) {
      let name = c; i++
      while (i < chars.length && mark(chars[i])) name += chars[i++]
      out.push({ k: 'atom', ml: mi(name, c === 'Δ' || c === 'π' ? false : undefined) }); continue
    }
    if (c === '/' && !inScript) { out.push({ k: 'slash' }); i++; continue }
    if (LARGE.has(c)) { out.push({ k: 'atom', ml: mo(c, ' largeop="false"') }); i++; continue }
    if (c === '∂' || c === '∇') { out.push({ k: 'atom', ml: mo(c, ' lspace="0" rspace="0"') }); i++; continue }
    // Primes sit on the line beside their letter, as in print: y′, φ″.
    if ('′″'.includes(c)) { out.push({ k: 'atom', ml: mo(c, ' lspace="0" rspace="0"') }); i++; continue }
    // Punctuation hugs what comes before it.
    if (',;:'.includes(c)) { out.push({ k: 'op', ml: mo(c, ' lspace="0"') }); i++; continue }
    // A minus with nothing before it, or straight after another sign, is a sign, not a subtraction: F = −kx.
    const prev = out.findLast(t => t.k !== 'space')
    if ('+−-±∓'.includes(c) && (!prev || prev.k === 'op')) { out.push({ k: 'op', ml: mo(c === '-' ? '−' : c, ' form="prefix" lspace="0" rspace="0.05em"') }); i++; continue }
    out.push({ k: 'op', ml: OPS.includes(c) || /\p{S}|\p{P}/u.test(c) ? mo(c) : `<mtext>${esc(c)}</mtext>` }); i++
  }
  // A lone "a" between two words is the article, not a variable ("for a constant force").
  const solid = j => out[j] && out[j].k !== 'space'
  for (let j = 0; j < out.length; j++) {
    if (out[j].ml === '<mi>a</mi>' && out[j - 1]?.k === 'space' && out[j + 1]?.k === 'space' && out[j - 2]?.k === 'word' && out[j + 2]?.k === 'word' && solid(j - 2)) out[j] = { k: 'word', ml: '<mtext>\u00a0a\u00a0</mtext>' }
  }
  return out
}

// Join tokens, turning each slash into a fraction of the atom runs that touch it.
// Inside a bracket (a function's argument, an exponent) a slash stays a slash: sin(nπx/L) reads best on one line.
function render(src, { inScript = false, bare = false, inline = false } = {}) {
  const list = tokens(src, { inScript })
  if (inline) list.forEach((t, j) => { if (t.k === 'slash') list[j] = { k: 'op', ml: mo('/', ' lspace="0.1em" rspace="0.1em"') } })
  for (let s = list.findIndex(t => t.k === 'slash'); s !== -1; s = list.findIndex(t => t.k === 'slash')) {
    let a = s; while (a > 0 && list[a - 1].k === 'atom') a--
    let b = s; while (b < list.length - 1 && list[b + 1].k === 'atom') b++
    const strip = run => run.length === 1 && run[0].inner !== undefined && !run[0].base ? render(run[0].inner, { bare: true }) : mrow(run.map(t => t.ml))
    const top = list.slice(a, s), bottom = list.slice(s + 1, b + 1)
    if (!top.length || !bottom.length) { list[s] = { k: 'op', ml: mo('/') }; continue }
    list.splice(a, b - a + 1, { k: 'atom', ml: `<mfrac>${strip(top)}${strip(bottom)}</mfrac>` })
  }
  const parts = list.filter(t => t.k !== 'space').map(t => t.ml)
  return bare ? mrow(parts.length ? parts : ['<mrow/>']) : mrow(parts.length ? parts : ['<mrow/>'])
}

// Chromium omits unlabelled MathML from the accessible names of headings
// and radio buttons. Keep the expression in the name alongside its MathML.
export function inlineMath(src) {
  const text = src.trim()
  return `<math class="prose-math" aria-label="${esc(text)}">${render(text)}</math>`
}
// A displayed equation line. A line with no mathematical sign at all stays a plain sentence.
// A prose label in front ("Series:") and a prose tail ("for a constant force") are set as text beside the maths,
// so a long line wraps between words instead of running out of its box.
const MATH_SIGN = /[=<>≤≥≈≠∝/^²³ⁿ₀-₉√∫Σ∂·×−+→⇔≡]/
const proseWord = w => /^[A-Za-z][a-z]*(-[a-z]+)*[,.;]?$/.test(w) && !/^[A-Z][,.;]?$/.test(w) && (w.replace(/[,.;]$/, '').length >= 3 || SHORT_WORDS.has(w.replace(/[,.;]$/, '')) || w === 'a')
export function splitEquation(src) {
  let text = String(src).trim(), head = '', tail = ''
  const label = text.match(/^([A-Z][A-Za-z -]*):\s+(.+)$/)
  if (label && label[1].split(' ').every(proseWord)) { head = `${label[1]}:`; text = label[2] }
  const words = text.split(' ')
  let k = words.length
  while (k > 1 && proseWord(words[k - 1])) k--
  // Keep a lone trailing article or one short word with the maths; a tail is at least two words.
  if (words.length - k >= 2 && MATH_SIGN.test(words.slice(0, k).join(' ')) && !/[=+−×÷·<>≤≥]$/.test(words[k - 1])) {
    tail = words.slice(k).join(' '); text = words.slice(0, k).join(' ')
    if (/,$/.test(text)) { text = text.slice(0, -1); tail = `, ${tail}` } else tail = ` ${tail}`
  }
  return { head, math: text, tail }
}
// In a narrow column, allow displayed derivations to wrap at relations.
// Keep both sides of a fraction, nested expressions and matrix rows intact.
function equationParts(src) {
  if (src.length < 24) return [src]
  const parts = []
  let depth = 0, start = 0
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if ('([{⟨'.includes(c)) depth++
    else if (')]}⟩'.includes(c)) depth--
    else if (!depth && '=→⇔⇒≈,'.includes(c)) {
      const cut = c === ',' ? i + 1 : i
      if (cut > start) parts.push(src.slice(start, cut).trim())
      start = cut
    }
  }
  parts.push(src.slice(start).trim())
  return parts
}

export function equationLine(src) {
  if (!MATH_SIGN.test(src)) return `<p>${esc(src)}</p>`
  const { head, math, tail } = splitEquation(src)
  const display = equationParts(math).map(part =>
    '<math class="prose-math prose-math-display">' + render(part) + '</math>').join(' ')
  return `<p class="prose-equation">${head ? `<span class="prose-equation-label">${esc(head)}</span> ` : ''}${display}${tail ? `<span class="prose-equation-note">${esc(tail)}</span>` : ''}</p>`
}
// Prose with $…$ spans typeset as maths; everything else is escaped text.
export const proseWithMath = (text, escapeText = esc) => String(text).split(/\$([^$]+)\$/).map((part, i) => i % 2 ? inlineMath(part) : escapeText(part)).join('')

// Older lesson paragraphs mix ordinary text and Unicode notation without delimiters.
// Only join complete operands across operators. Leave ambiguous words, units and
// code alone. Authors can use $…$ for notation outside this small grammar.
const mathToken = /(?:[a-zA-Z]+|[\p{Script=Greek}])(?:_[a-zA-Z0-9]+)?|\d+(?:\.\d+)?|[^\s]/gu
const sign = /^[=+−×÷·±∓<>≤≥≈≠∝→⇒⇔↦∈∣∤≡⊥∥/^]$/
// Include dotted and hatted Latin letters used for rates and unit vectors.
const symbol = /^(?:[\d½¼¾⅓√∂∇∫∮∑∏∞…\p{Script=Greek}]|(?![A-Za-z])\p{Script=Latin})/u
const script = t => /^[′″!°\p{M}]$/u.test(t) || Object.hasOwn(SUP, t) || Object.hasOwn(SUB, t)
const pairs = { '(': ')', '[': ']', '{': '}', '|': '|' }
const commonWords = new Set([...SHORT_WORDS, 'it', 'do', 'we', 'up', 'he', 'us', 'my', 'me', 'go', 'am', 'vs'])
function variable(word) {
  return /^(?:[A-Za-z]|d[A-Za-z])_[A-Za-z0-9]+$/.test(word) ||
    /^(?:mgy|IQR|[A-Za-z]{1,2})$/.test(word) && !commonWords.has(word.toLowerCase())
}

// A unit after a number or "in" is upright text, not a product or fraction of italic variables: 3 N·m, in kg/m³.
const unitName = '(?:[mckµμn]?[msg]|rad|sr|mol|min|h|[kmMG]?(?:N|J|W|V|A|C|F|T|K|H|S|Hz|Pa|eV)|Wb|Ω|°C)'
const unitPower = '(?:[⁻]?[²³⁴]|⁻¹)?'
const unitText = new RegExp(`^${unitName}${unitPower}(?:[·/]${unitName}${unitPower})*$`, 'u')
const isUnit = (src, before) => unitText.test(src) && /(?:[\d½¼¾⅓π] |\bin )$/u.test(before)

function unmarkedMath(text) {
  const tokens = [...text.matchAll(mathToken)]
  const at = i => tokens[i]?.[0] ?? ''
  const end = i => tokens[i].index + at(i).length
  // Balanced groups can include tuples, matrices, function calls and nested expressions.
  function group(i, depth = 0) {
    const close = pairs[at(i)]
    if (!Object.hasOwn(pairs, at(i)) || depth > 5) return i
    let j = i + 1
    while (j < tokens.length && at(j) !== close) {
      const t = at(j)
      if (Object.hasOwn(pairs, t)) {
        const next = group(j, depth + 1)
        if (next === j) return i
        j = next
      } else if (variable(t) || FUNCS.has(t) || symbol.test(t) || sign.test(t) ||
        script(t) || t === ',' || t === '-') j++
      else return i
    }
    return j < tokens.length && j > i + 1 ? j + 1 : i
  }

  function operand(start) {
    let i = start
    if (/^[+−±∓]$/.test(at(i))) i++
    const first = i
    while (i < tokens.length) {
      const t = at(i)
      if (i > first && end(i - 1) !== tokens[i].index) {
        if (t === 'min' && /^\d/.test(at(i - 1))) break
        if (!FUNCS.has(t) && !FUNCS.has(at(i - 1))) break
      }
      if (script(t)) {
        if (i === first) break
        i++
      } else if (variable(t) || symbol.test(t) || FUNCS.has(t) ||
        (t === 'at' && ['+', '−', '='].includes(at(i - 1)))) i++
      else {
        const next = group(i)
        if (next === i) break
        i = next
      }
    }
    return i === first ? start : i
  }

  let result = '', cursor = 0
  for (let i = 0; i < tokens.length;) {
    let j = operand(i)
    if (j === i) { i++; continue }
    while (sign.test(at(j)) || (at(j) === '-' && tokens[j].index > end(j - 1))) {
      const next = operand(j + 1)
      if (next === j + 1) break
      j = next
    }
    const start = tokens[i].index, stop = end(j - 1)
    const src = text.slice(start, stop)
    const expression = j > i + 1 || src.includes('_') || /[\p{Script=Greek}]/u.test(src)
    const literal = /^(?:[aA] log|[01]s|[23]D|0[xbo]\w+|[a-zA-Z]+\[.*\]|\[[a-zA-Z0-9]+\])$/.test(src)
    if (expression && !literal && !/^(?:m\/s²?|km\/h|kg·m\/s²?|N\/m|rad\/s²?|s\/m)$/.test(src) && !isUnit(src, text.slice(0, start))) {
      result += esc(text.slice(cursor, start))
      // A complete derivation after a colon or at the start of a sentence
      // gets its own line. Keep the full stop with the last term.
      const standalone = src.length >= 24 && /[=≈]/.test(src) &&
        /(?:^|[.:] )$/.test(text.slice(0, start)) && /^\.(?: |$)/.test(text.slice(stop))
      result += standalone ? '<span class="derivation">' + formula(src) + '.</span>' : formula(src)
      cursor = standalone ? stop + 1 : stop
    }
    i = j
  }
  return result + esc(text.slice(cursor))
}

function formula(src) {
  // A spaced slash between complete operands is a quotient too. Retain a
  // slash in a function argument and never collapse a Python // operator.
  return equationParts(src).map(part =>
    '<span class="inline-formula">' + inlineMath(part.replace(/ +\/ +/g, '/')) + '</span>'
  ).join(' ')
}

export function studyText(value) {
  // Protect code embedded in maths lessons, including Python's spaced XOR.
  const code = /(\b\w+ (?:\^|==|!=|\/\/|\*\*) \w+\b|\b\w{2,}_\w+\b|\b\w+\[[\w +\-*/]+\](?:\[[\w +\-*/]+\])*)/g
  return String(value ?? '').split(/\$([^$]+)\$/).map((s, i) => i % 2 ? formula(s) :
    s.split(code).map((part, j) => j % 2 ? '<code>' + esc(part) + '</code>' : unmarkedMath(part)).join('')
  ).join('')
}
