// Read-only audit CLI for Python Desk's multi-agent communication pipeline and logs.
// Summarizes GitHub PR attribution/reviews/bounces, workflow run efficiency,
// AGENT_TELEMETRY (live responders + Gemini worker), board/handoff hygiene, and
// optional local CSV ledgers (codex-runs.csv and claude-threads.csv).
//
//   node tools/agent-audit.mjs [--days 7] [--limit 30] [--repo Sorisaki/python-desk] \
//     [--fetch-logs] [--codex-csv ../codex-runs.csv] [--claude-csv path] [--json]
//
// Zero external dependencies; uses the signed-in `gh` CLI for read-only GitHub queries.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseTelemetryLines } from '../.github/scripts/agent-telemetry.mjs'
import { checkPrMetadata } from '../.github/scripts/pr-overlap.mjs'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const BOT_BOUNCE_RE = /create an environment for this repo/i
const CODEX_STATE_RE = /<!--\s*codex-review-state:v1\s+(\{[\s\S]*?\})\s*-->/
const CLAUDE_REVIEW_RE = /<!--\s*claude-review\s+/i
const AGY_REVIEW_RE = /<!--\s*antigravity-review\s+/i

// RFC-4180 CSV parser that handles quoted commas, doubled quotes, CRLF/LF, and
// older rows with fewer columns than an upgraded header.
export function parseCsvLedger(text = '') {
  const rows = []
  let row = [], field = '', inQuotes = false
  const src = String(text ?? '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++ }
      else if (ch === '"') inQuotes = false
      else field += ch
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field); field = ''
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(field); field = ''
      if (row.some(cell => cell !== '')) rows.push(row)
      row = []
    } else {
      field += ch
    }
  }
  if (field !== '' || row.length) {
    row.push(field)
    if (row.some(cell => cell !== '')) rows.push(row)
  }
  if (!rows.length) return []
  const headers = rows[0].map(h => h.trim())
  return rows.slice(1).map(cells => {
    const obj = {}
    for (let i = 0; i < headers.length; i++) obj[headers[i]] = (cells[i] ?? '').trim()
    return obj
  })
}

export function inferPrAgent(pr) {
  const body = String(pr?.body ?? '').replace(/<!--[\s\S]*?-->/g, '')
  const explicit = body.match(/^\*\*Agent:\*\*[ \t]*([^\r\n]+)/m)?.[1]?.trim()
  if (explicit) {
    if (/gemini worker/i.test(explicit)) return 'gemini-worker'
    if (/antigravity/i.test(explicit)) return 'antigravity'
    if (/codex/i.test(explicit)) return 'codex'
    if (/claude/i.test(explicit)) return 'claude'
  }
  const branch = String(pr?.headRefName ?? pr?.head?.ref ?? '')
  if (branch.startsWith('claude/')) return 'claude'
  if (branch.startsWith('codex/')) return 'codex'
  if (branch.startsWith('antigravity/')) return 'antigravity'
  if (branch.startsWith('gemini/')) return 'gemini-worker'
  return 'unknown'
}

