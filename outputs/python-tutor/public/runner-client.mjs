import { RUN_ORIGIN } from '/config.mjs'

export function createRunner(language = 'python') {
  let frame
  let connecting
  let current
  // C and C++ share the bundled Clang worker; C compiles as C17.
  const cpp = language === 'cpp' || language === 'c'
  const label = { cpp: 'C++', c: 'C' }[language] ?? 'Python'

  function settle(result) {
    if (!current) return
    const { resolve, timer } = current
    current = undefined
    clearTimeout(timer)
    resolve(result)
  }

  function send(message) {
    frame?.contentWindow?.postMessage(message, RUN_ORIGIN)
  }

  function cancel(reason = 'Stopped. Your draft is saved.') {
    if (!current) return
    send({ action: 'stop', id: current.id })
    settle({ infrastructure: reason, stopped: true })
  }

  addEventListener('message', event => {
    if (event.origin !== RUN_ORIGIN || event.source !== frame?.contentWindow) return
    const { id, phase, result, error } = event.data ?? {}
    if (phase === 'connected') connecting?.resolve()
    if (!current || current.id !== id) return
    if (phase === 'ready' || phase === 'running') {
      const compiling = cpp && phase === 'ready'
      clearTimeout(current.timer)
      current.timer = setTimeout(() => {
        send({ action: 'stop', id })
        settle({ infrastructure: compiling ? label + ' compilation took too long. Try again.' :
          label + ' reached the 2.5-second limit. Check whether a loop can finish.' })
      }, compiling ? 30000 : 2500)
      current.onPhase?.(phase)
    }
    if (phase === 'finished') settle(result)
    if (phase === 'failure') settle({ infrastructure: error })
  })

  function connect() {
    if (connecting) return connecting.promise
    frame = document.createElement('iframe')
    frame.hidden = true
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin')
    frame.title = 'Isolated ' + label + ' runner'
    frame.src = RUN_ORIGIN
    connecting = Promise.withResolvers()
    const pending = connecting
    const timer = setTimeout(() => {
      frame.remove()
      frame = undefined
      connecting = undefined
      pending.reject(Error('The local ' + label + ' runner did not connect. Check the startup terminal and try again.'))
    }, 5000)
    pending.promise.then(() => clearTimeout(timer), () => clearTimeout(timer))
    document.body.append(frame)
    return pending.promise
  }

  function execute(code, tests = null, options, onPhase) {
    cancel()
    const id = crypto.randomUUID()
    return new Promise(resolve => {
      current = { id, resolve, onPhase }
      connect().then(() => {
        if (current?.id !== id) return
        current.timer = setTimeout(() => {
          send({ action: 'stop', id })
          settle({ infrastructure: label + ' took too long to start. Try again.' })
        }, 18000)
        send({ action: 'execute', id, code, tests, options: language === 'c' ? { ...options, language: 'c' } : options, language })
      }).catch(error => {
        if (current?.id === id) settle({ infrastructure: error.message })
      })
    })
  }

  return { execute, cancel }
}

