import test from 'node:test'
import assert from 'node:assert/strict'
import { executeCpp } from '../runtime/cpp/engine.mjs'
import { cppTallyBank, cppTallyChapter, cppTallySkill, tallyHeaders } from '../public/cpp-bridge-tallies.mjs'
import { cppBridge, cppBridgeUnit } from '../public/bridges.mjs'
import { tracks } from '../public/tracks.mjs'
import { evaluateItem } from '../public/learn-model.mjs'

const normalize = value => value.trim().replace(/\s+/g, ' ')
const reference = item => item.kind === 'choice' ? String(item.correct) : item.solution
const withBody = (item, body) => item.starter.replace(/\{\n[\s\S]*\n\}$/, () => '{\n' + body + '\n}')
const swap = (item, from, to) => {
  assert.ok(item.solution.includes(from), item.id + ' mistake fixture no longer matches the reference')
  return item.solution.replace(from, to)
}
const coding = [...cppTallyBank.filter(task => task.kind !== 'worked'), ...cppTallyChapter.quiz.items.filter(item => item.kind === 'code')]
const byId = Object.fromEntries(coding.map(item => [item.id, item]))

// A different correct formulation for each coding item.
const alternates = {
  'cpp-tallies-minutes': 'return std::stoi(line.substr(line.find(\',\') + 1));',
  'cpp-tallies-label': 'std::string label;\nfor (char c : line) {\n    if (c == \',\') break;\n    label += c;\n}\nreturn label;',
  'cpp-tallies-count': 'std::map<std::string, int> counts;\nfor (const auto& line : lines) {\n    if (line.empty()) continue;\n    counts[line] = counts.count(line) ? counts[line] + 1 : 1;\n}\nreturn counts;',
  'cpp-tallies-lookup': 'return counts.count(label) ? counts.at(label) : 0;',
  'cpp-tallies-totals': 'std::map<std::string, int> sums;\nfor (std::size_t i = 0; i < lines.size(); ++i) {\n    const std::string& line = lines[i];\n    std::size_t comma = line.find(\',\');\n    if (comma == std::string::npos) continue;\n    sums[line.substr(0, comma)] += std::stoi(line.substr(comma + 1));\n}\nreturn sums;',
  'cpp-tallies-repeated': 'std::map<std::string, int> seen;\nint repeated = 0;\nfor (const auto& line : lines) {\n    if (!line.empty() && ++seen[line] == 2) ++repeated;\n}\nreturn repeated;',
  'cpp-tallies-busiest': 'std::map<std::string, int> totals;\nfor (const auto& line : lines) {\n    std::size_t comma = line.find(\',\');\n    if (comma != std::string::npos) totals[line.substr(0, comma)] += std::stoi(line.substr(comma + 1));\n}\nif (totals.empty()) return "";\nauto best = totals.begin();\nfor (auto it = totals.begin(); it != totals.end(); ++it) {\n    if (it->second > best->second) best = it;\n}\nreturn best->first;',
  'q-tallies-sum': 'int total = 0;\nfor (const auto& line : lines) {\n    std::size_t comma = line.find(\',\');\n    if (comma != std::string::npos) total += std::stoi(line.substr(comma + 1));\n}\nreturn total;'
}

// A plausible mistake for each coding item, made by editing the reference.
const mistakes = {
  'cpp-tallies-minutes': item => swap(item, 'comma + 1', 'comma'),
  'cpp-tallies-label': item => swap(item, 'line.find(\',\')', 'line.find(\',\') - 1'),
  'cpp-tallies-count': item => swap(item, 'if (!line.empty()) ++counts[line];', '++counts[line];'),
  'cpp-tallies-lookup': item => swap(item, 'match->second', '1'),
  'cpp-tallies-totals': item => swap(item, '+= std::stoi(line.substr(comma + 1))', '+= 1'),
  'cpp-tallies-repeated': item => swap(item, 'if (count >= 2) ++repeated;', 'repeated += count - 1;'),
  'cpp-tallies-busiest': item => swap(item, 'int most = -1;', 'int most = 0;'),
  'q-tallies-sum': item => swap(item, 'total += ', 'total = ')
}

