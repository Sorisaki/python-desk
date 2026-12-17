// Keeps an installed Python Desk (the Windows "Python Desk" launcher) in step
// with GitHub without Git. It asks GitHub for the latest release (published
// automatically after every green merge to main), lists the app's files there, and downloads only the files whose Git blob hash differs
// from the copy on disk, checking each download against that hash.
//
//   node tools/desk-update.mjs --dir <install folder>
//
// Layout of the install folder:
//   app/            the runnable subset of outputs/python-tutor
//   manifest.json   commit, ETag and the blob hash of every installed file
//   staging/        downloads in progress (cleared after each run)
//
// Lines on stdout starting with "status: " are short progress messages for the
// launcher's tray icon. Optional machine-readable lines are "version: <tag>"
// and "launcher-rebuilt: true". The last line is
// "result: current|updated|offline|failed".
// Exit code 0 means app/ can be started; 2 means there is nothing to start yet.
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

export const defaults = {
  api: process.env.PYTHON_DESK_API || 'https://api.github.com',
  raw: process.env.PYTHON_DESK_RAW || 'https://raw.githubusercontent.com',
  repo: process.env.PYTHON_DESK_REPO || 'Sorisaki/python-desk',
  branch: process.env.PYTHON_DESK_BRANCH || 'main',
  subdir: 'outputs/python-tutor'
}

// Only what the installed app needs to run and update itself.
export function wanted(file) {
  // The retired pilots and prerequisite audit run only in the source tree.
  if (file.startsWith('runtime/sql/') || file === 'public/pilots.mjs' || file === 'public/roadmap-prerequisites.mjs') return false
  return file === 'start.mjs' || file === 'tools/desk-update.mjs' ||
    /^(public|runtime|windows|launcher)\//.test(file)
}

export function blobHash(contents) {
  return createHash('sha1').update('blob ' + contents.length + '\0').update(contents).digest('hex')
}

const say = text => console.log('status: ' + text)
const mb = bytes => Math.round(bytes / 1048576)

async function request(url, { headers = {}, timeout = 20000 } = {}) {
  return fetch(url, {
    headers: { 'User-Agent': 'python-desk-launcher', ...headers },
    signal: AbortSignal.timeout(timeout)
  })
}

async function readManifest(file) {
  try {
    const manifest = JSON.parse(await readFile(file, 'utf8'))
    if (manifest && typeof manifest.files === 'object') return manifest
  } catch {}
  return { files: {} }
}

async function onDisk(file, sha, size) {
  try {
    if ((await stat(file)).size !== size) return false
    return blobHash(await readFile(file)) === sha
  } catch {
    return false
  }
}

async function present(app, files) {
  for (const [file, entry] of Object.entries(files)) {
    try {
      if ((await stat(path.join(app, file))).size !== entry.size) return false
    } catch {
      return false
    }
  }
  return Object.keys(files).length > 0
}

// Windows lets a running .exe be renamed but not overwritten, so move the old one aside.
export async function replace(from, to) {
  await mkdir(path.dirname(to), { recursive: true })
  try {
    await rename(from, to)
  } catch (error) {
    if (!['EPERM', 'EBUSY', 'EACCES', 'EEXIST'].includes(error.code)) throw error
    await rm(to + '.old', { force: true }).catch(() => {})
    await rename(to, to + '.old')
    await rename(from, to)
  }
}

function run(file, args, options = {}) {
  return new Promise(resolve => execFile(file, args, { windowsHide: true, timeout: 60000, ...options },
    (error, stdout, stderr) => resolve({ ok: !error, out: String(stdout) + String(stderr) })))
}

async function stopRunning(app) {
  try {
    await stat(path.join(app, 'start.mjs'))
  } catch {
    return
  }
  await run(process.execPath, [path.join(app, 'start.mjs'), '--stop'], { cwd: app, timeout: 15000 })
}

