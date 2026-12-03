// Shared structured telemetry helpers for automated agent workflows
// (.github/workflows/live-responders.yml, .github/workflows/gemini-worker.yml)
// and the read-only audit CLI (tools/agent-audit.mjs).
//
// Every automated agent run emits:
//   1. One greppable stdout/stderr line: `AGENT_TELEMETRY {...}`
//   2. A compact Markdown table appended to GITHUB_STEP_SUMMARY
//   3. An optional JSON file uploaded as a 90-day Actions artifact
//
// Zero external dependencies; safe to copy to /tmp/trusted/ alongside
// responder-gate.mjs and gemini-worker.mjs before any untrusted patch/checkout.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

export const TELEMETRY_SCHEMA = 1
export const TELEMETRY_PREFIX = 'AGENT_TELEMETRY '

export function sanitizeTelemetryText(text, maxChars = 400) {
  const s = String(text ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/@(codex|claude|gemini)\b/gi, 'at-$1')
    .replace(/\s{2,}/g, ' ')
    .trim()
  if (s.length <= maxChars) return s
  return s.slice(0, Math.max(0, maxChars - 3)) + '...'
}

const numOrNull = value => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

const boolOrNull = value => {
  if (value === null || value === undefined || value === '') return null
  if (typeof value === 'boolean') return value
  if (value === 'true') return true
  if (value === 'false') return false
  return null
}

export function normalizeTokens(raw = {}) {
  const input = numOrNull(raw?.input ?? raw?.input_tokens ?? raw?.promptTokenCount)
  const output = numOrNull(raw?.output ?? raw?.output_tokens ?? raw?.candidatesTokenCount)
  const thoughts = numOrNull(raw?.thoughts ?? raw?.thoughtsTokenCount ?? raw?.reasoning_tokens)
  const cache_read = numOrNull(raw?.cache_read ?? raw?.cache_read_input_tokens ?? raw?.cachedContentTokenCount)
  const cache_write = numOrNull(raw?.cache_write ?? raw?.cache_creation_input_tokens)
  let total = numOrNull(raw?.total ?? raw?.total_tokens ?? raw?.totalTokenCount)
  if (total === null && [input, output, thoughts, cache_read, cache_write].some(v => v !== null)) {
    total = (input ?? 0) + (output ?? 0) + (thoughts ?? 0) + (cache_read ?? 0) + (cache_write ?? 0)
  }
  return { input, output, thoughts, cache_read, cache_write, total }
}

export function buildTelemetry(input = {}) {
  const tokens = normalizeTokens(input.tokens)
  const ctx = input.context_chars ?? {}
  return {
    schema: TELEMETRY_SCHEMA,
    timestamp: input.timestamp || new Date().toISOString(),
    run_id: String(input.run_id ?? ''),
    run_url: String(input.run_url ?? ''),
    workflow: String(input.workflow ?? ''),
    agent: String(input.agent ?? ''),
    event: String(input.event ?? ''),
    issue_or_pr: numOrNull(input.issue_or_pr),
    is_pr: boolOrNull(input.is_pr),
    trigger_comment_id: numOrNull(input.trigger_comment_id),
    hop: input.hop ? String(input.hop) : null,
    model: String(input.model ?? ''),
    model_version: String(input.model_version ?? ''),
    effort_or_thinking: String(input.effort_or_thinking ?? ''),
    status: String(input.status ?? 'unknown'),
    error_code: String(input.error_code ?? ''),
    error_summary: sanitizeTelemetryText(input.error_summary ?? '', 400),
    duration_ms: numOrNull(input.duration_ms),
    attempts: numOrNull(input.attempts),
    retry_statuses: Array.isArray(input.retry_statuses) ? input.retry_statuses.map(Number).filter(Number.isFinite) : [],
    turns: numOrNull(input.turns),
    tokens,
    cost_usd: numOrNull(input.cost_usd),
    context_chars: {
      guide: numOrNull(ctx.guide),
      thread: numOrNull(ctx.thread),
      diff: numOrNull(ctx.diff),
      reply: numOrNull(ctx.reply)
    },
    guides_loaded: Array.isArray(input.guides_loaded) ? input.guides_loaded.map(String) : [],
    tools_used: input.tools_used && typeof input.tools_used === 'object' ? input.tools_used : {},
    files_read: Array.isArray(input.files_read) ? input.files_read.map(String).slice(0, 30) : [],
    files_changed: numOrNull(input.files_changed),
    held_back_files: numOrNull(input.held_back_files),
    patch_bytes: numOrNull(input.patch_bytes),
    soft_denied_count: numOrNull(input.soft_denied_count),
    soft_denied: Array.isArray(input.soft_denied) ? input.soft_denied.map(s => sanitizeTelemetryText(s, 120)).slice(0, 20) : [],
    permission_denials_count: numOrNull(input.permission_denials_count),
    agy_version: String(input.agy_version ?? ''),
    agy_json_keys: Array.isArray(input.agy_json_keys) ? input.agy_json_keys.map(String).slice(0, 40) : [],
    pr_number: numOrNull(input.pr_number),
    branch: String(input.branch ?? ''),
    finish_reason: String(input.finish_reason ?? '')
  }
}

