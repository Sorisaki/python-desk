import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  ALLOWED_ACTORS,
  MAX_HOPS,
  REPLY_MARKER,
  buildContext,
  checkTrigger,
  extractClaudeReply,
  sanitizeReply,
  askGemini,
  buildGeminiRequest,
  extractGeminiText,
  GEMINI_API_BASE
} from '../../../.github/scripts/responder-gate.mjs'

test('checkTrigger accepts allowlisted actors with line-start Claude: or Gemini: prefixes', () => {
  assert.ok(ALLOWED_ACTORS.has('Sorisaki'))
  assert.ok(ALLOWED_ACTORS.has('chatgpt-codex-connector[bot]'))
  const one = checkTrigger({ target: 'claude', actor: 'Sorisaki', body: 'Claude: Does this match math-discrete.mjs?' })
  assert.deepEqual(one, { ok: true, nextHop: 1, question: 'Does this match math-discrete.mjs?' })
  const two = checkTrigger({ target: 'gemini', actor: 'chatgpt-codex-connector[bot]', body: '  gemini:\nCheck layout parity.' })
  assert.deepEqual(two, { ok: true, nextHop: 1, question: 'Check layout parity.' })
})

test('checkTrigger rejects untrusted actors, mid-comment prefixes, at-mentions, and partial prefixes', () => {
  assert.equal(checkTrigger({ target: 'claude', actor: 'random-user', body: 'Claude: hi' }).ok, false)
  assert.equal(checkTrigger({ target: 'claude', actor: 'github-actions[bot]', body: 'Claude: hi' }).ok, false)
  assert.equal(checkTrigger({ target: 'claude', actor: 'Sorisaki', body: 'Quoted `Claude:` inside text' }).ok, false)
  assert.equal(checkTrigger({ target: 'claude', actor: 'Sorisaki', body: 'Claudette: hi' }).ok, false)
  assert.equal(checkTrigger({ target: 'claude', actor: 'Sorisaki', body: '@claude hi' }).ok, false)
  assert.equal(checkTrigger({ target: 'gemini', actor: 'Sorisaki', body: '@gemini hi' }).ok, false)
  assert.equal(checkTrigger({ target: 'claude', actor: 'Sorisaki', body: 'Claude:no-space' }).ok, false)
  assert.equal(checkTrigger({ target: 'gemini', actor: 'Sorisaki', body: 'Claude: wrong target' }).ok, false)
})

test('checkTrigger blocks automated responder replies and enforces the 2-hop cap', () => {
  const fromResponder = checkTrigger({
    target: 'claude',
    actor: 'Sorisaki',
    body: 'Claude: follow-up\n' + REPLY_MARKER
  })
  assert.equal(fromResponder.ok, false)
  const hop1 = checkTrigger({
    target: 'gemini',
    actor: 'Sorisaki',
    body: 'Gemini: second question\n<!-- query-hop 1/2 -->'
  })
  assert.equal(hop1.ok, true)
  assert.equal(hop1.nextHop, 2)
  const hop2 = checkTrigger({
    target: 'gemini',
    actor: 'Sorisaki',
    body: 'Gemini: third question\n<!-- query-hop ' + MAX_HOPS + '/2 -->'
  })
  assert.equal(hop2.ok, false)
  assert.equal(hop2.hopLimitReached, true)
})

test('buildContext includes opening body, bounded recent comments, and PR diff inside untrusted markers', () => {
  const comments = Array.from({ length: 12 }, (_, i) => ({
    user: { login: 'Sorisaki' },
    created_at: '2026-12-03T00:00:00Z',
    body: 'Note #' + (i + 1)
  }))
  const ctx = buildContext({
    number: 64,
    title: 'Test thread',
    body: 'Proposal body text',
    comments,
    triggerComment: 'Gemini: Review the proposal above',
    prFiles: 'a.mjs\nb.mjs',
    prDiff: '+export const x = 1'
  })
  assert.ok(ctx.includes('<untrusted_github_thread>'))
  assert.ok(ctx.includes('</untrusted_github_thread>'))
  assert.ok(ctx.includes('Proposal body text'))
  assert.ok(!ctx.includes('Note #1\n'))
  assert.ok(ctx.includes('Note #12'))
  assert.ok(ctx.includes('a.mjs'))
  assert.ok(ctx.includes('+export const x = 1'))
})

test('extractClaudeReply reads structured_output first and falls back to execution_file', () => {
  assert.equal(extractClaudeReply({ structuredOutput: JSON.stringify({ reply: 'Structured answer' }) }), 'Structured answer')
  const dir = mkdtempSync(join(tmpdir(), 'claude-exec-'))
  const file = join(dir, 'exec.json')
  writeFileSync(file, JSON.stringify([{ type: 'assistant' }, { type: 'result', result: 'Fallback answer' }]))
  assert.equal(extractClaudeReply({ structuredOutput: '', executionFile: file }), 'Fallback answer')
})

