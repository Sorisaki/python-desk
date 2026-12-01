import { loadPyodide } from './pyodide.mjs'
import { harness } from './harness.mjs'

try {
  const python = await loadPyodide({ indexURL: self.location.origin + '/' })
  python.runPython(harness)
  const run = python.globals.get('run_task')
  self.onmessage = ({ data }) => {
    try {
      const result = JSON.parse(run(data.code, JSON.stringify(data.tests ?? null), Boolean(data.options?.feedbackRun)))
      self.postMessage({ phase: 'finished', result })
    } catch {
      self.postMessage({ phase: 'failure', error: 'The Python runner could not finish this request.' })
    }
  }
  self.postMessage({ phase: 'ready' })
} catch {
  self.postMessage({ phase: 'failure', error: 'Python could not load from the local runtime.' })
}