export function formatTelemetryLine(record) {
  return TELEMETRY_PREFIX + JSON.stringify(record)
}

export function parseTelemetryLines(logText) {
  const records = []
  for (const line of String(logText ?? '').split(/\r?\n/)) {
    const idx = line.indexOf(TELEMETRY_PREFIX)
    if (idx < 0) continue
    const raw = line.slice(idx + TELEMETRY_PREFIX.length).trim()
    try {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && parsed.schema === TELEMETRY_SCHEMA) records.push(parsed)
    } catch {}
  }
  return records
}

function fmtDuration(ms) {
  if (ms === null || ms === undefined) return ''
  return ms >= 1000 ? (ms / 1000).toFixed(1) + ' s' : ms + ' ms'
}

function fmtTokens(t) {
  if (!t) return ''
  const parts = []
  if (t.input !== null) parts.push('in ' + t.input)
  if (t.output !== null) parts.push('out ' + t.output)
  if (t.thoughts !== null) parts.push('thoughts ' + t.thoughts)
  if (t.cache_read !== null) parts.push('cache_read ' + t.cache_read)
  if (t.cache_write !== null) parts.push('cache_write ' + t.cache_write)
  if (t.total !== null) parts.push('total ' + t.total)
  return parts.join(' · ')
}

export function formatStepSummary(record) {
  const r = record.schema === TELEMETRY_SCHEMA ? record : buildTelemetry(record)
  const rows = [
    ['Agent', r.agent || r.workflow],
    ['Status', r.status + (r.error_code ? ' (`' + r.error_code + '`)' : '')]
  ]
  if (r.issue_or_pr !== null) rows.push([r.is_pr ? 'Pull request' : 'Issue', '#' + r.issue_or_pr + (r.hop ? ' · hop ' + r.hop : '')])
  if (r.branch || r.pr_number !== null) rows.push(['Branch / PR', [r.branch ? '`' + r.branch + '`' : '', r.pr_number !== null ? '#' + r.pr_number : ''].filter(Boolean).join(' · ')])
  if (r.model) rows.push(['Model', '`' + r.model + '`' + (r.model_version && r.model_version !== r.model ? ' (`' + r.model_version + '`)' : '') + (r.effort_or_thinking ? ' · ' + r.effort_or_thinking : '')])
  if (r.duration_ms !== null) rows.push(['Duration', fmtDuration(r.duration_ms)])
  if (r.attempts !== null) rows.push(['Attempts', String(r.attempts) + (r.retry_statuses.length ? ' (' + r.retry_statuses.join(' → ') + ')' : '')])
  if (r.turns !== null) rows.push(['Turns', String(r.turns)])
  const tok = fmtTokens(r.tokens)
  if (tok) rows.push(['Tokens', tok])
  if (r.cost_usd !== null) rows.push(['Cost (USD)', '$' + r.cost_usd.toFixed(4)])
  const ctxParts = Object.entries(r.context_chars).filter(([, v]) => v !== null).map(([k, v]) => k + ' ' + v)
  if (ctxParts.length) rows.push(['Context chars', ctxParts.join(' · ') + (r.guides_loaded.length ? ' (' + r.guides_loaded.join(', ') + ')' : '')])
  const toolParts = Object.entries(r.tools_used).map(([k, v]) => k + '×' + v)
  if (toolParts.length) rows.push(['Tools', toolParts.join(', ')])
  if (r.files_read.length) rows.push(['Files read', r.files_read.map(f => '`' + f + '`').join(', ')])
  if (r.files_changed !== null) {
    rows.push(['Patch', r.files_changed + ' file(s)' +
      (r.held_back_files ? ', ' + r.held_back_files + ' held back' : '') +
      (r.patch_bytes !== null ? ', ' + r.patch_bytes + ' B' : '')])
  }
  if (r.soft_denied_count) rows.push(['Soft-denied cmds', String(r.soft_denied_count)])
  if (r.permission_denials_count) rows.push(['Permission denials', String(r.permission_denials_count)])
  if (r.agy_version) rows.push(['Antigravity CLI', '`' + r.agy_version + '`' + (r.agy_json_keys.length ? ' · keys: `' + r.agy_json_keys.join('`, `') + '`' : '')])
  if (r.finish_reason) rows.push(['Finish reason', '`' + r.finish_reason + '`'])
  if (r.error_summary) rows.push(['Error', r.error_summary.replace(/\|/g, '\\|')])
  const lines = [
    '### Agent telemetry · ' + (r.agent || r.workflow || 'run'),
    '',
    '| Metric | Value |',
    '| --- | --- |',
    ...rows.map(([k, v]) => '| ' + k + ' | ' + String(v).replace(/\r?\n/g, ' ') + ' |'),
    ''
  ]
  return lines.join('\n')
}

