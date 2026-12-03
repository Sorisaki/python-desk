import { commands, Exit } from './clang/bundle.js'
import WASI from './wasi/wasi.js'
import { ConsoleStdout, File, OpenFile } from './wasi/fs_mem.js'

const limit = 8000
// One engine compiles both languages: C++20 by default, C17 when options.language is 'c'.
const languages = {
  cpp: { command: 'clang++', standard: '-std=c++20', flags: ['-fno-exceptions'], source: 'your_code.cpp', driver: 'lesson_driver.cpp' },
  c: { command: 'clang', standard: '-std=c17', flags: [], source: 'your_code.c', driver: 'lesson_driver.c' }
}
const outputName = 'lesson.wasm'
const encoder = new TextEncoder()
const decoder = new TextDecoder()

function capture() {
  const data = new Uint8Array(limit)
  let used = 0
  let cut = false
  return {
    append(bytes) {
      if (!bytes) return
      const take = bytes.subarray(0, limit - used)
      data.set(take, used)
      used += take.length
      cut ||= take.length < bytes.length
    },
    text() {
      return decoder.decode(data.subarray(0, used)) + (cut ? '\n[Output limit reached]' : '')
    },
    cut: () => cut
  }
}

export async function buildCpp(code, driver = '', language = 'cpp') {
  const diagnostics = capture()
  const mode = languages[language] ?? languages.cpp
  const source = driver ? code + '\n#line 1 "' + mode.driver + '"\n' + driver : code
  try {
    const files = await commands[mode.command]([
      mode.standard, ...mode.flags, '-fno-color-diagnostics', '-ferror-limit=8',
      '-Wl,--max-memory=67108864', mode.source, '-o', outputName
    ], { [mode.source]: source }, {
      stdout: diagnostics.append, stderr: diagnostics.append, fetchProgress: () => {}
    })
    if (!(files?.[outputName] instanceof Uint8Array)) {
      return { infrastructure: 'The compiler did not produce an executable.' }
    }
    return { module: await WebAssembly.compile(files[outputName]), warnings: diagnostics.text().trim() }
  } catch (error) {
    if (!(error instanceof Exit)) throw error
    return {
      error: diagnostics.text().trim() || 'Clang could not compile this program.',
      category: 'compile'
    }
  }
}

export async function runCppModule(module, input) {
  const stdout = capture()
  const stderr = capture()
  const wasi = new WASI(['lesson'], [], [
    new OpenFile(new File(encoder.encode(input), { readonly: true })),
    new ConsoleStdout(stdout.append),
    new ConsoleStdout(stderr.append)
  ])
  let error = ''
  try {
    const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport })
    const exitCode = wasi.start(instance)
    if (exitCode !== 0) error = 'Program exited with code ' + exitCode + '.'
  } catch (failure) {
    error = failure instanceof WebAssembly.RuntimeError
      ? 'Program trapped: ' + failure.message
      : 'The program attempted an operation unavailable in the sandbox.'
  }
  const output = [stdout.text(), stderr.text()].filter(Boolean).join('\n')
  return { output, stdout: stdout.text(), cut: stdout.cut() || stderr.cut(), error, category: error ? 'runtime' : undefined }
}

const normalize = text => String(text).trim().replace(/\s+/g, ' ')
export const executeC = (code, cases = null, options = {}, onRun) => executeCpp(code, cases, { ...options, language: 'c' }, onRun)
export async function executeCpp(code, cases = null, options = {}, onRun = () => {}) {
  if (code.length > 16000) return { error: 'Keep the source under 16,000 characters.', category: 'compile' }
  const compiled = await buildCpp(code, options.driver, options.language)
  if (!compiled.module) return compiled
  onRun()
  if (!cases) {
    const result = await runCppModule(compiled.module, options.input ?? '')
    return { ...result, output: [compiled.warnings, result.output].filter(Boolean).join('\n') }
  }
  const results = []
  let caseDetail
  const preview = value => String(value).length > 480 ? String(value).slice(0, 480) + '…' : String(value)
  for (const [index, item] of cases.entries()) {
    const result = await runCppModule(compiled.module, item.input ?? '')
    const ok = !result.error && !result.cut && normalize(result.stdout) === normalize(item.want)
    results.push({
      ok, label: item.label,
      category: result.category ?? (result.cut ? 'output-limit' : item.category),
      error: result.error || (result.cut ? 'The program produced too much output.' : undefined)
    })
    if (!caseDetail && (!ok || options.feedbackRun)) {
      caseDetail = { index, input: preview(item.input ?? ''), expected: preview(item.want),
        actual: preview(result.error || result.stdout) + (result.cut ? '\n[Output trimmed]' : '') }
    }
  }
  return { results, ...(caseDetail && { caseDetail }) }
}