export function analyzePullRequests(prs = []) {
  const byAgent = {}
  const missingAgent = []
  const missingModel = []
  const missingNotVerified = []
  const rawMentionPrs = []
  const botBounces = []
  const mergeHours = []
  let codexReviews = 0
  let codexFindingsPrs = 0
  let claudeReviews = 0
  let agyReviews = 0
  let multiRoundPrs = []

  for (const pr of prs) {
    const num = pr.number
    const agent = inferPrAgent(pr)
    byAgent[agent] = (byAgent[agent] ?? 0) + 1

    const warnings = checkPrMetadata(pr.body ?? '')
    for (const w of warnings) {
      if (w.includes('**Agent:**')) missingAgent.push(num)
      else if (w.includes('**Model:**')) missingModel.push(num)
      else if (w.includes('## Not verified')) missingNotVerified.push(num)
      else if (w.includes('Literal at-mention')) rawMentionPrs.push(num)
    }

    const comments = Array.isArray(pr.comments) ? pr.comments : []
    const reviews = Array.isArray(pr.reviews) ? pr.reviews : []
    let prCodexRounds = 0
    let prCodexHadFindings = false

    for (const r of reviews) {
      const login = r?.author?.login ?? r?.user?.login ?? ''
      const body = String(r?.body ?? '')
      if (login === 'chatgpt-codex-connector' || login === 'chatgpt-codex-connector[bot]') {
        prCodexRounds++
        codexReviews++
        prCodexHadFindings = true
      }
      if (CLAUDE_REVIEW_RE.test(body)) claudeReviews++
      if (AGY_REVIEW_RE.test(body)) agyReviews++
    }
    for (const c of comments) {
      const body = String(c?.body ?? '')
      if (BOT_BOUNCE_RE.test(body)) botBounces.push(num)
      if (CLAUDE_REVIEW_RE.test(body)) claudeReviews++
      if (AGY_REVIEW_RE.test(body)) agyReviews++
      const stateMatch = body.match(CODEX_STATE_RE)
      if (stateMatch) {
        try {
          const st = JSON.parse(stateMatch[1])
          if (st?.code_review?.has_any_findings) prCodexHadFindings = true
        } catch {}
      }
    }
    if (prCodexHadFindings) codexFindingsPrs++
    if (prCodexRounds >= 2) multiRoundPrs.push({ number: num, agent, codex_rounds: prCodexRounds })

    if (pr.mergedAt && pr.createdAt) {
      const hrs = (Date.parse(pr.mergedAt) - Date.parse(pr.createdAt)) / 3600000
      if (Number.isFinite(hrs) && hrs >= 0) mergeHours.push(hrs)
    }
  }

  mergeHours.sort((a, b) => a - b)
  const medianMergeH = mergeHours.length ? Number(mergeHours[Math.floor(mergeHours.length / 2)].toFixed(2)) : null
  const maxMergeH = mergeHours.length ? Number(mergeHours[mergeHours.length - 1].toFixed(2)) : null

  return {
    total: prs.length,
    by_agent: byAgent,
    missing_agent: missingAgent,
    missing_model: missingModel,
    missing_not_verified: missingNotVerified,
    raw_mention_prs: rawMentionPrs,
    bot_bounce_count: botBounces.length,
    bot_bounce_prs: [...new Set(botBounces)],
    codex_reviews: codexReviews,
    codex_findings_prs: codexFindingsPrs,
    claude_reviews: claudeReviews,
    antigravity_reviews: agyReviews,
    multi_round_prs: multiRoundPrs,
    median_merge_h: medianMergeH,
    max_merge_h: maxMergeH
  }
}

// Extract legacy pre-AGENT_TELEMETRY metrics from raw claude-code-action logs
// so earlier runs (such as the first Dec 3 tests) remain visible in audits.
export function parseLegacyClaudeLog(logText = '', meta = {}) {
  const s = String(logText ?? '')
  const costMatch = s.match(/"total_cost_usd":\s*([\d.]+)/)
  const turnsMatch = s.match(/"num_turns":\s*(\d+)/)
  const durMatch = s.match(/"duration_ms":\s*(\d+)/)
  const modelMatch = s.match(/"model":\s*"([^"]+)"/)
  if (!costMatch && !turnsMatch && !durMatch) return null
  return {
    schema: 1,
    timestamp: meta.createdAt ?? '',
    run_id: String(meta.databaseId ?? ''),
    workflow: meta.workflowName ?? 'Claude live responder',
    agent: 'claude-responder',
    model: modelMatch?.[1] ?? '',
    status: meta.conclusion === 'success' ? 'success' : (meta.conclusion || 'unknown'),
    duration_ms: durMatch ? Number(durMatch[1]) : null,
    turns: turnsMatch ? Number(turnsMatch[1]) : null,
    cost_usd: costMatch ? Number(costMatch[1]) : null,
    tokens: { input: null, output: null, thoughts: null, cache_read: null, cache_write: null, total: null },
    retry_statuses: [],
    tools_used: {},
    files_read: [],
    error_code: '',
    error_summary: ''
  }
}

