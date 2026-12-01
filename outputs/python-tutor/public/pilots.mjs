import { makeCourse } from './course.mjs'
import { block, short, exercise, proseCheck, practice, chapter, unit } from './studio-defs.mjs'

const sqlSkill = { id: 'sql-joins', title: 'Filter and join rows', summary: 'Keep exact boundaries, duplicates and unmatched rows when the task calls for them.', requires: [] }
const schema = 'visitors(id INTEGER, name TEXT)\nvisits(person_id INTEGER, day INTEGER)\nday = NULL means the visit is unconfirmed.'
const definitions = 'CREATE TABLE visitors(id INTEGER, name TEXT); CREATE TABLE visits(person_id INTEGER, day INTEGER);'
const fixtures = [
  definitions + " INSERT INTO visitors VALUES (3,'Nora'),(1,'Ira'),(2,'Dee'); INSERT INTO visits VALUES (1,12),(1,12),(2,NULL),(1,9),(99,10);",
  definitions + " INSERT INTO visitors VALUES (2,'Uma'),(1,'Vic'),(3,'Wen'); INSERT INTO visits VALUES (1,10),(1,NULL),(2,11),(2,13),(9,12);",
  definitions + " INSERT INTO visitors VALUES (4,'Zed'),(3,'Amy'),(8,'Bea'); INSERT INTO visits VALUES (4,NULL),(3,10),(3,12),(8,12),(8,12);"
]
const execution = { fixture: fixtures[0], schema }
const cases = (outcomes, ordered, width) => outcomes.map((want, index) => ({
  fixture: fixtures[index], want, ordered, width, feedback: index < 2,
  label: ['Sample dataset', 'Different people, missing and unmatched rows', 'New boundary and duplicate cases'][index]
}))
const sqlTask = (id, kind, title, objective, prompt, solution, outcomes, width, ordered, explanation) =>
  practice(id, sqlSkill.id, kind, title, { ...exercise(id, objective, prompt, 'SELECT\n', solution, cases(outcomes, ordered, width), explanation, execution),
    kind, optional: kind === 'transfer', hints: [explanation] })
const filter = 'SELECT person_id, day FROM visits WHERE day >= 10 ORDER BY day, person_id'
const join = `SELECT v.name, COUNT(n.day) AS late_visits
FROM visitors AS v
LEFT JOIN visits AS n ON v.id = n.person_id AND n.day >= 12
GROUP BY v.id, v.name
ORDER BY v.name`
const totals = sqlTask('sql-visit-totals', 'independent', 'Count confirmed visits for every visitor', 'sql-join',
  'Return visitor name and the number of confirmed visit rows, including zero for visitors without a confirmed visit. Keep duplicate visit records in the count. Sort by name ascending.',
  'SELECT v.name, COUNT(n.day) FROM visitors v LEFT JOIN visits n ON v.id=n.person_id GROUP BY v.id, v.name ORDER BY v.name',
  [[['Dee',0],['Ira',3],['Nora',0]], [['Uma',2],['Vic',1],['Wen',0]], [['Amy',2],['Bea',2],['Zed',0]]], 2, true,
  'Preserve every visitor with a left join. Count the non-NULL day column, so neither an unconfirmed visit nor the unmatched row adds one.')
const delayed = sqlTask('sql-no-visit', 'delayed', 'Find visitors without a confirmed visit', 'sql-join',
  'Return the names of visitors with zero confirmed visits, even if they have unconfirmed rows. Sort by name.',
  'SELECT v.name FROM visitors v LEFT JOIN visits n ON v.id=n.person_id GROUP BY v.id, v.name HAVING COUNT(n.day)=0 ORDER BY v.name',
  [[['Dee'],['Nora']], [['Wen']], [['Zed']]], 1, true,
  'Keep one group per visitor. Use HAVING to keep groups whose count of non-NULL days is zero.')
