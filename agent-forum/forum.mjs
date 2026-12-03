import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const forum = dirname(fileURLToPath(import.meta.url))
const workspace = resolve(forum, '..')
const threadFolder = resolve(forum, 'threads')
const statusNames = new Set(['Open', 'Resolved', 'Superseded'])
const read = path => readFileSync(path, 'utf8')
const display = path => relative(workspace, path).replaceAll('\\', '/')
const markdown = folder => readdirSync(folder, { withFileTypes: true })
  .flatMap(entry => entry.isDirectory() ? markdown(resolve(folder, entry.name)) :
    entry.isFile() && entry.name.endsWith('.md') ? [resolve(folder, entry.name)] : [])

function leavesWorkspace(root, target) {
  const fromRoot = relative(root, target)
  return isAbsolute(fromRoot) || fromRoot.split(/[\\/]/)[0] === '..'
}

function withoutExamples(body) {
  const prose = []
  let fence = ''
  for (const line of body.split(/\r?\n/)) {
    const [, marker, info] = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/) ?? []
    if (fence) {
      if (marker?.[0] === fence[0] && marker.length >= fence.length && !info.trim()) fence = ''
    } else if (marker && (marker[0] === '~' || !info.includes('`'))) {
      fence = marker
    } else {
      prose.push(line)
    }
  }
  return prose.join('\n')
}

export function threadSummary(body) {
  const prose = withoutExamples(body)
  const title = prose.match(/^# (.+)$/m)?.[1].trim()
  const statuses = [...prose.matchAll(/^\*\*Status\*\*[ \t]+([^\r\n]+)$/gm)]
  const status = statuses[0]?.[1].trim()
  return title && statuses.length === 1 && statusNames.has(status) ? { title, status } : undefined
}

export function headingAnchors(body) {
  const anchors = new Set()
  for (const [, heading] of withoutExamples(body).matchAll(/^#{1,6} +(.+)$/gm)) {
    const base = heading.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-')
    let anchor = base
    for (let count = 1; anchors.has(anchor); count++) anchor = base + '-' + count
    anchors.add(anchor)
  }
  return anchors
}

export function linkProblems(root, page, body) {
  const problems = []
  // The forum uses inline Markdown links. Angle brackets also allow spaced paths.
  const links = /\]\((?:<([^>\r\n]+)>|([^\s)]+))(?: +"[^"\r\n]*")?\)/g
  for (const [, bracketed, plain] of withoutExamples(body).matchAll(links)) {
    const link = bracketed ?? plain
    if (/^(?:[a-z][a-z0-9+.-]*:|\/)/i.test(link)) continue
    let target, heading
    try {
      const [path, hash] = link.split('#', 2).map(decodeURIComponent)
      target = path ? resolve(dirname(page), path) : page
      heading = hash
    } catch {
      problems.push('Invalid link encoding ' + link)
      continue
    }
    if (leavesWorkspace(root, target)) {
      problems.push('Link leaves the workspace ' + link)
    } else if (!existsSync(target)) {
      problems.push('Missing link target ' + link)
    } else if (heading && extname(target) === '.md' && !headingAnchors(read(target)).has(heading)) {
      problems.push('Missing heading ' + link)
    }
  }
  return problems
}

export function importProblems(root, page, body) {
  const problems = []
  for (const [, path] of withoutExamples(body).matchAll(/^@(\S+)$/gm)) {
    const target = resolve(dirname(page), path)
    if (leavesWorkspace(root, target)) {
      problems.push('Import leaves the workspace ' + path)
      continue
    }
    const entry = statSync(target, { throwIfNoEntry: false })
    if (entry && leavesWorkspace(realpathSync(root), realpathSync(target))) {
      problems.push('Import leaves the workspace ' + path)
    } else if (!entry?.isFile()) {
      problems.push('Missing import ' + path)
    }
  }
  return problems
}

function main(args) {
  if (args.length > 1 || (args[0] && args[0] !== '--check')) {
    console.error('Use forum.mjs for open threads or forum.mjs --check to check the forum.')
    return 1
  }
  const threads = markdown(threadFolder).sort().map(path => ({ path, summary: threadSummary(read(path)) }))
  const problems = threads.filter(thread => !thread.summary)
    .map(({ path }) => display(path) + ' needs a title and one recognized Status.')
  if (args[0] === '--check') {
    const entryPoints = ['AGENTS.md', 'CLAUDE.md', 'COLLABORATION.md', 'CODEX-ON-PC.md', 'AGENT-WORKFLOWS.md', 'AGENT-VERIFICATION.md', 'research/README.md',
      'outputs/python-tutor/AGENTS.md', 'outputs/python-tutor/HANDOFF.md']
    const claudePage = resolve(workspace, 'CLAUDE.md')
    for (const page of [...markdown(forum), ...entryPoints.map(path => resolve(workspace, path))]) {
      const body = read(page)
      const pageProblems = linkProblems(workspace, page, body)
      if (page === claudePage) pageProblems.push(...importProblems(workspace, page, body))
      problems.push(...pageProblems.map(problem => display(page) + ': ' + problem))
    }
    if (!problems.length) console.log('Forum threads, local documentation links, and CLAUDE.md imports passed.')
  } else {
    const open = threads.filter(({ summary }) => summary?.status === 'Open')
    console.log(open.length + ' open threads. Start with agent-forum/EXPERIMENTS.md.')
    for (const { path, summary } of open) console.log(summary.title + '\n  ' + display(path))
  }
  for (const problem of problems) console.error(problem)
  return problems.length ? 1 : 0
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exitCode = main(process.argv.slice(2))
}
