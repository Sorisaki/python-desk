import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  buildTelemetry,
  extractAgyTelemetry,
  extractClaudeTelemetry,
  formatStepSummary,
  formatTelemetryLine,
  parseTelemetryLines,
  sanitizeTelemetryText,
  writeTelemetry
} from '../../../.github/scripts/agent-telemetry.mjs'
import { checkPrMetadata } from '../../../.github/scripts/pr-overlap.mjs'
import {
  analyzeClaudeLedger,
  analyzeCodexLedger,
  analyzeHygiene,
  analyzePullRequests,
  analyzeWorkflowRuns,
  formatAuditReport,
  parseCsvLedger,
  parseLegacyClaudeLog
} from '../../../tools/agent-audit.mjs'

const REPO_ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)))

test('agent-telemetry formats, parses, sanitizes mentions, and writes JSON + step summary', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-tel-'))
  const jsonFile = join(dir, 'sub', 'telemetry.json')
  const summaryFile = join(dir, 'summary.md')
  const record = buildTelemetry({
    run_id: '12345',
    workflow: 'live-responders',
    agent: 'gemini-responder',
    issue_or_pr: 77,
    is_pr: false,
    hop: '1/2',
    model: 'gemini-4-hydrogen',
    model_version: 'gemini-4-hydrogen-001',
    effort_or_thinking: 'high',
    status: 'success',
    duration_ms: 18400,
    attempts: 2,
    retry_statuses: [503, 200],
    tokens: { promptTokenCount: 1500, candidatesTokenCount: 120, thoughtsTokenCount: 600 },
    context_chars: { guide: 8800, thread: 4200, reply: 500 },
    guides_loaded: ['AGENTS.md'],
    error_summary: 'Ping @codex or @claude\nline 2'
  })
  assert.equal(record.tokens.total, 2220)
  assert.equal(record.error_summary, 'Ping at-codex or at-claude line 2')
  assert.equal(sanitizeTelemetryText('ok @gemini'), 'ok at-gemini')

  let emitted = ''
  writeTelemetry({ record, jsonFile, summaryFile, stream: { write: s => { emitted += s } } })
  const parsed = parseTelemetryLines('noise line\n' + emitted + 'AGENT_TELEMETRY {bad json}\n')
  assert.equal(parsed.length, 1)
  assert.equal(parsed[0].run_id, '12345')
  assert.equal(parsed[0].tokens.thoughts, 600)
  assert.equal(JSON.parse(readFileSync(jsonFile, 'utf8')).attempts, 2)
  const md = readFileSync(summaryFile, 'utf8')
  assert.match(md, /Agent telemetry · gemini-responder/)
  assert.match(md, /thoughts 600/)
  assert.match(formatStepSummary(record), /503 → 200/)
  assert.ok(formatTelemetryLine(record).startsWith('AGENT_TELEMETRY '))
})

test('extractClaudeTelemetry reads tokens, cost, turns, tools, and repo-relative files read', () => {
  const dir = mkdtempSync(join(tmpdir(), 'claude-tel-'))
  const execFile = join(dir, 'exec.json')
  writeFileSync(execFile, JSON.stringify([
    { type: 'system', subtype: 'init', model: 'claude-sonnet-5-5' },
    {
      type: 'assistant',
      message: {
        usage: { input_tokens: 1000, output_tokens: 100, cache_read_input_tokens: 5000, cache_creation_input_tokens: 200 },
        content: [
          { type: 'tool_use', name: 'Read', input: { file_path: '/home/runner/work/python-desk/python-desk/AGENTS.md' } },
          { type: 'tool_use', name: 'Read', input: { file_path: '/home/runner/work/python-desk/python-desk/.claude-query/query-context.txt' } },
          { type: 'tool_use', name: 'Grep', input: { pattern: 'Merge gate' } }
        ]
      }
    },
    {
      type: 'result',
      subtype: 'success',
      is_error: false,
      duration_ms: 4861,
      num_turns: 3,
      total_cost_usd: 0.0812,
      permission_denials_count: 0,
      modelUsage: { 'claude-sonnet-5-5': { contextWindow: 1000000 } }
    }
  ]))
  const tel = extractClaudeTelemetry(execFile)
  assert.equal(tel.model, 'claude-sonnet-5-5')
  assert.equal(tel.turns, 3)
  assert.equal(tel.cost_usd, 0.0812)
  assert.equal(tel.tokens.input, 1000)
  assert.equal(tel.tokens.cache_read, 5000)
  assert.equal(tel.tokens.total, 6300)
  assert.deepEqual(tel.tools_used, { Read: 2, Grep: 1 })
  assert.deepEqual(tel.files_read, ['AGENTS.md', '.claude-query/query-context.txt'])
  assert.equal(tel.is_error, false)
})

