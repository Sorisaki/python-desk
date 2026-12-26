// node --test tools/game-library.test.mjs     Tests of `add` and `search` on a throwaway copy of the library. No network.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const base = `agent: Maker · Test
job: a projectile puzzle
title: Test source
url: https://example.org/one
why: Shows how a thrown ball slows down in air, with measured numbers to compare against.
licence: CC BY
`
function library(t) {
  const root = mkdtempSync(join(tmpdir(), 'game-library-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  cpSync(join(ROOT, 'research'), join(root, 'research'), { recursive: true, filter: (p) => !p.endsWith('sources') })
  const dir = join(root, 'research', 'game-library')
  const run = (...args) => { const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'game-library.mjs'), ...args], { env: { ...process.env, GAME_LIBRARY_DIR: dir }, encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr } }
  const add = (note, ...more) => { const p = join(root, 'note.txt'); writeFileSync(p, note); return run('add', p, '--offline', ...more) }
  const read = (f) => readFileSync(join(dir, f), 'utf8')
  const all = () => readdirSync(dir).filter((f) => /\.(md|tsv)$/.test(f)).map((f) => f + read(f)).join('')
  const write = (f, text) => writeFileSync(join(dir, f), text)
  return { root, dir, run, add, read, write, all }
}
const refuses = (lib, note, pattern) => {
  const before = lib.all(), r = lib.add(note)
  assert.equal(r.code, 1, r.out); assert.match(r.out, pattern); assert.equal(lib.all(), before, 'a refused note must change nothing')
}

test('a find lands in its table, the index and the log, and is found by its job', (t) => {
  const lib = library(t)
  const r = lib.add(`section: physics-maths.md\ngroup: making physics run in a game\n${base}card: Test ball: air takes speed away faster the faster it goes.\nkind: physics\nfield: ballistics\nculture: none\nrarity: 2\n`)
  assert.equal(r.code, 0, r.out)
  const text = lib.read('physics-maths.md')
  assert.match(text, /\| \[Test source\]\(https:\/\/example\.org\/one\) \| Shows how .* \| CC BY \|\n\n\*\*Worth buying/)
  assert.match(lib.read('index.tsv'), /Making physics run in a game\tTest source\thttps:\/\/example\.org\/one\tCC BY\tyes/)
  assert.match(lib.read('idea-cards.tsv'), /\ntest-ball\tTest ball/)
  assert.match(lib.read('finds.tsv'), /\tTest source\tMaker · Test\ta projectile puzzle\n$/)
  assert.equal(lib.run('check').code, 0)
  assert.match(lib.run('search', 'projectile', 'puzzle').out, /Test source[\s\S]*Found for: a projectile puzzle/)
})

test('a table with other columns gets them, with the link and the language in place', (t) => {
  const lib = library(t)
  const note = `section: biomes-phenomena.md\ngroup: Phenomena with physics you can model\n${base}language: Thai\nlink: Museum page\n`
  refuses(lib, note, /also needs: "idea:"/)
  assert.equal(lib.add(`${note}idea: A flight the player can predict | or not.\n`).code, 0)
  assert.match(lib.read('biomes-phenomena.md'), /\| Test source \| Shows .* \| A flight the player can predict \\\| or not\. \| \[Museum page \(Thai\)\]\(https:\/\/example\.org\/one\) \| CC BY \|/)
})

test('the textbook table keeps the school and the reason apart', (t) => {
  const lib = library(t), note = `section: physics-maths.md\ngroup: Rigorous textbooks and problem sets from top programmes\n${base}`
  refuses(lib, note, /also needs: "where it is taught:"/)
  const r = lib.add(`${note}where it is taught: MIT\n`)
  assert.equal(r.code, 0, r.out)
  assert.match(lib.read('physics-maths.md'), /\| Test source \| MIT \| Shows how .* \| \[example\.org\]\(https:\/\/example\.org\/one\) \| CC BY \|/)
})

test('a new group is made only on purpose, and later finds join it', (t) => {
  const lib = library(t)
  const one = `section: tools-architecture.md\ngroup: Rockets\n${base}`
  refuses(lib, one, /has no group "Rockets"\. Groups: "Machines/)
  const two = `---\n${base.replace('Test source', 'Second source').replace('/one', '/two')}`
  assert.equal(lib.add(`${one}new group: yes\n${two}`).code, 0)
  assert.match(lib.read('tools-architecture.md'), /\*\*Rockets\*\*\n\n\| Reference \|.*\n\| ---.*\n\| \[Test source\].*\n\| \[Second source\].*\n$/)
})

test('a new section needs five finds, a role and a heading, and is then part of the library', (t) => {
  const lib = library(t), count = () => Number(lib.run('check').out.match(/in (\d+) files/)[1]), files = count()
  const start = `section: ballistics.md\nsection title: Ballistics: things that fly\nfor: puzzles about flight.\nroles: Creatures; Simulation and engine code\ngroup: Flight\n${base}`
  refuses(lib, start, /at least 5 finds/)
  const rest = [2, 3, 4, 5].map((n) => `---\n${base.replace('Test source', `Source ${n}`).replace('/one', `/${n}`)}`).join('')
  refuses(lib, start.replace('Creatures', 'Creature team') + rest, /no role "Creature team"/)
  const r = lib.add(start + rest)
  assert.equal(r.code, 0, r.out)
  assert.match(lib.read('README.md'), /\| Creatures \|.*\[Ballistics\]\(ballistics\.md\) \|/)
  assert.match(lib.read('README.md'), /- \[Ballistics: things that fly\]\(ballistics\.md\): 5 entries/)
  assert.equal(count(), files + 1)
})

test('notes that would hurt the library are refused and change nothing', (t) => {
  const lib = library(t), into = 'section: physics-maths.md\ngroup: Making physics run in a game\n'
  refuses(lib, into + base.replace(/licence.*\n/, ''), /missing "licence:"/)
  refuses(lib, into + base.replace('https://example.org/one', 'http://natureofcode.com'), /already in physics-maths\.md as "The Nature of Code/)
  refuses(lib, into + base.replace(/why:.*/, 'why: Good.'), /has 5 characters/)
  refuses(lib, into + base.replace(/why:.*/, 'why: I found this one and it shows how a thrown ball slows down in air.'), /first-person/)
  refuses(lib, into + base.replace(/why:.*/, 'why: Read [this](https://example.org/x) first, it shows how balls slow down.'), /plain words/)
  refuses(lib, into + base.replace('https://example.org/one', 'javascript:alert(1)'), /not a plain web address/)
  refuses(lib, into + base + 'idea: something\n', /no column for "idea:"/)
  refuses(lib, into + base.replace('Test source', 'Test [1999]'), /square brackets/)
  refuses(lib, `${into}${base.replace('Test source', 'Tartaglia, Nova scientia (1537)')}language: Italian\n`, /already in tools-architecture/)
  refuses(lib, `section: README.md\n${base}`, /not a section/)
  refuses(lib, `${into}${base}card: Test ball: a hook.\nkind: rocket\nfield: x\nculture: y\nrarity: 2\n`, /kind "rocket" is not one of/)
  refuses(lib, `section: sacred-sites.md\ngroup: Observatories\n${base}`, /no licence column/)
  refuses(lib, `${into}${base}---\n${base}`, /already in physics-maths\.md as "Test source"/)
})

test('a sacred source can be an entry but not a card, and licence words are read the safe way', (t) => {
  const lib = library(t), into = 'section: physics-maths.md\ngroup: Making physics run in a game\n'
  refuses(lib, `${into}${base.replace('CC BY', 'Study; sacred, don’t copy')}card: Test ball: a hook.\nkind: story\nfield: x\nculture: y\nrarity: 2\n`, /can be an entry but not a card/)
  const classes = { 'PD (US)': 'yes', 'CC BY-SA 4.0': 'yes', 'CC BY-NC-SA 4.0': 'nc', 'CC BY-NC-ND 4.0': 'study', 'Text CC BY-NC; photograph all rights reserved': 'study', 'PD work; check this page’s own images and text': 'check', 'Text PD; translations vary': 'check', 'CC BY; Study': 'study' }
  const names = Object.keys(classes)
  const r = lib.add(into + names.map((l, i) => base.replace('Test source', `Licence ${i}`).replace('/one', `/l${i}`).replace('CC BY', l)).join('---\n'))
  assert.equal(r.code, 0, r.out)
  for (const [i, l] of names.entries()) assert.equal(lib.read('index.tsv').split('\n').find((x) => x.includes(`\tLicence ${i}\t`)).split('\t')[5], classes[l], l)
})

test('a deal repeats from its seed, and --avoid keeps used moods, situations and moves out', (t) => {
  const lib = library(t)
  const line = (r) => r.out.match(/^For a place: mood (.+?); situation (.+?); last move (.+?)\. /m)
  assert.equal(lib.run('combine', '--seed', '7').out, lib.run('combine', '--seed', '7').out)
  for (let seed = 1; seed <= 12; seed++) {
    const [, mood, situation, move] = line(lib.run('combine', '--seed', String(seed)))
    const again = line(lib.run('combine', '--seed', String(seed), '--avoid', `${mood}, ${situation},${move.toUpperCase()}`))
    assert.ok(again[1] !== mood && again[2] !== situation && again[3] !== move, `seed ${seed}`)
  }
})

test('a dry run writes nothing, not even momentarily', (t) => {
  const lib = library(t), before = lib.all()
  const files = readdirSync(lib.dir).filter((f) => /\.(md|tsv)$/.test(f)).map((f) => join(lib.dir, f))
  const past = new Date('2020-01-01T00:00:00Z')
  for (const p of files) { utimesSync(p, past, past); chmodSync(p, 0o444) }
  t.after(() => { for (const p of files) try { chmodSync(p, 0o644) } catch {} })
  const mtimes = () => Object.fromEntries(files.map((p) => [p, statSync(p).mtimeMs]))
  const mBefore = mtimes()

  const r = lib.add(`section: visual-design.md\n${base}`, '--dry-run')
  assert.equal(r.code, 0, r.out); assert.match(r.out, /finds that fit: 1/)
  assert.deepEqual(mtimes(), mBefore, 'valid --dry-run must never write or restore any file on disk')
  assert.equal(lib.all(), before)

  const bad = lib.add(`section: visual-design.md\n${base}card: Test ball: a hook.\nkind: bogus\n`, '--dry-run')
  assert.equal(bad.code, 1); assert.match(bad.out, /kind "bogus"/)
  assert.deepEqual(mtimes(), mBefore, 'failing --dry-run must never touch disk')
  assert.equal(lib.all(), before)

  const five = `section: ballistics.md\nsection title: Ballistics: things that fly\nfor: puzzles about flight.\nroles: Creatures; Simulation and engine code\ngroup: Flight\n${base}`
    + [2, 3, 4, 5].map((n) => `---\n${base.replace('Test source', `Source ${n}`).replace('/one', `/${n}`)}`).join('')
  const sec = lib.add(five, '--dry-run')
  assert.equal(sec.code, 0, sec.out); assert.match(sec.out, /finds that fit: 5/)
  assert.equal(readdirSync(lib.dir).includes('ballistics.md'), false, 'new-section --dry-run must never create files on disk')
  assert.deepEqual(mtimes(), mBefore)
})

test('brief emits one bounded packet across worktrees, drops settled items, includes readings and checks, and reports missing files plainly', (t) => {
  const lib = library(t), game = mkdtempSync(join(tmpdir(), 'game-brief-'))
  t.after(() => rmSync(game, { recursive: true, force: true }))
  writeFileSync(join(game, 'CRAFTS.tsv'), 'place\tcraft\tstate\tnote\nOpening shore\tlight and colour\tthin\tgiant light is narrow\nOpening shore\tphysics\tmade\tverified\n')
  writeFileSync(join(game, 'KNOWLEDGE.md'), '# Knowledge\n\n## Contradictions\n1. **Wet basalt stays dark** — touches `Shaders/SgShoreSkin.ush`.\n   **Settled by the lead:** handled.\n2. **Shadows clamp at 52 deg** — touches `Tools/build_content.py:585` and UE 5.9 VSM SMRT.\n\n## By craft\n\n### Plants, light and colour\n- Keep orange lamps distinct by shape and brightness.\n')
  writeFileSync(join(game, 'SEAMS.md'), '# Seams\n\n## 1. Light and shore\n\n| Seam | Sets | Uses | Agreed value | Source (file:line) | Who acts | State |\n| --- | --- | --- | --- | --- | --- | --- |\n| Giant light width | World | Light | 52 deg soft shadows | `Tools/build_content.py:585` | Lead | differs |\n| Old lamp fix | World | Light | Already shipped | `SgLamp.cpp:10` | Lead | agreed and built |\n\n## 2. File ownership\n- **World builder:** `Tools/build_content.py`, `Shaders/SgLife.ush`.\n')
  const oldLines = Array.from({ length: 20 }, (_, i) => `- [all] Old general rule number ${i + 1} with extra detail to test bounding and omission of oldest lines cleanly.`).join('\n')
  writeFileSync(join(game, 'BOARD.md'), `# Board\n\n## Decisions\n- [look] 26 December: New light rule. This replaces the line below.\n- [look] 25 December: Superseded light rule.\n- [physics] SI units everywhere.\n${oldLines}\n`)
  writeFileSync(join(game, 'Tests-placeholder.txt'), '')
  const r = lib.run('brief', 'light and colour', '--place', 'Opening shore', '--game', game)
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /Opening shore \[thin\]: giant light is narrow/)
  assert.match(r.out, /Shadows clamp at 52 deg/)
  assert.doesNotMatch(r.out, /Wet basalt stays dark/)
  assert.match(r.out, /Giant light width/)
  assert.match(r.out, /Tools\/build_content\.py:585/)
  assert.doesNotMatch(r.out, /Old lamp fix/)
  assert.match(r.out, /New light rule/)
  assert.doesNotMatch(r.out, /Superseded light rule/)
  assert.match(r.out, /older board lines omitted/)
  assert.match(r.out, /Checks:/)
  assert.match(r.out, /Not found:[\s\S]*Tests\//)
  assert.ok(r.out.trim().split(/\s+/).length <= 1500, 'brief must stay under 1,500 words')

  const phys = lib.run('brief', 'physics', '--place', 'Opening shore', '--game', game, '--topic', 'optics,bogus-topic')
  assert.equal(phys.code, 0, phys.out)
  assert.match(phys.out, /Assigned readings/)
  assert.match(phys.out, /Hecht — Optics/)
  assert.match(phys.out, /Not found:[\s\S]*bogus-topic/)

  mkdirSync(join(game, 'Tools'), { recursive: true })
  writeFileSync(join(game, 'Tools', 'build_content.py'), '\n'.repeat(10) + '# shifted line\nlight_source_angle = 25\n')
  const focused = lib.run('brief', 'light and colour', '--place', 'Opening shore', '--game', game, '--focus', '2')
  assert.equal(focused.code, 0, focused.out)
  assert.match(focused.out, /Focused contradiction #2/)
  assert.match(focused.out, /Cited source lines/)
  assert.match(focused.out, /Tools\/build_content\.py:585/)
  assert.doesNotMatch(focused.out, /Where to look/)

  const miss = lib.run('brief', 'speed', '--place', 'Opening shore', '--game', join(game, 'no-such-dir'))
  assert.equal(miss.code, 0, miss.out)
  assert.match(miss.out, /Not found:[\s\S]*game folder/)

  const spaced = mkdtempSync(join(tmpdir(), 'game brief '))
  t.after(() => rmSync(spaced, { recursive: true, force: true }))
  writeFileSync(join(spaced, 'CRAFTS.tsv'), 'place\tcraft\tstate\tnote\nOpening shore\tspeed\tthin\t143 fps bare\n')
  const sp = lib.run('brief', 'speed', '--place', 'Opening shore', '--game', spaced)
  assert.equal(sp.code, 0, sp.out)
  const expectedLedger = `${spaced.replaceAll('\\', '/')}/CRAFTS.tsv`
  assert.match(sp.out, new RegExp(`node tools/game-library\\.mjs owed "${expectedLedger.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" --place "Opening shore"`))
  const owedRun = lib.run('owed', expectedLedger, '--place', 'Opening shore')
  assert.equal(owedRun.code, 0, owedRun.out)
})