// Rebuilds the launcher with the C# compiler that ships with Windows, so a new
// launcher never arrives as a downloaded .exe.
export async function buildLauncher(dir, app) {
  if (process.platform !== 'win32') return false
  const windows = process.env.SystemRoot || process.env.windir || 'C:\\Windows'
  const csc = path.join(windows, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe')
  const next = path.join(dir, 'PythonDesk.exe.next')
  const result = await run(csc, ['/nologo', '/target:winexe', '/optimize+', '/out:' + next,
    '/win32icon:' + path.join(app, 'launcher', 'python-desk.ico'),
    '/reference:System.Windows.Forms.dll', '/reference:System.Drawing.dll',
    path.join(app, 'launcher', 'PythonDesk.cs')])
  if (!result.ok) {
    if (result.out.trim()) console.error(result.out.trim())
    return false
  }
  await replace(next, path.join(dir, 'PythonDesk.exe'))
  return true
}

const launcherFingerprint = files => ['launcher/PythonDesk.cs', 'launcher/python-desk.ico'].map(file => files[file]?.sha ?? '').join(':')

// Rebuilds the launcher when its source differs from the last successful build;
// a failed build is retried on the next launch even if the release is unchanged.
async function refreshLauncher(dir, app, files, built, build = buildLauncher) {
  const wantedBuild = launcherFingerprint(files)
  if (wantedBuild === built || !files['launcher/PythonDesk.cs']) return { built, rebuilt: false }
  say('Rebuilding the launcher')
  const ok = await build(dir, app)
  return { built: ok ? wantedBuild : built, rebuilt: Boolean(ok) }
}

async function writeManifest(file, manifest) {
  await writeFile(file + '.tmp', JSON.stringify(manifest, null, 1))
  await rename(file + '.tmp', file)
}

async function download(url, file, entry) {
  let lastError
  for (let attempt = 0; attempt < 2; attempt++) {
    let response
    try {
      response = await request(url, { timeout: 600000 })
    } catch (error) {
      lastError = error
      if (attempt === 0) {
        await new Promise(resolve => setTimeout(resolve, 1000))
        continue
      }
      throw error
    }
    if (!response.ok) {
      lastError = Error('HTTP ' + response.status + ' for ' + url)
      if (attempt === 0 && response.status >= 500) {
        await response.body?.cancel()
        await new Promise(resolve => setTimeout(resolve, 1000))
        continue
      }
      throw lastError
    }
    const contents = Buffer.from(await response.arrayBuffer())
    if (blobHash(contents) !== entry.sha) throw Error('Downloaded ' + entry.path + ' does not match GitHub.')
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, contents)
    return contents.length
  }
  throw lastError
}