test('extractAgyTelemetry treats uppercase SUCCESS as non-error and records top-level keys and soft-denied lines', () => {
  const dir = mkdtempSync(join(tmpdir(), 'agy-tel-'))
  const jsonFile = join(dir, 'agy.json')
  const errFile = join(dir, 'agy-stderr.txt')
  const verFile = join(dir, 'agy-version.txt')
  writeFileSync(jsonFile, JSON.stringify({ status: 'SUCCESS', num_turns: 2, response: 'Done', usage: { input_tokens: 900, output_tokens: 100 } }))
  writeFileSync(errFile, 'info line\njetski: command permission auto-denied for @codex\n')
  writeFileSync(verFile, 'agy 0.5.0\n')
  const tel = extractAgyTelemetry({ agyJsonFile: jsonFile, stderrFile: errFile, versionFile: verFile, durationMs: 12000 })
  assert.equal(tel.agy_version, 'agy 0.5.0')
  assert.deepEqual(tel.agy_json_keys, ['status', 'num_turns', 'response', 'usage'])
  assert.equal(tel.turns, 2)
  assert.equal(tel.tokens.total, 1000)
  assert.equal(tel.soft_denied_count, 1)
  assert.match(tel.soft_denied[0], /at-codex/)
  assert.equal(tel.error_summary, '')
})

test('checkPrMetadata flags missing Agent, Model, Not verified, and visible agent mentions while ignoring HTML comments', () => {
  const clean = [
    '<!-- never write @codex in visible text -->',
    '**Agent:** Antigravity',
    '**Model:** `gemini-4` · high (pipeline audit)',
    '## Not verified',
    'Windows PC run.'
  ].join('\n')
  assert.deepEqual(checkPrMetadata(clean), [])

  const broken = [
    '**Agent:** Claude / Codex / Antigravity',
    '**Model:** <!-- placeholder only -->',
    '## Not verified',
    '',
    '## Resume with',
    'Ask @codex to check.'
  ].join('\n')
  const warnings = checkPrMetadata(broken)
  assert.equal(warnings.length, 4)
  assert.ok(warnings.some(w => w.includes('**Agent:**')))
  assert.ok(warnings.some(w => w.includes('**Model:**')))
  assert.ok(warnings.some(w => w.includes('Not verified')))
  assert.ok(warnings.some(w => w.includes('at-codex')))
})

