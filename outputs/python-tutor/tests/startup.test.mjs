import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { appendFile, copyFile, cp, mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const source = fileURLToPath(new URL('../start.mjs', import.meta.url))
const host = '127.0.0.1'
const originFor = port => 'http://' + host + ':' + port

async function occupy(t, port) {
  const server = createServer((req, res) => res.end('Another local service'))
  server.listen(port, host)
  await once(server, 'listening')
  t.after(() => closeServer(server))
  return server
}

async function closeServer(server) {
  if (server.listening) {
    const closed = once(server, 'close')
    server.close()
    await closed
  }
}

function launch(t, script, port) {
  const env = { ...process.env }
  delete env.TUTOR_PORT
  if (port) env.TUTOR_PORT = String(port)
  const child = spawn(process.execPath, [script], { env, stdio: ['ignore', 'pipe', 'inherit'] })
  t.after(() => stop(child))
  return child
}

async function stop(child) {
  if (child.exitCode === null && child.signalCode === null) {
    const closed = once(child, 'close')
    child.kill()
    await closed
  }
}

async function ready(child) {
  const lines = createInterface({ input: child.stdout })
  try {
    for await (const line of lines) {
      const match = /^Python Desk is ready at (.+)$/.exec(line)
      if (match) return match[1]
    }
  } finally {
    lines.close()
  }
  throw Error('Python Desk did not start.')
}

async function getRunner(app) {
  const response = await fetch(app + '/config.mjs')
  assert.equal(response.status, 200)
  return JSON.parse((await response.text()).replace('export const RUN_ORIGIN = ', ''))
}

async function previewCopy(t, includeAssets = true) {
  const parent = await realpath(tmpdir())
  const directory = await mkdtemp(path.join(parent, 'python-desk-port-test-'))
  t.after(async () => {
    const target = await realpath(directory)
    assert.equal(path.dirname(target), parent)
    assert.match(path.basename(target), /^python-desk-port-test-/)
    await rm(target, { recursive: true })
  })
  const script = path.join(directory, 'start.mjs')
  await copyFile(source, script)
  if (includeAssets) await cp(path.join(path.dirname(source), 'public'), path.join(directory, 'public'), { recursive: true })
  return { directory, script }
}

test('a blocked runner port preserves the app address and repeat launch reuses the pair', { timeout: 8000 }, async t => {
  const blocker = await occupy(t, 45342)
  const blockedRunner = blocker.address().port
  const appPort = blockedRunner - 1
  const child = launch(t, source, appPort)
  const app = await ready(child)
  assert.equal(app, originFor(appPort))

  const runner = await getRunner(app)
  assert.notEqual(runner, originFor(blockedRunner))
  const appPage = await fetch(app)
  assert.ok(appPage.headers.get('content-security-policy').includes('frame-src ' + runner))
  assert.match(appPage.headers.get('x-python-desk-build'), /^[a-f0-9]{64}$/)
  await appPage.body.cancel()
  const runnerConfig = await fetch(runner + '/config.mjs')
  assert.equal(await runnerConfig.text(), 'export const APP_ORIGIN = ' + JSON.stringify(app))
  const again = launch(t, source, appPort)
  let stdout = ''
  again.stdout.on('data', chunk => { stdout += chunk })
  const [exitCode] = await once(again, 'close')
  assert.equal(exitCode, 0)
  assert.match(stdout, /Python Desk is already running at /)
  assert.equal(await getRunner(app), runner)
  assert.equal(await (await fetch(originFor(blockedRunner))).text(), 'Another local service')
  await stop(child)
})

test('a blocked app address chooses a free address and remembers it across launches', { timeout: 8000 }, async t => {
  const blocker = await occupy(t, 45346)
  const blockedPort = blocker.address().port
  const { directory, script } = await previewCopy(t)
  const preference = path.join(directory, '.python-desk-port')
  await writeFile(preference, String(blockedPort))
  const first = launch(t, script)
  const fallback = await ready(first)
  assert.notEqual(fallback, originFor(blockedPort))
  assert.equal(await readFile(preference, 'utf8'), new URL(fallback).port)
  assert.equal(await (await fetch(originFor(blockedPort))).text(), 'Another local service')
  await stop(first)
  await closeServer(blocker)
  const again = launch(t, script)
  assert.equal(await ready(again), fallback)
  await stop(again)
})

test('a running older build without a stop handle is flagged even with all subject runners, while an incomplete preview is skipped', { timeout: 8000 }, async t => {
  const legacy = { app: undefined, runner: undefined }
  let runnerReady = true
  let cppReady = true
  const createLegacy = role => createServer((req, res) => {
    if (role === 'runner' && ((runnerReady && req.url === '/harness.mjs') ||
      (cppReady && ['/cpp/worker.mjs', '/sql/worker.mjs'].includes(req.url)))) {
      res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
      res.end()
      return
    }
    if (req.url !== '/config.mjs') {
      res.writeHead(404).end()
      return
    }
    const peer = role === 'app' ? legacy.runner : legacy.app
    const variable = role === 'app' ? 'RUN_ORIGIN' : 'APP_ORIGIN'
    res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
    res.end('export const ' + variable + ' = ' + JSON.stringify(originFor(peer.address().port)))
  })
  legacy.app = createLegacy('app')
  legacy.runner = createLegacy('runner')
  for (const [index, server] of Object.values(legacy).entries()) {
    server.listen(45352 + index, host)
    await once(server, 'listening')
    t.after(() => closeServer(server))
  }
  const port = legacy.app.address().port
  const allSubjects = launch(t, source, port)
  assert.equal((await once(allSubjects, 'close'))[0], 1)
  cppReady = false
  const older = launch(t, source, port)
  assert.equal((await once(older, 'close'))[0], 1)
  runnerReady = false
  assert.notEqual(await ready(launch(t, source, port)), originFor(port))
})

test('partial extractions fail at startup before opening a broken page', { timeout: 8000 }, async t => {
  const { script } = await previewCopy(t, false)
  const child = launch(t, script, 45360)
  assert.equal((await once(child, 'close'))[0], 1)
})


async function olderBuild(t) {
  const { directory, script } = await previewCopy(t)
  const runtime = path.join(path.dirname(source), 'runtime')
  await symlink(runtime, path.join(directory, 'runtime'), process.platform === 'win32' ? 'junction' : 'dir')
  await appendFile(path.join(directory, 'public', 'style.css'), '\n/* older build */\n')
  return script
}

test('a newer launch replaces an older Python Desk build at the same address', { timeout: 15000 }, async t => {
  const port = 45364
  const older = launch(t, await olderBuild(t), port)
  const app = await ready(older)
  const olderBuildId = (await fetch(app + '/config.mjs')).headers.get('x-python-desk-build')
  const olderClosed = once(older, 'close')
  const newer = launch(t, source, port)
  let stdout = ''
  newer.stdout.on('data', chunk => { stdout += chunk })
  const lines = createInterface({ input: newer.stdout })
  for await (const line of lines) if (/^Python Desk is ready at /.test(line)) break
  lines.close()
  await olderClosed
  assert.match(stdout, /Replaced an older Python Desk that was still running at http:\/\/127\.0\.0\.1:45364\./)
  const config = await fetch(app + '/config.mjs')
  assert.notEqual(config.headers.get('x-python-desk-build'), olderBuildId)
  assert.equal(Number(config.headers.get('x-python-desk-pid')), newer.pid)
  const runner = JSON.parse((await config.text()).replace('export const RUN_ORIGIN = ', ''))
  assert.equal((await fetch(runner + '/harness.mjs', { method: 'HEAD' })).status, 200)
})

test('--stop closes the running Python Desk and is quiet when none is running', { timeout: 10000 }, async t => {
  const port = 45368
  const running = launch(t, source, port)
  await ready(running)
  const closed = once(running, 'close')
  const stopper = spawn(process.execPath, [source, '--stop'], { env: { ...process.env, TUTOR_PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
  let stdout = ''
  stopper.stdout.on('data', chunk => { stdout += chunk })
  assert.equal((await once(stopper, 'close'))[0], 0)
  await closed
  assert.equal(stdout.trim(), 'Stopped Python Desk at ' + originFor(port) + '.')
  const again = spawn(process.execPath, [source, '--stop'], { env: { ...process.env, TUTOR_PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
  let quiet = ''
  again.stdout.on('data', chunk => { quiet += chunk })
  assert.equal((await once(again, 'close'))[0], 0)
  assert.equal(quiet, '')
})
