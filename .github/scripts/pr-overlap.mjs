// Warns when this pull request changes a file that another open pull request
// also changes. It never fails the build: overlap is a prompt to coordinate,
// not an error. See COLLABORATION.md#conflicts.
const { GITHUB_TOKEN, GITHUB_REPOSITORY, PR_NUMBER, GITHUB_STEP_SUMMARY } = process.env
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
const mine = await files(self)
const others = (await pages('pulls?state=open')).filter(pr => pr.number !== self)

const lines = []
for (const pr of others) {
  const shared = [...await files(pr.number)].filter(file => mine.has(file)).sort()
  if (!shared.length) continue
  const where = `#${pr.number} (${pr.head.ref}) "${pr.title}"`
  console.log(`::warning title=Overlaps open PR #${pr.number}::${shared.length} shared file(s) with ${where}: ${shared.join(', ')}`)
  lines.push(`- ${where}: ${shared.map(file => `\`${file}\``).join(', ')}`)
}

const summary = lines.length
  ? `### Files also changed by other open pull requests\n\n${lines.join('\n')}\n\nCoordinate before merging: see COLLABORATION.md#conflicts.\n`
  : '### No overlap with other open pull requests\n'
console.log(summary)
if (GITHUB_STEP_SUMMARY) {
  const { appendFileSync } = await import('node:fs')
  appendFileSync(GITHUB_STEP_SUMMARY, summary)
}
