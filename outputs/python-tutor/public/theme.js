(() => {
  const key = 'python-desk.presentation.theme'
  const choices = ['system', 'light', 'dark']
  const root = document.documentElement
  const apply = value => { root.dataset.theme = choices.includes(value) ? value : 'system' }

  // This script loads before the stylesheet so a saved manual choice affects the first paint.
  try { apply(localStorage.getItem(key)) }
  catch { apply('system') }

  document.addEventListener('DOMContentLoaded', () => {
    const control = document.getElementById('desk-theme')
    control.value = root.dataset.theme
    control.addEventListener('change', () => {
      apply(control.value)
      try { localStorage.setItem(key, root.dataset.theme) }
      catch { /* The current page still uses the selected theme. */ }
    })
    addEventListener('storage', event => {
      if (event.key !== key && event.key !== null) return
      apply(event.newValue)
      control.value = root.dataset.theme
    })
  }, { once: true })
})()
