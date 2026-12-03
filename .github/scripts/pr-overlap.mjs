// Warns when this pull request changes a file that another open pull request
// also changes, and runs advisory PR-metadata checks (**Agent:**, **Model:**,
// ## Not verified, and literal agent at-mentions) so future audits stay complete.
// Never fails the build: overlap and metadata warnings are prompts to coordinate,
// not merge blockers. See COLLABORATION.md#conflicts and #record-which-model-did-the-work.
import { appendFileSync } from 'node:fs'
import { basename } from 'node:path'

// Inspect a PR body for required audit attribution fields and raw bot-trigger mentions.
export function checkPrMetadata(body = '') {
  const raw = String(body ?? '')
  // Strip HTML comments before checking for filled fields and accidental mentions.
  const visible = raw.replace(/<!--[\s\S]*?-->/g, '')
  const warnings = []

  const agentMatch = visible.match(/^\*\*Agent:\*\*[ \t]*(.*)$/m)
  const agentVal = (agentMatch?.[1] ?? '').trim()
  if (!agentVal || /^Claude\s*\/\s*Codex\s*\/\s*Antigravity$/i.test(agentVal)) {
    warnings.push('Missing filled `**Agent:**` line (needed because all agents act under one GitHub account).')
  }

  const modelMatch = visible.match(/^\*\*Model:\*\*[ \t]*(.*)$/m)
  const modelVal = (modelMatch?.[1] ?? '').trim()
  if (!modelVal) {
    warnings.push('Missing filled `**Model:**` line (see COLLABORATION.md#record-which-model-did-the-work; Claude threads write `Claude: in the project run log`).')
  }

  const notVerifiedMatch = visible.match(/^##[ \t]+Not verified[ \t]*\r?\n([\s\S]*?)(?=^##[ \t]+|(?![\s\S]))/m)
  const notVerifiedBody = (notVerifiedMatch?.[1] ?? '').trim()
  if (!notVerifiedMatch || !notVerifiedBody) {
    warnings.push('Missing or empty `## Not verified` section (AGENTS.md review guidelines).')
  }

  const mentions = [...new Set([...visible.matchAll(/@(codex|claude|gemini)\b/gi)].map(m => m[1].toLowerCase()))]
  if (mentions.length) {
    warnings.push('Literal at-mention found in PR body (' + mentions.map(m => 'at-' + m).join(', ') + '); remove it to avoid Codex bot bounces or third-party notifications.')
  }

  return warnings
}

export async function runOverlapCheck(env = process.env) {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY, PR_NUMBER, GITHUB_STEP_SUMMARY } = env
  const api = async path => {
    const response = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${path}`, {
      headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json' }
    })
    if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
    return response.json()
  }
  const pages = async path => {
    const all = []
    for (let page = 1; ; page++) {
      const batch = await api(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`)
      all.push(...batch)
      if (batch.length < 100) return all
    }
  }

  const self = Number(PR_NUMBER)
  const files = async number => new Set((await pages(`pulls/${number}/files`)).map(file => file.filename))
  const [prObj, mine, openPrs] = await Promise.all([
    api(`pulls/${self}`),
    files(self),
    pages('pulls?state=open')
  ])
  const others = openPrs.filter(pr => pr.number !== self)

  const lines = []
  for (const pr of others) {
    const shared = [...await files(pr.number)].filter(file => mine.has(file)).sort()
    if (!shared.length) continue
    const where = `#${pr.number} (${pr.head.ref}) "${pr.title}"`
    console.log(`::warning title=Overlaps open PR #${pr.number}::${shared.length} shared file(s) with ${where}: ${shared.join(', ')}`)
    lines.push(`- ${where}: ${shared.map(file => `\`${file}\``).join(', ')}`)
  }

  const metaWarnings = checkPrMetadata(prObj?.body ?? '')
  for (const warning of metaWarnings) {
    console.log(`::warning title=PR audit metadata::${warning}`)
  }

  const parts = [
    lines.length
      ? `### Files also changed by other open pull requests\n\n${lines.join('\n')}\n\nCoordinate before merging: see COLLABORATION.md#conflicts.\n`
      : '### No overlap with other open pull requests\n',
    metaWarnings.length
      ? `### PR audit metadata warnings\n\n${metaWarnings.map(w => '- ' + w).join('\n')}\n`
      : '### PR audit metadata complete\n'
  ]
  const summary = parts.join('\n')
  console.log(summary)
  if (GITHUB_STEP_SUMMARY) {
    appendFileSync(GITHUB_STEP_SUMMARY, summary)
  }
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  runOverlapCheck().catch(err => {
    console.error(err)
    process.exitCode = 1
  })
}

