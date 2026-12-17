import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { copyFile, mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { execFile, spawn } from 'node:child_process'
import { blobHash, buildLauncher, replace, update, wanted } from '../tools/desk-update.mjs'

const repo = 'owner/desk'
const subdir = 'outputs/python-tutor'
// A start.mjs whose --stop leaves a marker, so the test can see the updater stop the app.
const stopper = "import { appendFileSync } from 'node:fs'\nif (process.argv.includes('--stop')) appendFileSync(new URL('stopped.txt', import.meta.url), 'stop\\n')\n"

// A fake GitHub: releases, commits, trees and raw files, with a request log.
async function fakeGitHub(t) {
  const state = { releases: [], commits: new Map(), branch: null, log: [], corrupt: new Set(), down: false }
  const server = createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0])
    state.log.push(url)
    const json = (body, headers = {}) => res.writeHead(200, { 'Content-Type': 'application/json', ...headers }).end(JSON.stringify(body))
    if (state.down) return res.writeHead(503).end()
    if (url === `/repos/${repo}/releases/latest`) {
      const latest = state.releases.at(-1)
      if (!latest) return res.writeHead(404).end()
      const etag = '"' + latest.tag + '"'
      if (req.headers['if-none-match'] === etag) return res.writeHead(304).end()
      return json({ tag_name: latest.tag }, { ETag: etag })
    }
    let match = /^\/repos\/owner\/desk\/commits\/(.+)$/.exec(url)
    if (match) {
      const sha = match[1] === 'main' ? state.branch : state.releases.find(release => release.tag === match[1])?.commit
      return sha ? json({ sha }) : res.writeHead(404).end()
    }
    match = /^\/repos\/owner\/desk\/git\/trees\/([0-9a-f]+):outputs\/python-tutor$/.exec(url)
    if (match && state.commits.has(match[1])) {
      const files = state.commits.get(match[1])
      return json({ truncated: false, tree: Object.entries(files).map(([file, contents]) =>
        ({ path: file, type: 'blob', sha: blobHash(Buffer.from(contents)), size: Buffer.byteLength(contents) })) })
    }
    match = /^\/owner\/desk\/([0-9a-f]+)\/outputs\/python-tutor\/(.+)$/.exec(url)
    if (match && state.commits.get(match[1])?.[match[2]] !== undefined) {
      const contents = state.commits.get(match[1])[match[2]]
      return res.end(state.corrupt.has(match[2]) ? contents + 'tampered' : contents)
    }
    res.writeHead(404).end()
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.closeAllConnections?.(); server.close() })
  const base = 'http://127.0.0.1:' + server.address().port
  let counter = 0
  state.publish = (files, tag) => {
    const commit = (++counter).toString(16).padStart(40, '0')
    state.commits.set(commit, files)
    state.branch = commit
    if (tag) state.releases.push({ tag, commit })
    return commit
  }
  state.options = { api: base, raw: base, repo, branch: 'main', subdir, token: '' }
  state.downloads = () => state.log.filter(entry => entry.startsWith('/owner/desk/')).map(entry => entry.split(subdir + '/')[1])
  return state
}

async function installDir(t) {
  const dir = await mkdtemp(path.join(await realpath(tmpdir()), 'python-desk-install-test-'))
  t.after(() => rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }))
  return dir
}

const exists = file => stat(file).then(() => true, () => false)
const sourceOnly = ['public/pilots.mjs', 'public/roadmap-prerequisites.mjs', 'runtime/sql/engine.mjs', 'runtime/sql/sql-wasm-browser.wasm']
const v1 = {
  ...Object.fromEntries(sourceOnly.map(name => [name, 'kept for offline tests and authoring'])),
  'start.mjs': stopper, 'windows/node.exe': 'node binary v1', 'public/app.mjs': 'export const v = 1\n',
  'public/old.mjs': 'export const old = true\n', 'runtime/worker.mjs': 'worker\n',
  'tools/desk-update.mjs': '// updater\n', 'tools/check-content.mjs': '// not installed\n',
  'tests/http.test.mjs': '// not installed\n', 'HANDOFF.md': 'not installed\n', 'public/space name.mjs': 'export {}\n'
}