test('sanitizeReply defangs raw @-mentions and leading responder prefixes and appends anti-loop markers', () => {
  const out = sanitizeReply('Claude: ask `@codex` or @claude or @gemini later.', { agent: 'Gemini', nextHop: 1 })
  assert.doesNotMatch(out, /@(?:codex|claude|gemini)\b/i)
  assert.doesNotMatch(out, /^claude:/i)
  assert.match(out, /at-codex/)
  assert.match(out, /at-claude/)
  assert.match(out, /at-gemini/)
  assert.ok(out.includes(REPLY_MARKER))
  assert.ok(out.includes('<!-- query-hop 1/2 -->'))
  assert.ok(out.includes('_Agent: Gemini (Tier 1 live responder · read-only)_'))
})

test('sanitizeReply marks Claude replies with the sweep answer marker, and only Claude replies', () => {
  const claude = sanitizeReply('Answer', { agent: 'Claude', nextHop: 1, answerFor: '7371224762' })
  assert.ok(claude.startsWith('<!-- claude-answer 7371224762 -->\n'))
  const gemini = sanitizeReply('Answer', { agent: 'Gemini', nextHop: 1, answerFor: '7371224762' })
  assert.doesNotMatch(gemini, /claude-answer/)
  const noId = sanitizeReply('Answer', { agent: 'Claude', nextHop: 1, answerFor: 'x' })
  assert.doesNotMatch(noId, /claude-answer/)
  const empty = sanitizeReply('  ', { agent: 'Claude', nextHop: 1, answerFor: '7371224762' })
  assert.doesNotMatch(empty, /claude-answer/)
  assert.match(empty, /No response text was produced/)
})

test('askGemini makes one generateContent call with the key in a header and returns the non-thought text', async () => {
  const calls = []
  const fetchImpl = async (url, init) => {
    calls.push({ url, init })
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [
      { text: 'private reasoning', thought: true },
      { text: 'The triggers are in ' },
      { text: 'responder-gate.mjs.' }
    ] } }] }), { status: 200 })
  }
  const reply = await askGemini({ model: 'gemini-4-hydrogen', apiKey: 'k-123', guide: 'RULES', context: 'THREAD', fetchImpl })
  assert.equal(reply, 'The triggers are in responder-gate.mjs.')
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, GEMINI_API_BASE + 'gemini-4-hydrogen:generateContent')
  assert.equal(calls[0].init.headers['x-goog-api-key'], 'k-123')
  assert.doesNotMatch(calls[0].url, /k-123/)
  const body = JSON.parse(calls[0].init.body)
  assert.deepEqual(body, buildGeminiRequest({ guide: 'RULES', context: 'THREAD' }))
  assert.match(body.contents[0].parts[0].text, /RULES[\s\S]*THREAD/)
  assert.equal(body.tools, undefined)
  assert.equal(body.generationConfig.maxOutputTokens, 65536)
  assert.equal(body.generationConfig.thinkingConfig.thinkingLevel, 'high')
  assert.equal(buildGeminiRequest({ thinkingLevel: 'low' }).generationConfig.thinkingConfig.thinkingLevel, 'low')
})

test('askGemini fails loudly on an API error or an empty answer, so nothing is posted', async () => {
  const notFound = async () => new Response(JSON.stringify({ error: { code: 404, message: 'model not found' } }), { status: 404 })
  await assert.rejects(askGemini({ model: 'gemini-4-x', apiKey: 'k', guide: '', context: '', fetchImpl: notFound }), /404 for gemini-4-x: model not found/)
  const empty = async () => new Response(JSON.stringify({ candidates: [{ finishReason: 'SAFETY' }] }), { status: 200 })
  await assert.rejects(askGemini({ model: 'gemini-4-x', apiKey: 'k', guide: '', context: '', fetchImpl: empty }), /no reply text \(finishReason SAFETY\)/)
  assert.equal(extractGeminiText(null), '')
})

test('askGemini retries a busy or rate-limited model, then gives up with the try count', async () => {
  const waits = []
  const sleep = async ms => { waits.push(ms) }
  let n = 0
  const busyOnce = async () => (++n === 1)
    ? new Response(JSON.stringify({ error: { message: 'high demand' } }), { status: 503 })
    : new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: 'ok' }] } }] }), { status: 200 })
  assert.equal(await askGemini({ model: 'm', apiKey: 'k', guide: '', context: '', fetchImpl: busyOnce, sleep, retryDelaysMs: [5, 10] }), 'ok')
  assert.deepEqual(waits, [5])
  let calls = 0
  const alwaysBusy = async () => { calls++; return new Response(JSON.stringify({ error: { message: 'quota' } }), { status: 429 }) }
  await assert.rejects(askGemini({ model: 'm', apiKey: 'k', guide: '', context: '', fetchImpl: alwaysBusy, sleep, retryDelaysMs: [5, 10] }), /429 for m \(after 3 tries\): quota/)
  assert.equal(calls, 3)
  let notFoundCalls = 0
  const notFound = async () => { notFoundCalls++; return new Response('{}', { status: 404 }) }
  await assert.rejects(askGemini({ model: 'm', apiKey: 'k', guide: '', context: '', fetchImpl: notFound, sleep }))
  assert.equal(notFoundCalls, 1)
})