export function analyzeWorkflowRuns(runs = [], telemetryRecords = []) {
  const byWorkflow = {}
  for (const run of runs) {
    const name = run.workflowName || 'unknown'
    const bucket = (byWorkflow[name] ??= { total: 0, success: 0, failure: 0, skipped: 0, cancelled: 0, other: 0, durations_s: [] })
    bucket.total++
    const c = run.conclusion || ''
    if (c === 'success') bucket.success++
    else if (c === 'failure') bucket.failure++
    else if (c === 'skipped') bucket.skipped++
    else if (c === 'cancelled') bucket.cancelled++
    else bucket.other++
    if (run.createdAt && run.updatedAt && (c === 'success' || c === 'failure')) {
      const sec = (Date.parse(run.updatedAt) - Date.parse(run.createdAt)) / 1000
      if (Number.isFinite(sec) && sec >= 0) bucket.durations_s.push(sec)
    }
  }
  const workflows = Object.entries(byWorkflow).sort(([a], [b]) => a.localeCompare(b)).map(([name, b]) => {
    const d = b.durations_s.sort((x, y) => x - y)
    const avgS = d.length ? Math.round(d.reduce((s, v) => s + v, 0) / d.length) : null
    const maxS = d.length ? Math.round(d[d.length - 1]) : null
    return {
      workflow: name,
      total: b.total,
      success: b.success,
      failure: b.failure,
      skipped: b.skipped,
      cancelled: b.cancelled,
      skip_pct: b.total ? Math.round((b.skipped / b.total) * 100) : 0,
      avg_s: avgS,
      max_s: maxS
    }
  })

  const byAgent = {}
  const errors = []
  for (const rec of telemetryRecords) {
    const key = rec.agent || rec.workflow || 'unknown'
    const b = (byAgent[key] ??= {
      runs: 0, success: 0, failure: 0, hop_limit: 0, skipped: 0, other: 0,
      cost_usd: 0, cost_count: 0, duration_ms: [], turns: [], retries: 0,
      http_503: 0, http_429: 0,
      tokens: { input: 0, output: 0, thoughts: 0, cache_read: 0, total: 0 },
      tools: {}, soft_denied: 0
    })
    b.runs++
    if (rec.status === 'success') b.success++
    else if (rec.status === 'failure' || rec.status === 'infra_error' || rec.status === 'refused') b.failure++
    else if (rec.status === 'hop_limit') b.hop_limit++
    else if (rec.status === 'skipped') b.skipped++
    else b.other++

    if (typeof rec.cost_usd === 'number') { b.cost_usd += rec.cost_usd; b.cost_count++ }
    if (typeof rec.duration_ms === 'number') b.duration_ms.push(rec.duration_ms)
    if (typeof rec.turns === 'number') b.turns.push(rec.turns)
    if (typeof rec.attempts === 'number' && rec.attempts > 1) b.retries += rec.attempts - 1
    for (const st of rec.retry_statuses ?? []) {
      if (st === 503) b.http_503++
      if (st === 429) b.http_429++
    }
    if (rec.tokens) {
      for (const k of ['input', 'output', 'thoughts', 'cache_read', 'total']) {
        if (typeof rec.tokens[k] === 'number') b.tokens[k] += rec.tokens[k]
      }
    }
    for (const [tool, count] of Object.entries(rec.tools_used ?? {})) {
      b.tools[tool] = (b.tools[tool] ?? 0) + Number(count ?? 0)
    }
    if (typeof rec.soft_denied_count === 'number') b.soft_denied += rec.soft_denied_count
    if (rec.error_summary && rec.status !== 'success') {
      errors.push({ agent: key, run_id: rec.run_id, error_code: rec.error_code, error_summary: rec.error_summary })
    }
  }

  const telemetry = Object.entries(byAgent).sort(([a], [b]) => a.localeCompare(b)).map(([agent, b]) => ({
    agent,
    runs: b.runs,
    success: b.success,
    failure: b.failure,
    hop_limit: b.hop_limit,
    skipped: b.skipped,
    avg_s: b.duration_ms.length ? Number((b.duration_ms.reduce((s, v) => s + v, 0) / b.duration_ms.length / 1000).toFixed(1)) : null,
    avg_turns: b.turns.length ? Number((b.turns.reduce((s, v) => s + v, 0) / b.turns.length).toFixed(1)) : null,
    total_cost_usd: b.cost_count ? Number(b.cost_usd.toFixed(4)) : null,
    retries: b.retries,
    http_503: b.http_503,
    http_429: b.http_429,
    tokens: b.tokens,
    soft_denied: b.soft_denied,
    tools: b.tools
  }))

  return { total_runs: runs.length, workflows, telemetry, errors: errors.slice(0, 20) }
}

