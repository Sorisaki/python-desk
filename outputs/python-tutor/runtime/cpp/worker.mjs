import { executeCpp } from './engine.mjs'

self.onmessage = async ({ data }) => {
  try {
    const result = await executeCpp(data.code, data.tests, data.options, () => self.postMessage({ phase: 'running' }))
    self.postMessage({ phase: 'finished', result })
  } catch {
    self.postMessage({ phase: 'failure', error: 'The local C and C++ toolchain could not complete the request.' })
  }
}
self.postMessage({ phase: 'ready' })