test('only the runnable app and its updater are installed', () => {
  assert.ok(['start.mjs', 'public/app.mjs', 'runtime/cpp/engine.mjs', 'windows/node.exe', 'launcher/PythonDesk.cs', 'tools/desk-update.mjs'].every(wanted))
  assert.ok(![...sourceOnly, 'tests/http.test.mjs', 'tools/check-content.mjs', 'HANDOFF.md', 'README.md', 'Start Python Desk.cmd'].some(wanted))
})

test('a first run installs the latest release, and an unchanged release downloads nothing', async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  github.publish({ ...v1, 'public/app.mjs': 'export const v = 0\n' }, 'v0.1.0')
  github.publish(v1, 'v0.1.1')
  github.publish({ ...v1, 'public/app.mjs': 'export const unreleased = true\n' })

  const first = await update(dir, github.options)
  assert.equal(first.result, 'updated')
  assert.equal(first.version, 'v0.1.1')
  const app = path.join(dir, 'app')
  assert.equal(await readFile(path.join(app, 'public/app.mjs'), 'utf8'), v1['public/app.mjs'])
  assert.equal(await readFile(path.join(app, 'public/space name.mjs'), 'utf8'), 'export {}\n')
  for (const skipped of [...sourceOnly, 'tests/http.test.mjs', 'tools/check-content.mjs', 'HANDOFF.md']) assert.equal(await exists(path.join(app, skipped)), false, skipped)
  assert.equal(await exists(path.join(dir, 'staging')), false)
  const manifest = JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8'))
  assert.equal(manifest.version, 'v0.1.1')
  assert.equal(Object.keys(manifest.files).length, 7)

  github.log.length = 0
  const again = await update(dir, github.options)
  assert.equal(again.result, 'current')
  assert.deepEqual(github.downloads(), [])
})

test('a new release downloads only changed files, removes deleted ones and stops the running app first', async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  github.publish(v1, 'v0.1.1')
  await update(dir, github.options)
  const app = path.join(dir, 'app')
  assert.equal(await exists(path.join(app, 'stopped.txt')), false)

  const v2 = { ...v1, 'public/app.mjs': 'export const v = 2\n', 'public/new.mjs': 'export const added = 1\n' }
  delete v2['public/old.mjs']
  github.publish(v2, 'v0.1.2')
  github.log.length = 0
  const result = await update(dir, github.options)
  assert.equal(result.result, 'updated')
  assert.deepEqual(github.downloads().sort(), ['public/app.mjs', 'public/new.mjs'])
  assert.equal(await readFile(path.join(app, 'public/app.mjs'), 'utf8'), 'export const v = 2\n')
  assert.equal(await exists(path.join(app, 'public/old.mjs')), false)
  assert.equal(await readFile(path.join(app, 'stopped.txt'), 'utf8'), 'stop\n')
})

test('a tampered download leaves the installed copy untouched, and no network keeps it usable', async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  github.publish(v1, 'v0.1.1')
  await update(dir, github.options)

  github.publish({ ...v1, 'public/app.mjs': 'export const v = 3\n' }, 'v0.1.3')
  github.corrupt.add('public/app.mjs')
  const tampered = await update(dir, github.options)
  assert.equal(tampered.result, 'offline')
  assert.equal(tampered.usable, true)
  assert.match(tampered.reason, /does not match GitHub/)
  assert.equal(await readFile(path.join(dir, 'app', 'public/app.mjs'), 'utf8'), v1['public/app.mjs'])
  assert.equal(JSON.parse(await readFile(path.join(dir, 'manifest.json'), 'utf8')).version, 'v0.1.1')

  github.down = true
  assert.deepEqual(await update(dir, github.options), { result: 'offline', usable: true })
  github.down = false
  github.corrupt.clear()
  assert.equal((await update(dir, github.options)).version, 'v0.1.3')
})

test('before any release the branch is installed, and nothing to start is reported when offline', async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  github.down = true
  assert.deepEqual(await update(dir, github.options), { result: 'offline', usable: false })
  github.down = false
  github.publish(v1)
  const result = await update(dir, github.options)
  assert.equal(result.result, 'updated')
  assert.equal(result.version, 'main')
})

