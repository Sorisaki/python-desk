import init from './vendor.mjs'

export async function createSqlEngine(settings = {}) {
  const SQL = await init({ locateFile: file => new URL(file, import.meta.url).href, ...settings })
  return function execute(query, tests, execution) {
    if (!singleRead(query)) return { error: 'Enter one read-only SELECT or WITH query.', category: 'sql' }
    const read = fixture => {
      const db = new SQL.Database()
      try {
        db.run('PRAGMA hard_heap_limit = 33554432; PRAGMA temp_store = MEMORY;')
        db.run(fixture)
        db.run('PRAGMA query_only = ON;')
        const stmt = db.prepare(query)
        try {
          const columns = stmt.getColumnNames()
          if (columns.length === 0 || columns.length > 24) throw Error('Return between 1 and 24 columns.')
          const rows = []
          let size = JSON.stringify(columns).length
          if (size > 12000) throw Error('Column names exceed the output limit.')
          while (stmt.step()) {
            const row = stmt.get()
            if (row.some(value => value instanceof Uint8Array)) throw Error('Return text or numeric values instead of binary data.')
            size += JSON.stringify(row).length
            if (rows.length >= 200 || size > 12000) throw Error('The result exceeds the row or output limit.')
            rows.push(row)
          }
          return { columns, rows }
        } finally { stmt.free() }
      } finally { db.close() }
    }
    try {
      if (!tests) return { table: read(execution.fixture) }
      let caseDetail
      const results = tests.map((test, index) => {
        const { columns, rows } = read(test.fixture)
        const difference = describeDifference(columns.length, rows, test)
        if (!caseDetail && test.feedback && (difference || execution?.feedbackRun)) {
          caseDetail = { index, ...difference }
        }
        return { ok: !difference, label: test.label, category: 'rows', ...(difference && { detail: difference.summary }) }
      })
      return { results, ...(caseDetail && { caseDetail }) }
    } catch (error) {
      return { error: String(error.message).slice(0, 400), category: 'sql' }
    }
  }
}

function describeDifference(width, rows, test) {
  if (width !== test.width) return { summary: 'The number of columns differs.', expected: String(test.width), actual: String(width) }
  const actual = rows.map(row => JSON.stringify(row))
  const expected = test.want.map(row => JSON.stringify(row))
  const counts = values => {
    const counts = new Map()
    for (const row of values) counts.set(row, (counts.get(row) ?? 0) + 1)
    return counts
  }
  const actualCounts = counts(actual)
  const expectedCounts = counts(expected)
  const preview = value => value.length > 480 ? value.slice(0, 480) + '…' : value
  for (const row of new Set([...expectedCounts.keys(), ...actualCounts.keys()])) {
    const want = expectedCounts.get(row) ?? 0
    const got = actualCounts.get(row) ?? 0
    if (want === got) continue
    return {
      summary: !got ? 'A required row is missing.' : !want ? 'An unexpected row was returned.' : 'A row appears the wrong number of times.',
      expected: `${want} × ${preview(row)}`, actual: `${got} × ${preview(row)}`
    }
  }
  if (test.ordered) {
    const index = expected.findIndex((row, index) => actual[index] !== row)
    if (index !== -1) return { summary: `The rows are out of order at position ${index + 1}.`, expected: preview(expected[index]), actual: preview(actual[index]) }
  }
}

function singleRead(query) {
  if (typeof query !== 'string' || query.length > 16000 || query.includes('\0')) return false
  // Strip quoted tokens and comments before looking for statement boundaries.
  const shape = query.replace(/--[^\r\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:""|[^"])*"|\[[^\]]*\]|\x60(?:\x60\x60|[^\x60])*\x60/g,
    part => part.startsWith('--') || part.startsWith('/*') ? ' ' : '?').trim()
  return /^(SELECT|WITH)\b[^;]*;?$/is.test(shape)
}

