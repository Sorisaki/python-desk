import { createServer } from 'node:http'
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { setTimeout as wait } from 'node:timers/promises'

const here = path.dirname(fileURLToPath(import.meta.url))
const host = '127.0.0.1'
const defaultPort = 4317
const portFile = path.join(here, '.python-desk-port')
const explicitPort = process.env.TUTOR_PORT
const validPort = port => Number.isInteger(port) && port >= 1024 && port <= 65535
const originFor = port => `http://${host}:${port}`
const openBrowser = process.platform === 'win32' && process.argv.includes('--open')
const stopOnly = process.argv.includes('--stop')
const type = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.wasm': 'application/wasm', '.zip': 'application/zip', '.tar': 'application/x-tar'
}
const appFiles = new Map([
  ...['/', '/cpp', '/c', '/math', '/physics', '/textbook', '/textbook/'].map(route => [route, 'public/index.html']),
  ['/app.mjs', 'public/app.mjs'], ['/style.css', 'public/style.css'], ['/theme.js', 'public/theme.js'],
  ['/roadmap.css', 'public/roadmap.css'], ['/journey.css', 'public/journey.css'], ['/journey.mjs', 'public/journey.mjs'], ['/roadmap-atlas.mjs', 'public/roadmap-atlas.mjs'], ['/roadmap-graph.mjs', 'public/roadmap-graph.mjs'],
  ['/roadmap-solar.mjs', 'public/roadmap-solar.mjs'], ['/roadmap-sky.mjs', 'public/roadmap-sky.mjs'],
  ['/roadmap-locate.mjs', 'public/roadmap-locate.mjs'], ['/roadmap-stars.mjs', 'public/roadmap-stars.mjs'],
  ['/fsrs.mjs', 'public/fsrs.mjs'], ['/review-model.mjs', 'public/review-model.mjs'],
  ['/review-session.mjs', 'public/review-session.mjs'], ['/review-ui.mjs', 'public/review-ui.mjs'],
  ['/roadmap-tree-art.mjs', 'public/roadmap-tree-art.mjs'],
  ['/roadmap-course-sky.mjs', 'public/roadmap-course-sky.mjs'], ['/course-sky.css', 'public/course-sky.css'], ['/physics-stage.css', 'public/physics-stage.css'],
  ['/physics-sim.css', 'public/physics-sim.css'],
  ['/model.mjs', 'public/model.mjs'], ['/bank.mjs', 'public/bank.mjs'],
  ['/evidence.mjs', 'public/evidence.mjs'], ['/mastery.mjs', 'public/mastery.mjs'], ['/exam-ui.mjs', 'public/exam-ui.mjs'],
  ['/runner-client.mjs', 'public/runner-client.mjs'],
  ['/learn.mjs', 'public/learn.mjs'], ...['lesson-notes', 'lesson-notes-python', 'lesson-notes-python-adv', 'lesson-notes-cpp', 'lesson-notes-math', 'lesson-notes-physics', 'lesson-notes-c'].map(name => ['/' + name + '.mjs', 'public/' + name + '.mjs']), ['/learn-model.mjs', 'public/learn-model.mjs'],
  ...['diagnose', 'diagnosis-ui', 'diagnostic-items', 'misconceptions', 'misconceptions-python', 'misconceptions-c', 'misconceptions-cpp', 'misconceptions-math'].map(name => ['/' + name + '.mjs', 'public/' + name + '.mjs']),
  ['/curriculum.mjs', 'public/curriculum.mjs'], ['/course.mjs', 'public/course.mjs'],
  ['/cpp-bank.mjs', 'public/cpp-bank.mjs'], ['/cpp-curriculum.mjs', 'public/cpp-curriculum.mjs'], ['/c-course.mjs', 'public/c-course.mjs'], ['/c-figures.mjs', 'public/c-figures.mjs'], ['/cpp-figures.mjs', 'public/cpp-figures.mjs'],
  ...['studio-defs', 'extensions', 'bridges', 'tracks', 'python-practical', 'cpp-practical', 'cpp-bridge-tallies', 'python-combine', 'python-study',
    'python-textbook', 'python-textbook-data', 'python-textbook-fundamentals', 'python-textbook-programs', 'python-textbook-records',
    'python-algorithms', 'python-structures', 'python-streams', 'python-cs-defs', 'python-textbook-cs', 'python-textbook-streams',
    'python-textbook-deepening', 'python-capstone',
    'python-practice-pilot', 'python-practice-foundations', 'python-practice-records', 'python-practice-algorithms', 'practice-objectives',
    'math-model', 'math-linear', 'math-calculus', 'math-discrete', 'math-number-theory', 'math-guides', 'math-ui',
    'math-book-linear', 'math-book-calculus', 'math-book-discrete', 'math-book-number-theory', 'math-book-number-theory-powers', 'math-number-theory-powers', 'math-physics', 'math-physics-parts', 'math-physics-fields', 'math-methods-review', 'math-field-problems', 'math-figures-fields', 'math-physics-calculus', 'math-physics-calc-a', 'math-physics-calc-b', 'math-physics-calc-support', 'math-physics-linear', 'math-book-physics', 'math-book-physics-calc', 'math-book-physics-linear', 'math-figures-physics-calculus', 'math-figures-physics-linear', 'math-textbook', 'study-figures', 'figure-kit', 'math-figures', 'python-figures-core', 'python-figures-adv', 'course-art', 'field-studies', 'field-ui', 'capstones', 'capstone-crc', 'capstone-circuit', 'roadmap', 'python-course-book', 'python-projects', 'project-ui', 'python-list-state',
    'physics-course', 'physics-routes', 'physics-motion', 'physics-forces', 'physics-conservation', 'physics-equilibrium', 'physics-rigid-bodies', 'physics-oscillators', 'physics-study', 'physics-wave-motion', 'physics-wave-interference', 'physics-electric-fields', 'physics-circuits',
    'physics-magnetic-fields', 'physics-induction', 'physics-model-notes', 'physics-visuals', 'physics-visual-ui', 'physics-ui', 'physics-problems', 'physics-figures', 'misconceptions-physics', 'physics-diagnostic-ui', 'physics-problems-mechanics', 'physics-mechanics-hard', 'physics-problems-waves', 'physics-problems-em', 'physics-quiz-extra', 'physics-symbolic', 'physics-stage', 'physics-stage-labs', 'physics-stage-opener', 'physics-stages', 'physics-stages-motion', 'physics-stages-forces', 'physics-stage-labs-forces', 'physics-art', 'physics-history', 'physics-stages-energy', 'physics-stages-oscillations', 'physics-stages-interference', 'math-typeset',
    'physics-stages-em', 'physics-lesson-illustrations',
    'physics-sims', 'physics-sim-ui', 'physics-problems-sims']
    .map(name => ['/' + name + '.mjs', 'public/' + name + '.mjs'])
])
const runtimeFiles = new Map([
  ['/', 'runtime/frame.html'], ['/bridge.mjs', 'runtime/bridge.mjs'], ['/worker.mjs', 'runtime/worker.mjs'],
  ['/harness.mjs', 'runtime/harness.mjs'],
  ...['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']
    .map(name => ['/' + name, 'runtime/' + name]),
  ...['engine.mjs', 'worker.mjs', 'clang/bundle.js', 'clang/llvm-resources.tar',
    'clang/llvm.core.wasm', 'clang/llvm.core2.wasm', 'clang/llvm.core3.wasm', 'clang/llvm.core4.wasm',
    'wasi/wasi.js', 'wasi/fd.js', 'wasi/fs_mem.js', 'wasi/wasi_defs.js', 'wasi/debug.js']
    .map(name => ['/cpp/' + name, 'runtime/cpp/' + name])
])
const appPolicy = runner => `default-src 'none'; script-src 'self'; style-src 'self'; frame-src ${runner}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
const runnerPolicy = app => `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors ${app}`

async function appBuild() {
  const files = ['start.mjs', ...new Set(appFiles.values())].sort()
  const digest = createHash('sha256')
  for (const file of files) {
    const contents = await readFile(path.join(here, file)).catch(error => {
      if (error.code === 'ENOENT') throw Error('This copy is missing ' + file + '. Extract the full Python Desk ZIP before starting.')
      throw error
    })
    digest.update(file + '\0' + contents.length + '\0').update(contents)
  }
  return digest.digest('hex')
}

// The release tag recorded by tools/desk-update.mjs, only when running from an installed copy
// (<install>/app/start.mjs beside <install>/manifest.json). A git checkout has none, so shows no version.
async function installedVersion() {
  if (path.basename(here) !== 'app') return null
  try {
    const { version } = JSON.parse(await readFile(path.join(here, '..', 'manifest.json'), 'utf8'))
    return /^v\d+(\.\d+)*$/.test(version) ? version : null
  } catch { return null }
}

function serve(files, role, connection) {
  return createServer(async (req, res) => {
    res.setHeader('X-Python-Desk', role)
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('Cache-Control', 'no-cache')
    const info = connection[role]
    if (!info) {
      res.writeHead(503).end()
      return
    }
    const { origin, policy, config } = info
    res.setHeader('X-Python-Desk-Build', connection.build)
    res.setHeader('Content-Security-Policy', policy)
    if (req.headers.host !== new URL(origin).host || !['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(403).end()
      return
    }
    if (role === 'app' && ['/sql', '/sql/', '/reasoning', '/reasoning/'].includes(req.url)) {
      res.writeHead(302, { Location: '/#today' }).end()
      return
    }
    if (req.url === '/config.mjs') {
      // Lets a newer launcher stop this process instead of asking the learner to find its window.
      res.setHeader('X-Python-Desk-Pid', String(process.pid))
      res.setHeader('Content-Type', type['.mjs'])
      res.end(req.method === 'GET' ? config : undefined)
      return
    }
    if (role === 'app' && req.url === '/version.mjs') {
      res.setHeader('Content-Type', type['.mjs'])
      res.end(req.method === 'GET' ? 'export const APP_VERSION = ' + JSON.stringify(await installedVersion()) : undefined)
      return
    }
    const relative = files.get(req.url)
    if (!relative) {
      res.writeHead(404).end()
      return
    }
    const file = path.join(here, relative)
    try {
      const { size } = await stat(file)
      res.setHeader('Content-Type', type[path.extname(file)])
      res.setHeader('Content-Length', size)
      if (relative.startsWith('runtime/pyodide') || relative.endsWith('.zip') || relative.startsWith('runtime/cpp/clang/')) {
        res.setHeader('Cache-Control', 'public, max-age=3600')
      }
      if (req.method === 'HEAD') res.end()
      else createReadStream(file).on('error', () => res.destroy()).pipe(res)
    } catch {
      res.writeHead(404).end()
    }
  })
}
function listen(server, bindPort) {
  return new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(bindPort, host, () => {
      server.off('error', reject)
      resolve()
    })
  })
}

function portUnavailable(error) {
  return error.code === 'EADDRINUSE' || error.code === 'EACCES'
}

function candidatePorts(first) {
  return [...Array.from({ length: 8 }, (_, index) => first + 2 * index).filter(validPort), 0]
}

async function linkedOrigin(origin, variable) {
  try {
    const response = await fetch(origin + '/config.mjs', { redirect: 'error', signal: AbortSignal.timeout(900) })
    if (response.status === 503 && response.headers.get('X-Python-Desk') === 'app') return 'starting'
    if (!response.ok || !response.headers.get('content-type')?.startsWith('text/javascript')) {
      await response.body?.cancel()
      return null
    }
    const prefix = 'export const ' + variable + ' = '
    const code = (await response.text()).trim()
    if (!code.startsWith(prefix)) return null
    const value = JSON.parse(code.slice(prefix.length))
    if (typeof value !== 'string' || !/^http:\/\/127\.0\.0\.1:\d{4,5}$/.test(value)) return null
    const pid = Number(response.headers.get('X-Python-Desk-Pid'))
    return validPort(Number(new URL(value).port)) ?
      { origin: value, build: response.headers.get('X-Python-Desk-Build'), pid: Number.isInteger(pid) && pid > 0 ? pid : null } : null
  } catch {
    return null
  }
}

async function hasModule(origin, asset) {
  try {
    const response = await fetch(origin + asset, {
      method: 'HEAD', redirect: 'error', signal: AbortSignal.timeout(900)
    })
    return response.ok && Boolean(response.headers.get('content-type')?.startsWith('text/javascript'))
  } catch {
    return false
  }
}

async function runningVersion(appOrigin, build) {
  let link = await linkedOrigin(appOrigin, 'RUN_ORIGIN')
  if (link === 'starting') {
    await wait(150)
    link = await linkedOrigin(appOrigin, 'RUN_ORIGIN')
  }
  const runner = link?.origin
  if (!runner || runner === appOrigin ||
    (await linkedOrigin(runner, 'APP_ORIGIN'))?.origin !== appOrigin ||
    !await hasModule(runner, '/harness.mjs')) return null
  const state = link.build === build && await hasModule(runner, '/cpp/worker.mjs') ? 'current' : 'other-build'
  return { state, pid: link.pid }
}

function run(file, args) {
  return new Promise(resolve => execFile(file, args, { windowsHide: true, timeout: 5000 },
    (error, stdout) => resolve(error ? '' : String(stdout))))
}

// Builds from before the PID header was added are found by their listening socket on Windows.
async function windowsListener(port) {
  const system = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32')
  const table = await run(path.join(system, 'netstat.exe'), ['-ano', '-p', 'TCP'])
  for (const line of table.split(/\r?\n/)) {
    const [protocol, local, , state, pid] = line.trim().split(/\s+/)
    if (protocol === 'TCP' && local === host + ':' + port && state === 'LISTENING') return Number(pid)
  }
  return null
}

async function isNodeProcess(pid, legacy) {
  if (process.platform !== 'win32') return true
  const system = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32')
  const row = await run(path.join(system, 'tasklist.exe'), ['/FI', 'PID eq ' + pid, '/FO', 'CSV', '/NH'])
  if (!/^"node(\.exe)?",/i.test(row.trim())) return false
  if (!legacy) return true
  // A socket owner found without the PID header must also be running a Python Desk start.mjs.
  const commandLine = await run(path.join(system, 'WindowsPowerShell', 'v1.0', 'powershell.exe'), ['-NoProfile', '-NonInteractive', '-Command',
    `(Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`])
  return /(^|[\\/\s"])start\.mjs(["\s]|$)/.test(commandLine.trim())
}

// Stops a verified Python Desk process (both of its ports close with it).
async function stopRunning(port, running) {
  const pid = running.pid ?? (process.platform === 'win32' ? await windowsListener(port) : null)
  if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid || !await isNodeProcess(pid, !running.pid)) return false
  try {
    process.kill(pid)
  } catch {
    return false
  }
  for (let attempt = 0; attempt < 50; attempt++) {
    if (!await linkedOrigin(originFor(port), 'RUN_ORIGIN')) return true
    await wait(100)
  }
  return false
}

async function listenAfterStop(server, port) {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      await listen(server, port)
      return true
    } catch (error) {
      if (!portUnavailable(error)) throw error
      await wait(100)
    }
  }
  return false
}

async function startAt(port, build) {
  const connection = { build }
  const app = serve(appFiles, 'app', connection)
  try {
    await listen(app, port)
  } catch (error) {
    if (!portUnavailable(error)) throw error
    const origin = originFor(port)
    const running = await runningVersion(origin, build)
    if (!running) return null
    if (running.state === 'current') return { origin, port, reused: true }
    if (!await stopRunning(port, running) || !await listenAfterStop(app, port)) {
      throw Error('A different Python Desk build is running at ' + origin +
        '. Close its launcher window, then start this copy again to keep the same address and saved progress.')
    }
    console.log('Replaced an older Python Desk that was still running at ' + origin + '.')
  }

  const appPort = app.address().port
  const runner = serve(runtimeFiles, 'runner', connection)
  try {
    for (const candidate of candidatePorts(appPort + 1)) {
      try {
        await listen(runner, candidate)
        break
      } catch (error) {
        if (!portUnavailable(error) || candidate === 0) throw error
      }
    }
  } catch (error) {
    app.close()
    throw error
  }
  const appOrigin = originFor(appPort)
  const runOrigin = originFor(runner.address().port)
  connection.app = {
    origin: appOrigin, policy: appPolicy(runOrigin), config: `export const RUN_ORIGIN = ${JSON.stringify(runOrigin)}`
  }
  connection.runner = {
    origin: runOrigin, policy: runnerPolicy(appOrigin), config: `export const APP_ORIGIN = ${JSON.stringify(appOrigin)}`
  }
  return { origin: appOrigin, port: appPort, reused: false }
}

async function preferredPort() {
  if (explicitPort) {
    const port = Number(explicitPort)
    if (!validPort(port)) throw Error('TUTOR_PORT must be between 1024 and 65535.')
    return port
  }
  try {
    const saved = Number(await readFile(portFile, 'utf8'))
    if (validPort(saved)) return saved
  } catch {
    // First launch, or the folder is read-only.
  }
  return defaultPort
}

async function startTutor(port, build) {
  for (const candidate of candidatePorts(port)) {
    const connection = await startAt(candidate, build)
    if (connection) return connection
  }
  throw Error('Python Desk could not start a local connection.')
}

function openDefaultBrowser(appOrigin) {
  const win = process.env.SystemRoot || 'C:\\Windows'
  const powershell = path.join(win, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe')
  return new Promise(resolve => {
    execFile(powershell, [
      '-NoProfile', '-NonInteractive', '-Command',
      `Start-Process -FilePath '${appOrigin}' -ErrorAction Stop`
    ], { windowsHide: true, timeout: 5000 }, error => {
      if (error) console.error('Open this address in your browser: ' + appOrigin)
      resolve(!error)
    })
  })
}

async function stopPreferred() {
  const port = await preferredPort()
  const running = await runningVersion(originFor(port), null)
  if (!running) return
  if (!await stopRunning(port, running)) throw Error('Python Desk at ' + originFor(port) + ' did not stop. Close its launcher window.')
  console.log('Stopped Python Desk at ' + originFor(port) + '.')
}

try {
  if (stopOnly) {
    await stopPreferred()
    process.exit()
  }
  const preferred = await preferredPort()
  const { origin, port, reused } = await startTutor(preferred, await appBuild())
  if (port !== preferred) {
    console.log(`The usual address was busy. Python Desk chose ${origin}.`)
    console.log('Saved progress belongs to the browser and address where you practiced.')
    if (!explicitPort) {
      await writeFile(portFile, String(port)).catch(() =>
        console.log('This folder could not remember the new address.'))
    }
  }
  console.log(reused ? 'Python Desk is already running at ' + origin : 'Python Desk is ready at ' + origin)
  if (openBrowser && !reused) console.log('Keep this window open while you practice. Close it to stop Python Desk.')
  if (openBrowser && !await openDefaultBrowser(origin) && reused) process.exitCode = 1
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