export function analyzeCodexLedger(rows = []) {
  const byProfile = {}
  const failureStages = {}
  let totalTokens = 0, tokenRows = 0, codexS = 0, checkS = 0, succeeded = 0, failed = 0
  for (const r of rows) {
    const key = (r.profile || 'default') + ' / ' + (r.model || 'unknown') + (r.effort ? ' (' + r.effort + ')' : '')
    const b = (byProfile[key] ??= { runs: 0, ok: 0, fail: 0 })
    b.runs++
    const res = r.result || ''
    const isOk = (r.exit_code === '0') || (/^committed\b|resumed, committed|exit 0\b/i.test(res))
    if (isOk) { succeeded++; b.ok++ } else { failed++; b.fail++ }
    const stage = r.failure_stage || (!isOk ? 'unspecified' : '')
    if (stage) failureStages[stage] = (failureStages[stage] ?? 0) + 1
    const tok = Number(String(r.tokens ?? '').replace(/,/g, ''))
    if (Number.isFinite(tok) && tok > 0) { totalTokens += tok; tokenRows++ }
    const cs = Number(r.codex_s)
    if (Number.isFinite(cs)) codexS += cs
    const chs = Number(r.checks_s)
    if (Number.isFinite(chs)) checkS += chs
  }
  return {
    total: rows.length,
    succeeded,
    failed,
    total_tokens: tokenRows ? totalTokens : null,
    avg_tokens: tokenRows ? Math.round(totalTokens / tokenRows) : null,
    total_codex_s: Math.round(codexS),
    total_checks_s: Math.round(checkS),
    by_profile: byProfile,
    failure_stages: failureStages
  }
}

export function analyzeClaudeLedger(rows = []) {
  const byModel = {}
  for (const r of rows) {
    const model = r.model || r.Model || r['model_and_effort'] || r['Model and effort'] || 'unknown'
    byModel[model] = (byModel[model] ?? 0) + 1
  }
  return { total: rows.length, by_model: byModel }
}

