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
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.wasm': 'application/wasm', '.zip': 'application/zip', '.tar': 'application/x-tar'
}
const appFiles = new Map([
  ...['/', '/cpp', '/c', '/math', '/physics', '/textbook', '/textbook/'].map(route => [route, 'public/index.html']),
  ...['course-contents.css', 'course-sky.css', 'course-outline.css', 'desk.css', 'desk-mark.svg', 'study-desk.webp', 'physics-fieldwork.css', 'physics-membrane.css', 'physics-sim.css', 'physics-stage.css', 'reading.css', 'roadmap.css', 'style.css', 'theme.js', 'toc.css']
    .map(name => ['/' + name, 'public/' + name]),
  ...[
    'app', 'bank', 'bridges', 'c-course', 'c-figures', 'capstone-circuit', 'capstone-crc', 'capstones',
    'course-art', 'course-contents', 'course-outline', 'course', 'cpp-bank', 'cpp-bridge-tallies', 'cpp-curriculum', 'cpp-figures', 'cpp-practical',
    'curriculum', 'dashboard', 'diagnose', 'diagnosis-ui', 'diagnostic-items', 'evidence', 'exam-ui', 'extensions',
    'answer-feedback', 'field-studies', 'field-ui', 'figure-kit', 'fsrs', 'guided-answers', 'guided-lesson', 'guided-sketch', 'learn-model', 'learn', 'lesson-notes-c',
    'lesson-notes-cpp', 'lesson-notes-math', 'lesson-notes-physics', 'lesson-notes-python-adv',
    'lesson-notes-python', 'lesson-notes', 'lesson-topics', 'mastery', 'math-book-calculus', 'math-book-discrete',
    'math-book-linear', 'math-book-number-theory-powers', 'math-book-number-theory', 'math-book-physics-calc',
    'math-book-physics-linear', 'math-book-physics', 'math-calculus', 'math-discrete',
    'math-figures-physics-calculus', 'math-figures-physics-linear', 'math-figures-relaxation', 'math-figures', 'math-guides', 'math-lesson-relaxation', 'math-linear',
    'math-model', 'math-number-theory-powers', 'math-number-theory', 'math-physics-calc-a', 'math-physics-calc-b',
    'math-physics-calc-support', 'math-physics-calculus', 'math-physics-linear', 'math-physics-parts', 'math-figures-physics-applied',
    'math-physics-plot', 'math-figures-physics-transfer', 'math-book-physics-transfer',
    'math-dynamics-connections', 'math-physics-dynamics', 'math-book-physics-dynamics', 'math-physics-de1', 'math-book-physics-de1', 'math-figures-physics-de1', 'math-physics-de2', 'math-book-physics-de2', 'math-figures-physics-de2', 'math-dynamics-labs', 'math-figures-dynamics',
    'math-physics-fields', 'math-physics-fourier', 'math-physics-fourier-a', 'math-physics-fourier-b', 'math-physics-fourier-support',
    'math-book-physics-fourier', 'math-book-physics-fourier-studies', 'math-figures-physics-fourier', 'math-methods-review', 'math-hand', 'math-hand-problems', 'source-names', 'math-field-problems', 'math-figures-fields',
    'math-physics-systems', 'math-physics-systems-a', 'math-physics-systems-b', 'math-physics-systems-support', 'math-physics-cases-systems',
    'math-figures-physics-systems', 'math-book-physics-systems',
    'math-physics-cases', 'math-physics-cases-calculus', 'math-physics-cases-linear', 'math-physics-cases-fields',
    'math-directory', 'math-physics', 'math-textbook', 'math-typeset', 'math-ui', 'misconceptions-c', 'misconceptions-cpp',
    'misconceptions-math', 'misconceptions-physics', 'misconceptions-python', 'misconceptions', 'model',
    'mechanics-bridges', 'mechanics-labs',
    'physics-art', 'physics-circuits', 'physics-conservation', 'physics-course', 'physics-diagnostic-ui',
    'physics-compass', 'physics-electric-fields', 'physics-equilibrium', 'physics-fieldwork', 'physics-fieldwork-ui', 'physics-figures', 'physics-forces', 'physics-history',
    'physics-induction', 'physics-lesson-illustrations', 'physics-spring', 'physics-weight', 'physics-magnetic-fields', 'physics-math-labs',
    'physics-math-paths', 'physics-math-practice', 'physics-mechanics-hard', 'physics-membrane', 'membrane-surface', 'physics-model-notes',
    'physics-motion', 'physics-oscillators', 'physics-coupled-oscillators', 'physics-problems-em', 'physics-problems-mechanics',
    'physics-problems-sims', 'physics-problems-waves', 'physics-problems', 'physics-quiz-extra',
    'physics-rigid-bodies', 'physics-routes', 'physics-sim-ui', 'physics-sims', 'physics-stage-labs-forces',
    'physics-stage-labs', 'physics-stage-opener', 'physics-stage', 'physics-stages-em', 'physics-stages-energy',
    'physics-stages-forces', 'physics-stages-interference', 'physics-stages-motion', 'physics-stages-oscillations',
    'physics-stages', 'physics-study', 'physics-symbolic', 'physics-ui', 'physics-visual-ui', 'physics-visuals',
    'physics-wave-interference', 'physics-wave-motion', 'practice-objectives', 'practice-toc', 'project-ui', 'python-algorithms',
    'python-capstone', 'python-combine', 'python-course-book', 'python-cs-defs', 'python-figures-adv',
    'python-figures-core', 'python-list-state', 'python-practical', 'python-practice-algorithms',
    'python-practice-foundations', 'python-practice-pilot', 'python-practice-records', 'python-projects',
    'python-streams', 'python-structures', 'python-study', 'python-textbook-cs', 'python-textbook-data',
    'python-textbook-deepening', 'python-textbook-fundamentals', 'python-textbook-programs',
    'python-textbook-records', 'python-textbook-streams', 'python-textbook', 'review-model', 'review-session',
    'review-ui', 'roadmap-atlas', 'roadmap-course-sky', 'roadmap-graph', 'roadmap-locate', 'roadmap-sky',
    'roadmap-solar', 'roadmap-stars', 'roadmap-tree-art', 'roadmap', 'runner-client', 'studio-defs',
    'study-figures', 'study-links', 'study-planes', 'tracks'
  ].map(name => ['/' + name + '.mjs', 'public/' + name + '.mjs']),
  ['/guided-lesson.css', 'public/guided-lesson.css']
])
const runtimeFiles = new Map([
  ['/', 'runtime/frame.html'],
  ...['bridge.mjs', 'worker.mjs', 'harness.mjs', 'pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']
    .map(name => ['/' + name, 'runtime/' + name]),
  ...['engine.mjs', 'worker.mjs', 'clang/bundle.js', 'clang/llvm-resources.tar',
    'clang/llvm.core.wasm', 'clang/llvm.core2.wasm', 'clang/llvm.core3.wasm', 'clang/llvm.core4.wasm',
    'wasi/wasi.js', 'wasi/fd.js', 'wasi/fs_mem.js', 'wasi/wasi_defs.js', 'wasi/debug.js']
    .map(name => ['/cpp/' + name, 'runtime/cpp/' + name])
])
const appPolicy = runner => `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; frame-src ${runner}; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`
const runnerPolicy = app => `default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors ${app}`

function missingFile(file) {
  return Error('This copy is missing ' + file + '. Extract the full Python Desk ZIP before starting.')
}

async function appBuild() {
  // Share the browser's allowlist. Keep --stop available even in a partial installation.
  const { ART_FILES } = await import('./public/course-art.mjs').catch(error => {
    if (error.code === 'ERR_MODULE_NOT_FOUND') throw missingFile('public/course-art.mjs')
    throw error
  })
  for (const url of ART_FILES) appFiles.set(url, 'public' + url)
  const files = ['start.mjs', ...new Set(appFiles.values())].sort()
  const digest = createHash('sha256')
  for (const file of files) {
    const contents = await readFile(path.join(here, file)).catch(error => {
      if (error.code === 'ENOENT') throw missingFile(file)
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
    if (role === 'app' && /^\/version\.mjs(?:\?t=\d+)?$/.test(req.url)) {
      res.setHeader('Content-Type', type['.mjs'])
      res.setHeader('Cache-Control', 'no-store')
      res.end(req.method === 'GET'
        ? `export const APP_VERSION = ${JSON.stringify(await installedVersion())}\nexport const APP_BUILD = ${JSON.stringify(connection.build)}\n`
        : undefined)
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