test('every craft card makes a brief, and a wrong name lists what there is', (t) => {
  const lib = library(t), names = lib.read('crafts.tsv').trim().split('\n').slice(1).map((l) => l.split('\t')[0])
  assert.ok(names.length >= 25)
  for (const n of names) for (const step of ['first', 'make', 'look']) { const r = lib.run('craft', n, '--place', 'Home', '--for', step); assert.equal(r.code, 0, r.out); assert.match(r.out, /^You are .+ · Home /); assert.match(r.out, /\nShow: /) }
  assert.match(lib.run('craft', 'furniture').out, /^You are Furniture and interiors · <place>/)
  // A craft whose searches find nothing says so. The real rows fill up over time, so one is emptied in this copy.
  assert.doesNotMatch(lib.run('craft', 'clothing').out, /The library is thin here/)
  lib.write('crafts.tsv', lib.read('crafts.tsv').split('\n').map((l) => { const c = l.split('\t'); if (c[0].startsWith('clothing')) c[4] = 'search:zzqqxx'; return c.join('\t') }).join('\n'))
  assert.match(lib.run('craft', 'clothing').out, /The library is thin here/)
  const wrong = lib.run('craft', 'plumbing'); assert.equal(wrong.code, 1); assert.match(wrong.out, /No craft is called "plumbing"/)
})