test('the C++ bridge unit gains a second chapter with exact objectives and the core Practice mix', () => {
  assert.deepEqual(cppBridgeUnit.members, ['cpp-records', cppTallySkill.id])
  assert.deepEqual(cppTallySkill.requires, ['cpp-records'])
  const course = tracks.cpp.course
  const ids = course.chapters.map(chapter => chapter.id)
  assert.equal(ids.indexOf(cppTallyChapter.id), ids.indexOf(cppBridge.id) + 1)
  assert.equal(cppTallyChapter.blocks.length, 3)
  assert.equal(cppTallyChapter.quiz.items.length, 5)
  assert.deepEqual(new Set(cppTallyChapter.quiz.items.map(item => item.objective)), new Set(cppTallyChapter.blocks.map(block => block.id)))
  assert.deepEqual(cppTallyBank.map(task => task.kind),
    ['worked', 'guided', 'independent', 'independent', 'delayed', 'delayed', 'delayed', 'transfer'])
  for (const task of cppTallyBank) {
    assert.equal(task.skill, cppTallySkill.id)
    assert.ok(cppTallyChapter.blocks.some(block => block.id === task.objective), task.id)
    assert.equal(course.objectiveFor(task.objective).chapter.id, cppTallyChapter.id, task.id)
    assert.ok(tracks.cpp.bank.includes(task), task.id)
  }
  assert.ok(tracks.cpp.skills.includes(cppTallySkill))
  assert.deepEqual(Object.keys(alternates).sort(), coding.map(item => item.id).sort())
})

test('tally lessons, checkpoints, quiz and Practice run under the bundled Clang/WASI engine', { timeout: 240000 }, async () => {
  for (const block of cppTallyChapter.blocks) {
    const ran = await executeCpp(block.example.code, null, block.example.execution)
    assert.ok(!ran.error && !ran.category, block.id + ': ' + (ran.error || ran.output))
    assert.equal(normalize(ran.output), normalize(block.example.observed), block.id)
    const item = block.checkpoint
    assert.equal((await evaluateItem(item, reference(item), executeCpp)).ok, true, item.id)
    const wrong = item.kind === 'choice' ? String((item.correct + 1) % item.options.length) : 'different'
    assert.equal((await evaluateItem(item, wrong, executeCpp)).ok, false, item.id + ' wrong answer')
  }
  const worked = cppTallyBank.find(task => task.kind === 'worked')
  assert.equal(normalize((await executeCpp(worked.example.code)).output), normalize(cppTallyChapter.blocks[0].example.observed))
  for (const item of cppTallyChapter.quiz.items.filter(item => item.kind !== 'code')) {
    assert.equal((await evaluateItem(item, reference(item), executeCpp)).ok, true, item.id)
    const wrong = item.kind === 'choice' ? String((item.correct + 1) % item.options.length) : 'different'
    assert.equal((await evaluateItem(item, wrong, executeCpp)).ok, false, item.id + ' wrong answer')
  }
  for (const item of coding) {
    const asCode = { ...item, kind: 'code' }
    assert.ok(item.starter.startsWith(tallyHeaders) && item.solution.startsWith(tallyHeaders), item.id)
    assert.equal((await evaluateItem(asCode, item.solution, executeCpp)).ok, true, item.id + ' reference')
    assert.equal((await evaluateItem(asCode, withBody(item, alternates[item.id]), executeCpp)).ok, true, item.id + ' alternate')
    assert.equal((await evaluateItem(asCode, item.starter, executeCpp)).ok, false, item.id + ' starter')
    assert.equal((await evaluateItem(asCode, mistakes[item.id](item), executeCpp)).ok, false, item.id + ' mistake')
  }
})

test('a const map lookup through [] is a compile error, as the lesson says', async () => {
  const item = byId['cpp-tallies-lookup']
  const result = await executeCpp(withBody(item, 'return counts[label];'), item.tests, item.execution)
  assert.equal(result.category, 'compile')
})