export function analyzeHygiene({ boardIssue = null, openIssues = [], openPrs = [], handoffNotes = [], nowMs = Date.now() }) {
  let boardStaleHours = null
  if (boardIssue) {
    const bodyMatch = String(boardIssue.body ?? '').match(/Last updated[^0-9]*(\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?)\s*UTC/i)
    const ts = bodyMatch ? Date.parse(bodyMatch[1].replace(' ', 'T') + 'Z') : Date.parse(boardIssue.updatedAt ?? '')
    if (Number.isFinite(ts)) boardStaleHours = Number(((nowMs - ts) / 3600000).toFixed(1))
  }
  const byOwner = {}
  const badOwnership = []
  const openDecisions = []
  for (const issue of openIssues) {
    if (boardIssue && issue.number === boardIssue.number) continue
    const names = (issue.labels ?? []).map(l => typeof l === 'string' ? l : l.name)
    const agents = names.filter(n => n.startsWith('agent:'))
    if (agents.length !== 1) badOwnership.push({ number: issue.number, title: issue.title, agent_labels: agents })
    for (const a of agents) (byOwner[a] ??= []).push(issue.number)
    if (names.includes('decision')) openDecisions.push(issue.number)
  }
  const pendingReviewPrs = openPrs.filter(pr => (pr.labels ?? []).some(l => (l.name ?? l) === 'needs-review')).map(pr => pr.number)
  const doNotMergePrs = openPrs.filter(pr => (pr.labels ?? []).some(l => (l.name ?? l) === 'do-not-merge')).map(pr => pr.number)
  const notes = handoffNotes.filter(f => f.endsWith('.md') && f.toLowerCase() !== 'readme.md')

  return {
    board_stale_hours: boardStaleHours,
    open_issues_by_owner: byOwner,
    bad_ownership_issues: badOwnership,
    open_decisions: openDecisions,
    open_prs: openPrs.length,
    pending_review_prs: pendingReviewPrs,
    do_not_merge_prs: doNotMergePrs,
    unfolded_handoff_notes: notes
  }
}