export function writeTelemetry({ record, jsonFile = '', summaryFile = '', stream = process.stdout }) {
  const normalized = record.schema === TELEMETRY_SCHEMA ? record : buildTelemetry(record)
  if (jsonFile) {
    mkdirSync(dirname(jsonFile), { recursive: true })
    writeFileSync(jsonFile, JSON.stringify(normalized, null, 2) + '\n')
  }
  if (summaryFile) {
    appendFileSync(summaryFile, formatStepSummary(normalized))
  }
  if (stream) {
    stream.write(formatTelemetryLine(normalized) + '\n')
  }
  return normalized
}

// Parse claude-code-action's execution file (JSON array, object, or JSONL).
// Extracts model, turns, duration, USD cost, token breakdown, tools used, and
// repo-relative files read before the runner destroys the temp file.
export function extractClaudeTelemetry(executionFile, workspacePrefix = '') {
  const empty = {
    model: '',
    duration_ms: null,
    turns: null,
    cost_usd: null,
    permission_denials_count: null,
    tokens: normalizeTokens({}),
    tools_used: {},
    files_read: [],
    is_error: false,
    error_summary: ''
  }
  if (!executionFile || !existsSync(executionFile)) return empty
  const rawText = readFileSync(executionFile, 'utf8').trim()
  if (!rawText) return empty
  let entries = []
  try {
    const parsed = JSON.parse(rawText)
    entries = Array.isArray(parsed) ? parsed : [parsed]
  } catch {
    entries = rawText.split(/\r?\n/).map(line => {
      try { return JSON.parse(line) } catch { return null }
    }).filter(Boolean)
  }
  if (!entries.length) return empty

  let model = ''
  let resultEntry = null
  const toolsUsed = {}
  const filesRead = new Set()
  const sumUsage = { input: 0, output: 0, cache_read: 0, cache_write: 0, seen: false }

  const stripWorkspace = p => {
    const s = String(p ?? '').replaceAll('\\', '/')
    if (workspacePrefix && s.startsWith(workspacePrefix)) return s.slice(workspacePrefix.length).replace(/^\/+/, '')
    const marker = '/python-desk/python-desk/'
    const idx = s.indexOf(marker)
    return idx >= 0 ? s.slice(idx + marker.length) : s
  }

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue
    if (entry.type === 'system' && typeof entry.model === 'string') model = entry.model
    if (entry.type === 'result') resultEntry = entry
    const msg = entry.message ?? entry
    if (entry.type === 'assistant' && msg?.usage && typeof msg.usage === 'object') {
      sumUsage.seen = true
      sumUsage.input += Number(msg.usage.input_tokens ?? 0)
      sumUsage.output += Number(msg.usage.output_tokens ?? 0)
      sumUsage.cache_read += Number(msg.usage.cache_read_input_tokens ?? 0)
      sumUsage.cache_write += Number(msg.usage.cache_creation_input_tokens ?? 0)
    }
    const content = Array.isArray(msg?.content) ? msg.content : []
    for (const block of content) {
      if (block?.type !== 'tool_use' || typeof block.name !== 'string') continue
      toolsUsed[block.name] = (toolsUsed[block.name] ?? 0) + 1
      const path = block.input?.file_path ?? block.input?.path
      if (block.name === 'Read' && typeof path === 'string' && path.trim()) {
        filesRead.add(stripWorkspace(path.trim()))
      }
    }
  }

  let tokens = normalizeTokens({})
  if (resultEntry?.usage && typeof resultEntry.usage === 'object') {
    tokens = normalizeTokens(resultEntry.usage)
  } else if (resultEntry?.modelUsage && typeof resultEntry.modelUsage === 'object') {
    const models = Object.keys(resultEntry.modelUsage)
    if (!model && models.length) model = models[0]
    let input = 0, output = 0, cacheRead = 0, cacheWrite = 0, found = false
    for (const u of Object.values(resultEntry.modelUsage)) {
      if (!u || typeof u !== 'object') continue
      if (u.inputTokens !== undefined || u.outputTokens !== undefined) {
        found = true
        input += Number(u.inputTokens ?? 0)
        output += Number(u.outputTokens ?? 0)
        cacheRead += Number(u.cacheReadInputTokens ?? 0)
        cacheWrite += Number(u.cacheCreationInputTokens ?? 0)
      }
    }
    if (found) tokens = normalizeTokens({ input, output, cache_read: cacheRead, cache_write: cacheWrite })
  }
  if (tokens.total === null && sumUsage.seen) {
    tokens = normalizeTokens(sumUsage)
  }
  if (!model && resultEntry?.modelUsage) {
    model = Object.keys(resultEntry.modelUsage)[0] ?? ''
  }

  const isError = Boolean(resultEntry?.is_error) || (resultEntry?.subtype && resultEntry.subtype !== 'success')
  const errorSummary = isError
    ? sanitizeTelemetryText(resultEntry?.error ?? resultEntry?.result ?? resultEntry?.subtype ?? 'Claude execution failed', 400)
    : ''

  return {
    model,
    duration_ms: numOrNull(resultEntry?.duration_ms),
    turns: numOrNull(resultEntry?.num_turns),
    cost_usd: numOrNull(resultEntry?.total_cost_usd),
    permission_denials_count: numOrNull(resultEntry?.permission_denials_count),
    tokens,
    tools_used: toolsUsed,
    files_read: [...filesRead].slice(0, 30),
    is_error: isError,
    error_summary: errorSummary
  }
}

