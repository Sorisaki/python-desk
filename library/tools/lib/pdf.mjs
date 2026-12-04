// Lean PDF outline & text extraction helper: prioritizes local pdftotext/pdfinfo/mutool,
// falling back to minimal pure-Node FlateDecode + BT/ET stream extraction with no CMap engine.
import { execFileSync, spawnSync } from 'node:child_process'
import { closeSync, openSync, readFileSync, readSync } from 'node:fs'
import { inflateSync } from 'node:zlib'

export const PDF_FALLBACK_HINT =
  'Pure-Node PDF fallback is approximate for math/tables; install poppler-utils (pdftotext/pdfinfo) or mupdf-tools (mutool) for page-accurate extraction.'

let cachedTools = null

function hasBinary (cmd, args = ['-v']) {
  const res = spawnSync(cmd, args, { stdio: 'ignore' })
  return res.error?.code !== 'ENOENT'
}

export function detectPdfTools (overrides = null) {
  if (overrides && typeof overrides === 'object') {
    const mutool = Boolean(overrides.mutool)
    const pdftotext = Boolean(overrides.pdftotext)
    const pdfinfo = Boolean(overrides.pdfinfo)
    return {
      mutool,
      pdftotext,
      pdfinfo,
      preferred: pdftotext ? 'pdftotext' : mutool ? 'mutool' : 'pure-node-fallback'
    }
  }
  if (!cachedTools) {
    const mutool = hasBinary('mutool', ['-v'])
    const pdftotext = hasBinary('pdftotext', ['-v'])
    const pdfinfo = hasBinary('pdfinfo', ['-v'])
    cachedTools = {
      mutool,
      pdftotext,
      pdfinfo,
      preferred: pdftotext ? 'pdftotext' : mutool ? 'mutool' : 'pure-node-fallback'
    }
  }
  return cachedTools
}

function assertPdfMagic (pdfPath) {
  const fd = openSync(pdfPath, 'r')
  try {
    const head = Buffer.alloc(5)
    const n = readSync(fd, head, 0, 5, 0)
    if (head.subarray(0, n).toString('latin1') !== '%PDF-') {
      throw new Error(`Not a valid PDF file (missing %PDF- header): ${pdfPath}`)
    }
  } finally {
    closeSync(fd)
  }
}

function decodePdfLiteral (str) {
  return str
    .replace(/\\([nrtbf()\\])/g, (_, c) => ({ n: '\n', r: '\r', t: '\t', b: '', f: '', '(': '(', ')': ')', '\\': '\\' })[c])
    .replace(/\\[0-7]{1,3}/g, (m) => String.fromCharCode(parseInt(m.slice(1), 8)))
}

function decodePdfHexTitle (hex) {
  const clean = hex.replace(/\s+/g, '')
  if (clean.length % 2 !== 0) return ''
  const bytes = Buffer.from(clean, 'hex')
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let text = ''
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      text += String.fromCharCode((bytes[i] << 8) | bytes[i + 1])
    }
    return text.trim()
  }
  return bytes.toString('latin1').trim()
}

export function extractPureNodePdfText (buffer) {
  const buf = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer)
  const chunks = []
  let offset = 0

  while (true) {
    const start = buf.indexOf('stream', offset)
    if (start < 0) break
    let pos = start + 6
    if (buf[pos] === 0x0d) pos++
    if (buf[pos] === 0x0a) pos++
    const end = buf.indexOf('endstream', pos)
    if (end < 0) break
    const raw = buf.subarray(pos, end)
    try {
      chunks.push(inflateSync(raw).toString('latin1'))
    } catch {
      const text = raw.toString('latin1')
      if (text.includes('BT')) chunks.push(text)
    }
    offset = end + 9
  }

  let out = ''
  for (const chunk of chunks) {
    for (const block of chunk.matchAll(/BT([\s\S]*?)ET/g)) {
      const body = block[1]
      for (const show of body.matchAll(/\(((?:\\.|[^\\()])*)\)\s*Tj|\[((?:[^\][]|\\.)*)\]\s*TJ|T\*|Td|TD/g)) {
        if (show[1] !== undefined) out += decodePdfLiteral(show[1])
        else if (show[2] !== undefined) {
          for (const part of show[2].matchAll(/\(((?:\\.|[^\\()])*)\)/g)) {
            out += decodePdfLiteral(part[1])
          }
        } else if (show[0] === 'T*') {
          out += '\n'
        } else {
          out += ' '
        }
      }
      out += '\n'
    }
  }
  return out.replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
}