test('a failed launcher build is retried on the next launch of the same release', async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  github.publish({ ...v1, 'launcher/PythonDesk.cs': '// launcher\n' }, 'v0.1.1')
  const manifestFile = path.join(dir, 'manifest.json')
  let builds = 0
  await update(dir, { ...github.options, buildLauncher: async () => (++builds, false) })
  assert.equal(builds, 1)
  assert.equal(JSON.parse(await readFile(manifestFile, 'utf8')).launcher, undefined)
  const again = await update(dir, { ...github.options, buildLauncher: async () => (++builds, true) })
  assert.equal(again.result, 'current')
  assert.equal(again.launcherRebuilt, true)
  assert.equal(builds, 2)
  assert.match(JSON.parse(await readFile(manifestFile, 'utf8')).launcher, /^[0-9a-f]{40}:$/)
  const third = await update(dir, { ...github.options, buildLauncher: async () => (++builds, true) })
  assert.equal(third.launcherRebuilt, undefined)
  assert.equal(builds, 2)
})

test('a release with a commit SHA target_commitish avoids an extra commits lookup', async t => {
  const dir = await installDir(t)
  const requests = []
  const sha = 'a'.repeat(40)
  const files = { ...v1 }
  const server = createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0])
    requests.push(url)
    const json = (body, headers = {}) => res.writeHead(200, { 'Content-Type': 'application/json', ...headers }).end(JSON.stringify(body))
    if (url === `/repos/${repo}/releases/latest`) {
      return json({ tag_name: 'v0.1.9', target_commitish: sha }, { ETag: '"v0.1.9"' })
    }
    if (url === `/repos/${repo}/git/trees/${sha}:${subdir}`) {
      return json({
        truncated: false,
        tree: Object.entries(files).map(([file, contents]) =>
          ({ path: file, type: 'blob', sha: blobHash(Buffer.from(contents)), size: Buffer.byteLength(contents) }))
      })
    }
    const rawMatch = new RegExp(`^/${repo}/${sha}/${subdir}/(.+)$`).exec(url)
    if (rawMatch && files[rawMatch[1]] !== undefined) return res.end(files[rawMatch[1]])
    res.writeHead(404).end()
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.closeAllConnections?.(); server.close() })
  const base = 'http://127.0.0.1:' + server.address().port
  const result = await update(dir, { api: base, raw: base, repo, branch: 'main', subdir, token: '' })
  assert.equal(result.result, 'updated')
  assert.equal(result.version, 'v0.1.9')
  assert.equal(result.commit, sha)
  assert.equal(requests.some(u => u.includes('/commits/')), false)
})

test('files already on disk from a bootstrap are kept when they match', async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  github.publish(v1, 'v0.1.1')
  const node = path.join(dir, 'app', 'windows', 'node.exe')
  await rm(path.dirname(node), { recursive: true, force: true })
  await import('node:fs/promises').then(fs => fs.mkdir(path.dirname(node), { recursive: true }))
  await writeFile(node, v1['windows/node.exe'])
  await update(dir, github.options)
  assert.ok(!github.downloads().includes('windows/node.exe'))
})

const windowsOnly = { skip: process.platform !== 'win32' && 'Windows only' }

test('an update can replace the node.exe that is running it', { ...windowsOnly, timeout: 20000 }, async t => {
  const dir = await installDir(t)
  const running = path.join(dir, 'app', 'windows', 'node.exe')
  await mkdir(path.dirname(running), { recursive: true })
  await copyFile(process.execPath, running)
  const child = spawn(running, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' })
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    const fresh = path.join(dir, 'node.exe.new')
    await writeFile(fresh, 'new node')
    await replace(fresh, running)
    assert.equal(await readFile(running, 'utf8'), 'new node')
    assert.ok(await exists(running + '.old'))
  } finally {
    // Stop the process before the folder is removed: Windows keeps a running image locked.
    const exited = once(child, 'exit')
    child.kill()
    await exited
  }
})

test('the launcher builds with the C# compiler that ships with Windows', { ...windowsOnly, timeout: 60000 }, async t => {
  const dir = await installDir(t)
  const app = path.join(dir, 'app')
  await mkdir(path.join(app, 'launcher'), { recursive: true })
  for (const file of ['PythonDesk.cs', 'python-desk.ico']) {
    await copyFile(new URL('../launcher/' + file, import.meta.url), path.join(app, 'launcher', file))
  }
  assert.equal(await buildLauncher(dir, app), true)
  assert.ok((await stat(path.join(dir, 'PythonDesk.exe'))).size > 10000)
})

