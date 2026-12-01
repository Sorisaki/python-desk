import { createSqlEngine } from './engine.mjs'

try {
  const execute = await createSqlEngine()
  self.onmessage = ({ data }) => {
    try {
      self.postMessage({ phase: 'finished', result: execute(data.code, data.tests, data.options) })
    } catch {
      self.postMessage({ phase: 'failure', error: 'The local SQLite engine stopped. Try again.' })
    }
  }
  self.postMessage({ phase: 'ready' })
} catch {
  self.postMessage({ phase: 'failure', error: 'The local SQLite engine could not start.' })
}

