import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import { readdir, readFile } from 'node:fs/promises'
import { wanted } from '../tools/desk-update.mjs'
import { ART_FILES } from '../public/course-art.mjs'

test('loopback app and runner serve separate CSPs and only authorized read-only routes', async () => {
  const port = 45318
  const app = 'http://127.0.0.1:' + port
  const sandbox = 'http://127.0.0.1:' + (port + 1)
  const server = spawn(process.execPath, [fileURLToPath(new URL('../start.mjs', import.meta.url))],
    { env: { ...process.env, TUTOR_PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] })
  let timer
  try {
    await Promise.race([
      once(server.stdout, 'data'),
      once(server, 'exit').then(() => { throw Error('Tutor process exited before startup.') }),
      new Promise((_, reject) => { timer = setTimeout(() => reject(Error('Tutor startup timed out.')), 5000) })
    ])
    const lesson = await fetch(app)
    assert.equal(lesson.status, 200)
    assert.equal(lesson.headers.get('x-python-desk'), 'app')
    assert.match(lesson.headers.get('content-security-policy'), /default-src 'none'/)
    assert.ok(lesson.headers.get('content-security-policy').includes('frame-src ' + sandbox))
    assert.match(lesson.headers.get('content-security-policy'), /img-src 'self';/)
    assert.ok(wanted('public/study-desk.webp'))
    assert.ok(wanted('public/toc.css'))
    assert.ok(wanted('public/physics-membrane.css'))
    const membraneStyle = await fetch(app + '/physics-membrane.css', { method: 'HEAD' })
    assert.equal(membraneStyle.status, 200)
    assert.match(membraneStyle.headers.get('content-type'), /text\/css/)
    assert.equal((await fetch(sandbox + '/physics-membrane.css')).status, 404)
    assert.ok(wanted('public/practice-toc.mjs'))
    for (const file of ART_FILES) assert.ok(wanted('public' + file))
    assert.match(await lesson.text(), /Python Desk/)
    const book = await fetch(app + '/textbook')
    assert.equal(book.status, 200)
    assert.match(await book.text(), /href="#textbook" data-nav="textbook"/)
    const bookModule = await fetch(app + '/python-textbook.mjs', { method: 'HEAD' })
    assert.equal(bookModule.status, 200)
    assert.match(bookModule.headers.get('content-type'), /text\/javascript/)
    for (const module of ['python-streams', 'python-textbook-streams', 'python-list-state']) {
      assert.equal((await fetch(app + '/' + module + '.mjs', { method: 'HEAD' })).status, 200)
      assert.equal((await fetch(sandbox + '/' + module + '.mjs', { method: 'HEAD' })).status, 404)
    }
    const cppPage = await fetch(app + '/cpp')
    assert.equal(cppPage.status, 200)
    assert.match(await cppPage.text(), /href="\/cpp#learn"><span>C\+\+<\/span>/)
    const mathPage = await fetch(app + '/math')
    assert.equal(mathPage.status, 200)
    const courseMenu = await mathPage.text()
    // The course switcher's list is in the page itself; the app adds each course's checkpoint count.
    assert.match(courseMenu, /<p>Programming<\/p>/)
    assert.match(courseMenu, /<p>Maths<\/p>/)
    assert.match(courseMenu, /href="\/math#learn\/math-unit-linear@1"><span>Linear Algebra/)
    assert.match(courseMenu, /href="\/math#learn\/math-unit-calculus@1"><span>Numerical Calculus/)
    assert.match(courseMenu, /href="\/math#learn\/math-unit-discrete@1"><span>Discrete Mathematics/)
    for (const module of ['math-discrete', 'math-book-discrete']) {
      assert.equal((await fetch(app + '/' + module + '.mjs', { method: 'HEAD' })).status, 200)
      assert.equal((await fetch(sandbox + '/' + module + '.mjs', { method: 'HEAD' })).status, 404)
    }
    assert.match(courseMenu, /href="\/physics#learn"><span>Physics/)
    assert.doesNotMatch(courseMenu, /Source reasoning|>SQL</)
    for (const [asset, mime] of [['roadmap-atlas.mjs', 'text/javascript'], ['roadmap-graph.mjs', 'text/javascript'], ['roadmap-solar.mjs', 'text/javascript'], ['roadmap-sky.mjs', 'text/javascript'], ['roadmap-locate.mjs', 'text/javascript'], ['roadmap.css', 'text/css'], ['course-outline.mjs', 'text/javascript'], ['course-outline.css', 'text/css'], ['desk.css', 'text/css'], ['desk-mark.svg', 'image/svg+xml'], ['study-desk.webp', 'image/webp'], ['roadmap-stars.mjs', 'text/javascript'], ['roadmap-tree-art.mjs', 'text/javascript'], ['roadmap-course-sky.mjs', 'text/javascript'], ['course-sky.css', 'text/css'], ['reading.css', 'text/css'], ['toc.css', 'text/css'], ['practice-toc.mjs', 'text/javascript'], ['guided-lesson.css', 'text/css'], ['guided-lesson.mjs', 'text/javascript'], ['guided-answers.mjs', 'text/javascript'], ['guided-sketch.mjs', 'text/javascript'], ['math-lesson-relaxation.mjs', 'text/javascript'], ['math-figures-relaxation.mjs', 'text/javascript'], ...ART_FILES.map(file => [file.slice(1), 'image/webp'])]) {
      const response = await fetch(app + '/' + asset, { method: 'HEAD' })
      assert.equal(response.status, 200)
      assert.ok(response.headers.get('content-type').startsWith(mime))
      assert.equal((await fetch(sandbox + '/' + asset, { method: 'HEAD' })).status, 404)
    }
    assert.equal((await fetch(app + '/physics')).status, 200)
    for (const module of ['course', 'motion', 'forces', 'conservation', 'equilibrium', 'routes', 'ui', 'study',
      'wave-motion', 'wave-interference', 'electric-fields', 'circuits', 'magnetic-fields', 'induction', 'model-notes', 'visuals', 'visual-ui', 'problems']) {
      assert.equal((await fetch(app + '/physics-' + module + '.mjs', { method: 'HEAD' })).status, 200)
    }
    assert.equal((await fetch(sandbox + '/physics-course.mjs')).status, 404)
    // A module that another browser module imports must be served, or that page fails to load.
    const publicDir = new URL('../public/', import.meta.url)
    const imported = new Set((await Promise.all((await readdir(publicDir)).filter(name => name.endsWith('.mjs'))
      .map(name => readFile(new URL(name, publicDir), 'utf8'))))
      .flatMap(text => [...text.matchAll(/from '\.\/([\w-]+\.mjs)'/g)].map(match => match[1])))
    assert.ok(imported.has('practice-objectives.mjs') && imported.has('physics-problems.mjs'))
    for (const module of imported) {
      assert.ok(wanted('public/' + module), module + ' reaches installed copies')
      assert.equal((await fetch(app + '/' + module, { method: 'HEAD' })).status, 200, module)
    }
    for (const route of ['/sql', '/reasoning']) {
      const retired = await fetch(app + route, { redirect: 'manual' })
      assert.equal(retired.status, 302)
      assert.equal(retired.headers.get('location'), '/#today')
    }
    assert.equal((await fetch(app + '/pilots.mjs')).status, 404)
    const versionRes = await fetch(app + '/version.mjs')
    assert.equal(versionRes.status, 200)
    assert.equal(versionRes.headers.get('cache-control'), 'no-store')
    const buildHeader = versionRes.headers.get('x-python-desk-build')
    const versionText = await versionRes.text()
    assert.match(versionText, /export const APP_VERSION = /)
    assert.ok(versionText.includes('export const APP_BUILD = ' + JSON.stringify(buildHeader)))
    const bustedVersion = await fetch(app + '/version.mjs?t=123456')
    assert.equal(bustedVersion.status, 200)
    assert.equal(bustedVersion.headers.get('cache-control'), 'no-store')
    await bustedVersion.body.cancel()
    assert.equal((await fetch(app + '/version.mjs?bad=1')).status, 404)
    assert.equal(lesson.headers.get('content-security-policy').includes('connect-src'), false)
    const worker = await fetch(sandbox + '/worker.mjs')
    const policy = worker.headers.get('content-security-policy')
    assert.equal(worker.status, 200)
    assert.equal(worker.headers.get('x-python-desk'), 'runner')
    assert.ok(policy.includes("default-src 'none'"))
    assert.ok(policy.includes("connect-src 'self'"))
    assert.ok(policy.includes('frame-ancestors ' + app))
    assert.equal(worker.headers.get('access-control-allow-origin'), null)
    assert.match(await worker.text(), /loadPyodide/)
    const cppWorker = await fetch(sandbox + '/cpp/worker.mjs', { method: 'HEAD' })
    assert.equal(cppWorker.status, 200)
    assert.equal(cppWorker.headers.get('content-security-policy'), policy)
    assert.equal((await fetch(sandbox + '/cpp/clang/llvm.core.wasm', { method: 'HEAD' })).headers.get('content-type'), 'application/wasm')
    assert.equal((await fetch(app + '/cpp/clang/llvm.core.wasm', { method: 'HEAD' })).status, 404)
    const sqlWorker = await fetch(sandbox + '/sql/worker.mjs', { method: 'HEAD' })
    assert.equal(sqlWorker.status, 404)
    assert.equal((await fetch(sandbox + '/sql/sql-wasm-browser.wasm', { method: 'HEAD' })).status, 404)
    assert.equal((await fetch(app + '/sql/sql-wasm-browser.wasm', { method: 'HEAD' })).status, 404)
    assert.equal((await fetch(sandbox + '/pyodide.asm.wasm', { method: 'HEAD' })).headers.get('content-type'), 'application/wasm')
    assert.equal((await fetch(sandbox + '/bank.mjs')).status, 404)
    assert.equal((await fetch(sandbox + '/start.mjs')).status, 404)
    assert.equal((await fetch(app + '/worker.mjs')).status, 404)
    assert.equal((await fetch(sandbox + '/worker.mjs', { method: 'POST' })).status, 403)
  } finally {
    clearTimeout(timer)
    server.kill()
    await once(server, 'close')
  }
})