test('running PythonDesk.exe auto-updates on shortcut relaunch and on background poll without crashing', { ...windowsOnly, timeout: 60000 }, async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  const app = path.join(dir, 'app')
  await mkdir(path.join(app, 'launcher'), { recursive: true })
  await mkdir(path.join(app, 'windows'), { recursive: true })
  await mkdir(path.join(app, 'tools'), { recursive: true })
  for (const file of ['PythonDesk.cs', 'python-desk.ico']) {
    await copyFile(new URL('../launcher/' + file, import.meta.url), path.join(app, 'launcher', file))
  }
  assert.equal(await buildLauncher(dir, app), true)
  await copyFile(process.execPath, path.join(app, 'windows', 'node.exe'))
  const realUpdater = await readFile(new URL('../tools/desk-update.mjs', import.meta.url))
  await writeFile(path.join(app, 'tools', 'desk-update.mjs'), realUpdater)

  // Minimal mock start.mjs that serves public/app.mjs over loopback and supports --stop via PID file.
  const mockStart = [
    "import { createServer } from 'node:http'",
    "import { readFileSync, writeFileSync, rmSync } from 'node:fs'",
    "import path from 'node:path'",
    "import { fileURLToPath } from 'node:url'",
    "const here = path.dirname(fileURLToPath(import.meta.url))",
    "const pidFile = path.join(here, 'mock.pid')",
    "if (process.argv.includes('--stop')) {",
    "  try { const pid = Number(readFileSync(pidFile, 'utf8')); if (pid > 0) process.kill(pid) } catch {}",
    "  try { rmSync(pidFile, { force: true }) } catch {}",
    "  process.exit(0)",
    "}",
    "const port = Number(process.env.TUTOR_PORT)",
    "const body = readFileSync(path.join(here, 'public', 'app.mjs'), 'utf8')",
    "const server = createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end(body) })",
    "server.listen(port, '127.0.0.1', () => {",
    "  writeFileSync(pidFile, String(process.pid))",
    "  console.log('Python Desk is ready at http://127.0.0.1:' + port)",
    "})"
  ].join('\n') + '\n'

  const nodeBin = await readFile(process.execPath)
  const baseFiles = {
    'start.mjs': mockStart,
    'windows/node.exe': nodeBin,
    'tools/desk-update.mjs': realUpdater,
    'public/app.mjs': 'v0.1.1-body'
  }
  github.publish(baseFiles, 'v0.1.1')

  // Pick a free loopback port for the mock server.
  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))

  const env = {
    ...process.env,
    PYTHON_DESK_HOME: dir,
    PYTHON_DESK_API: github.options.api,
    PYTHON_DESK_RAW: github.options.raw,
    PYTHON_DESK_REPO: github.options.repo,
    PYTHON_DESK_TOKEN: '',
    PYTHON_DESK_NO_BROWSER: '1',
    PYTHON_DESK_POLL_SECONDS: '5',
    TUTOR_PORT: String(port)
  }

  const exe = path.join(dir, 'PythonDesk.exe')
  const launcher = spawn(exe, [], { env, stdio: 'ignore' })
  try {
    async function waitForBody(expected, timeoutMs = 15000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        if (launcher.exitCode !== null) {
          const log = await readFile(path.join(dir, 'launcher.log'), 'utf8').catch(() => '')
          throw new Error(`PythonDesk.exe exited early with ${launcher.exitCode}:\n${log}`)
        }
        try {
          const res = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(500) })
          if (res.ok && (await res.text()) === expected) return
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      const log = await readFile(path.join(dir, 'launcher.log'), 'utf8').catch(() => '')
      throw new Error(`Timed out waiting for ${expected}. launcher.log:\n${log}`)
    }

    // 1. Initial launch installs v0.1.1 and starts mock server.
    await waitForBody('v0.1.1-body')
    assert.equal(launcher.exitCode, null)

    // 2. Publish v0.1.2 and re-launch PythonDesk.exe while it is already running:
    //    the second instance wakes the tray instance, which updates immediately.
    github.publish({ ...baseFiles, 'public/app.mjs': 'v0.1.2-body' }, 'v0.1.2')
    const second = spawn(exe, [], { env, stdio: 'ignore' })
    const [secondExit] = await once(second, 'exit')
    assert.equal(secondExit, 0)
    await waitForBody('v0.1.2-body')
    assert.equal(launcher.exitCode, null)

    // 3. Publish v0.1.3 and wait for the background poll (5s interval) to auto-update seamlessly.
    github.publish({ ...baseFiles, 'public/app.mjs': 'v0.1.3-body' }, 'v0.1.3')
    await waitForBody('v0.1.3-body', 15000)
    assert.equal(launcher.exitCode, null)
  } finally {
    // Stop launcher and mock server before installDir's after-hook removes the folder.
    if (launcher.exitCode === null && launcher.signalCode === null) {
      const closed = once(launcher, 'exit')
      launcher.kill()
      await Promise.race([closed, new Promise(resolve => setTimeout(resolve, 4000))])
    }
    try {
      const pid = Number(await readFile(path.join(app, 'mock.pid'), 'utf8'))
      if (pid > 0) process.kill(pid)
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 300))
  }
})