test('craft --game pulls ledger state, KNOWLEDGE.md notes and BOARD.md lines, and check catches dead craft searches', (t) => {
  const lib = library(t), game = mkdtempSync(join(tmpdir(), 'game-ctx-'))
  t.after(() => rmSync(game, { recursive: true, force: true }))
  writeFileSync(join(game, 'CRAFTS.tsv'), 'place\tcraft\tstate\tnote\nOpening shore\tspeed\tthin\t143 fps bare\n')
  writeFileSync(join(game, 'KNOWLEDGE.md'), '# Knowledge\n\n## Contradictions\n1. **Shadows clamp at 52 deg** — test.\n2. **The stick turns by frame** — test.\n   **Settled by the lead:** it turns by time.\n\n## By craft\n\n### Speed — Unreal Engine 5.9\n- Batch ISM dirty flags.\n')
  writeFileSync(join(game, 'BOARD.md'), '# Board\n\n## Decisions\n- [speed] Never below 100 fps at 1440p.\n')
  const r = lib.run('craft', 'speed', '--place', 'Opening shore', '--game', game)
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /Opening shore \[thin\]: 143 fps bare/)
  assert.match(r.out, /Check contradictions first \(1 open, 1 settled\): Shadows clamp at 52 deg/)
  assert.doesNotMatch(r.out, /The stick turns by frame/)
  assert.match(r.out, /Batch ISM dirty flags/)
  assert.match(r.out, /Board lines \(.*speed.*1 in BOARD\.md\)/)
  // A dead craft search fails check so pointers never silently rot.
  lib.write('crafts.tsv', lib.read('crafts.tsv').split('\n').map((l) => { const c = l.split('\t'); if (c[0] === 'speed') c[4] = 'search:zzqqxx'; return c.join('\t') }).join('\n'))
  const bad = lib.run('check')
  assert.equal(bad.code, 1); assert.match(bad.out, /"search:zzqqxx" matches no entry/)
})

