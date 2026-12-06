import { skills } from './bank.mjs'
import { makeCourse } from './course.mjs'
export { contentKey, lessonLink, quizLink } from './course.mjs'

const version = 1
const tagged = (id, fields) => ({ id, version, ...fields })
const jq = (id, objective, kind, prompt, explanation, extra) => tagged(id, { objective, kind, prompt, explanation, ...extra })
const choice = (id, objective, prompt, options, correct, explanation, extra = {}) =>
  jq(id, objective, 'choice', prompt, explanation, { options, correct, ...extra })
const predict = (id, objective, prompt, snippet, output, explanation, mistakes = {}) =>
  jq(id, objective, 'short', prompt, explanation, { snippet, solution: String(output), accepted: [String(output).toLowerCase()], observed: String(output), mistakes })
const explain = (id, objective, prompt, explanation) =>
  jq(id, objective, 'explain', prompt, explanation, {})
const coding = (id, objective, prompt, starter, tests, solution, explanation) =>
  jq(id, objective, 'code', prompt, explanation, { starter, tests, solution })
const printed = (want, label, bindings) => ({ want: String(want), label, category: 'output', bindings })
const called = (fn, args, want, label) => ({ fn, args, want, label, category: 'return' })
const block = (id, objective, prose, code, output, checkpoint, teaching) =>
  tagged(id, {
    objective,
    prose,
    example: { code, output, observed: output },
    checkpoint,
    ...(teaching ? { teaching } : {})
  })
const chapter = (id, practice, blocks, items) => tagged(id, {
  title: skills.find(skill => skill.id === id).title, practice, blocks,
  quiz: tagged(id + '-quiz', { items, title: skills.find(skill => skill.id === id).title + ' quiz', chapter: id })
})
const unit = (id, title, members, items) => tagged(id, {
  title, members, quiz: items ? tagged(id + '-quiz', { title: title + ' quiz', items, unit: id }) : null
})

