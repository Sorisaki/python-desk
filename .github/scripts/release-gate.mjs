// Decides whether Windows release (.github/workflows/release.yml) should build
// and publish a new release, skipping no-op releases when nothing in the
// packaged app changed since the latest vX.Y.Z tag.
//
// Packaged paths are derived directly from what the app ships to learners:
//   1. outputs/python-tutor/tools/desk-update.mjs (`wanted()`), which defines
//      every runtime file the Windows tray launcher installs and updates
//      (start.mjs, tools/desk-update.mjs, public/, runtime/, windows/, launcher/).
//   2. The Windows ZIP entrypoint and learner guide packed by release.yml's
//      tar.exe command (Start Python Desk.cmd, tools/update.mjs, README.md).
// Maintainer docs, handoff notes, tests, CI workflows and non-app folders are
// excluded so doc-only or tooling merges do not cut empty releases.
import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defaults as updaterDefaults, wanted as updaterWanted } from '../../outputs/python-tutor/tools/desk-update.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const APP_SUBDIR = updaterDefaults.subdir
const APP_PREFIX = `${APP_SUBDIR}/`

// Files inside outputs/python-tutor/ that are shipped in python-desk.zip for
// manual ZIP / Start Python Desk.cmd learners, beyond what desk-update.mjs installs.
export const ZIP_ENTRY_FILES = Object.freeze([
  'Start Python Desk.cmd',
  'tools/update.mjs',
  'README.md'
])

const zipEntrySet = new Set(ZIP_ENTRY_FILES)
const SEMVER_TAG = /^v(\d+)\.(\d+)\.(\d+)$/

