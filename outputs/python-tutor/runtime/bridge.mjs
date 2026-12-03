import { APP_ORIGIN } from '/config.mjs'

let worker
let active
const reply = message => parent.postMessage(message, APP_ORIGIN)

function close() {
  worker?.terminate()
  worker = undefined
  active = undefined
}

addEventListener('message', event => {
  if (event.source !== parent || event.origin !== APP_ORIGIN) return
  const { action, id, code, tests, language, options } = event.data ?? {}
  if (action === 'stop' && active === id) close()
  if (action !== 'execute' || typeof id !== 'string' || typeof code !== 'string') return
  close()
  active = id
  try {
    const cpp = language === 'cpp' || language === 'c'
    const current = new Worker(cpp ? '/cpp/worker.mjs' : '/worker.mjs', { type: 'module' })
    worker = current
    current.onmessage = ({ data }) => {
      if (current !== worker) return
      if (data.phase === 'ready') {
        reply({ id, phase: 'ready' })
        current.postMessage({ code, tests, options })
      } else if (data.phase === 'running') {
        reply({ id, phase: 'running' })
      } else if (data.phase === 'finished' || data.phase === 'failure') {
        reply({ ...data, id })
        close()
      }
    }
    current.onerror = () => {
      if (current !== worker) return
      reply({ id, phase: 'failure', error: 'The language worker stopped unexpectedly.' })
      close()
    }
  } catch {
    reply({ id, phase: 'failure', error: 'The browser could not start the language worker.' })
    close()
  }
})
reply({ phase: 'connected' })