export const chapters = [
  chapter('expressions', 'expressions-notebooks', [
    block('expressions-values', 'Predict how Python evaluates expressions with names', [
      'Suppose a ledger computes total = base + extra when base is 8, and a later line rebinds base = 20. In a spreadsheet, changing base updates total automatically; in Python, total still stays 11. Why do names not stay wired together like spreadsheet cells?',
      'Think of Python’s active frame as a table of name tags pointing to value objects in memory. An assignment statement name = expression always runs in two strict steps: first Python evaluates the entire expression on the right to produce one result object, and second it attaches the name on the left to that result. Using a name later simply follows its current arrow.',
      'Unlike mathematical equality (written == in Python), a single = never creates a permanent link between names. Reading a name that has not yet been bound raises NameError because execution runs line by line from top to bottom. In the worked example, base gets 8, extra gets 3, base + extra reduces to 11 before binding total, and print displays 11.'
    ], 'base = 8\nextra = 3\ntotal = base + extra\nprint(total)', '11',
    predict('cp-expr-bind', 'expressions-values', 'Predict the one number printed.', 'bikes = 4\nspares = 2\nprint(bikes + spares)', 6,
      'Python reads the two values through their names and adds them before print receives the result.', { 42: 'Both names hold integers. Integer addition combines their values.' }),
    {
      predict: 'Before running, trace each line in the frame: what value does total bind to, and what single integer will print(total) display?',
      subgoals: [
        { lines: [1, 2], label: 'Bind starting values in the frame', note: 'Attach base to 8 and extra to 3.' },
        { lines: [3, 4], label: 'Evaluate sum once, bind total, and print', note: 'base + extra finishes before total is bound.' }
      ],
      columns: ['Line', 'Frame action', 'base', 'extra', 'total'],
      rows: [
        ['base = 8', 'Bind base -> 8', '8', '—', '—'],
        ['extra = 3', 'Bind extra -> 3', '8', '3', '—'],
        ['total = base + extra', 'Compute 8 + 3 = 11; bind total -> 11', '8', '3', '11'],
        ['print(total)', 'Read total (11) and write to stdout', '8', '3', '11']
      ],
      experiment: {
        prompt: 'Test whether rebinding base updates total, and what happens if you read a name before binding it.',
        inputs: [
          {
            id: 'later-rebind',
            label: 'Rebind base = 20 after total = base + extra',
            code: 'base = 8\nextra = 3\ntotal = base + extra\nbase = 20\nprint("base:", base, "total:", total)',
            observed: 'base: 20 total: 11',
            explanation: 'total was bound to 11 when line 3 evaluated base + extra; moving base’s arrow to 20 later leaves total pointing at 11.'
          },
          {
            id: 'read-before-bind',
            label: 'Use total before assigning it (caught NameError)',
            code: 'base = 8\ntry:\n    print(total_missing + base)\nexcept Exception as err:\n    print(repr(err))',
            observed: 'NameError("name \'total_missing\' is not defined")',
            explanation: 'Python executes top to bottom and raises NameError the instant it tries to follow a name that has no binding yet.'
          }
        ]
      },
      reflection: {
        question: 'If base = 20 ran right after total = base + extra, what would total hold and why?',
        answer: 'total would still hold 11 because = binds a name to the already-computed value rather than linking variables like an algebraic formula.'
      }
    }),
    block('expressions-order', 'Group calculations to apply operations in the intended order', [
      'Imagine packing four identical hardware kits, each containing 2 small bolts and 3 large bolts. Writing 2 + 3 * 4 in Python prints 14 bolts instead of 20—silently shorting three of the kits. Why did Python ignore the natural left-to-right reading?',
      'In Python’s expression model, an expression builds an invisible evaluation tree rather than running blindly left to right. Operators with higher precedence claim their neighbors first: exponentiation (**), then multiplication and division (*, /, //, %), and finally addition and subtraction (+, -). Sub-expressions of equal rank associate left to right, except ** which groups from the right.',
      'Parentheses force Python to evaluate the grouped sub-expression completely into one single value before the outer operator runs. Note also the difference between / (true division returning a float) and // (floor division rounding down toward negative infinity, so -7 // 2 is -4 rather than -3). Wrap one complete kit (small + large) in parentheses before multiplying by sets.'
    ], 'small = 2\nlarge = 3\nsets = 4\nprint((small + large) * sets)', '20',
    explain('cp-expr-group', 'expressions-order', 'In your own words, explain why (small + large) needs parentheses. What would Python multiply first without them?',
      'With parentheses, Python adds 2 and 3 and multiplies 5 by 4. Without them, Python multiplies 3 by 4 first and only then adds 2, giving 14.'),
    {
      predict: 'Predict which two numbers combine first. What changes if you remove the parentheses?',
      subgoals: [
        { lines: [1, 3], label: 'Bind per-set counts and number of sets' },
        { lines: [4, 4], label: 'Combine one set first, then multiply', note: 'Parentheses force 2 + 3 = 5 before multiplying by 4.' }
      ],
      columns: ['Purpose', 'Expression', 'Value'],
      rows: [['Items in one set', '2 + 3', '5'], ['Items in all four sets', '5 * 4', '20'], ['Without parentheses', '2 + (3 * 4)', '14']],
      experiment: {
        prompt: 'Drop the parentheses to break the intended grouping, and compare true division / with floored division //.',
        inputs: [
          {
            id: 'drop-parens',
            label: 'Remove parentheses: small + large * sets',
            code: 'small = 2\nlarge = 3\nsets = 4\nprint("grouped:", (small + large) * sets)\nprint("ungrouped:", small + large * sets)',
            observed: 'grouped: 20\nungrouped: 14',
            explanation: 'Without parentheses, * binds tighter than +, computing 3 * 4 = 12 first and adding 2 only once.'
          },
          {
            id: 'floor-vs-true-division',
            label: 'Compare / vs // on positive and negative numbers',
            code: 'print(17 / 5, 17 // 5, -7 // 2)',
            observed: '3.4 3 -4',
            explanation: 'True division / yields 3.4; floor division // rounds down toward negative infinity, turning -3.5 into -4.'
          }
        ]
      },
      reflection: {
        question: 'When should you write parentheses even if operator precedence already matches what you mean?',
        answer: 'Write parentheses whenever grouping clarifies the domain unit (such as a fixed fee plus a per-item subtotal) so both readers and future edits preserve the intended boundary.'
      }
    }),
    block('expressions-update', 'Trace updates that use a variable’s previous value', [
      'The line points = points + 3 makes no sense as an algebraic equation: no number equals itself plus 3. Beginners who read = as an equation often stall here or assume that a snapshot variable taken earlier will change along with points.',
      'In Python’s notional machine, a self-update executes in two distinct phases. First, Python reads the current arrow for points on the right side (say 5) and calculates 5 + 3 = 8. Second, it redirects only the name points on the left side to point at the new object 8. Any other name that previously copied points stays pointed at 5.',
      'Repeated updates compound in strict order: points = points * 2 reads the newly bound 8 (not the original 5) and rebinds points to 16. The augmented shorthand points += 3 performs the same two-phase update for numbers. Keep a row-by-row trace table whenever one name is reassigned across multiple lines.'
    ], 'points = 5\npoints = points + 3\npoints = points * 2\nprint(points)', '16',
    coding('cp-expr-update', 'expressions-update', 'Fill in the missing line so Python subtracts sent from the current balance and prints what remains.',
      'balance = 18\nsent = 5\n# Update balance here.\nprint(balance)',
      [printed(13, 'Sample balance'), printed(6, 'Different starting values', { balance: 10, sent: 4 })],
      'balance = 18\nsent = 5\nbalance = balance - sent\nprint(balance)',
      'Read the current balance, subtract sent, then store the result back in balance. Try tracing the value before and after the assignment.'),
    {
      predict: 'Trace points after each assignment line before running. What value does points * 2 read on line 3?',
      subgoals: [
        { lines: [1, 1], label: 'Bind starting score points = 5' },
        { lines: [2, 3], label: 'Apply additive then multiplicative self-updates', note: 'Each right-hand side reads the most recent binding.' },
        { lines: [4, 4], label: 'Print final binding (16)' }
      ],
      columns: ['Line', 'Value read on right', 'New binding for points'],
      rows: [
        ['points = 5', 'literal 5', '5'],
        ['points = points + 3', 'points is 5 -> 5 + 3 = 8', '8'],
        ['points = points * 2', 'points is 8 -> 8 * 2 = 16', '16'],
        ['print(points)', 'points is 16', '16 (printed)']
      ],
      walkthrough: {
        id: 'walk-expressions-update',
        title: 'Trace two-phase rebinding on self-updates',
        purpose: 'Watch the right-hand side read the old object before the left-hand arrow moves.',
        code: [
          'points = 5',
          'points = points + 3',
          'points = points * 2',
          'print(points)'
        ],
        steps: [
          {
            title: 'Bind points to 5',
            line: 1,
            memory: [{ label: 'points', value: '5', tag: 'updated' }],
            note: 'points starts by pointing to integer 5.',
            predict: 'What value does the right-hand expression points + 3 read on line 2?'
          },
          {
            title: 'Read 5, compute 8, rebind points',
            line: 2,
            memory: [{ label: 'RHS read', value: '5 + 3 = 8' }, { label: 'points', value: '8', tag: 'updated' }],
            note: 'Python finishes evaluating 5 + 3 before moving points from 5 to 8.',
            predict: 'Will line 3 multiply the original 5 or the updated 8?'
          },
          {
            title: 'Read 8, double to 16, rebind points',
            line: 3,
            memory: [{ label: 'RHS read', value: '8 * 2 = 16' }, { label: 'points', value: '16', tag: 'updated' }],
            note: 'Line 3 reads points (now 8), computes 16, and moves the arrow to 16.'
          },
          {
            title: 'Print final value',
            line: 4,
            memory: [{ label: 'points', value: '16' }, { label: 'stdout', value: '16', tag: 'changed' }],
            note: 'print follows the latest arrow for points and outputs 16.'
          }
        ]
      },
      experiment: {
        prompt: 'Test whether swapping update order changes the final number, and whether an earlier snapshot changes.',
        inputs: [
          {
            id: 'swap-update-order',
            label: 'Multiply by 2 before adding 3',
            code: 'points = 5\npoints = points * 2\npoints = points + 3\nprint(points)',
            observed: '13',
            explanation: 'Multiplication followed by addition yields 10 + 3 = 13 instead of (5 + 3) * 2 = 16 because updates do not commute.'
          },
          {
            id: 'snapshot-before-update',
            label: 'Save start = points before updating points',
            code: 'points = 5\nstart = points\npoints += 3\npoints *= 2\nprint("start:", start, "points:", points)',
            observed: 'start: 5 points: 16',
            explanation: 'Rebinding points with += and *= leaves the earlier snapshot name start pointed at 5.'
          }
        ]
      },
      reflection: {
        question: 'Why does changing the order of points += 3 and points *= 2 change the final result?',
        answer: 'Each update reads the state produced by the previous line; doubling 5 then adding 3 yields 13, whereas adding 3 first gives 8 to double, yielding 16.'
      }
    })
  ], [
    predict('q-expr-seats', 'expressions-values', 'Predict the one number printed.', 'row = 6\nextra = row * 2\nprint(extra + row)', 18,
      'The multiplication stores 12 in extra. Print adds that value to row, which still holds 6.'),
    choice('q-expr-mix', 'expressions-order', 'A mix starts with 4 parts blue and 2 parts white. You need three identical batches. Which expression computes the total parts?',
      ['4 + 2 * 3', '(4 + 2) * 3', '4 * (2 + 3)'], 1,
      'Combine the quantities for one batch first. The multiplier applies to that whole sum.',
      { mistakes: { 0: 'That expression triples only the white portion.', 2: 'The 3 describes the number of whole batches.' } }),
    predict('q-expr-battery', 'expressions-update', 'Predict the final number printed.',
      'charge = 9\nreading = charge\ncharge = charge - 2\nprint(reading + charge)', 16,
      'reading keeps 9. The reassignment changes charge to 7, so the two names now contribute different values.',
      { 14: 'Updating charge does not update reading. It still holds 9.' }),
    choice('q-expr-update-order', 'expressions-update', 'A program reaches stock = stock - 3 with stock holding 10. Which sequence describes the assignment?',
      ['Store 3, then subtract it from 10.', 'Calculate 10 - 3, then bind stock to 7.', 'Bind stock to 7 before evaluating the right side.'], 1,
      'Python reads the old stock and computes the whole right side before assigning the result.'),
    coding('q-expr-conserve', 'expressions-values', 'A reading starts at loaded. Add gained and subtract drained. Use all three names in a calculation and print the resulting number.',
      'loaded = 12\ngained = 5\ndrained = 4\n# Write your calculation.\n',
      [printed(13, 'Sample reading'), printed(5, 'Different readings', { loaded: 4, gained: 8, drained: 7 }),
        printed(0, 'Reading reaches zero', { loaded: 2, gained: 0, drained: 2 })],
      'loaded = 12\ngained = 5\ndrained = 4\nprint(loaded + gained - drained)',
      'Read the three stored values. Gain increases the reading, while drain decreases it.')
  ]),
  chapter('conditionals', 'conditionals-locker', [
    block('conditionals-boundary', 'Choose a comparison that handles the exact boundary', [
      'Suppose a warehouse rule says "reserve stock of at most 12 units," and someone writes if stock < 12:. Tests at stock = 5 and stock = 20 both pass, yet at exactly 12 the code silently ships the last reserve unit! Why do off-by-one boundary bugs survive ordinary tests?',
      'In Python’s execution model, a comparison such as stock <= 12 evaluates to a boolean object, True or False. An if/else fork checks that boolean once and routes execution into exactly one indented block: True enters the if block, False jumps directly to the else block.',
      'Strict operators (<, >) exclude the exact threshold, whereas inclusive operators (<=, >=) send equality into the True branch; == tests equality while != tests inequality (never confuse == with binding =). Whenever a specification fixes a cutoff such as 12, always check all three neighbors: one below (11), the exact boundary (12), and one above (13).'
    ], 'stock = 12\nif stock <= 12:\n    print("reserve")\nelse:\n    print("available")', 'reserve',
    predict('cp-cond-boundary', 'conditionals-boundary', 'Type the word printed by this program.',
      'load = 9\nif load > 9:\n    print("heavy")\nelse:\n    print("normal")', 'normal',
      'Greater than is strict. A value equal to the limit reaches else.', { heavy: 'A load of 9 is equal to 9. The > comparison excludes equality.' }),
    {
      predict: 'Before you run, decide which branch owns the exact threshold. Then predict the output if stock were 13.',
      subgoals: [
        { lines: [1, 1], label: 'Bind stock right on the threshold (12)' },
        { lines: [2, 5], label: 'Test inclusive rule <= 12 and route to one branch' }
      ],
      columns: ['Stock', 'stock <= 12', 'Printed'],
      rows: [['11', 'True', 'reserve'], ['12', 'True', 'reserve'], ['13', 'False', 'available']],
      experiment: {
        prompt: 'Contrast strict < against inclusive <= across the three boundary neighbors 11, 12, and 13.',
        inputs: [
          {
            id: 'strict-vs-inclusive',
            label: 'Compare stock < 12 vs stock <= 12 at 11, 12, 13',
            code: 'for stock in [11, 12, 13]:\n    strict = "reserve" if stock < 12 else "available"\n    inclusive = "reserve" if stock <= 12 else "available"\n    print(stock, "strict:", strict, "inclusive:", inclusive)',
            observed: '11 strict: reserve inclusive: reserve\n12 strict: available inclusive: reserve\n13 strict: available inclusive: available',
            explanation: 'Only stock = 12 separates < 12 from <= 12; interior cases 11 and 13 agree under both rules.'
          },
          {
            id: 'negative-zero-threshold',
            label: 'Test strict < 0 vs inclusive <= 0 around freezing',
            code: 'for temp in [-1, 0, 1]:\n    print(temp, "<0:", temp < 0, "<=0:", temp <= 0)',
            observed: '-1 <0: True <=0: True\n0 <0: False <=0: True\n1 <0: False <=0: False',
            explanation: 'At 0, < 0 is False (strictly below zero) whereas <= 0 is True (zero or below).'
          }
        ]
      },
      reflection: {
        question: 'Why does testing stock = 10 and stock = 15 fail to confirm whether stock <= 12 or stock < 12 was written?',
        answer: 'Both comparisons agree everywhere except at the exact threshold 12, so only testing the boundary value itself separates them.'
      }
    }),
    block('conditionals-branches', 'Trace which branch runs in an if/elif/else chain', [
      'A clinic labels waits of 30+ minutes "long", 15–29 "medium", and under 15 "short". If you accidentally test wait >= 15 before wait >= 30, a 45-minute wait prints "medium" and never reaches the "long" branch at all!',
      'Model an if/elif/else chain as a top-to-bottom sorting funnel with a single exit. Python evaluates each condition strictly in order from top to bottom. The very first test that yields True claims the execution cursor, runs its indented suite, and immediately jumps past every remaining elif and else—even when later tests would also be True.',
      'Because earlier true tests shadow everything beneath them, overlapping thresholds must be ordered from most restrictive (narrowest) to least restrictive (broadest), or written as bounded ranges. Conversely, two separate if statements do not skip each other and can both fire on a single input. Always check a value that satisfies multiple thresholds to prove the right branch wins.'
    ], 'wait = 21\nif wait >= 30:\n    print("long")\nelif wait >= 15:\n    print("medium")\nelse:\n    print("short")', 'medium',
    explain('cp-cond-order', 'conditionals-branches', 'Why does the >= 30 test come before >= 15? Explain what would happen to a wait of 35 if the tests were swapped.',
      'A wait of 35 satisfies both tests. With >= 15 first, Python would print medium and skip the long branch. The narrower range goes first.'),
    {
      predict: 'Trace wait = 21 from top to bottom. Which test fails first, which test matches first, and what happens to else?',
      subgoals: [
        { lines: [1, 1], label: 'Bind wait = 21' },
        { lines: [2, 5], label: 'Check narrowest band (>= 30) before broader (>= 15)' },
        { lines: [6, 7], label: 'Fallback else catches values below 15' }
      ],
      columns: ['wait', 'wait >= 30', 'wait >= 15', 'Branch taken'],
      rows: [
        ['35', 'True', 'Skipped (not evaluated)', 'long'],
        ['21', 'False', 'True', 'medium'],
        ['14', 'False', 'False', 'else -> short']
      ],
      walkthrough: {
        id: 'walk-conditionals-branches',
        title: 'Compare first-match routing for wait = 21 vs shadowed 35',
        purpose: 'Follow which tests actually execute in a top-to-bottom if/elif/else funnel.',
        code: [
          'wait = 21',
          'if wait >= 30:',
          '    print("long")',
          'elif wait >= 15:',
          '    print("medium")',
          'else:',
          '    print("short")'
        ],
        steps: [
          {
            title: 'Bind wait = 21',
            line: 1,
            memory: [{ label: 'wait', value: '21', tag: 'updated' }],
            note: 'The funnel starts at the first condition.',
            predict: 'Does line 2 evaluate to True or False?'
          },
          {
            title: 'Top test wait >= 30 is False',
            line: 2,
            memory: [{ label: 'wait >= 30', value: 'False' }],
            note: '21 >= 30 is False, so Python skips print("long") and moves to elif.',
            predict: 'After line 4 matches, will Python check the else block?'
          },
          {
            title: 'First match at elif wait >= 15',
            line: 4,
            memory: [{ label: 'wait >= 15', value: 'True', tag: 'changed' }],
            note: '21 >= 15 is True, so Python enters this branch and ignores else.'
          },
          {
            title: 'Run matched branch and exit chain',
            line: 5,
            memory: [{ label: 'stdout', value: 'medium', tag: 'updated' }],
            note: 'Prints "medium" and leaves the if/elif/else statement.'
          }
        ]
      },
      experiment: {
        prompt: 'Swap the threshold order or replace elif with a second if to watch shadowing and double-firing.',
        inputs: [
          {
            id: 'swapped-broad-first',
            label: 'Buggy order: >= 15 before >= 30 at wait = 35',
            code: 'wait = 35\nif wait >= 15:\n    print("medium")\nelif wait >= 30:\n    print("long")\nelse:\n    print("short")',
            observed: 'medium',
            explanation: '35 satisfies >= 15 on line 2, so Python prints "medium" and never reaches elif wait >= 30.'
          },
          {
            id: 'two-independent-ifs',
            label: 'Two separate if statements instead of if/elif at wait = 35',
            code: 'wait = 35\nif wait >= 30:\n    print("long")\nif wait >= 15:\n    print("medium")',
            observed: 'long\nmedium',
            explanation: 'Separate if statements do not skip one another: wait = 35 enters both blocks and prints two labels.'
          }
        ]
      },
      reflection: {
        question: 'If you must keep wait >= 15 first for readability, how could you write its condition so wait = 35 is not swallowed?',
        answer: 'Make the range mutually exclusive, such as elif 15 <= wait < 30:, so values of 30 or more fail that test and reach the next branch.'
      }
    }),
    block('conditionals-logic', 'Combine conditions with and, or, and not', [
      'Suppose a building lets someone enter only when open_room is True AND they have either has_card OR with_host. If you omit parentheses and write open_room and has_card or with_host, an outsider walks right in when open_room is False just because with_host is True!',
      'Python combines booleans under strict precedence: not runs first, then and, then or. Without parentheses, open_room and has_card or with_host groups as (open_room and has_card) or with_host. Parentheses override precedence so the two alternative authentication checks group together inside the mandatory room-open requirement.',
      'Python also evaluates and/or left to right and short-circuits as soon as the outcome is settled: False and X skips X completely, and True or X skips X completely. This lets a left-side availability guard (such as len(items) > 0 and items[0] > 0) protect a right-side lookup that would otherwise crash on empty data.'
    ], 'open_room = True\nhas_card = False\nwith_host = True\nif open_room and (has_card or with_host):\n    print("enter")\nelse:\n    print("wait")', 'enter',
    coding('cp-cond-logic', 'conditionals-logic', 'Complete the rule. Print send if the form is signed and either verified or approved by a manager. Print hold otherwise.',
      'signed = True\nverified = False\nmanager = True\n# Add an if/else here.\n',
      [printed('send', 'Signed and approved'),
        printed('hold', 'Unsigned and approved', { signed: false, verified: true, manager: true }),
        printed('hold', 'Signed without either approval', { signed: true, verified: false, manager: false })],
      'signed = True\nverified = False\nmanager = True\nif signed and (verified or manager):\n    print("send")\nelse:\n    print("hold")',
      'Signing is mandatory, so it goes outside the parentheses. The two ways to approve are alternatives.'),
    {
      predict: 'Evaluate (has_card or with_host) first, then combine with open_room. What would happen if open_room became False?',
      subgoals: [
        { lines: [1, 3], label: 'Set room-open and credential flags' },
        { lines: [4, 7], label: 'Require open_room AND grouped alternatives' }
      ],
      columns: ['open_room', 'has_card', 'with_host', 'Grouped result', 'Without parens'],
      rows: [
        ['True', 'False', 'True', 'enter', 'enter'],
        ['False', 'False', 'True', 'wait', 'enter (bug!)'],
        ['True', 'False', 'False', 'wait', 'wait']
      ],
      experiment: {
        prompt: 'Expose the missing-parentheses security bug when open_room is False, and verify short-circuit protection.',
        inputs: [
          {
            id: 'missing-parens-trap',
            label: 'Drop parentheses when open_room = False, with_host = True',
            code: 'open_room = False\nhas_card = False\nwith_host = True\nprint("grouped:", open_room and (has_card or with_host))\nprint("no parens:", open_room and has_card or with_host)',
            observed: 'grouped: False\nno parens: True',
            explanation: 'Because and binds tighter than or, False and False or True evaluates as (False) or True = True, letting an unopen room grant entry.'
          },
          {
            id: 'short-circuit-guard',
            label: 'Short-circuit prevents IndexError on empty list',
            code: 'items = []\nif items and items[0] > 0:\n    print("positive head")\nelse:\n    print("safe fallback")',
            observed: 'safe fallback',
            explanation: 'items is falsy, so and short-circuits and never evaluates items[0]. Swapping the two sides would raise IndexError.'
          }
        ]
      },
      reflection: {
        question: 'When can you rely on short-circuiting with and to guard a second check safely?',
        answer: 'Place the existence or nonzero guard strictly on the left of and (e.g., count != 0 and total / count > 2) so Python skips the risky right side whenever the guard is False.'
      }
    })
  ], [
    choice('q-cond-meter', 'conditionals-boundary', 'A meter raises an alert strictly below 0. Which test includes a negative reading and excludes 0?',
      ['reading <= 0', 'reading == 0', 'reading < 0'], 2,
      'A strict less-than comparison excludes a reading of exactly zero.',
      { mistakes: { 0: 'The <= operator includes 0, so it would raise an extra alert.' } }),
    predict('q-cond-roster', 'conditionals-branches', 'Type the one word printed.',
      'people = 12\nif people >= 10:\n    print("group")\nelif people >= 12:\n    print("full")\nelse:\n    print("small")', 'group',
      'The >= 10 branch matches first. Python skips the later branch even though its comparison would also be true.',
      { full: 'The chain stops at the first true comparison.' }),
    choice('q-cond-backup', 'conditionals-logic', 'A backup can run if the device is plugged in and the battery is not low. Which expression describes that rule?',
      ['plugged_in and not low', 'plugged_in or not low', 'not plugged_in and low'], 0,
      'Plugged in is mandatory, and not low reverses the battery warning.'),
    coding('q-cond-rehearsal', 'conditionals-branches', 'Use seats to print one room label. Print full at 20 seats or more, busy at 10 through 19, and quiet below 10.',
      'seats = 20\n# Write the room label logic.\n',
      [printed('full', 'Lower edge of full'), printed('busy', 'Lower edge of busy', { seats: 10 }),
        printed('quiet', 'Below busy', { seats: 9 }), printed('full', 'Above full', { seats: 28 })],
      'seats = 20\nif seats >= 20:\n    print("full")\nelif seats >= 10:\n    print("busy")\nelse:\n    print("quiet")',
      'Check full before the broader busy comparison. The else handles everything below 10.'),
    choice('q-cond-open', 'conditionals-logic', 'A kiosk opens when a worker is present and either the weekday flag or an event flag is true. What must always be true when it opens?',
      ['Both flags.', 'The worker is present.', 'The weekday flag.'], 1,
      'Worker presence is required in every allowed case. Either flag can satisfy the other part.')
  ]),
  chapter('loops', 'loops-boxes', [
    block('loops-range', 'Trace the values visited by range', [
      'A shipping script tries range(2, 8, 2) expecting shelves 2, 4, 6, and 8—yet shelf 8 is never printed! Why does Python stop just before the second argument?',
      'Think of range(start, stop, step) as a half-open number track [start, stop) with a cursor. Python places the cursor at start, tests whether it is still strictly before stop (or strictly above stop for a negative step), binds the loop variable to that number, runs the indented body, and advances the cursor by step.',
      'Excluding stop is deliberate: range(0, n) visits exactly n integers (0 through n - 1), and range(a, b) with range(b, c) tile seamlessly without duplicating b. Default start is 0 and default step is 1. If start already sits at or beyond stop for a positive step (such as range(5, 2)), Python visits zero values and skips the loop body completely.'
    ], 'for shelf in range(2, 8, 2):\n    print(shelf)', '2\n4\n6',
    predict('cp-loop-stop', 'loops-range', 'Type the final number printed. Start by tracing the values that n takes.',
      'last = 0\nfor n in range(3, 12, 3):\n    last = n\nprint(last)', 9,
      'The loop visits 3, 6, and 9. The stop value 12 is excluded, and print runs once after the loop.',
      { 12: 'The range never visits its stop value.' }),
    {
      predict: 'List every value shelf takes before reaching 8. How many lines will appear?',
      subgoals: [
        { lines: [1, 1], label: 'Generate values starting at 2, stepping +2, stopping before 8' },
        { lines: [2, 2], label: 'Print each visited shelf number' }
      ],
      columns: ['Pass', 'shelf value', 'shelf < 8?', 'Action'],
      rows: [
        ['1', '2', 'True', 'Print 2; next = 4'],
        ['2', '4', 'True', 'Print 4; next = 6'],
        ['3', '6', 'True', 'Print 6; next = 8'],
        ['Stop', '8', 'False (excluded)', 'Exit loop']
      ],
      experiment: {
        prompt: 'Test including 8 via stop = 9, counting downward with a negative step, and empty bounds.',
        inputs: [
          {
            id: 'include-8-vs-empty',
            label: 'Change stop to 9 vs empty range(5, 2)',
            code: 'print("stop=9:", list(range(2, 9, 2)))\nprint("empty:", list(range(5, 2)))',
            observed: 'stop=9: [2, 4, 6, 8]\nempty: []',
            explanation: 'Because 8 < 9, stop = 9 visits 8; when start >= stop with positive step, range yields no items at all.'
          },
          {
            id: 'negative-step-track',
            label: 'Count downward with range(7, 1, -2)',
            code: 'print(list(range(7, 1, -2)))',
            observed: '[7, 5, 3]',
            explanation: 'With a negative step, Python stays strictly above stop (1): 7, 5, 3 are kept and 1 is excluded.'
          }
        ]
      },
      reflection: {
        question: 'If you want range(start, stop, 2) to include 8, why does stop = 9 work just as well as stop = 10?',
        answer: 'After visiting 8 the cursor steps to 10; both stop = 9 and stop = 10 are strictly above 8 and no higher than 10, so both include 8 and stop before 10.'
      }
    }),
    block('loops-total', 'Trace a running total across loop iterations', [
      'Suppose you want to sum three crate charges (3, 6, and 9), so you write total = 0 inside the loop just before total += 3 * crate. On a single-crate test, the answer is 3 (perfect!); on three crates, it silently prints 9 instead of 18. Worse, on zero crates, the program crashes with NameError!',
      'Model an accumulator as a three-stage state machine: (1) initialize total once *before* the loop with the neutral identity (0 for a sum, 1 for a product); (2) on each pass, read the previous total, add the current contribution, and rebind total; (3) inspect total only after the loop completes.',
      'Initializing before the loop solves both failures at once: earlier passes survive into later passes, and an empty range (zero iterations) cleanly preserves the neutral starting value 0 without raising NameError. Notice how print(total) sits unindented after the loop so only the final total prints once.'
    ], 'total = 0\nfor crate in range(1, 4):\n    total += 3 * crate\nprint(total)', '18',
    explain('cp-loop-total', 'loops-total', 'Why is total = 0 outside the loop? Explain what the final printed value would be if you moved it just above total += 3 * crate inside the loop.',
      'Initialization outside the loop preserves earlier additions. Inside the loop it would reset every time, leaving only the last contribution, 9.'),
    {
      predict: 'Predict the total after each visit. Which earlier contribution must survive when crate reaches 3?',
      subgoals: [
        { lines: [1, 1], label: 'Initialize accumulator total = 0 once before loop' },
        { lines: [2, 3], label: 'Update total on each crate (3, then 6, then 9)' },
        { lines: [4, 4], label: 'Print completed sum after loop exits' }
      ],
      columns: ['Crate', 'Total before', 'Contribution', 'Total after'],
      rows: [['1', '0', '3', '3'], ['2', '3', '6', '9'], ['3', '9', '9', '18']],
      experiment: {
        prompt: 'Break the accumulator by moving total = 0 inside the loop, and test an empty range.',
        inputs: [
          {
            id: 'reset-inside-loop',
            label: 'Move total = 0 inside the loop (loses prior sum & fails empty)',
            code: 'for crate in range(1, 4):\n    total = 0\n    total += 3 * crate\nprint("3 crates:", total)\ntry:\n    for crate in range(1, 1):\n        empty_total = 0\n    print(empty_total)\nexcept Exception as err:\n    print("0 crates:", repr(err))',
            observed: '3 crates: 9\n0 crates: NameError("name \'empty_total\' is not defined")',
            explanation: 'Resetting inside the loop erases earlier passes (leaving 9) and never binds the accumulator at all on an empty range.'
          },
          {
            id: 'empty-range-survives',
            label: 'Pre-initialized total = 0 with empty range(1, 1)',
            code: 'total = 0\nfor crate in range(1, 1):\n    total += 3 * crate\nprint(total)',
            observed: '0',
            explanation: 'With total = 0 before the loop, zero iterations leave the neutral starting value 0 intact.'
          }
        ]
      },
      reflection: {
        question: 'If a loop computes a running product instead of a sum, what neutral starting value belongs before the loop and why?',
        answer: 'Start at 1, because multiplying by 1 leaves the first factor unchanged and returns 1 for an empty product; starting at 0 would pin every product to 0.'
      }
    }),
    block('loops-filter', 'Update a count or total only on qualifying iterations', [
      'Suppose a sensor log asks "how many even numbers fall between 1 and 6?" A common mix-up adds n (giving 2 + 4 + 6 = 12) instead of adding 1 (giving 3), or counts every visited step instead of gating the update inside an if.',
      'Separate two distinct responsibilities in a filtering loop: the for header controls *which values are visited*, while the nested if inside the body controls *which visits update state*. The remainder operator % returns what stays left over after floor division, so n % 2 == 0 tests exact divisibility by 2.',
      'Keep count += 1 strictly for "how many matched" and total += n for "how much matched values sum to". Also check negative and zero edge cases: 0 % 2 == 0 is True (zero is even), and if no visited values qualify—or the range is empty—the pre-initialized counter cleanly stays 0.'
    ], 'count = 0\nfor n in range(1, 7):\n    if n % 2 == 0:\n        count += 1\nprint(count)', '3',
    coding('cp-loop-filter', 'loops-filter', 'Finish this loop so it counts even numbers from start through, but excluding, stop. Print just the count.',
      'start = 1\nstop = 8\ncount = 0\nfor n in range(start, stop):\n    # Count the matching values.\n    pass\nprint(count)',
      [printed(3, 'Mixed even and odd values'), printed(0, 'Empty range', { start: 8, stop: 4 }),
        printed(1, 'First value qualifies', { start: 2, stop: 3 })],
      'start = 1\nstop = 8\ncount = 0\nfor n in range(start, stop):\n    if n % 2 == 0:\n        count += 1\nprint(count)',
      'Test each current number for a zero remainder. Only a match should increase count.'),
    {
      predict: 'Trace n from 1 to 6: which three values satisfy n % 2 == 0, and what is count at the end?',
      subgoals: [
        { lines: [1, 1], label: 'Initialize count = 0 before loop' },
        { lines: [2, 4], label: 'Visit 1..6 and increment count only when n % 2 == 0' },
        { lines: [5, 5], label: 'Print total matching count' }
      ],
      columns: ['n', 'n % 2 == 0', 'count after'],
      rows: [['1', 'False', '0'], ['2', 'True', '1'], ['3', 'False', '1'], ['4', 'True', '2'], ['5', 'False', '2'], ['6', 'True', '3']],
      experiment: {
        prompt: 'Contrast counting matches (count += 1) with summing matches (total += n), and check zero/negative integers.',
        inputs: [
          {
            id: 'count-vs-sum',
            label: 'Compare count += 1 vs total += n on range(1, 7)',
            code: 'count = 0\ntotal = 0\nfor n in range(1, 7):\n    if n % 2 == 0:\n        count += 1\n        total += n\nprint("count:", count, "sum:", total)',
            observed: 'count: 3 sum: 12',
            explanation: 'The three even matches (2, 4, 6) increment count by 1 each (3) but add their values into total (12).'
          },
          {
            id: 'zero-and-negatives',
            label: 'Filter range(-2, 3) with n % 2 == 0',
            code: 'evens = []\nfor n in range(-2, 3):\n    if n % 2 == 0:\n        evens.append(n)\nprint(evens, len(evens))',
            observed: '[-2, 0, 2] 3',
            explanation: 'Zero and negative even integers both satisfy n % 2 == 0 in Python.'
          }
        ]
      },
      reflection: {
        question: 'In a loop that counts items passing two rules (divisible by 4 and not divisible by 6), how can you verify that 12 and 24 are handled properly?',
        answer: 'Trace 4, 12, and 24 explicitly: 4 passes both tests, whereas 12 and 24 pass % 4 == 0 yet fail % 6 != 0, confirming both conditions interact cleanly.'
      }
    })
  ], [
    predict('q-loops-cursor', 'loops-range', 'Predict the final number.',
      'where = 0\nfor step in range(7, 1, -2):\n    where = step\nprint(where)', 3,
      'The loop visits 7, 5, and 3. It stops before 1.'),
    predict('q-loops-deductions', 'loops-total', 'Predict the final number.',
      'left = 15\nfor fee in range(2, 5):\n    left -= fee\nprint(left)', 6,
      'Subtract 2, then 3, then 4 from the running value. The loop does not visit 5.'),
    choice('q-loops-empty', 'loops-total', 'A program prints total after a loop. The loop may have zero iterations. Where should total receive its starting value?',
      ['In the first iteration.', 'Once before the loop.', 'Once after the loop, just before printing.'], 1,
      'Initializing before the loop gives the empty case a value and preserves the additions when the loop does run.'),
    coding('q-loops-inspection', 'loops-filter', 'In the range from first to just before end, add the labels divisible by 3. Print their sum, or 0 if none qualify.',
      'first = 2\nend = 10\n# Write your loop.\n',
      [printed(18, 'Three qualifying labels'), printed(0, 'No visits', { first: 4, end: 4 }),
        printed(3, 'One qualifying label', { first: 3, end: 4 }), printed(0, 'Exclusive upper bound', { first: 4, end: 6 })],
      'first = 2\nend = 10\ntotal = 0\nfor label in range(first, end):\n    if label % 3 == 0:\n        total += label\nprint(total)',
      'Start with a zero total and add the label itself when its remainder is zero. Counting matches would answer a different question.'),
    choice('q-loops-interval', 'loops-range', 'Which range visits exactly 1, 4, and 7?',
      ['range(1, 7, 3)', 'range(1, 9, 3)', 'range(0, 9, 3)'], 1,
      'Start at 1, step by 3, and choose a stop beyond 7 but no higher than the next value, 10.')
  ]),
  chapter('functions', 'functions-boxes', [
    block('functions-inputs', 'Trace how arguments bind to parameters', [
      'Imagine calling diff(old, new) when the caller holds variables named new = 8 and old = 3 and writes diff(new, old). A frequent wrong assumption is that Python matches parameter names to caller variable names—printing 5 when it actually prints -5!',
      'In Python’s call-stack model, each function call opens a brand-new local call frame isolated from the caller. Arguments are evaluated first in the caller’s frame, then paired positionally left to right with the parameter names listed in def. Parameter names live only inside that call frame and disappear once the function exits.',
      'Calling the same function twice creates two separate, fresh frames: nothing stored in parameters during the first call survives into the second. Keep argument order aligned with parameter order, and verify subtraction or division helpers with asymmetric inputs so swapped positions cannot hide.'
    ], 'def count_items(packs, per_pack):\n    return packs * per_pack\n\nprint(count_items(3, 4))', '12',
    predict('cp-fn-bind', 'functions-inputs', 'Type the one number printed.',
      'def remaining(start, used):\n    return start - used\n\nprint(remaining(11, 3))', 8,
      'The first argument, 11, binds to start. The second, 3, binds to used. Subtraction keeps that order.'),
    {
      predict: 'Match each argument in count_items(3, 4) to its parameter left to right. Which parameter holds 3 and which holds 4?',
      subgoals: [
        { lines: [1, 2], label: 'Define count_items with positional parameters (packs, per_pack)' },
        { lines: [4, 4], label: 'Call count_items(3, 4), bind frame parameters, and print 12' }
      ],
      columns: ['Step', 'Active frame', 'packs', 'per_pack', 'Result'],
      rows: [
        ['Define function', '<module>', '—', '—', 'Function object bound to count_items'],
        ['Call count_items(3, 4)', 'count_items', '3', '4', 'Computes 3 * 4 = 12'],
        ['Return to print', '<module>', '— (frame popped)', '—', '12 printed']
      ],
      experiment: {
        prompt: 'Verify positional binding when caller names are swapped, and confirm separate calls keep separate frames.',
        inputs: [
          {
            id: 'swapped-caller-names',
            label: 'Pass caller variables (new, old) to diff(old, new)',
            code: 'def diff(old, new):\n    return new - old\n\nold = 3\nnew = 8\nprint(diff(new, old))',
            observed: '-5',
            explanation: 'Positional binding pairs the first value (8) with old and the second (3) with new, so new - old evaluates 3 - 8 = -5.'
          },
          {
            id: 'independent-call-frames',
            label: 'Compare two back-to-back calls to count_items',
            code: 'def count_items(packs, per_pack):\n    return packs * per_pack\n\nprint(count_items(3, 4), count_items(4, 3), count_items(0, 5))',
            observed: '12 12 0',
            explanation: 'Each call creates an independent frame; 0 packs cleanly yields 0 without leaking values from earlier calls.'
          }
        ]
      },
      reflection: {
        question: 'Why did count_items(4, 3) still give 12 even though packs and per_pack swapped roles, whereas diff(8, 3) changed sign?',
        answer: 'Multiplication is commutative (3 * 4 == 4 * 3), hiding swapped arguments, while subtraction is not commutative so asymmetric inputs expose positional mistakes immediately.'
      }
    }),
    block('functions-return', 'Distinguish a returned value from printed output', [
      'A classic beginner trap replaces return amount + 2 with print(amount + 2). Running subtotal = add_fee(7) displays 9 right on screen, looking completely right—until the next line runs add_fee(subtotal) and crashes with TypeError!',
      'In Python’s notional machine, return and print target two completely different destinations. print(...) writes text outward to the stdout whiteboard and evaluates to None. return expr ends the active call frame immediately and hands expr back across the call arrow to the caller expression so it can be stored, added, or passed onward.',
      'Any function that reaches the end of its body without executing return automatically hands back None to its caller. Always check what the caller receives—especially when a valid return value can be 0 or False, which are real values rather than None.'
    ], 'def add_fee(amount):\n    return amount + 2\n\nsubtotal = add_fee(7)\nprint(add_fee(subtotal))', '11',
    explain('cp-fn-return', 'functions-return', 'Explain why replacing return with print would break the second call even though numbers would appear on screen.',
      'Printing displays 9 during the first call but returns None to subtotal. The next call would attempt to add 2 to None. Return gives the caller the actual value.'),
    {
      predict: 'Predict what gets stored in subtotal before you predict the number printed.',
      subgoals: [
        { lines: [1, 2], label: 'Define helper returning amount + 2 to caller' },
        { lines: [4, 4], label: 'Capture returned 9 into subtotal' },
        { lines: [5, 5], label: 'Pass subtotal (9) into outer call and print 11' }
      ],
      columns: ['Step', 'Argument', 'What the caller receives'],
      rows: [['Call add_fee(7)', '7', '9, then stored in subtotal'], ['Call add_fee(subtotal)', '9', '11, then printed']],
      walkthrough: {
        id: 'walk-functions-return',
        title: 'Separate call-frame return handoff from stdout',
        purpose: 'Follow how the inner call hands 9 back to the caller frame before the outer call opens.',
        code: [
          'def add_fee(amount):',
          '    return amount + 2',
          '',
          'subtotal = add_fee(7)',
          'print(add_fee(subtotal))'
        ],
        steps: [
          {
            title: 'Enter inner call add_fee(7)',
            line: 2,
            memory: [{ label: 'callee frame', value: 'add_fee(amount=7)', tag: 'updated' }, { label: 'stdout', value: '(empty)' }],
            note: 'A call frame opens with amount bound to 7; nothing has been printed yet.',
            predict: 'Where does 7 + 2 go when return runs?'
          },
          {
            title: 'Return 9 to caller and bind subtotal',
            line: 4,
            memory: [{ label: 'subtotal', value: '9', tag: 'updated' }, { label: 'stdout', value: '(empty)' }],
            note: 'The callee frame pops and hands 9 back across the return arrow into subtotal.',
            predict: 'What value does the second call receive as amount?'
          },
          {
            title: 'Enter second call add_fee(9)',
            line: 2,
            memory: [{ label: 'subtotal', value: '9' }, { label: 'callee frame', value: 'add_fee(amount=9)', tag: 'updated' }],
            note: 'A fresh frame binds amount to 9 and evaluates 9 + 2 = 11.'
          },
          {
            title: 'Return 11 to print and write stdout',
            line: 5,
            memory: [{ label: 'returned', value: '11' }, { label: 'stdout', value: '11', tag: 'changed' }],
            note: 'The outer call returns 11 to print(...), which writes 11 to stdout.'
          }
        ]
      },
      experiment: {
        prompt: 'Compare return vs print inside add_fee, and verify that returning 0 is usable arithmetic.',
        inputs: [
          {
            id: 'print-instead-of-return',
            label: 'Replace return with print (returns None -> TypeError)',
            code: 'def broken_fee(amount):\n    print("whiteboard:", amount + 2)\n\nsubtotal = broken_fee(7)\nprint("subtotal received:", subtotal)\ntry:\n    print(broken_fee(subtotal))\nexcept TypeError as err:\n    print("TypeError:", err)',
            observed: 'whiteboard: 9\nsubtotal received: None\nTypeError: unsupported operand type(s) for +: \'NoneType\' and \'int\'',
            explanation: 'print displays 9 on the whiteboard yet hands None back to subtotal, causing None + 2 to fail with TypeError.'
          },
          {
            id: 'zero-is-a-real-return',
            label: 'Returning 0 vs None in caller arithmetic',
            code: 'def fee(amount):\n    return amount - 7\n\nsub = fee(7)\nprint("sub:", sub, "next:", fee(sub))',
            observed: 'sub: 0 next: -7',
            explanation: 'Zero is a genuine integer value that callers can compute with, unlike None.'
          }
        ]
      },
      reflection: {
        question: 'If a helper prints the right answer on screen yet returns None, why does that break automated tests and caller composition?',
        answer: 'Callers and unit assertions inspect the expression value returned by the call, not text on stdout; without return, the call evaluates to None.'
      }
    }),
    block('functions-guard', 'Return the right value on normal and edge-case paths', [
      'Suppose billable(minutes) should clamp negative readings to 0, yet the author omits the final return minutes—or places return minutes before the if check. Negative inputs look fine in one version and normal inputs silently return None in the other!',
      'In Python’s execution model, a return statement exits the active call frame immediately and skips every remaining line below it. That makes guard clauses clean and flat: handle exceptional or boundary cases at the top with early returns, and leave the normal calculation directly beneath.',
      'Because any path falling off the end returns None, verify every route through the body: negative input (< 0), exact boundary (0), and ordinary positive input (> 0). Every path must explicitly reach a return delivering the promised type.'
    ], 'def billable(minutes):\n    if minutes < 0:\n        return 0\n    return minutes\n\nprint(billable(-2))', '0',
    coding('cp-fn-guard', 'functions-guard', 'Finish remaining(total, used). Return the difference, with a minimum of zero if used is greater than total.',
      'def remaining(total, used):\n    # Return the remaining amount.\n    pass',
      [called('remaining', [8, 3], 5, 'Positive remainder'), called('remaining', [8, 8], 0, 'Exactly used up'),
        called('remaining', [5, 8], 0, 'Used more than available')],
      'def remaining(total, used):\n    if used > total:\n        return 0\n    return total - used',
      'Return zero for an overuse case, then return the difference for every remaining case.'),
    {
      predict: 'Trace billable(-2), billable(0), and billable(5). On which calls does line 4 execute?',
      subgoals: [
        { lines: [1, 3], label: 'Guard negative inputs with early return 0' },
        { lines: [4, 4], label: 'Normal return for 0 and positive minutes' },
        { lines: [6, 6], label: 'Call with -2 and print clamped result' }
      ],
      columns: ['Call', 'minutes < 0?', 'Line reached', 'Returned'],
      rows: [
        ['billable(-2)', 'True', 'Line 3 (early return)', '0'],
        ['billable(0)', 'False', 'Line 4 (normal return)', '0'],
        ['billable(5)', 'False', 'Line 4 (normal return)', '5']
      ],
      experiment: {
        prompt: 'Test what breaks when the normal return is missing or placed above the guard.',
        inputs: [
          {
            id: 'missing-normal-return',
            label: 'Omit line 4 return (ordinary input falls through to None)',
            code: 'def buggy_billable(minutes):\n    if minutes < 0:\n        return 0\n\nprint(-2, "->", buggy_billable(-2))\nprint(5, "->", buggy_billable(5))',
            observed: '-2 -> 0\n5 -> None',
            explanation: 'Testing only -2 passes, hiding the missing fallback return that hands None back for positive inputs.'
          },
          {
            id: 'guard-after-return',
            label: 'Put normal return before guard (guard becomes dead code)',
            code: 'def early_exit(minutes):\n    return minutes\n    if minutes < 0:\n        return 0\n\nprint(-2, "->", early_exit(-2), "0 ->", early_exit(0), "5 ->", early_exit(5))',
            observed: '-2 -> -2 0 -> 0 5 -> 5',
            explanation: 'Because return exits the frame at once, any guard written underneath never executes.'
          }
        ]
      },
      reflection: {
        question: 'Why does testing -2, 0, and 5 cover every control path of billable(minutes)?',
        answer: 'Negative (-2) triggers the early guard, zero (0) checks the exact cutoff where the guard turns False, and positive (5) confirms normal values pass through unchanged.'
      }
    })
  ], [
    predict('q-fn-difference', 'functions-inputs', 'Predict the number printed.',
      'def change(old, new):\n    return new - old\n\nold = 3\nnew = 8\nprint(change(new, old))', -5,
      'The call sends 8 first and 3 second, even though the caller names them new and old. The function subtracts 8 from 3.'),
    choice('q-fn-store', 'functions-return', 'A caller needs to add two results from fee(8). The current function only prints its calculation. Which change lets the caller add the results?',
      ['Change the text printed by the function.', 'Return the computed number from each call.', 'Print the number twice.'], 1,
      'An expression in the caller uses the value returned by the call. Printed text goes to the output area.'),
    predict('q-fn-early', 'functions-guard', 'Predict the one number printed.',
      'def adjust(n):\n    if n < 3:\n        return 10\n    return n + 1\n\nprint(adjust(2))', 10,
      'The first return ends this call, so n + 1 in the final line is bypassed.'),
    coding('q-fn-pass', 'functions-guard', 'Write reading_credit(pages, cap). Return pages when it is within the cap and the cap when pages exceeds it.',
      'def reading_credit(pages, cap):\n    pass',
      [called('reading_credit', [5, 9], 5, 'Below cap'), called('reading_credit', [9, 9], 9, 'At cap'),
        called('reading_credit', [15, 9], 9, 'Above cap'), called('reading_credit', [8, 0], 0, 'Zero cap')],
      'def reading_credit(pages, cap):\n    if pages > cap:\n        return cap\n    return pages',
      'The return value must be the smaller of the two arguments, including when they are equal.'),
    predict('q-fn-compose', 'functions-return', 'Predict the number printed by the two calls.',
      'def twice(n):\n    return n * 2\n\nprint(twice(twice(3) + 1))', 14,
      'The inner call returns 6. Add 1 before passing 7 to the outer call, which returns 14.')
  ]),
  chapter('lists', 'lists-lengths', [
    block('lists-index', 'Read and update list items by position', [
      'A list of 3 items has len(ports) == 3, yet reading ports[3] crashes with IndexError! Why is the list’s own length always one slot past its last valid nonnegative position?',
      'In Python’s memory model, a list box stores an ordered sequence of item slots numbered by offset from the front: 0, 1, ..., len(ports) - 1. Python also maps negative offsets from the back: -1 is always the last slot and -len(ports) is the first slot.',
      'Subscript assignment ports[1] = 9 replaces the reference in slot 1 without changing list length, whereas ports.append(2) adds a new slot at the end and increments length by 1. On a singleton list [x], both ports[0] and ports[-1] point to that same single slot; on an empty list [], no index is valid.'
    ], 'ports = [8, 5, 3]\nports[1] = 9\nports.append(2)\nprint(ports)', '[8, 9, 3, 2]',
    predict('cp-lists-index', 'lists-index', 'Type the number printed.',
      'readings = [6, 4, 9]\nreadings[-1] = readings[0]\nprint(readings[1] + readings[-1])', 10,
      'The assignment stores the first item, 6, in the last position. Position 1 still holds 4.'),
    {
      predict: 'Track each slot index and length as line 2 replaces slot 1 and line 3 appends 2. What list prints at line 4?',
      subgoals: [
        { lines: [1, 1], label: 'Allocate 3-slot list at indexes 0, 1, 2' },
        { lines: [2, 3], label: 'Overwrite slot 1 in place, then append 2 at new slot 3' },
        { lines: [4, 4], label: 'Print mutated 4-item list' }
      ],
      columns: ['Line', 'Slots [0..]', 'Length', 'Valid negative indexes'],
      rows: [
        ['ports = [8, 5, 3]', '[8, 5, 3]', '3', '-3, -2, -1'],
        ['ports[1] = 9', '[8, 9, 3]', '3', '-3, -2, -1'],
        ['ports.append(2)', '[8, 9, 3, 2]', '4', '-4, -3, -2, -1']
      ],
      experiment: {
        prompt: 'Contrast valid last-item indexing against len(ports), and inspect a 1-item list where index 0 equals -1.',
        inputs: [
          {
            id: 'len-index-error',
            label: 'Index at len(ports) vs -1 (caught IndexError)',
            code: 'ports = [8, 5, 3]\nprint("last:", ports[-1], "len-1:", ports[len(ports) - 1])\ntry:\n    print(ports[len(ports)])\nexcept IndexError as err:\n    print("IndexError:", err)',
            observed: 'last: 3 len-1: 3\nIndexError: list index out of range',
            explanation: 'Valid nonnegative indexes stop at len(ports) - 1 (2); indexing at len(ports) (3) steps past the end.'
          },
          {
            id: 'singleton-endpoints',
            label: 'Read [0] and [-1] on a 1-item list [42]',
            code: 'solo = [42]\nprint(solo[0], solo[-1], [solo[0], solo[-1]])',
            observed: '42 42 [42, 42]',
            explanation: 'When length is 1, both index 0 and index -1 refer to the same lone slot.'
          }
        ]
      },
      reflection: {
        question: 'Why does ports[1] = 9 keep len(ports) unchanged whereas ports.append(2) increases it?',
        answer: 'Subscript assignment updates an existing slot in place, while append adds a fresh slot at the end of the list.'
      }
    }),
    block('lists-shared-state', 'Trace a shared list through mutation, copying, and rebinding', [
      'When you run view = schedule and later change view[0] = 6, schedule changes too—even though view = [2] leaves schedule untouched! And repeating [[0, 0]] * 2 links both rows so changing one row edits the other. How can one assignment link lists while another separates them?',
      'In Python’s heap model, names in the frame store arrows to list boxes in the heap. Assigning view = schedule copies only the arrow, creating an alias to the same list box. Mutating through view[0] = 6 or append edits that shared box for every alias, whereas rebinding view = [2] builds a brand-new box and moves only view’s arrow.',
      'Calling schedule.copy() allocates a separate outer list box whose slots initially hold references to the same inner items. For numbers or strings that is independent, but for nested lists (or [[0, 0]] * 2) inner lists stay shared; use a comprehension such as [[0, 0] for _ in range(2)] to build independent rows.'
    ], 'schedule = [4, 8]\nview = schedule\ndraft = schedule.copy()\nview[0] = 6\nview = [2]\nprint(schedule, view)\nprint(draft)', '[6, 8] [2]\n[4, 8]',
    predict('cp-lists-shared-state', 'lists-shared-state', 'Type the three numbers printed, separated by spaces.',
      'labels = [3, 5]\nsaved = labels\nsaved.append(7)\nbefore = len(labels)\nlabels = [9]\nprint(before, len(labels), len(saved))', '3 1 3',
      'Appending adds a third item to the shared list. The last assignment moves labels to a new list. saved still names the list with three items.',
      { '2 1 3': 'Which object did append edit before any name was rebound?',
        '3 1 1': 'Which name is on the left of the final assignment? Follow saved back to the list it still names.',
        '3 3 3': 'The last assignment creates a one-item list. Which name now refers to it?' }),
    {
      predict: 'Which names see the edit to the first position? Which list does view refer to after the final assignment?',
      subgoals: [
        { lines: [1, 3], label: 'Bind schedule, alias view to same list, and shallow-copy into draft' },
        { lines: [4, 4], label: 'Mutate slot 0 via view (affects schedule, not draft)' },
        { lines: [5, 7], label: 'Rebind view to new list [2] and print all three names' }
      ],
      columns: ['After this line', 'schedule', 'view', 'draft'],
      rows: [
        ['draft = schedule.copy()', 'List A [4, 8]', 'List A [4, 8]', 'List B [4, 8]'],
        ['view[0] = 6', 'List A [6, 8]', 'List A [6, 8]', 'List B [4, 8]'],
        ['view = [2]', 'List A [6, 8]', 'List C [2]', 'List B [4, 8]']
      ],
      walkthrough: {
        id: 'walk-lists-shared-state',
        title: 'Separate mutation from rebinding across heap list boxes',
        purpose: 'Track which heap list box each frame name points to after alias, copy, mutation, and rebinding.',
        code: [
          'schedule = [4, 8]',
          'view = schedule',
          'draft = schedule.copy()',
          'view[0] = 6',
          'view = [2]',
          'print(schedule, view)',
          'print(draft)'
        ],
        steps: [
          {
            title: 'Create List A and alias view',
            line: 2,
            memory: [{ label: 'schedule', value: '-> List A [4, 8]' }, { label: 'view', value: '-> List A [4, 8]', tag: 'updated' }],
            note: 'view = schedule points view at the exact same heap object (List A).',
            predict: 'Does schedule.copy() share List A or allocate List B?'
          },
          {
            title: 'Shallow-copy outer slots into List B',
            line: 3,
            memory: [{ label: 'schedule, view', value: '-> List A [4, 8]' }, { label: 'draft', value: '-> List B [4, 8]', tag: 'updated' }],
            note: 'copy() allocates a fresh outer box (List B) with [4, 8].',
            predict: 'When view[0] = 6 executes next, which boxes change?'
          },
          {
            title: 'Mutate shared List A via view[0] = 6',
            line: 4,
            memory: [{ label: 'List A (schedule, view)', value: '[6, 8]', tag: 'changed' }, { label: 'List B (draft)', value: '[4, 8]' }],
            note: 'Both schedule and view still point at List A, so both see [6, 8]; draft stays [4, 8].',
            predict: 'When view = [2] runs next, will schedule change to [2]?'
          },
          {
            title: 'Rebind only view to new List C [2]',
            line: 5,
            memory: [{ label: 'schedule', value: '-> List A [6, 8]' }, { label: 'view', value: '-> List C [2]', tag: 'updated' }, { label: 'draft', value: '-> List B [4, 8]' }],
            note: 'Rebinding moves view’s arrow to List C; schedule remains on List A ([6, 8]).'
          },
          {
            title: 'Print all three lists',
            line: 7,
            memory: [{ label: 'line 6 stdout', value: '[6, 8] [2]' }, { label: 'line 7 stdout', value: '[4, 8]', tag: 'changed' }],
            note: 'schedule is [6, 8], view is [2], and draft remained isolated at [4, 8].'
          }
        ]
      },
      experiment: {
        prompt: 'Expose the [[0, 0]] * 2 nested-alias trap and confirm that shallow .copy() shares inner mutable lists.',
        inputs: [
          {
            id: 'multiplied-rows-trap',
            label: 'Compare [[0, 0]] * 2 vs [[0, 0] for _ in range(2)]',
            code: 'shared = [[0, 0]] * 2\nshared[0][0] = 9\nisolated = [[0, 0] for _ in range(2)]\nisolated[0][0] = 9\nprint("shared:", shared)\nprint("isolated:", isolated)',
            observed: 'shared: [[9, 0], [9, 0]]\nisolated: [[9, 0], [0, 0]]',
            explanation: 'Multiplying a nested list repeats references to one inner list; a comprehension evaluates [0, 0] freshly per row.'
          },
          {
            id: 'shallow-copy-inner-mutation',
            label: 'Shallow copy isolates outer append yet shares inner list',
            code: 'outer = [[1, 2]]\ndup = outer.copy()\ndup.append([99])\ndup[0].append(3)\nprint("outer:", outer)\nprint("dup:", dup)',
            observed: 'outer: [[1, 2, 3]]\ndup: [[1, 2, 3], [99]]',
            explanation: 'copy() builds a separate outer list (so append([99]) stays in dup), yet slot 0 of both lists still points to the same [1, 2] inner object.'
          }
        ]
      },
      reflection: {
        question: 'When is list.copy() enough to isolate two variables, and when can edits still leak between them?',
        answer: 'copy() isolates top-level appends, replacements, and slices of immutable items (ints, strings), but inner mutable objects (like nested lists) remain shared unless copied separately.'
      }
    }),
    block('lists-build', 'Build a result list in original order using a loop', [
      'Suppose you try to filter out even numbers by calling counts.remove(count) directly inside for count in counts:. On [2, 4, 5], removing 2 shifts 4 backward into index 0—and the loop steps right to index 1 (5), skipping 4 completely! Worse, it destroys the caller’s original list.',
      'Instead of mutating the input while iterating over it, build a fresh accumulator list. Initialize kept = [] once before the loop so earlier matches survive across passes, then append each qualifying item in visit order.',
      'Building a fresh list solves three bugs cleanly: input iteration never skips shifted elements, the caller’s list stays uncorrupted, and both visit order and duplicate matches (such as both 5s in [5, 2, 5, 3]) are preserved. When the input is empty or nothing qualifies, the loop adds nothing and returns [].'
    ], 'def keep_odd(counts):\n    kept = []\n    for count in counts:\n        if count % 2 != 0:\n            kept.append(count)\n    return kept\n\nprint(keep_odd([5, 2, 5, 3]))', '[5, 5, 3]',
    explain('cp-lists-keep', 'lists-build', 'Explain why kept = [] belongs before the loop. What would happen to earlier matches if the list were rebuilt on every visit?',
      'The result is meant to collect all matches. Creating a new empty list inside the loop discards earlier matches each time. Appending to one list retains duplicates and order.'),
    {
      predict: 'Write down kept after each visit, including the rejected value and the repeated 5.',
      subgoals: [
        { lines: [2, 2], label: 'Allocate fresh result list kept = [] once before loop' },
        { lines: [3, 5], label: 'Test each visited count and append odd values in order' },
        { lines: [6, 8], label: 'Return accumulated list and print [5, 5, 3]' }
      ],
      columns: ['Visit', 'Decision', 'kept after the visit'],
      rows: [['First 5', 'Append', '[5]'], ['2', 'Skip', '[5]'], ['Second 5', 'Append again', '[5, 5]'], ['3', 'Append', '[5, 5, 3]']],
      experiment: {
        prompt: 'Contrast building a fresh list against mutating the iterated list or resetting kept inside the loop.',
        inputs: [
          {
            id: 'mutate-while-iterating-bug',
            label: 'Mutating with remove() during iteration skips adjacent item 4',
            code: 'nums = [2, 4, 5]\nfor n in nums:\n    if n % 2 == 0:\n        nums.remove(n)\nprint("after remove:", nums)',
            observed: 'after remove: [4, 5]',
            explanation: 'Removing 2 shifts 4 into slot 0 while the loop iterator advances to slot 1 (5), skipping 4.'
          },
          {
            id: 'reset-kept-inside-loop',
            label: 'Resetting kept = [] inside the loop drops earlier matches',
            code: 'def broken(counts):\n    for count in counts:\n        kept = []\n        if count % 2 != 0:\n            kept.append(count)\n    return kept\n\nprint(broken([5, 2, 5, 3]))',
            observed: '[3]',
            explanation: 'Rebinding kept = [] on every pass discards both earlier 5s and fails with UnboundLocalError if counts is [].'
          }
        ]
      },
      reflection: {
        question: 'Why does building a fresh result list with append preserve duplicates automatically, whereas inserting into a set or dict keys would not?',
        answer: 'Each qualifying visit appends a distinct slot to the list without checking whether an equal value already appeared earlier.'
      }
    }),
    block('lists-empty', 'Handle an empty list or end a scan at the first stopping item', [
      'A lookup function like values[0] passes every test case holding data—and crashes with IndexError the moment an empty list [] arrives. Likewise, a scan that checks for a stop sentinel 0 fails if it checks after adding or skips the break guard.',
      'In Python, an empty list [] is falsy in boolean context while any nonempty list is truthy. Writing if not values: return 0 guards index accesses before Python touches position 0. When iterating with for value in values:, an empty list safely runs zero passes without needing an extra guard.',
      'Inside a scan, break terminates the innermost loop the instant a sentinel appears, leaving the accumulator holding only items processed before that stop. Check both boundary positions: sentinel at index 0 (0 items counted before stop), sentinel absent (entire list counted), and empty list [].'
    ], 'def before_zero(values):\n    count = 0\n    for value in values:\n        if value == 0:\n            break\n        count += 1\n    return count\n\nprint(before_zero([4, 2, 0, 9]))', '2',
    coding('cp-lists-empty', 'lists-empty', 'Complete first_or_zero(values). Return the first item when the list has one and 0 when it is empty.',
      'def first_or_zero(values):\n    # Handle empty lists, then read the first value.\n    pass',
      [called('first_or_zero', [[8, 6]], 8, 'Several items'), called('first_or_zero', [[]], 0, 'Empty list'),
        called('first_or_zero', [[-2]], -2, 'Single item')],
      'def first_or_zero(values):\n    if not values:\n        return 0\n    return values[0]',
      'Return from the empty branch before asking for index 0. Every nonempty list has a first item.'),
    {
      predict: 'Trace count for each item of [4, 2, 0, 9]. Does count += 1 run when value is 0?',
      subgoals: [
        { lines: [2, 2], label: 'Initialize count = 0 before loop (handles [] safely)' },
        { lines: [3, 6], label: 'Check sentinel value == 0 before incrementing count' },
        { lines: [7, 9], label: 'Return pre-sentinel count (2)' }
      ],
      columns: ['Visit', 'value', 'value == 0?', 'count after'],
      rows: [
        ['1', '4', 'False', '1'],
        ['2', '2', 'False', '2'],
        ['3', '0', 'True -> break!', '2 (unchanged; 9 never visited)']
      ],
      experiment: {
        prompt: 'Test unguarded [0] indexing on [] and check all sentinel edge positions in before_zero.',
        inputs: [
          {
            id: 'unguarded-empty-index',
            label: 'Read [][0] without if not values guard (caught IndexError)',
            code: 'def guarded(xs):\n    return xs[0] if xs else 0\n\nprint("guarded []:", guarded([]))\ntry:\n    print([][0])\nexcept IndexError as err:\n    print("unguarded []:", err)',
            observed: 'guarded []: 0\nunguarded []: list index out of range',
            explanation: 'Guarding empty lists with if not xs: (or xs if xs else 0) returns the fallback before any index lookup runs.'
          },
          {
            id: 'sentinel-edge-cases',
            label: 'Test sentinel at index 0, absent sentinel, and empty []',
            code: 'def before_zero(values):\n    count = 0\n    for value in values:\n        if value == 0:\n            break\n        count += 1\n    return count\n\nprint("first:", before_zero([0, 9]), "none:", before_zero([4, 2, 9]), "empty:", before_zero([]))',
            observed: 'first: 0 none: 3 empty: 0',
            explanation: 'Testing the stop marker before count += 1 gives 0 when 0 leads, 3 when absent, and 0 on [].'
          }
        ]
      },
      reflection: {
        question: 'Why does moving count += 1 above if value == 0: change the answer for [4, 2, 0, 9] from 2 to 3?',
        answer: 'Incrementing before testing counts the sentinel 0 itself as one of the visited items before break exits the loop.'
      }
    })
  ], [
    predict('q-lists-corner', 'lists-index', 'Type the single number printed.',
      'corners = [9, 1, 7]\ncorners.append(corners[1])\nprint(corners[-1] + len(corners))', 5,
      'Index 1 is the second item, 1. After appending it, the last item is 1 and the length is 4.'),
    choice('q-lists-repeats', 'lists-build', 'A list contains [7, 3, 7, 9]. You append each value at least 7 to a fresh list. What is the result?',
      ['[7, 9]', '[9, 7, 7]', '[7, 7, 9]'], 2,
      'Appending every match keeps both copies of 7 and keeps the visit order.'),
    predict('q-lists-scan', 'lists-empty', 'Type the number printed.',
      'count = 0\nfor reading in [5, 6, -1, 8]:\n    count += 1\n    if reading < 0:\n        break\nprint(count)', 3,
      'The increment happens before the stop test, so the count includes the negative reading. Break prevents the visit to 8.'),
    coding('q-lists-transform', 'lists-build', 'Write adjusted(values). Return a fresh list containing twice each positive number, in order. Leave out zero and negatives.',
      'def adjusted(values):\n    pass',
      [called('adjusted', [[3, 0, -1, 2, 3]], [6, 4, 6], 'Filter, double, and preserve order'),
        called('adjusted', [[]], [], 'Empty input'), called('adjusted', [[-1, 0]], [], 'No positive values')],
      'def adjusted(values):\n    result = []\n    for value in values:\n        if value > 0:\n            result.append(value * 2)\n    return result',
      'Check whether each original number qualifies, then append its transformed value.'),
    choice('q-lists-empty', 'lists-empty', 'Which check should run before reading values[-1] when the list might be empty?',
      ['len(values) == 0', 'values[0] == 0', 'values[-1] == 0'], 0,
      'A length check works even for an empty list. Either index access would already require an item.')
  ]),
  chapter('debugging', 'debugging-balance', [
    block('debugging-errors', 'Identify the first failing operation and its exception', [
      'When a multi-line script fails, beginners often try to "fix" a line near the bottom before reading the traceback—missing that execution stopped several lines earlier on a typo or wrong type. Which error actually triggered first?',
      'In Python’s execution model, an uncaught exception halts the interpreter at the exact failing sub-operation. Reading a traceback from the bottom up tells you (1) the exception class, (2) the specific detail message, and (3) the line and expression where evaluation failed.',
      'Each exception category points to a distinct cause: NameError means an unbound or misspelled identifier, IndexError means a position outside 0..len-1 (or -len..-1), and TypeError means an operation received an incompatible value type (such as adding string and int, or indexing a list with a string). Fix the *first* failing operation before trusting anything below it.'
    ], 'labels = ["a", "b"]\nprint(labels[2])', 'IndexError',
    choice('cp-debug-error', 'debugging-errors', 'Which error happens first?',
      ['IndexError', 'NameError', 'ZeroDivisionError'], 1,
      'fees is undefined. Python stops at that lookup before it could divide by zero.',
      { snippet: 'fee = 8\nprint(fees / 0)', observedError: 'NameError',
        mistakes: {
          0: 'There is no list lookup in this snippet; Python stops first when reading the undefined name fees.',
          2: 'The left side of the division fails first.'
        } }),
    {
      predict: 'Count the valid indexes of ["a", "b"] (length 2). What happens when Python evaluates labels[2]?',
      subgoals: [
        { lines: [1, 1], label: 'Bind 2-item list (valid nonnegative indexes 0 and 1)' },
        { lines: [2, 2], label: 'Attempt lookup at index 2 -> IndexError' }
      ],
      columns: ['Line', 'Expression', 'Evaluated inputs', 'Outcome'],
      rows: [
        ['1: labels = ["a", "b"]', 'List literal', 'length = 2', 'Valid indexes 0, 1 (-2, -1)'],
        ['2: print(labels[2])', 'Subscript labels[2]', 'index 2 >= len 2', 'Raises IndexError (halts before print)']
      ],
      experiment: {
        prompt: 'Compare which exception fires first when two defects sit in the same line or snippet.',
        inputs: [
          {
            id: 'name-before-zero-div',
            label: 'Undefined name fees divided by 0 (NameError before ZeroDivisionError)',
            code: 'fee = 8\ntry:\n    print(fees / 0)\nexcept Exception as err:\n    print(repr(err))',
            observed: 'NameError("name \'fees\' is not defined")',
            explanation: 'Python evaluates the left operand (fees) before dividing by 0, so NameError fires first and ZeroDivisionError never runs.'
          },
          {
            id: 'type-vs-index-error',
            label: 'Distinguish string index "0" (TypeError) vs out-of-range 2 (IndexError)',
            code: 'codes = [4, 8]\nfor idx in ["0", 2]:\n    try:\n        print(codes[idx])\n    except Exception as err:\n        print(repr(idx), "->", "TypeError" if isinstance(err, TypeError) else "IndexError")',
            observed: "'0' -> TypeError\n2 -> IndexError",
            explanation: 'Index "0" is a string (wrong kind of value -> TypeError), whereas 2 is an integer beyond index 1 (-> IndexError).'
          }
        ]
      },
      reflection: {
        question: 'When a traceback reports an IndexError or TypeError on line 4, why should you inspect lines 1–3 before editing line 4?',
        answer: 'Line 4 only failed on the values delivered to it; an earlier typo, empty list, or wrong return value (such as None) often created the bad input before line 4 ran.'
      }
    }),
    block('debugging-trace', 'Find the first value that differs from the intended trace', [
      'A program with zero exceptions can still print the wrong number—such as printing 4 when adding 2, 3, and 4 should print 9. On a single-item range(2, 3), this broken code prints 2 and passes by sheer coincidence!',
      'To debug wrong output without an error message, run a two-column trace in Python’s state machine: record *Intended* state next to *Observed* state after every line. Because total = 0 sits inside the loop, step 1 (0 + 2 = 2) matches Intended by coincidence; step 2 is where Observed drops to 0 + 3 = 3 instead of 5.',
      'Always pinpoint the *first* row where Observed diverges from Intended—the defect lives immediately before that divergence. Moving total = 0 once before the loop fixes both multi-item sums and the empty-range NameError.'
    ], 'for value in range(2, 5):\n    total = 0\n    total += value\nprint(total)', '4',
    explain('cp-debug-trace', 'debugging-trace', 'Which line first erases a value the program should keep? Identify the iteration where that first matters, and explain a small repair.',
      'At the start of the second iteration, total = 0 erases the 2 already counted. Move that initialization before the loop so it happens once.'),
    {
      predict: 'Predict the printed total. Identify the first visit where the observed total and intended total differ.',
      subgoals: [
        { lines: [1, 1], label: 'Iterate value through 2, 3, 4' },
        { lines: [2, 3], label: 'Buggy reset total = 0 inside loop erases earlier values' },
        { lines: [4, 4], label: 'Print surviving last value (4)' }
      ],
      columns: ['Value', 'After resetting', 'Observed after addition', 'Intended'],
      rows: [['2', '0', '2', '2'], ['3', '0', '3', '5'], ['4', '0', '4', '9']],
      walkthrough: {
        id: 'walk-debugging-trace',
        title: 'Pinpoint the first divergence between intended and observed state',
        purpose: 'See why pass 1 passes by coincidence and pass 2 exposes the inner reset.',
        code: [
          'for value in range(2, 5):',
          '    total = 0',
          '    total += value',
          'print(total)'
        ],
        steps: [
          {
            title: 'Pass 1 (value = 2) resets total = 0',
            line: 2,
            memory: [{ label: 'value', value: '2' }, { label: 'total', value: '0', tag: 'updated' }, { label: 'intended', value: '0' }],
            note: 'On the very first pass, resetting total to 0 matches the intended start 0 by coincidence.',
            predict: 'After line 3 adds 2, will observed and intended still agree?'
          },
          {
            title: 'Pass 1 ends with total = 2',
            line: 3,
            memory: [{ label: 'observed total', value: '2', tag: 'updated' }, { label: 'intended', value: '2' }],
            note: 'Still 2 vs 2! A trace that stops after 1 item misses the bug completely.',
            predict: 'What happens to the saved 2 at the top of pass 2?'
          },
          {
            title: 'Pass 2 (value = 3) diverges on reset!',
            line: 2,
            memory: [{ label: 'value', value: '3' }, { label: 'observed total', value: '0 (reset!)', tag: 'changed' }, { label: 'intended', value: '2 (kept)' }],
            note: 'First divergence: line 2 erases 2 down to 0 before adding 3.'
          },
          {
            title: 'Pass 2 and 3 overwrite down to 4',
            line: 4,
            memory: [{ label: 'observed stdout', value: '4', tag: 'changed' }, { label: 'intended stdout', value: '9' }],
            note: 'Pass 3 resets to 0 again and adds 4, printing 4 instead of 9.'
          }
        ]
      },
      experiment: {
        prompt: 'See how a 1-item input hides the bug, then verify the single-line fix across 3-item and empty ranges.',
        inputs: [
          {
            id: 'one-item-coincidence',
            label: 'Single-item range(2, 3) hides reset bug (2 == 2)',
            code: 'for value in range(2, 3):\n    total = 0\n    total += value\nprint("1-item observed:", total)',
            observed: '1-item observed: 2',
            explanation: 'With only one pass, total = 0 never overwrites any prior pass; at least two passes are needed to expose the reset.'
          },
          {
            id: 'fixed-accumulator-outside',
            label: 'Move total = 0 before the loop (handles 3 items and empty)',
            code: 'def sum_range(a, b):\n    total = 0\n    for value in range(a, b):\n        total += value\n    return total\n\nprint("2..5:", sum_range(2, 5), "empty:", sum_range(5, 5))',
            observed: '2..5: 9 empty: 0',
            explanation: 'Moving initialization above the loop preserves earlier additions and safely returns 0 on empty ranges.'
          }
        ]
      },
      reflection: {
        question: 'Why is stopping a trace at the first step where Observed disagrees with Intended better than guessing edits at the end?',
        answer: 'Once state diverges, every subsequent step builds on corrupted data; the line executed immediately before the first mismatch locates the true root cause.'
      }
    }),
    block('debugging-cases', 'Test a repair on an ordinary input and the boundary that exposed the bug', [
      'Suppose a search function returns value < 0 inside its loop, and you test it on [-2, 3] (True) and [0, 4] (False)—both pass! Yet on [4, -1] it wrongly returns False, and on [] it returns None. How can a buggy loop pass two reasonable tests and fail silently?',
      'Trace control flow in the call frame: an early return inside a loop ends the *entire function* on the first item. Returning True on a match is valid because finding one witness proves existence. Returning False on a mismatch, however, claims no match exists anywhere—which can only be known *after* the loop finishes every element.',
      'Reproduce every defect with the smallest failing witness ([4, -1]), apply one targeted repair, and then verify all three test classes together: the failing witness (late match), an ordinary negative/positive case, and boundary cases (empty [], single-item match, exact threshold).'
    ], 'def has_zero(values):\n    for value in values:\n        if value == 0:\n            return True\n    return False\n\nprint(has_zero([8, 0]))', 'True',
    coding('cp-debug-return', 'debugging-cases', 'Repair has_negative(values) so it returns True if any item is negative and False otherwise. Check a late match and an empty input.',
      'def has_negative(values):\n    for value in values:\n        return value < 0',
      [called('has_negative', [[4, -1]], true, 'A match after the first item'), called('has_negative', [[]], false, 'Empty list'),
        called('has_negative', [[0, 4]], false, 'No negative items'), called('has_negative', [[-2, 3]], true, 'A match first')],
      'def has_negative(values):\n    for value in values:\n        if value < 0:\n            return True\n    return False',
      'Keep looking while items fail the test. Only a match justifies an early return.'),
    {
      predict: 'Trace has_zero([8, 0]): what happens when value is 8, and when does return False run?',
      subgoals: [
        { lines: [2, 4], label: 'Return True only on positive witness value == 0' },
        { lines: [5, 5], label: 'Return False only after exhausting every element' },
        { lines: [7, 7], label: 'Verify late match [8, 0] returns True' }
      ],
      columns: ['Input', 'Step 1 (index 0)', 'Step 2 (index 1)', 'Returned'],
      rows: [
        ['[8, 0]', '8 == 0 is False (keep scanning)', '0 == 0 is True -> return True', 'True'],
        ['[8, 3]', '8 == 0 is False', '3 == 0 is False -> loop ends', 'False (line 5)'],
        ['[]', 'Loop skipped (0 passes)', '—', 'False (line 5)']
      ],
      experiment: {
        prompt: 'Run a buggy early-return version against first-element vs late-element vs empty inputs.',
        inputs: [
          {
            id: 'early-return-witness',
            label: 'Buggy return value < 0 passes [-2, 3] & [0, 4], fails [4, -1] & []',
            code: 'def buggy_neg(values):\n    for value in values:\n        return value < 0\n\nfor xs in [[-2, 3], [0, 4], [4, -1], []]:\n    print(xs, "->", buggy_neg(xs))',
            observed: '[-2, 3] -> True\n[0, 4] -> False\n[4, -1] -> False\n[] -> None',
            explanation: 'Checking only index 0 happens to match [-2, 3] and [0, 4], yet gives the wrong result on late match [4, -1] and returns None on [].'
          },
          {
            id: 'full-regression-suite',
            label: 'Verify repaired has_negative on all 4 discriminating cases',
            code: 'def has_negative(values):\n    for value in values:\n        if value < 0:\n            return True\n    return False\n\nfor xs in [[-2, 3], [0, 4], [4, -1], []]:\n    print(xs, "->", has_negative(xs))',
            observed: '[-2, 3] -> True\n[0, 4] -> False\n[4, -1] -> True\n[] -> False',
            explanation: 'Returning True inside the loop on a match and False after the loop passes first-slot, non-matching, late-slot, and empty cases.'
          }
        ]
      },
      reflection: {
        question: 'Why is an early return valid on a match in has_zero, whereas returning False on the first mismatch breaks the function?',
        answer: 'Finding one zero proves the answer is True regardless of later items, whereas failing to match index 0 tells you nothing about index 1 or beyond.'
      }
    })
  ], [
    choice('q-debug-first', 'debugging-errors', 'Which exception happens first?',
      ['NameError', 'TypeError', 'IndexError'], 0,
      'Python tries to read extra before calling append. That name was never assigned. The later list lookup does not run.',
      { snippet: 'totals = [7]\ntotals.append(extra)\nprint(totals[3])', observedError: 'NameError' }),
    choice('q-debug-trace', 'debugging-trace', 'The intended total is 9. Which line first makes the actual total differ from the intended running sum?',
      ['Line 1, total = 0', 'Line 2, the for loop', 'Line 3, total = n'], 2,
      'On the first visit, replacement happens to give the right total. On the second, the code replaces the first contribution instead of adding the next.',
      { snippet: 'total = 0\nfor n in range(2, 5):\n    total = n\nprint(total)', observed: '4' }),
    choice('q-debug-guard', 'debugging-cases', 'A function should include weights up to and including 10, but uses weight < 10. Which single input distinguishes the current behavior from the intended behavior?',
      ['9', '10', '11'], 1,
      'Both comparisons accept 9 and reject 11. The weight 10 separates < from <=.'),
    coding('q-debug-mutate', 'debugging-cases', 'Repair upper_counts(values) so it returns how many readings are at least 5. The starter returns too soon.',
      'def upper_counts(values):\n    count = 0\n    for value in values:\n        if value >= 5:\n            count += 1\n        return count',
      [called('upper_counts', [[1, 5, 6]], 2, 'Matches after the first item'), called('upper_counts', [[]], 0, 'No readings'),
        called('upper_counts', [[5]], 1, 'Includes the threshold'), called('upper_counts', [[4, 3]], 0, 'No qualifying readings')],
      'def upper_counts(values):\n    count = 0\n    for value in values:\n        if value >= 5:\n            count += 1\n    return count',
      'Dedent return so the full scan finishes before giving the caller the count. That also gives the empty list a result.'),
    choice('q-debug-observe', 'debugging-errors', 'Which error happens when Python evaluates this program?',
      ['NameError', 'TypeError', 'IndexError'], 1,
      'The values exist, but the + operation here receives text and an integer. Convert or supply a number before adding.',
      { snippet: 'count = "3"\nprint(count + 2)', observedError: 'TypeError' })
  ])
]

