// Candidate content for Commission II. Not imported by the app.
//
// This file mirrors the shapes used in outputs/python-tutor/public so a reviewer
// can read the proposed objects without diffing prose. INTERVENTION.md gives the
// exact edits to the live files; this file is for review and dry-run checks only.
//
// Check it with:
//   .\outputs\python-tutor\windows\node.exe contributions/2026-11-30-commission-ii/check-candidate.mjs

const version = 1
const tagged = (id, fields) => ({ id, version, ...fields })

export const listsNamesBlock = tagged('lists-names', {
  objective: 'Distinguish rebinding a name from changing a list',
  prose: [
    'A name is bound to an object. scores = [4, 8] creates one list object and binds scores to it. backup = scores binds a second name to that same object; it does not create a second list.',
    'Changing an item through either name changes the one shared list. Rebinding a name with scores = [7] points that name at a new list and leaves the old list, and every other name bound to it, unchanged.',
    'Ask two questions before editing a list: how many names refer to this object, and does this line change the object or rebind the name? A slice scores[:] or scores.copy() creates a separate outer list when the old arrangement must survive.'
  ],
  example: {
    code: 'scores = [4, 8]\nbackup = scores\nbackup[1] = 9\nprint(scores, backup)\ncopy_of_scores = scores[:]\ncopy_of_scores.append(1)\nprint(scores, copy_of_scores)\nscores = [7]\nprint(scores, backup)',
    output: '[4, 9] [4, 9]\n[4, 9] [4, 9, 1]\n[7] [4, 9]'
  },
  checkpoint: tagged('cp-lists-names', {
    objective: 'lists-names',
    kind: 'choice',
    prompt: 'Predict what the last line prints.',
    explanation: 'b = a binds both names to one list object. b[1] = 9 changes that object, so reading through a also shows [4, 9].',
    options: ['[4, 9]', '[4, 8]', '[9, 8]'],
    correct: 0,
    snippet: 'a = [4, 8]\nb = a\nb[1] = 9\nprint(a)',
    mistakes: {
      1: 'b = a does not copy the list. Both names refer to the same object.',
      2: 'The assignment replaces only index 1. Index 0 still holds 4.'
    }
  })
})

export const listsNamesQuizItems = [
  tagged('q-lists-names', {
    objective: 'lists-names',
    kind: 'choice',
    prompt: 'After these lines run, which statement is true?',
    explanation: 'scores = [7] binds the name scores to a new list. It does not change the old list, and backup still refers to that old list.',
    options: [
      'scores and backup refer to the same list, which now holds [7].',
      'scores refers to [7]; backup still refers to the original [4, 8].',
      'scores and backup refer to two separate lists that both hold [7].'
    ],
    correct: 1,
    snippet: 'scores = [4, 8]\nbackup = scores\nscores = [7]',
    mistakes: {
      0: 'Rebinding scores does not change the object backup refers to.',
      2: 'Only one new list was created, and backup was never rebound to it.'
    }
  }),
  tagged('q-lists-names-explain', {
    objective: 'lists-names',
    kind: 'explain',
    prompt: 'A classmate says b = a copies the list, so changing b[1] cannot affect a. In your own words, explain what the line actually does and why the classmate\'s prediction is wrong.',
    explanation: 'b = a binds the name b to the same list object that a is bound to; it does not create a new list. Because both names refer to one object, b[1] = 9 changes that object, and reading a[1] shows 9.'
  })
]

// Raw tuple for drills('lists', [ ... ]) in python-practice-foundations.mjs.
export const listsNamesPracticeDrill = [
  'lists-names',
  'Debug and test',
  'Add a missing label without changing the caller\'s list',
  'add_if_missing(values, item)',
  'Return a list containing every item of values, then item at the end, but only when item is not already present. Leave values unchanged either way. When item is already present, returning values itself is fine because nothing is changed.',
  'if item in values:\n    return values\nvalues.append(item)\nreturn values',
  'if item in values:\n    return values\nresult = values.copy()\nresult.append(item)\nreturn result',
  [
    [[[2, 4], 4], [2, 4], 'Already present', 'Return the existing list without changing it.'],
    [[[2, 4], 9], [2, 4, 9], 'Appended', 'Copy before appending so the caller keeps its list.'],
    [[[], 1], [1], 'Empty input', 'An empty list has no item to find, so the copy is appended to.']
  ],
  ['Decide whether the item is already there before changing anything.', 'When you must add, copy first and append to the copy.'],
  'Returning the same list is safe when the function does not change it. Appending changes the caller\'s object, so copy before appending.',
  true
]

// Seven-tuple for comparisons['lists-names'] in python-course-book.mjs.
// NOT RECOMMENDED as part of this intervention: roadmap.test.mjs asserts exactly
// one comparison per chapter and one per block, so adding this entry needs a test
// change. The existing lists-index comparison already covers the chapter.
export const listsNamesComparison = [
  'Does the old list survive?',
  'Begin with a = [4, 8]. Set b as shown, then rebind a. Predict b.',
  'b = a\na = [7]',
  'b = a\na[0] = 7',
  '[4, 8]',
  '[7, 8]',
  'Rebinding a points that name at a new list. Assigning a[0] changes the one shared object, so b sees [7, 8].'
]

// Optional teaching table for lessonStudy['lists-names'] in python-study.mjs.
export const listsNamesStudy = {
  predict: 'Before running: after scores = [7], which name still shows the list that received the 9?',
  columns: ['Line', 'Names bound to the list', 'List contents'],
  rows: [
    ['backup = scores', 'scores, backup', '[4, 8]'],
    ['backup[1] = 9', 'scores, backup', '[4, 9]'],
    ['copy_of_scores = scores[:]', 'scores, backup; copy_of_scores separate', '[4, 9]'],
    ['scores = [7]', 'backup; scores separate', '[4, 9] for backup, [7] for scores']
  ],
  caption: 'Track the names, not the values'
}

export const listsNamesTextbookBlocks = ['lists-index', 'lists-names']

export const wordingCorrections = [
  {
    file: 'public/extensions.mjs',
    line: 76,
    find: 'Assigning one list name to another copies the reference to the list. Appending through the new name still changes the shared list.',
    replace: 'Assigning one list name to another binds a second name to the same list object. No new list is created, so appending through the new name still changes the shared list.'
  },
  {
    file: 'public/curriculum.mjs',
    line: 215,
    find: 'The replacement copies the first value, 6, into the last position. Position 1 still holds 4.',
    replace: 'The assignment stores the value 6 in the last position. Position 1 still holds 4.'
  },
  {
    file: 'public/curriculum.mjs',
    line: 352,
    find: 'The assignment copies the old last item, 8, into the first position. After append, the new last item is 1.',
    replace: 'The assignment stores the old last item, 8, in the first position. After append, the new last item is 1.'
  }
]

export const pythonExamples = [
  { label: 'block example', code: listsNamesBlock.example.code, output: listsNamesBlock.example.output },
  { label: 'checkpoint', code: listsNamesBlock.checkpoint.snippet, output: '[4, 9]' },
  { label: 'quiz', code: listsNamesQuizItems[0].snippet, output: null },
  { label: 'comparison left', code: 'a = [4, 8]\nb = a\na = [7]\nprint(b)', output: '[4, 8]' },
  { label: 'comparison right', code: 'a = [4, 8]\nb = a\na[0] = 7\nprint(b)', output: '[7, 8]' }
]