test('a ledger shows what is owed and what nobody has looked at, and refuses a claim without a reason', (t) => {
  const lib = library(t), path = join(tmpdir(), `ledger-${process.pid}.tsv`), head = 'place\tcraft\tstate\tnote\n'
  t.after(() => rmSync(path, { force: true }))
  const ledger = (...rows) => { writeFileSync(path, head + rows.join('\n') + '\n'); return lib.run('owed', path) }
  const r = ledger('Everywhere\tnames and writing\tmade\tone list', 'Home\tarchitecture\tmade\tplan.png', 'Home\tfurniture and interiors\towed\ta bed and no more', 'Home\tcreature design\tnone\tnobody lives in it')
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /Home: 1 made, 0 thin, 1 owed, 1 left out on purpose/)
  assert.match(r.out, /owed  furniture and interiors: a bed and no more/)
  const home = r.out.slice(r.out.indexOf('Home:'), r.out.indexOf('Missing or thin'))
  assert.match(home, /\?     .*landscape/); assert.ok(!home.includes('names and writing'), 'what is looked after everywhere is not asked of each place')
  for (const [row, why] of [['Home\tplumbing\tmade\tx', /no craft is called "plumbing"/], ['Home\tpuzzles\tdone\tx', /state "done"/], ['Home\tpuzzles\tnone\t', /why it is left out/]]) { const b = ledger(row); assert.equal(b.code, 1); assert.match(b.out, why) }
})