function parseMutoolOutline (raw) {
  const entries = []
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue
    const match = /^([\t| -]*)"((?:\\.|[^"])*)"(?:\s+#page=(\d+)|\s+#(\d+))?/.exec(line)
    if (!match) continue
    const prefix = match[1] || ''
    const tabs = (prefix.match(/\t/g) || []).length
    const level = Math.max(1, tabs + 1)
    const title = match[2].replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim()
    const pageStr = match[3] || match[4]
    const page = pageStr ? Number(pageStr) : null
    if (title) {
      entries.push({ level, title, page: Number.isFinite(page) ? page : null })
    }
    if (entries.length >= 500) break
  }
  return entries
}

function parsePureNodeOutline (rawLatin1) {
  const pageNumbersByObjId = new Map()
  let pageCounter = 0
  for (const objMatch of rawLatin1.matchAll(/(\d+)\s+\d+\s+obj\b([\s\S]*?)endobj/g)) {
    const objId = objMatch[1]
    const body = objMatch[2]
    if (/\/Type\s*\/Page\b(?!s)/.test(body)) {
      pageCounter++
      pageNumbersByObjId.set(objId, pageCounter)
    }
  }

  const outlineObjs = new Map()
  for (const objMatch of rawLatin1.matchAll(/(\d+)\s+\d+\s+obj\b([\s\S]*?)endobj/g)) {
    const objId = objMatch[1]
    const body = objMatch[2]
    let title = null
    const litTitle = /\/Title\s*\(((?:\\.|[^\\()])*)\)/.exec(body)
    const hexTitle = /\/Title\s*<([0-9A-Fa-f\s]+)>/.exec(body)
    if (litTitle) title = decodePdfLiteral(litTitle[1]).trim()
    else if (hexTitle) title = decodePdfHexTitle(hexTitle[1])
    if (!title) continue

    const parentMatch = /\/Parent\s+(\d+)\s+\d+\s+R/.exec(body)
    const destMatch = /\/Dest\s*\[\s*(\d+)\s+\d+\s+R/.exec(body)
    const page = destMatch ? (pageNumbersByObjId.get(destMatch[1]) ?? null) : null
    outlineObjs.set(objId, {
      id: objId,
      parentId: parentMatch ? parentMatch[1] : null,
      title,
      page
    })
  }

  const computeLevel = (item) => {
    let depth = 1
    let cur = item.parentId
    const seen = new Set([item.id])
    while (cur && outlineObjs.has(cur) && !seen.has(cur)) {
      seen.add(cur)
      depth++
      cur = outlineObjs.get(cur).parentId
    }
    return depth
  }

  const entries = []
  for (const item of outlineObjs.values()) {
    entries.push({
      level: computeLevel(item),
      title: item.title,
      page: item.page
    })
    if (entries.length >= 500) break
  }
  return entries
}

export function inspectPdfOutline (pdfPath, options = {}) {
  assertPdfMagic(pdfPath)
  const tools = options.tools ?? detectPdfTools()

  let pageCount = null
  let outline = []
  let engine = 'pure-node-fallback'
  let rawCache = null

  const getRaw = () => {
    if (rawCache === null) rawCache = readFileSync(pdfPath).toString('latin1')
    return rawCache
  }

  if (tools.pdfinfo) {
    try {
      const infoOut = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 })
      const pm = /^Pages:\s*(\d+)/m.exec(infoOut)
      if (pm) pageCount = Number(pm[1])
      engine = 'pdfinfo'
    } catch {
      // Fallback below
    }
  }

  if (pageCount === null && tools.mutool) {
    try {
      const infoOut = execFileSync('mutool', ['info', pdfPath], { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 })
      const pm = /^Pages:\s*(\d+)/m.exec(infoOut)
      if (pm) pageCount = Number(pm[1])
      engine = 'mutool'
    } catch {
      // Fallback below
    }
  }

  if (pageCount === null) {
    const raw = getRaw()
    const directPages = (raw.match(/\/Type\s*\/Page\b(?!s)/g) || []).length
    if (directPages > 0) {
      pageCount = directPages
    } else {
      const counts = [...raw.matchAll(/\/Count\s+(\d+)/g)].map((m) => Number(m[1]))
      pageCount = counts.length ? Math.max(...counts) : null
    }
  }

  if (tools.mutool) {
    try {
      const outlineOut = execFileSync('mutool', ['show', pdfPath, 'outline'], {
        encoding: 'utf8',
        maxBuffer: 8 * 1024 * 1024
      })
      outline = parseMutoolOutline(outlineOut)
      engine = 'mutool'
    } catch {
      outline = parsePureNodeOutline(getRaw())
    }
  } else {
    outline = parsePureNodeOutline(getRaw())
  }

  return {
    pageCount,
    engine,
    hint: (tools.mutool || tools.pdftotext) ? null : PDF_FALLBACK_HINT,
    outline
  }
}

