import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../../../library/tools/reading.mjs', import.meta.url))
function lookup (...args) {
  return spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' })
}

test('lesson lookup keeps unrelated books and optional readings out of the default context', () => {
  const index = lookup().stdout
  assert.doesNotMatch(index, /Required|https:|Apostol/)
  for (const [topic, author] of Object.entries({
    mechanics: /Kleppner/, electromagnetism: /Purcell/, 'mathematical-physics': /Riley/,
    calculus: /Apostol/, 'linear-algebra': /Strang/, 'number-theory': /Niven/
  })) {
    assert.ok(index.split(/\s+/).includes(topic))
    const result = lookup(topic)
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, author)
    assert.doesNotMatch(result.stdout, /Axler|Spivak|Silverman|Feynman|Boas/)
  }
  const proof = lookup('linear-algebra', 'proof').stdout
  assert.match(proof, /Strang.*\nproof · Axler/)
  assert.doesNotMatch(proof, /Boyd|Trefethen/)
})

test('misspelled topics and unassigned supplements cannot silently fall back', () => {
  for (const args of [['calclus'], ['calculus', 'physics'], ['constructor'], ['waves', 'toString']]) {
    const result = lookup(...args)
    assert.equal(result.status, 1)
    assert.equal(result.stdout, '')
  }
})