test('agent-audit parses CSV ledgers and analyzes PRs, runs, telemetry, and hygiene accurately', () => {
  const csv = [
    'finished,branch,profile,model,tokens,codex_s,checks_s,total_s,result,files,shortstat,effort,issue,commit,command,exit_code,failure_stage,job_id,prompt_ref',
    '2026-12-02T10:00:00Z,claude/a,build,gpt-6.2-sol,"70,000",200,30,230,"committed, pushed",2,"2 files changed, 10 insertions(+)"',
    '2026-12-03T11:00:00Z,codex/b,deep,gpt-6.2-astra,40000,150,0,150,"stopped, checks failed",1,,xhigh,70,,dispatch,1,checks,,issue-70.md'
  ].join('\n')
  const rows = parseCsvLedger(csv)
  assert.equal(rows.length, 2)
  assert.equal(rows[0].shortstat, '2 files changed, 10 insertions(+)')
  assert.equal(rows[0].issue, '')
  assert.equal(rows[1].failure_stage, 'checks')

  const codexSummary = analyzeCodexLedger(rows)
  assert.equal(codexSummary.total, 2)
  assert.equal(codexSummary.succeeded, 1)
  assert.equal(codexSummary.failed, 1)
  assert.equal(codexSummary.total_tokens, 110000)
  assert.equal(codexSummary.failure_stages.checks, 1)

  const claudeSummary = analyzeClaudeLedger(parseCsvLedger('thread,model\nt1,sonnet\nt2,opus\n'))
  assert.deepEqual(claudeSummary, { total: 2, by_model: { sonnet: 1, opus: 1 } })

  const prs = analyzePullRequests([
    {
      number: 80,
      headRefName: 'claude/model-log',
      body: '**Agent:** Claude\n**Model:** Claude: in the project run log\n## Not verified\nPC check.',
      createdAt: '2026-12-03T17:00:00Z',
      mergedAt: '2026-12-03T18:00:00Z',
      comments: [{ body: '<!-- codex-review-state:v1 {"code_review":{"has_any_findings":true}} -->' }],
      reviews: [{ author: { login: 'chatgpt-codex-connector' }, body: 'Suggestion' }]
    },
    {
      number: 81,
      headRefName: 'antigravity/test',
      body: '**Agent:** Antigravity\n## Not verified\nNone.',
      createdAt: '2026-12-03T17:00:00Z',
      mergedAt: null,
      comments: [{ body: 'To use Codex here, create an environment for this repo.' }],
      reviews: []
    }
  ])
  assert.deepEqual(prs.by_agent, { claude: 1, antigravity: 1 })
  assert.deepEqual(prs.missing_model, [81])
  assert.equal(prs.bot_bounce_count, 1)
  assert.equal(prs.codex_findings_prs, 1)
  assert.equal(prs.median_merge_h, 1)

  const legacy = parseLegacyClaudeLog('"model": "claude-sonnet-5-5"\n"duration_ms": 4861\n"num_turns": 5\n"total_cost_usd": 0.177', { databaseId: 42, conclusion: 'success' })
  assert.equal(legacy.cost_usd, 0.177)
  assert.equal(legacy.turns, 5)

  const actions = analyzeWorkflowRuns(
    [
      { workflowName: 'Live responders', conclusion: 'success', createdAt: '2026-12-03T18:00:00Z', updatedAt: '2026-12-03T18:00:30Z' },
      { workflowName: 'Live responders', conclusion: 'skipped', createdAt: '2026-12-03T18:01:00Z', updatedAt: '2026-12-03T18:01:01Z' }
    ],
    [legacy, buildTelemetry({ agent: 'gemini-responder', status: 'failure', error_code: 'http_503', error_summary: 'busy', attempts: 3, retry_statuses: [503, 503, 503], duration_ms: 61000 })]
  )
  assert.equal(actions.workflows[0].skip_pct, 50)
  assert.equal(actions.telemetry.length, 2)
  assert.equal(actions.errors.length, 1)

  const hygiene = analyzeHygiene({
    boardIssue: { number: 38, body: '_Last updated by the sweep, 2026-12-03 04:00 UTC._' },
    openIssues: [
      { number: 38, title: 'Agent board', labels: [] },
      { number: 70, title: 'Board Action', labels: [{ name: 'agent:gemini' }] },
      { number: 90, title: 'Unlabelled', labels: [] }
    ],
    openPrs: [{ number: 83, labels: [{ name: 'needs-review' }] }],
    handoffNotes: ['README.md', 'a.md', 'b.md', 'c.md', 'd.md'],
    nowMs: Date.parse('2026-12-03T19:00:00Z')
  })
  assert.equal(hygiene.board_stale_hours, 15)
  assert.equal(hygiene.bad_ownership_issues.length, 1)
  assert.equal(hygiene.unfolded_handoff_notes.length, 4)

  const md = formatAuditReport({ generated_at: '2026-12-03T19:00:00Z', days: 7, prs, actions, hygiene, codex_ledger: codexSummary, claude_ledger: claudeSummary })
  assert.match(md, /Missing `\*\*Model:\*\*` in PR\(s\): #81/)
  assert.match(md, /1 Codex cloud-task bot bounce/)
  assert.match(md, /Agent board is 15 h stale/)
  assert.match(md, /\$0\.1770/)
})

test('live-responders.yml enforces privilege separation, sparse checkout, and replaces legacy split responder workflows', () => {
  const combinedPath = join(REPO_ROOT, '.github/workflows/live-responders.yml')
  assert.equal(existsSync(combinedPath), true)
  assert.equal(existsSync(join(REPO_ROOT, '.github/workflows/claude-responder.yml')), false)
  assert.equal(existsSync(join(REPO_ROOT, '.github/workflows/gemini-responder.yml')), false)
  const yml = readFileSync(combinedPath, 'utf8')
  assert.match(yml, /^permissions: \{\}$/m)
  const claudeAskBlock = yml.slice(yml.indexOf('  claude-ask:'), yml.indexOf('  claude-post:'))
  assert.doesNotMatch(claudeAskBlock, /issues:\s*write|pull-requests:\s*write/)
  const claudePostBlock = yml.slice(yml.indexOf('  claude-post:'), yml.indexOf('  gemini-respond:'))
  assert.match(claudePostBlock, /GH_REPO:\s*\$\{\{\s*github\.repository\s*\}\}/)
  assert.match(claudePostBlock, /gh issue comment "\$ISSUE_NUMBER" --repo "\$GITHUB_REPOSITORY"/)
  const geminiBlock = yml.slice(yml.indexOf('  gemini-respond:'))
  assert.match(geminiBlock, /sparse-checkout: \.github\/scripts/)
  assert.doesNotMatch(geminiBlock, /git checkout --detach/)
})
