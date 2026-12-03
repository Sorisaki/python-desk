// Partitions outputs/python-tutor/tests/*.test.mjs into balanced CI shards so
// heavy Clang/WASI suites run in parallel while fast JS, Pyodide and loopback
// port tests stay serial inside one shard. Any new test file added under tests/
// is picked up automatically by the "core" shard without editing checks.yml.
import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const defaultAppDir = path.join(repoRoot, 'outputs', 'python-tutor')

// Dedicated shards for the slowest Clang/WASI suites (~84% of serial wall time).
// Keep every port-binding test (http, startup, desk-update) out of these so all
// fixed-port/loopback tests stay together in the serial "core" shard.
export const DEDICATED_SHARDS = Object.freeze({
  'cpp-core': Object.freeze([
    'tests/cpp.test.mjs'
  ]),
  'cpp-extensions': Object.freeze([
    'tests/c-course.test.mjs',
    'tests/cpp-bridge-tallies.test.mjs',
    'tests/practical.test.mjs',
    'tests/studio.test.mjs'
  ])
})

export const SHARD_NAMES = Object.freeze(['core', ...Object.keys(DEDICATED_SHARDS)])

export function discoverTestFiles(appDir = defaultAppDir) {
  const testsDir = path.join(appDir, 'tests')
  return readdirSync(testsDir)
    .filter(name => name.endsWith('.test.mjs'))
    .sort()
    .map(name => `tests/${name}`)
}

export function partitionTestFiles(testFiles) {
  const sorted = [...new Set(testFiles)].sort()
  const present = new Set(sorted)
  const assigned = new Set()
  const shards = {}

  for (const [shard, files] of Object.entries(DEDICATED_SHARDS)) {
    const list = []
    for (const file of files) {
      if (!present.has(file)) {
        throw new Error(`Shard "${shard}" references missing test file: ${file}`)
      }
      if (assigned.has(file)) {
        throw new Error(`Test file assigned to more than one shard: ${file}`)
      }
      assigned.add(file)
      list.push(file)
    }
    shards[shard] = list
  }

  const core = sorted.filter(file => !assigned.has(file))
  if (core.length === 0) {
    throw new Error('Shard "core" has no test files left to run.')
  }
  return { core, ...shards }
}

export function resolveShard(shardName, appDir = defaultAppDir) {
  if (!SHARD_NAMES.includes(shardName)) {
    throw new Error(`Unknown shard "${shardName}". Expected one of: ${SHARD_NAMES.join(', ')}`)
  }
  const shards = partitionTestFiles(discoverTestFiles(appDir))
  return shards[shardName]
}

export function main(argv = process.argv.slice(2), appDir = defaultAppDir) {
  const [command, shard] = argv
  if (command === '--verify') {
    const all = discoverTestFiles(appDir)
    const shards = partitionTestFiles(all)
    for (const name of SHARD_NAMES) {
      console.log(`${name}: ${shards[name].length} file(s)`)
    }
    console.log(`total: ${all.length} file(s)`)
    return 0
  }
  if (command === '--list') {
    for (const file of resolveShard(shard, appDir)) console.log(file)
    return 0
  }
  if (command === '--run') {
    const files = resolveShard(shard, appDir)
    console.log(`Running shard "${shard}" (${files.length} file${files.length === 1 ? '' : 's'}): ${files.join(' ')}`)
    const result = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...files], {
      cwd: appDir,
      stdio: 'inherit'
    })
    if (result.error) throw result.error
    return result.status ?? 1
  }
  console.error('Usage: node .github/scripts/test-shards.mjs --verify | --list <shard> | --run <shard>')
  return 2
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exitCode = main()
}