export const units = [
  unit('fundamentals', 'Python fundamentals', ['expressions', 'conditionals', 'loops'], [
    predict('u1-read-names', 'expressions-values', 'The report shows booked seats and guests coming alone. Predict the number printed.',
      'pairs = 3\nalone = 5\nseats = pairs * 2\nprint(seats + alone)', 11,
      'The multiplication converts three pairs to six seats. Adding the five solo guests produces 11.'),
    choice('u1-grouping', 'expressions-order', 'A shipping bill has a one-time deposit plus a label fee and a box fee for each box. Which expression represents the whole bill?',
      ['(deposit + label_fee + box_fee) * boxes', 'deposit + label_fee + box_fee * boxes',
        'deposit + (label_fee + box_fee) * boxes'], 2,
      'The two per-box fees multiply together as a group. The one-time deposit is added separately.'),
    predict('u1-update', 'expressions-update', 'Predict the one number printed. Read the assignments in order.',
      'credit = 10\nreceived = 3\ncredit = credit + received\nreceived = credit - 4\nprint(received)', 9,
      'The first update raises credit to 13. The next line uses that new value to compute received.'),
    choice('u1-border', 'conditionals-boundary', 'A grant is available for a project with cost no higher than 100. Which condition detects a project that exceeds the limit?',
      ['cost >= 100', 'cost > 100', 'cost < 100'], 1,
      '100 still qualifies, so only a cost strictly greater than 100 exceeds the limit.',
      { mistakes: { 0: 'Including equality would reject a project that costs exactly 100.' } }),
    predict('u1-branch', 'conditionals-branches', 'Type the one word printed.',
      'score = 0\nif score < 0:\n    print("review")\nelif score == 0:\n    print("hold")\nelse:\n    print("file")', 'hold',
      'Zero is not negative. The equality test succeeds and Python skips else.'),
    choice('u1-logic', 'conditionals-logic', 'Cancel a session if the room is closed, or if it is both outdoors and raining. Which expression matches the rule?',
      ['closed or (outdoors and raining)', '(closed or outdoors) and raining', 'closed and (outdoors or raining)'], 0,
      'A closed room is sufficient by itself. Rain and an outdoor session form a second way to cancel.'),
    predict('u1-range', 'loops-range', 'Predict the final number printed.',
      'last = 99\nfor slot in range(2, 11, 4):\n    last = slot\nprint(last)', 10,
      'The loop visits 2, 6, and 10. The next value, 14, would be past the exclusive stop.'),
    predict('u1-total', 'loops-total', 'Predict the final number printed.',
      'budget = 3\nfor job in range(1, 4):\n    budget = budget + 2 * job\nprint(budget)', 15,
      'The running value starts at 3. The visits add 2, 4, and 6, in that order.'),
    coding('u1-print-room', 'loops-filter', 'A print room prepares decks numbered from start to just before end. Each even deck needs 4 minutes. Each odd deck needs 1 minute. Compute and print the total minutes.',
      'start = 2\nend = 6\n# Write your estimate here.\n',
      [printed(10, 'Mixed deck numbers'), printed(1, 'Only an odd deck', { start: 3, end: 4 }),
        printed(4, 'Only an even deck', { start: 8, end: 9 }), printed(0, 'No decks', { start: 4, end: 4 })],
      'start = 2\nend = 6\ntotal = 0\nfor deck in range(start, end):\n    if deck % 2 == 0:\n        total += 4\n    else:\n        total += 1\nprint(total)',
      'Visit each deck once. Use parity to decide which amount to add, and print the total after the loop.')
  ]),
  unit('programs', 'Building and debugging programs', ['functions', 'lists', 'debugging'], [
    choice('u2-prereq-border', 'conditionals-boundary', 'A cutoff function rejects ages below 18. Which input tests whether it accidentally rejects the minimum eligible age?',
      ['17', '18', '19'], 1,
      'Age 18 distinguishes a strict comparison from one that incorrectly includes the boundary.'),
    predict('u2-bind', 'functions-inputs', 'Predict the number printed.',
      'def settle(owed, paid):\n    return paid - owed\n\npaid = 9\nowed = 6\nprint(settle(paid, owed))', -3,
      'Arguments bind by position. Inside the function, owed receives 9 and paid receives 6, regardless of their names in the caller.'),
    choice('u2-result', 'functions-return', 'Which helper can be called inside an expression such as 2 * fee(8)?',
      ['A helper whose only action is print the computed fee.', 'A helper that returns the computed fee as a number.', 'A helper that sets a local name and then ends.'], 1,
      'Multiplication needs a numeric value from the call. Returning the fee supplies it.'),
    predict('u2-short-circuit', 'functions-guard', 'Predict the number printed. The first condition guards an operation that needs a nonzero divisor.',
      'def share(amount, people):\n    if people == 0:\n        return -1\n    return amount / people\n\nprint(share(9, 0))', -1,
      'The first return exits immediately for zero people. Division is never evaluated in that call.'),
    predict('u2-position', 'lists-index', 'Predict the one number printed.',
      'notes = [2, 5, 8]\nnotes[0] = notes[-1]\nnotes.append(1)\nprint(notes[0] + notes[-1])', 9,
      'The assignment stores the old last item, 8, in the first position. After append, the new last item is 1.'),
    coding('u2-make-queue', 'lists-build', 'Write wait_slots(minutes). For every positive wait, add one to its value and append it to a new result list. Keep order and duplicates. Return the result.',
      'def wait_slots(minutes):\n    pass',
      [called('wait_slots', [[2, 0, 5, -1, 2]], [3, 6, 3], 'Transforms ordered matching waits'),
        called('wait_slots', [[]], [], 'Empty queue'), called('wait_slots', [[0, -4]], [], 'No positive waits')],
      'def wait_slots(minutes):\n    result = []\n    for wait in minutes:\n        if wait > 0:\n            result.append(wait + 1)\n    return result',
      'Test the original wait before transforming it. Appending a transformed value once per match preserves order and duplicates.'),
    choice('u2-first-stop', 'lists-empty', 'A scan stops at the first reading equal to 0. Which readings become available to the body before the stop test succeeds in [8, 3, 0, 5]?',
      ['8 and 3 only', '8, 3, and 0', '8, 3, 0, and 5'], 1,
      'The loop must reach 0 to test it. Break then prevents any visit to 5.'),
    choice('u2-debug-type', 'debugging-errors', 'Which exception is raised first by this code?',
      ['TypeError', 'IndexError', 'NameError'], 0,
      'The index value is text, so Python rejects the type while evaluating the list lookup.',
      { snippet: 'codes = [4, 8]\nindex = "0"\nprint(codes[index])', observedError: 'TypeError' }),
    coding('u2-debug-feed', 'debugging-cases', 'Repair total_before_stop(values). Return the sum of positive readings before the first zero. Skip negative readings. Return zero for an empty list.',
      'def total_before_stop(values):\n    total = 0\n    for value in values:\n        if value >= 0:\n            total += value\n    return total',
      [called('total_before_stop', [[5, -2, 4, 0, 8]], 9, 'Stops before readings after zero'),
        called('total_before_stop', [[0, 7]], 0, 'Marker in the first position'),
        called('total_before_stop', [[3, -4, 6]], 9, 'No stop marker'),
        called('total_before_stop', [[]], 0, 'Empty input')],
      'def total_before_stop(values):\n    total = 0\n    for value in values:\n        if value == 0:\n            break\n        if value > 0:\n            total += value\n    return total',
      'Check for the marker before collecting a value. The existing code adds 0 harmlessly but then continues beyond the intended stop.')
  ])
]

export const pythonCourse = makeCourse(chapters, units)
export const { quizzes, findChapter, findQuiz, objectiveFor, unitFor } = pythonCourse