test('a newer downloaded PythonDesk.exe migrates a running legacy pre-1.1 launcher', { ...windowsOnly, timeout: 60000 }, async t => {
  const github = await fakeGitHub(t)
  const dir = await installDir(t)
  const downloadDir = await installDir(t)
  const app = path.join(dir, 'app')
  await mkdir(path.join(app, 'launcher'), { recursive: true })
  await mkdir(path.join(app, 'windows'), { recursive: true })
  await mkdir(path.join(app, 'tools'), { recursive: true })
  for (const file of ['PythonDesk.cs', 'python-desk.ico']) {
    await copyFile(new URL('../launcher/' + file, import.meta.url), path.join(app, 'launcher', file))
  }
  await copyFile(process.execPath, path.join(app, 'windows', 'node.exe'))
  const realUpdater = await readFile(new URL('../tools/desk-update.mjs', import.meta.url))
  await writeFile(path.join(app, 'tools', 'desk-update.mjs'), realUpdater)

  // Build the new v1.1 launcher into the separate "downloads" directory.
  assert.equal(await buildLauncher(downloadDir, app), true)

  // Build a fake legacy pre-1.1 (version 0.0.0.0) PythonDesk.exe in `dir` that holds
  // the instance mutex without Wake/Quit events, just like the previously shipped binary.
  const hashSuffix = createHash('sha256').update(path.resolve(dir).toLowerCase()).digest('hex').slice(0, 12)
  const mutexName = 'Local\\\\PythonDesk.Launcher.' + hashSuffix
  const readyFile = path.join(dir, 'legacy-ready.txt')
  const legacyCs = path.join(dir, 'Legacy.cs')
  await writeFile(legacyCs, [
    'using System; using System.IO; using System.Threading;',
    'static class Legacy {',
    '  static int Main() {',
    '    bool first;',
    `    using (Mutex m = new Mutex(true, "${mutexName}", out first)) {`,
    `      File.WriteAllText(${JSON.stringify(readyFile)}, "ready");`,
    '      Thread.Sleep(60000);',
    '    }',
    '    return 0;',
    '  }',
    '}'
  ].join('\n'))
  const windows = process.env.SystemRoot || process.env.windir || 'C:\\Windows'
  const csc = path.join(windows, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe')
  const installedExe = path.join(dir, 'PythonDesk.exe')
  await new Promise((resolve, reject) => execFile(csc, ['/nologo', '/target:winexe', '/out:' + installedExe, legacyCs],
    { windowsHide: true }, err => err ? reject(err) : resolve()))

  const mockStart = [
    "import { createServer } from 'node:http'",
    "import { readFileSync, writeFileSync, rmSync } from 'node:fs'",
    "import path from 'node:path'",
    "import { fileURLToPath } from 'node:url'",
    "const here = path.dirname(fileURLToPath(import.meta.url))",
    "const pidFile = path.join(here, 'mock.pid')",
    "if (process.argv.includes('--stop')) {",
    "  try { const pid = Number(readFileSync(pidFile, 'utf8')); if (pid > 0) process.kill(pid) } catch {}",
    "  try { rmSync(pidFile, { force: true }) } catch {}",
    "  process.exit(0)",
    "}",
    "const port = Number(process.env.TUTOR_PORT)",
    "const body = readFileSync(path.join(here, 'public', 'app.mjs'), 'utf8')",
    "const server = createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end(body) })",
    "server.listen(port, '127.0.0.1', () => {",
    "  writeFileSync(pidFile, String(process.pid))",
    "  console.log('Python Desk is ready at http://127.0.0.1:' + port)",
    "})"
  ].join('\n') + '\n'
  const nodeBin = await readFile(process.execPath)
  const baseFiles = {
    'start.mjs': mockStart,
    'windows/node.exe': nodeBin,
    'tools/desk-update.mjs': realUpdater,
    'public/app.mjs': 'migrated-v1'
  }
  github.publish(baseFiles, 'v0.1.1')

  const probe = createServer()
  probe.listen(0, '127.0.0.1')
  await once(probe, 'listening')
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))

  const env = {
    ...process.env,
    PYTHON_DESK_HOME: dir,
    PYTHON_DESK_API: github.options.api,
    PYTHON_DESK_RAW: github.options.raw,
    PYTHON_DESK_REPO: github.options.repo,
    PYTHON_DESK_TOKEN: '',
    PYTHON_DESK_NO_BROWSER: '1',
    PYTHON_DESK_POLL_SECONDS: '0',
    TUTOR_PORT: String(port)
  }

  const legacy = spawn(installedExe, [], { env, stdio: 'ignore' })
  try {
    // Wait until the legacy pre-1.1 process holds the tray mutex.
    const readyDeadline = Date.now() + 10000
    while (Date.now() < readyDeadline && !(await exists(readyFile))) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    assert.equal(await exists(readyFile), true)
    assert.equal(legacy.exitCode, null)

    // Launch the newly downloaded v1.1 PythonDesk.exe from downloadDir.
    const legacyExited = once(legacy, 'exit')
    const installer = spawn(path.join(downloadDir, 'PythonDesk.exe'), [], { env, stdio: 'ignore' })
    const [installerExit] = await once(installer, 'exit')
    assert.equal(installerExit, 0)

    // Legacy pre-1.1 process must have been stopped during migration.
    await Promise.race([legacyExited, new Promise((_, rej) => setTimeout(() => rej(Error('Legacy launcher did not exit')), 8000))])
    assert.notEqual(legacy.exitCode, null)

    // The newly installed v1.1 launcher should now be running and serving migrated-v1.
    async function waitForBody(expected, timeoutMs = 15000) {
      const deadline = Date.now() + timeoutMs
      while (Date.now() < deadline) {
        try {
          const res = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(500) })
          if (res.ok && (await res.text()) === expected) return
        } catch {}
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      const log = await readFile(path.join(dir, 'launcher.log'), 'utf8').catch(() => '')
      throw new Error(`Timed out waiting for ${expected}. launcher.log:\n${log}`)
    }
    await waitForBody('migrated-v1')

    // Confirm the upgraded v1.1 tray instance responds to Wake on shortcut relaunch.
    github.publish({ ...baseFiles, 'public/app.mjs': 'migrated-v2' }, 'v0.1.2')
    const wake = spawn(installedExe, [], { env, stdio: 'ignore' })
    const [wakeExit] = await once(wake, 'exit')
    assert.equal(wakeExit, 0)
    await waitForBody('migrated-v2')
  } finally {
    if (legacy.exitCode === null && legacy.signalCode === null) legacy.kill()
    // Ask the upgraded v1.1 launcher in `dir` to quit via its Quit event so its tray process exits cleanly.
    const psQuit = `try { $e = [System.Threading.EventWaitHandle]::OpenExisting('Local\\PythonDesk.Quit.${hashSuffix}'); $e.Set() | Out-Null; $e.Dispose() } catch {}`
    await new Promise(resolve => execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', psQuit],
      { windowsHide: true }, () => resolve()))
    try {
      const pid = Number(await readFile(path.join(app, 'mock.pid'), 'utf8'))
      if (pid > 0) process.kill(pid)
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 500))
  }
})