export function isPackagedAppFile(repoPath) {
  if (typeof repoPath !== 'string' || !repoPath) return false
  const normalized = repoPath.replace(/\\/g, '/').replace(/^\.\//, '')
  if (!normalized.startsWith(APP_PREFIX)) return false
  const rel = normalized.slice(APP_PREFIX.length)
  if (!rel || rel === '.python-desk-port' || rel.endsWith('/.python-desk-port')) return false
  return updaterWanted(rel) || zipEntrySet.has(rel)
}

export function evaluatePackagedDiff(changedFiles) {
  const files = [...new Set(changedFiles.filter(Boolean))]
  const packaged = files.filter(isPackagedAppFile).sort()
  const skipped = files.filter(file => !isPackagedAppFile(file)).sort()
  if (packaged.length > 0) {
    return {
      decision: 'publish',
      packaged,
      skipped,
      totalChanged: files.length,
      reason: `${packaged.length} packaged app file(s) changed out of ${files.length} changed file(s).`
    }
  }
  return {
    decision: 'skip',
    packaged: [],
    skipped,
    totalChanged: files.length,
    reason: files.length
      ? `No packaged app files changed (${files.length} non-packaged file(s) changed).`
      : 'No files changed.'
  }
}

export function parseSemverTag(name) {
  const match = SEMVER_TAG.exec(name)
  if (!match) return null
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

export function compareSemver(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return 0
}

export function nextPatchTag(latestTag) {
  if (!latestTag) return 'v0.1.0'
  const parsed = parseSemverTag(latestTag)
  if (!parsed) throw new Error(`Invalid semver tag: ${latestTag}`)
  return `v${parsed[0]}.${parsed[1]}.${parsed[2] + 1}`
}

export function pickLatestReleaseTag(tags) {
  let latest = null
  for (const entry of tags) {
    const parsed = parseSemverTag(entry.name)
    if (!parsed) continue
    if (!latest || compareSemver(parsed, latest.parsed) > 0) {
      latest = { ...entry, parsed }
    }
  }
  return latest ? { name: latest.name, sha: latest.sha } : null
}

export function decideRelease({
  event,
  headSha,
  runSha = '',
  refName = '',
  refType = '',
  tags = [],
  isAhead = () => false,
  changedFilesBetween = () => []
}) {
  const isTagPush = event === 'push' && (refType === 'tag' || (!refType && parseSemverTag(refName) !== null))
  if (isTagPush) {
    return {
      sha: headSha,
      tag: refName,
      shouldBuild: true,
      decision: 'publish',
      latestTag: '',
      packaged: [],
      totalChanged: 0,
      reason: `Explicit tag push ${refName}.`
    }
  }

  const isAutoRelease = event === 'workflow_run' || event === 'push'
  if (!isAutoRelease) {
    const latest = pickLatestReleaseTag(tags)
    let dryRun = null
    if (latest) {
      const files = changedFilesBetween(latest.sha, headSha)
      dryRun = evaluatePackagedDiff(files)
    }
    return {
      sha: headSha,
      tag: '',
      shouldBuild: true,
      decision: 'build-only',
      latestTag: latest?.name ?? '',
      packaged: dryRun?.packaged ?? [],
      totalChanged: dryRun?.totalChanged ?? 0,
      dryRunDecision: dryRun ? dryRun.decision : 'publish',
      reason: latest
        ? `Build-only (${event}); dry-run gate vs ${latest.name}: ${dryRun.decision} — ${dryRun.reason}`
        : `Build-only (${event}); dry-run gate: publish — no previous vX.Y.Z tag exists.`
    }
  }

  const sha = event === 'workflow_run' ? runSha : headSha
  const semverTags = tags.filter(entry => parseSemverTag(entry.name))
  const already = semverTags.find(entry => entry.sha === sha)
  if (already) {
    return {
      sha,
      tag: '',
      shouldBuild: false,
      decision: 'skip',
      latestTag: already.name,
      packaged: [],
      totalChanged: 0,
      reason: `${sha} is already released as ${already.name}; nothing to publish.`
    }
  }

  const latest = pickLatestReleaseTag(tags)
  if (!latest) {
    return {
      sha,
      tag: 'v0.1.0',
      shouldBuild: true,
      decision: 'publish',
      latestTag: '',
      packaged: [],
      totalChanged: 0,
      reason: 'No previous vX.Y.Z release tag exists; publishing initial release v0.1.0.'
    }
  }

  if (!isAhead(latest.sha, sha)) {
    return {
      sha,
      tag: '',
      shouldBuild: false,
      decision: 'skip',
      latestTag: latest.name,
      packaged: [],
      totalChanged: 0,
      reason: `${sha} is not ahead of ${latest.name} (${latest.sha}); a newer release already covers it.`
    }
  }

  const diff = evaluatePackagedDiff(changedFilesBetween(latest.sha, sha))
  if (diff.decision !== 'publish') {
    return {
      sha,
      tag: '',
      shouldBuild: false,
      decision: 'skip',
      latestTag: latest.name,
      packaged: [],
      totalChanged: diff.totalChanged,
      reason: `Skipping release since ${latest.name}: ${diff.reason}`
    }
  }

  const tag = nextPatchTag(latest.name)
  return {
    sha,
    tag,
    shouldBuild: true,
    decision: 'publish',
    latestTag: latest.name,
    packaged: diff.packaged,
    totalChanged: diff.totalChanged,
    reason: `Publishing ${tag} since ${latest.name}: ${diff.reason}`
  }
}

function git(args, cwd = repoRoot) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
}

function gitOk(args, cwd = repoRoot) {
  try {
    execFileSync('git', args, { cwd, stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

export function readGitTags(cwd = repoRoot) {
  const out = git(['for-each-ref', '--format=%(refname:short)\t%(*objectname)\t%(objectname)', 'refs/tags'], cwd)
  const tags = []
  for (const line of out.split(/\r?\n/)) {
    if (!line) continue
    const [name, peeled, obj] = line.split('\t')
    const sha = peeled || obj
    if (name && sha) tags.push({ name, sha })
  }
  return tags
}

export function gitIsAhead(baseSha, headSha, cwd = repoRoot) {
  if (!baseSha || !headSha || baseSha === headSha) return false
  return gitOk(['merge-base', '--is-ancestor', baseSha, headSha], cwd)
}

export function gitChangedFiles(baseRef, headRef, cwd = repoRoot) {
  // --no-renames lists both old and new paths of a rename; -z avoids C-quoting.
  const out = git(['diff', '--name-only', '--no-renames', '-z', baseRef, headRef], cwd)
  return out.split('\0').filter(Boolean)
}

function formatSummary(result) {
  const lines = [
    `### Release gate: \`${result.decision}\``,
    '',
    `- **Commit:** \`${result.sha}\``,
    `- **Tag:** ${result.tag ? `\`${result.tag}\`` : 'none (not publishing)'}`,
    `- **Build Windows ZIP/launcher:** ${result.shouldBuild ? 'yes' : 'no'}`,
    result.latestTag ? `- **Latest tag:** \`${result.latestTag}\`` : null,
    result.dryRunDecision ? `- **Dry-run release decision:** \`${result.dryRunDecision}\`` : null,
    `- **Reason:** ${result.reason}`
  ].filter(Boolean)

  if (result.packaged.length > 0) {
    const shown = result.packaged.slice(0, 25)
    lines.push('', `Packaged app files changed (${result.packaged.length}):`)
    for (const file of shown) lines.push(`- \`${file}\``)
    if (result.packaged.length > shown.length) {
      lines.push(`- …and ${result.packaged.length - shown.length} more`)
    }
  }
  return lines.join('\n') + '\n'
}

export function main(argv = process.argv.slice(2), env = process.env, cwd = repoRoot) {
  const [command, arg1, arg2] = argv

  if (command === '--check-files-nul') {
    const raw = arg1 === '-' ? readFileSync(0, 'utf8') : readFileSync(arg1, 'utf8')
    const diff = evaluatePackagedDiff(raw.split('\0'))
    console.log(`${diff.decision}: ${diff.reason}`)
    for (const file of diff.packaged) console.log(`  packaged: ${file}`)
    return 0
  }

  if (command === '--diff') {
    if (!arg1 || !arg2) {
      console.error('Usage: node .github/scripts/release-gate.mjs --diff <base-ref> <head-ref>')
      return 2
    }
    const files = gitChangedFiles(arg1, arg2, cwd)
    const diff = evaluatePackagedDiff(files)
    console.log(`${diff.decision}: ${diff.reason}`)
    for (const file of diff.packaged.slice(0, 25)) console.log(`  packaged: ${file}`)
    return 0
  }

  if (command === '--github-action') {
    const event = env.EVENT || env.GITHUB_EVENT_NAME || ''
    const headSha = env.HEAD_SHA || env.GITHUB_SHA || ''
    const runSha = env.RUN_SHA || ''
    const refName = env.REF_NAME || env.GITHUB_REF_NAME || ''
    const refType = env.REF_TYPE || env.GITHUB_REF_TYPE || ''

    const targetSha = event === 'workflow_run' ? runSha : headSha
    if (targetSha && !gitOk(['cat-file', '-e', `${targetSha}^{commit}`], cwd)) {
      git(['fetch', '--no-tags', 'origin', targetSha], cwd)
    }

    const tags = readGitTags(cwd)
    const result = decideRelease({
      event,
      headSha,
      runSha,
      refName,
      refType,
      tags,
      isAhead: (baseSha, sha) => gitIsAhead(baseSha, sha, cwd),
      changedFilesBetween: (baseSha, sha) => gitChangedFiles(baseSha, sha, cwd)
    })

    const summary = formatSummary(result)
    console.log(summary)

    if (env.GITHUB_OUTPUT) {
      appendFileSync(env.GITHUB_OUTPUT, [
        `sha=${result.sha}`,
        `tag=${result.tag}`,
        `should_build=${result.shouldBuild ? 'true' : 'false'}`,
        `decision=${result.decision}`,
        `dry_run_decision=${result.dryRunDecision || result.decision}`
      ].join('\n') + '\n')
    }
    if (env.GITHUB_STEP_SUMMARY) {
      appendFileSync(env.GITHUB_STEP_SUMMARY, summary)
    }
    return 0
  }

  console.error('Usage: node .github/scripts/release-gate.mjs --github-action | --diff <base> <head> | --check-files-nul <file|->')
  return 2
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exitCode = main()
}