export async function update(dir, options = {}) {
  const { api, raw, repo, branch, subdir } = { ...defaults, ...options }
  const app = path.join(dir, 'app')
  const staging = path.join(dir, 'staging')
  const manifestFile = path.join(dir, 'manifest.json')
  const manifest = await readManifest(manifestFile)
  const usable = await present(app, manifest.files)
  const token = options.token ?? process.env.PYTHON_DESK_TOKEN
  const auth = token ? { Authorization: 'Bearer ' + token } : {}

  say('Checking GitHub for updates')
  let commit
  let version
  let etag = manifest.etag
  try {
    const headers = { Accept: 'application/vnd.github+json', ...auth }
    if (usable && manifest.etag) headers['If-None-Match'] = manifest.etag
    const latest = await request(`${api}/repos/${repo}/releases/latest`, { headers })
    if (latest.status === 304) {
      commit = manifest.commit
      version = manifest.version
    } else {
      // The newest release; before the first release exists, the branch itself.
      if (latest.ok) {
        const release = await latest.json()
        version = release.tag_name
        etag = latest.headers.get('etag') || undefined
        if (/^[0-9a-f]{40}$/i.test(release.target_commitish || '')) {
          commit = release.target_commitish.toLowerCase()
        }
      } else if (latest.status === 404) {
        await latest.body?.cancel()
        version = branch
        etag = undefined
      } else throw Error('HTTP ' + latest.status)
      if (!commit) {
        const resolved = await request(`${api}/repos/${repo}/commits/${encodeURIComponent(version)}`,
          { headers: { Accept: 'application/vnd.github+json', ...auth } })
        if (!resolved.ok) throw Error('HTTP ' + resolved.status)
        commit = (await resolved.json()).sha
      }
    }
  } catch (error) {
    if (error?.message) say('Could not check GitHub (' + error.message + ')')
    return { result: 'offline', usable }
  }
  if (usable && commit === manifest.commit) {
    const refreshed = await refreshLauncher(dir, app, manifest.files, manifest.launcher, options.buildLauncher)
    if (refreshed.built !== manifest.launcher) await writeManifest(manifestFile, { ...manifest, launcher: refreshed.built })
    return {
      result: 'current',
      usable,
      commit,
      version,
      ...(refreshed.rebuilt ? { launcherRebuilt: true } : {})
    }
  }

  const listing = await request(`${api}/repos/${repo}/git/trees/${commit}:${subdir}?recursive=1`,
    { headers: { Accept: 'application/vnd.github+json', ...auth } })
  if (!listing.ok) return { result: 'failed', usable, reason: 'GitHub listed no files (HTTP ' + listing.status + ').' }
  const tree = await listing.json()
  if (tree.truncated) return { result: 'failed', usable, reason: 'GitHub truncated the file list.' }
  const files = {}
  for (const item of tree.tree) {
    if (item.type === 'blob' && wanted(item.path)) files[item.path] = { sha: item.sha, size: item.size }
  }
  if (!files['start.mjs'] || !files['windows/node.exe']) return { result: 'failed', usable, reason: 'GitHub main has no runnable app.' }

  const changed = []
  for (const [file, entry] of Object.entries(files)) {
    if (manifest.files[file]?.sha === entry.sha && (await stat(path.join(app, file)).catch(() => null))?.size === entry.size) continue
    if (!manifest.files[file] && await onDisk(path.join(app, file), entry.sha, entry.size)) continue
    changed.push({ path: file, ...entry })
  }
  const removed = Object.keys(manifest.files).filter(file => !files[file])

  await rm(staging, { recursive: true, force: true })
  const total = changed.reduce((sum, entry) => sum + entry.size, 0)
  let done = 0
  let count = 0
  try {
    const queue = [...changed]
    await Promise.all(Array.from({ length: 4 }, async () => {
      for (let entry = queue.shift(); entry; entry = queue.shift()) {
        const url = `${raw}/${repo}/${commit}/${subdir}/${entry.path.split('/').map(encodeURIComponent).join('/')}`
        const bytes = await download(url, path.join(staging, entry.path), entry)
        done += bytes
        count++
        say(`Downloading update: ${count} of ${changed.length} files, ${mb(done)} of ${mb(total)} MB`)
      }
    }))
  } catch (error) {
    await rm(staging, { recursive: true, force: true })
    return { result: usable ? 'offline' : 'failed', usable, reason: error.message }
  }

  say('Installing update')
  if (changed.length || removed.length) await stopRunning(app)
  for (const entry of changed) await replace(path.join(staging, entry.path), path.join(app, entry.path))
  for (const file of removed) await rm(path.join(app, file), { force: true })
  await rm(staging, { recursive: true, force: true })

  const refreshed = await refreshLauncher(dir, app, files, manifest.launcher, options.buildLauncher)
  await writeManifest(manifestFile, { version, commit, etag, launcher: refreshed.built, files })
  return {
    result: 'updated',
    usable: true,
    version,
    commit,
    changed: changed.length,
    removed: removed.length,
    ...(refreshed.rebuilt ? { launcherRebuilt: true } : {})
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const at = process.argv.indexOf('--dir')
  const dir = at > 0 ? path.resolve(process.argv[at + 1]) : null
  if (!dir) {
    console.error('Usage: node tools/desk-update.mjs --dir <install folder>')
    process.exit(2)
  }
  let outcome
  try {
    outcome = await update(dir)
  } catch (error) {
    outcome = { result: 'failed', usable: await present(path.join(dir, 'app'), (await readManifest(path.join(dir, 'manifest.json'))).files), reason: error.message }
  }
  if (outcome.reason) console.log('status: ' + outcome.reason)
  if (outcome.version) {
    console.log('version: ' + outcome.version)
    console.log('status: Python Desk ' + outcome.version)
  }
  if (outcome.launcherRebuilt) console.log('launcher-rebuilt: true')
  console.log('result: ' + outcome.result)
  process.exitCode = outcome.usable ? 0 : 2
}