// Parse Antigravity CLI (`agy -p ... --output-format json`) output + stderr.
// Also records top-level keys of agy.json so schema drift is visible on first run.
export function extractAgyTelemetry({ agyJsonFile = '', stderrFile = '', versionFile = '', durationMs = null }) {
  const readIf = p => (p && existsSync(p) ? readFileSync(p, 'utf8') : '')
  const version = readIf(versionFile).trim().split(/\r?\n/)[0] ?? ''
  const stderr = readIf(stderrFile)
  const softDenied = stderr
    .split(/\r?\n/)
    .filter(line => /denied/i.test(line))
    .map(line => sanitizeTelemetryText(line, 120))
    .slice(0, 20)

  let parsed = null
  const rawJson = readIf(agyJsonFile).trim()
  if (rawJson) {
    try { parsed = JSON.parse(rawJson) } catch {}
  }

  const keys = parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? Object.keys(parsed)
    : []
  const usageObj = parsed?.usage ?? parsed?.usageMetadata ?? parsed?.stats?.tokens ?? parsed?.stats?.usage ?? {}
  const turns = numOrNull(parsed?.num_turns ?? parsed?.turns ?? parsed?.stats?.turns)
  const rawError = parsed?.error
    ? (typeof parsed.error === 'string' ? parsed.error : JSON.stringify(parsed.error))
    : ''
  const stderrTail = stderr.trim().split(/\r?\n/).slice(-5).join(' ')

  const agyStatus = String(parsed?.status ?? '')
  const agyFailed = Boolean(agyStatus) && agyStatus.toLowerCase() !== 'success'
  return {
    agy_version: version,
    agy_json_keys: keys,
    turns,
    duration_ms: numOrNull(durationMs ?? parsed?.duration_ms),
    tokens: normalizeTokens(usageObj),
    soft_denied_count: softDenied.length,
    soft_denied: softDenied,
    agy_status: agyStatus,
    error_summary: sanitizeTelemetryText(rawError || (agyFailed ? stderrTail : ''), 400)
  }
}