export function formatAuditReport(report) {
  const lines = ['# Agent Pipeline & Logging Audit', '']
  lines.push('_Generated ' + report.generated_at + ' · Window: last ' + report.days + ' day(s)_', '')

  // High-signal alerts to catch mistakes fast.
  const alerts = []
  if (report.prs.missing_model.length) alerts.push('Missing `**Model:**` in PR(s): ' + report.prs.missing_model.map(n => '#' + n).join(', '))
  if (report.prs.missing_agent.length) alerts.push('Missing `**Agent:**` in PR(s): ' + report.prs.missing_agent.map(n => '#' + n).join(', '))
  if (report.prs.raw_mention_prs.length) alerts.push('Literal agent at-mention in PR body: ' + report.prs.raw_mention_prs.map(n => '#' + n).join(', '))
  if (report.prs.bot_bounce_count) alerts.push(report.prs.bot_bounce_count + ' Codex cloud-task bot bounce(s) on PR(s): ' + report.prs.bot_bounce_prs.map(n => '#' + n).join(', '))
  if (report.hygiene.board_stale_hours !== null && report.hygiene.board_stale_hours > 12) alerts.push('Agent board is ' + report.hygiene.board_stale_hours + ' h stale')
  if (report.hygiene.bad_ownership_issues.length) alerts.push('Open issue(s) without exactly one `agent:` label: ' + report.hygiene.bad_ownership_issues.map(i => '#' + i.number).join(', '))
  if (report.hygiene.unfolded_handoff_notes.length > 3) alerts.push(report.hygiene.unfolded_handoff_notes.length + ' un-folded handoff notes in `outputs/python-tutor/handoff-notes/`')
  for (const err of report.actions.errors.slice(0, 5)) {
    alerts.push('`' + err.agent + '` run ' + err.run_id + ' failed (`' + (err.error_code || 'error') + '`): ' + err.error_summary)
  }

  lines.push('## Anomalies & Mistakes Caught', '')
  if (alerts.length) {
    for (const a of alerts) lines.push('- ' + a)
  } else {
    lines.push('- None in this window.')
  }
  lines.push('')

  lines.push('## Automated Agent Telemetry', '')
  if (report.actions.telemetry.length) {
    lines.push('| Agent | Runs | OK | Fail | Hop cap | Avg s | Avg turns | Retries (503/429) | Total tokens | Cost (USD) | Soft-denied |')
    lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: |')
    for (const t of report.actions.telemetry) {
      lines.push('| ' + [
        t.agent, t.runs, t.success, t.failure, t.hop_limit,
        t.avg_s ?? '—', t.avg_turns ?? '—',
        t.retries + ' (' + t.http_503 + '/' + t.http_429 + ')',
        t.tokens.total || '—',
        t.total_cost_usd !== null ? '$' + t.total_cost_usd.toFixed(4) : '—',
        t.soft_denied
      ].join(' | ') + ' |')
    }
  } else {
    lines.push('_No `AGENT_TELEMETRY` records parsed (pass `--fetch-logs` to inspect Actions run logs)._')
  }
  lines.push('')

  lines.push('## Pull Requests & Reviews (' + report.prs.total + ' PRs)', '')
  lines.push('- By agent: ' + (Object.entries(report.prs.by_agent).map(([k, v]) => k + '=' + v).join(', ') || 'none'))
  lines.push('- Reviews: Codex=' + report.prs.codex_reviews + ' (findings on ' + report.prs.codex_findings_prs + ' PRs), Claude=' + report.prs.claude_reviews + ', Antigravity=' + report.prs.antigravity_reviews)
  lines.push('- Time to merge: median ' + (report.prs.median_merge_h ?? '—') + ' h · max ' + (report.prs.max_merge_h ?? '—') + ' h')
  lines.push('')

  lines.push('## Workflow Run Efficiency (' + report.actions.total_runs + ' runs)', '')
  lines.push('| Workflow | Total | OK | Fail | Skip | Skip % | Cancel | Avg s | Max s |')
  lines.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  for (const w of report.actions.workflows) {
    lines.push('| ' + [w.workflow, w.total, w.success, w.failure, w.skipped, w.skip_pct + '%', w.cancelled, w.avg_s ?? '—', w.max_s ?? '—'].join(' | ') + ' |')
  }
  lines.push('')

  if (report.codex_ledger) {
    const c = report.codex_ledger
    lines.push('## PC Codex Ledger (`codex-runs.csv`)', '')
    lines.push('- Runs: ' + c.total + ' (ok ' + c.succeeded + ', failed ' + c.failed + ') · Avg tokens: ' + (c.avg_tokens ?? '—') + ' · Codex ' + c.total_codex_s + ' s / Checks ' + c.total_checks_s + ' s')
    if (Object.keys(c.failure_stages).length) {
      lines.push('- Failure stages: ' + Object.entries(c.failure_stages).map(([k, v]) => k + '=' + v).join(', '))
    }
    lines.push('')
  }
  if (report.claude_ledger) {
    lines.push('## Claude Thread Ledger (`claude-threads.csv`)', '')
    lines.push('- Entries: ' + report.claude_ledger.total + ' · By model: ' + Object.entries(report.claude_ledger.by_model).map(([k, v]) => k + '=' + v).join(', '))
    lines.push('')
  }

  lines.push('## Queue & Board Hygiene', '')
  lines.push('- Agent board staleness: ' + (report.hygiene.board_stale_hours !== null ? report.hygiene.board_stale_hours + ' h' : 'not found'))
  lines.push('- Open issues by owner: ' + (Object.entries(report.hygiene.open_issues_by_owner).map(([k, v]) => k + '=' + v.length).join(', ') || 'none'))
  lines.push('- Open PRs: ' + report.hygiene.open_prs + ' (`needs-review`: ' + report.hygiene.pending_review_prs.length + ', `do-not-merge`: ' + report.hygiene.do_not_merge_prs.length + ')')
  lines.push('- Un-folded handoff notes: ' + report.hygiene.unfolded_handoff_notes.length)
  lines.push('')
  return lines.join('\n')
}

export function parseCliArgs(argv) {
  const opts = { days: 7, limit: 30, repo: 'Sorisaki/python-desk', fetchLogs: false, json: false, codexCsv: '', claudeCsv: '', boardIssue: 38 }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--fetch-logs') { opts.fetchLogs = true; continue }
    if (a === '--json') { opts.json = true; continue }
    const val = argv[++i]
    if (val === undefined) throw new Error('missing value for ' + a)
    if (a === '--days') opts.days = Number(val)
    else if (a === '--limit') opts.limit = Number(val)
    else if (a === '--repo') opts.repo = val
    else if (a === '--codex-csv') opts.codexCsv = val
    else if (a === '--claude-csv') opts.claudeCsv = val
    else if (a === '--board-issue') opts.boardIssue = Number(val)
    else throw new Error('unknown option: ' + a)
  }
  return opts
}