export function extractPdfText (pdfPath, options = {}) {
  assertPdfMagic(pdfPath)
  const tools = options.tools ?? detectPdfTools()
  const maxChars = Number.isFinite(options.maxChars) ? Math.max(100, options.maxChars) : 16000
  const startPage = options.startPage ? Number(options.startPage) : null
  const endPage = options.endPage ? Number(options.endPage) : null

  if (startPage !== null && (!Number.isInteger(startPage) || startPage < 1)) {
    throw new Error(`Invalid startPage: ${options.startPage}`)
  }
  if (endPage !== null && (!Number.isInteger(endPage) || endPage < (startPage ?? 1))) {
    throw new Error(`Invalid endPage: ${options.endPage}`)
  }

  const pageRange = startPage || endPage
    ? `${startPage ?? 1}-${endPage ?? startPage}`
    : null

  let rawText = ''
  let engine = 'pure-node-fallback'
  let hint = null

  if (tools.pdftotext) {
    const cliArgs = []
    if (startPage) cliArgs.push('-f', String(startPage))
    if (endPage) cliArgs.push('-l', String(endPage))
    cliArgs.push(pdfPath, '-')
    rawText = execFileSync('pdftotext', cliArgs, {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024
    })
    engine = 'pdftotext'
  } else if (tools.mutool) {
    const cliArgs = ['draw', '-F', 'txt', pdfPath]
    if (pageRange) cliArgs.push(pageRange)
    rawText = execFileSync('mutool', cliArgs, {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024
    })
    engine = 'mutool'
  } else {
    if (startPage !== null || endPage !== null) {
      throw new Error(
        `Page-range PDF extraction (--pages ${pageRange}) requires pdftotext (poppler-utils) or mutool (mupdf-tools). ` +
        'Install one of them for page-accurate slicing, or omit --pages to inspect an approximate pure-Node stream slice.'
      )
    }
    rawText = extractPureNodePdfText(readFileSync(pdfPath))
    engine = 'pure-node-fallback'
    hint = PDF_FALLBACK_HINT
  }

  const normalized = rawText.replace(/\r\n/g, '\n').trim()
  const truncated = normalized.length > maxChars
  return {
    text: truncated ? normalized.slice(0, maxChars) : normalized,
    engine,
    truncated,
    hint,
    pageRange
  }
}