const transfer = sqlTask('sql-inclusive-window', 'transfer', 'Include both ends of a visit window', 'sql-filter',
  'Return visitor name and day for each recorded visit from day 10 through 12 inclusive. Exclude unmatched visits. Keep repeat rows. Row order is flexible.',
  'SELECT v.name, n.day FROM visits n JOIN visitors v ON v.id=n.person_id WHERE n.day BETWEEN 10 AND 12',
  [[['Ira',12],['Ira',12]], [['Vic',10],['Uma',11]], [['Amy',10],['Amy',12],['Bea',12],['Bea',12]]], 2, false,
  'Both endpoints qualify, just like an inclusive programming boundary. An inner join requires an existing visitor.')
const sqlBank = [totals, delayed, transfer]
const sqlCourse = makeCourse([chapter(sqlSkill, [
  block('sql-filter', 'Filter rows at an inclusive boundary', [
    'SELECT chooses columns. FROM names a table. WHERE keeps rows whose condition is true. A missing day is NULL, so day >= 10 does not keep it. ORDER BY supplies a predictable sequence.'
  ], { code: filter, execution, observed: [[99,10],[1,12],[1,12]] },
  exercise('cp-sql-filter', 'sql-filter', 'Return only the day column for visits on day 12 or later. Keep repeated days. Row order is flexible.',
    'SELECT\n', 'SELECT day FROM visits WHERE day >= 12',
    cases([[[12],[12]], [[13],[12]], [[12],[12],[12]]], false, 1),
    'Use the inclusive comparison. Each qualifying visit supplies a row, so avoid DISTINCT.', execution)),
  block('sql-join', 'Preserve unmatched visitors and count matching rows', [
    'A left join keeps each visitor even when no visit matches. The missing right-side fields are NULL. COUNT(column) skips NULL values, while COUNT(*) counts the joined row itself.',
    'This example counts visits on day 12 or later. The day condition goes in ON so visitors with zero qualifying visits stay in the results. GROUP BY collects the joined rows for each visitor, and COUNT gives one number per group.',
    'WHERE filters rows before grouping. To filter whole groups by their count, put HAVING after GROUP BY. For example, HAVING COUNT(n.day) >= 2 keeps visitors with at least two matching visits.'
  ], { code: join, execution, observed: [['Dee',0],['Ira',2],['Nora',0]] },
  short('cp-sql-null', 'sql-join', 'How many qualifying days would COUNT(n.day) return for Nora?', 0,
    'The left join preserves Nora with a NULL right-side day. Counting the day column ignores that NULL.'))
], sqlBank)], [unit('sql-pilot', 'SQL pilot', [sqlSkill.id])])

const sourceSkill = { id: 'source-citations', title: 'Cite quotations accurately', summary: 'Verify passage IDs and quoted text. Review the quality of your argument separately.', requires: [] }
export const sources = [
  { id: 'A', title: 'A · Branch manager’s memo', lines: [
    ['A1', 'Opening on Sunday would reach patrons who work weekdays. In a sign-up sheet, 34 households said they could visit on Sundays.'],
    ['A2', 'Start with a four-week trial. Record unique Sunday visitors and ask which of them could not attend during the week.'],
    ['A3', 'If Sunday hours do not bring in new visitors, put those staffing hours back into the weekday schedule.']
  ] },
  { id: 'B', title: 'B · Staff council response', lines: [
    ['B1', 'Keep the current schedule. Our busiest evening already has a queue, and moving a shift to Sunday would leave that evening with one fewer worker.'],
    ['B2', 'The sign-up sheet does not tell us whether households will follow through. Compare weekday wait times during a trial as well as counting Sunday visits.'],
    ['B3', 'Volunteer help could shorten the queue at the door, but volunteers cannot replace the staff member who handles account problems.']
  ] }
]
export const criteria = [
  ['claim', 'Make a specific claim that answers this prompt.'],
  ['support', 'Explain how the quoted observation bears on the claim.'],
  ['counter', 'Name a conflicting point and explain whether it changes the claim or adds a condition.']
]
export const comparison = 'A weak response says “34 households signed up, so opening will work.” A stronger response says “A short Sunday trial could reach working households. A1 shows expressed interest, but B1 identifies a weekday service cost. Run the trial only if evening wait times can be tracked and staffing can be restored.” The stronger response connects both observations to a decision and distinguishes interest from attendance.'
const sourceTask = (id, kind, title, prompt, refs, worked) =>
  practice(id, sourceSkill.id, kind, title, { prompt, sources, refs, worked, objective: 'source-support',
    optional: kind === 'transfer', hints: ['Look for one passage on each side. Explain the implication of each passage in your own words.'] })