function ghJson(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (r.status !== 0) throw new Error('gh ' + args.join(' ') + ' failed: ' + (r.stderr || r.stdout))
  return JSON.parse(r.stdout || 'null')
}

function ghText(args) {
  const r = spawnSync('gh', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  return r.status === 0 ? r.stdout : ''
}

export function main(argv) {
  const opts = parseCliArgs(argv)
  const cutoffMs = Date.now() - opts.days * 86400000

  const allPrs = ghJson([
    'pr', 'list', '-R', opts.repo, '--state', 'all', '--limit', String(opts.limit),
    '--json', 'number,title,state,isDraft,headRefName,body,labels,createdAt,mergedAt,updatedAt,comments,reviews'
  ]) ?? []
  const recentPrs = allPrs.filter(pr => Date.parse(pr.updatedAt || pr.createdAt || 0) >= cutoffMs)
  const openPrs = allPrs.filter(pr => pr.state === 'OPEN')

  const allRuns = ghJson([
    'run', 'list', '-R', opts.repo, '--limit', '100',
    '--json', 'databaseId,workflowName,event,status,conclusion,createdAt,updatedAt,displayTitle'
  ]) ?? []
  const recentRuns = allRuns.filter(r => Date.parse(r.createdAt || 0) >= cutoffMs)

  const telemetryRecords = []
  if (opts.fetchLogs) {
    const agentRuns = recentRuns
      .filter(r => /responder|gemini worker/i.test(r.workflowName || '') && r.conclusion !== 'skipped')
      .slice(0, 25)
    for (const run of agentRuns) {
      const log = ghText(['run', 'view', String(run.databaseId), '-R', opts.repo, '--log'])
      const parsed = parseTelemetryLines(log)
      if (parsed.length) {
        telemetryRecords.push(...parsed)
      } else if (/claude/i.test(run.workflowName || '')) {
        const legacy = parseLegacyClaudeLog(log, run)
        if (legacy) telemetryRecords.push(legacy)
      }
    }
  }

  const openIssues = ghJson([
    'issue', 'list', '-R', opts.repo, '--state', 'open', '--limit', '100',
    '--json', 'number,title,labels,updatedAt'
  ]) ?? []

  let boardIssue = null
  try {
    boardIssue = ghJson(['issue', 'view', String(opts.boardIssue), '-R', opts.repo, '--json', 'number,title,body,updatedAt'])
  } catch {}

  const notesDir = join(ROOT, 'outputs', 'python-tutor', 'handoff-notes')
  const handoffNotes = existsSync(notesDir) ? readdirSync(notesDir) : []

  const codexLedger = opts.codexCsv && existsSync(opts.codexCsv)
    ? analyzeCodexLedger(parseCsvLedger(readFileSync(opts.codexCsv, 'utf8')))
    : null
  const claudeLedger = opts.claudeCsv && existsSync(opts.claudeCsv)
    ? analyzeClaudeLedger(parseCsvLedger(readFileSync(opts.claudeCsv, 'utf8')))
    : null

  const report = {
    generated_at: new Date().toISOString(),
    repo: opts.repo,
    days: opts.days,
    prs: analyzePullRequests(recentPrs),
    actions: analyzeWorkflowRuns(recentRuns, telemetryRecords),
    hygiene: analyzeHygiene({ boardIssue, openIssues, openPrs, handoffNotes }),
    codex_ledger: codexLedger,
    claude_ledger: claudeLedger
  }

  process.stdout.write(opts.json ? JSON.stringify(report, null, 2) + '\n' : formatAuditReport(report))
  return 0
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (err) { console.error(err.message); process.exitCode = 2 }
}