const sourceBank = [
  sourceTask('source-sunday', 'independent', 'Recommend a Sunday-hours trial', 'Should the fictional library try Sunday hours? Make a recommendation, explain a quote that supports it, and address the strongest conflicting point. Cite A1 and B1 in either role.', ['A1', 'B1'], comparison),
  sourceTask('source-trial-measures', 'delayed', 'Choose evidence that would settle the trial', 'What evidence would make the fictional library keep or end Sunday hours? Use A2 and B2 to explain two measurements and why you need both.', ['A2','B2'],
    'A narrow answer counts everyone who entered on Sunday. A stronger answer distinguishes new access from shifted visits and checks weekday queues. A2 supplies the first measure, while B2 supplies a possible cause to stop.'),
  sourceTask('source-staffing-transfer', 'transfer', 'Advise a board on a staffing tradeoff', 'The board wants to make the new schedule permanent. Describe when to reverse the change and whether volunteers can cover the lost staff hours. Use A3 and B3.', ['A3','B3'],
    '“Find volunteers” ignores which tasks need staff. A stronger plan states the reversal threshold from A3 and preserves account support because B3 distinguishes door and account duties.')
]
const sourceCourse = makeCourse([chapter(sourceSkill, [
  block('source-select', 'Select a passage that answers the decision question', [
    'These two fictional practice sources disagree on whether a library should try Sunday opening. Identify the passage that supplies an observation, rather than using an entire document as a citation.'
  ], { text: comparison, sources },
  short('cp-source-select', 'source-select', 'Which passage gives the number of households that expressed interest?', 'A1', 'A1 says 34 households reported that they could visit. That is evidence about availability. Actual attendance would need to be measured.')),
  block('source-support', 'Connect the evidence and address a conflicting claim', [
    'Give a specific claim first, then state what your quoted passage establishes and why that matters. Include a genuine competing consideration. You can qualify your recommendation in response to it.'
  ], { text: comparison, sources },
  proseCheck('cp-source-support', 'source-support', 'Why could the sign-up sheet and the queue both matter to a decision?', 'They measure different outcomes. Sign-ups suggest potential access, and queues show a service cost. A conditional trial can collect evidence on both.'))
], sourceBank)], [unit('source-pilot', 'Source-based reasoning pilot', [sourceSkill.id])])

export const sqlTrack = { bank: sqlBank, skills: [sqlSkill], course: sqlCourse, language: 'SQL' }
export const sourceTrack = { bank: sourceBank, skills: [sourceSkill], course: sourceCourse, language: 'Source reasoning' }
export const responseOf = text => text ? JSON.parse(text) : {}
const normalize = text => text.trim().replace(/\s+/g, ' ')
function includesQuote(passage, quote) {
  if (quote.split(' ').length < 3) return false
  const literal = quote.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp('(?<![\\p{L}\\p{N}])' + literal + '(?![\\p{L}\\p{N}])', 'u').test(normalize(passage))
}
export function verifyCitations(task, response) {
  const paragraphs = new Map(task.sources.flatMap(source => source.lines))
  const refs = [response.reference, response.conflictRef].map(value => String(value ?? '').trim().toUpperCase())
  const quotes = [response.quote, response.conflictQuote].map(value => normalize(String(value ?? '')))
  return { results: refs.map((ref, index) => {
    const passage = paragraphs.get(ref)
    const linked = task.refs.includes(ref) && refs[0] !== refs[1]
    const ok = Boolean(linked && passage && includesQuote(passage, quotes[index]))
    return { ok, label: index ? 'Conflicting quotation' : 'Supporting quotation', category: 'citation',
      error: ok ? undefined : 'Use a distinct allowed passage ID and copy at least three consecutive words exactly.' }
  }), response, scope: 'citation' }
}

