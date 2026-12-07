import { cppSkills, cppProgram, readInts, cppCase, scalarDriver, vectorDriver } from './cpp-bank.mjs'
import { makeCourse } from './course.mjs'

const tagged = (id, fields) => ({ id, version: 1, ...fields })
const question = (id, objective, kind, prompt, explanation, extra) =>
  tagged(id, { objective, kind, prompt, explanation, ...extra })
const choice = (id, objective, prompt, options, correct, explanation, extra = {}) =>
  question(id, objective, 'choice', prompt, explanation, { options, correct, ...extra })
const predict = (id, objective, snippet, answer, explanation, prompt = 'What does this program print?') =>
  question(id, objective, 'short', prompt, explanation, { snippet, solution: String(answer), accepted: [String(answer).toLowerCase()] })
const explain = (id, objective, prompt, explanation) => question(id, objective, 'explain', prompt, explanation)
const coding = (id, objective, prompt, starter, solution, cases, explanation, driver) =>
  question(id, objective, 'code', prompt, explanation, {
    starter, solution, tests: cases.map(example => cppCase(...example)),
    execution: { input: cases[0][0], ...(driver ? { driver } : {}) }
  })
const io = (id, objective, prompt, names, body, cases, explanation, draft = '// Add your code below.') =>
  coding(id, objective, prompt, cppProgram(readInts(names) + draft), cppProgram(readInts(names) + body), cases, explanation)
const block = (id, objective, prose, example, observed, checkpoint, input, teaching) =>
  tagged(id, {
    objective, prose, checkpoint,
    example: { code: example, observed, ...(input ? { execution: { input } } : {}) },
    ...(teaching ? { teaching } : {})
  })
const chapter = (id, practice, blocks, items) => {
  const title = cppSkills.find(skill => skill.id === id).title
  return tagged(id, { title, practice: id + '-' + practice, blocks, quiz: tagged(id + '-quiz', { title: title + ' quiz', items, chapter: id }) })
}
const unit = (id, title, members, items) =>
  tagged(id, { title, members, quiz: items && tagged(id + '-quiz', { title: title + ' quiz', items, unit: id }) })

const chapters = [
  chapter('cpp-values', 'crates', [
    block('cpp-values-input', 'Read integers and combine them in an expression', [
      'Suppose a warehouse script writes int boxes; without braces and reads only one number before multiplying boxes * perBox. In C++, an uninitialized local int does not start at zero—it holds indeterminate stack bits! Why does C++ require explicit types and {} initializers before reading input?',
      'Think of every C++ variable as a fixed-size typed storage box reserved at compile time (Core Guidelines ES.20, ES.23). Writing int boxes{} constructs a 4-byte integer box initialized to 0. std::cin >> boxes >> perBox skips whitespace and fills each typed box left to right from standard input (SL.io.3).',
      'Expressions evaluate using operator precedence (* and / before + and -), then store into the target box: int pieces = boxes * perBox; prints 24 for 4 6. Watch zero values (0 * 6 == 0) and missing grouping parentheses when combining fixed fees with per-item totals.'
    ], cppProgram(readInts(['boxes', 'perBox']) + 'int pieces = boxes * perBox;\nstd::cout << pieces << "\\n";'), '24',
    predict('cp-cpp-input', 'cpp-values-input', cppProgram('int meters = 5;\nint extra = 3;\nstd::cout << meters * 2 + extra << "\\n";'), 13,
      'Both declarations store integers. Multiplication doubles 5 before addition adds 3.'), '4 6', {
      predict: 'Before running with input "4 6", trace what boxes{} and perBox{} hold before and after std::cin >>, and what pieces prints.',
      subgoals: [
        { lines: [4, 5], label: 'Zero-initialize int boxes and extract from std::cin', note: 'ES.23 brace initialization guarantees 0 before >> overwrites both variables.' },
        { lines: [6, 7], label: 'Multiply typed values and print pieces', note: '4 * 6 computes 24 before binding pieces.' }
      ],
      columns: ['Statement', 'boxes', 'perBox', 'pieces'],
      rows: [
        ['int boxes{}, perBox{};', '0', '0', '—'],
        ['std::cin >> boxes >> perBox;', '4', '6', '—'],
        ['int pieces = boxes * perBox;', '4', '6', '24']
      ],
      experiment: {
        prompt: 'Test zero-count input and compare operator precedence with and without parentheses.',
        inputs: [
          {
            id: 'zero-boxes-input',
            label: 'Zero boxes input (0 6)',
            code: cppProgram(readInts(['boxes', 'perBox']) + 'int pieces = boxes * perBox;\nstd::cout << pieces << "\\n";'),
            execution: { input: '0 6' },
            observed: '0',
            explanation: 'Reading 0 into boxes produces 0 * 6 = 0; brace initialization also starts both variables cleanly at 0.'
          },
          {
            id: 'precedence-vs-grouped',
            label: 'Precedence: small + large * sets vs (small + large) * sets',
            code: cppProgram('int small = 2, large = 3, sets = 4;\nstd::cout << small + large * sets << " " << (small + large) * sets << "\\n";'),
            execution: {},
            observed: '14 20',
            explanation: 'Multiplication binds tighter than addition (2 + 12 = 14); parentheses group one full set (2 + 3 = 5) before multiplying by 4.'
          }
        ]
      },
      reflection: {
        question: 'Why does int boxes{}, perBox{}; give safer behaviour than int boxes, perBox; if input extraction fails before filling perBox?',
        answer: 'Brace initialization ({}) sets every scalar box to 0 immediately (ES.23), avoiding indeterminate garbage if an earlier read stops or fails.'
      }
    }),
    block('cpp-values-divide', 'Predict integer division and use a double for fractions', [
      'Suppose you compute double average = 9 / 2; expecting 4.5 because average is declared as double, yet C++ prints 4! Meanwhile, in Python -7 // 2 floors down to -4, whereas in C++ -7 / 2 produces -3. Why did the left-hand type double fail to keep the .5?',
      'In C++, the / operator selects integer or floating-point arithmetic strictly from its two operand types on the right-hand side before assignment ever touches the destination box (ES.20). Two int operands perform truncated division toward zero: 7 / 2 yields 3 and 7 % 2 yields 1 (-7 / 2 yields -3, -7 % 2 yields -1).',
      'To preserve a fraction, convert at least one operand before / runs using static_cast<double>(count) / size. Casting afterward—like static_cast<double>(count / size)—cannot recover a fraction already discarded, and an even dividend such as 6 / 2 hides the bug.'
    ], cppProgram('int count = 7;\nint size = 2;\nstd::cout << count / size << " " << count % size << "\\n";\nstd::cout << static_cast<double>(count) / size << "\\n";'), '3 1\n3.5',
    explain('cp-cpp-division', 'cpp-values-divide', 'Explain why double average = 9 / 2; stores 4.0. What change to an operand would preserve the fraction?',
      'Both operands are int, so division yields the integer 4 before assignment converts it to double. Change 9 to 9.0 or cast an operand to double before division.'), undefined, {
      predict: 'Predict both lines of output: what are 7 / 2, 7 % 2, and static_cast<double>(7) / 2?',
      subgoals: [
        { lines: [4, 5], label: 'Bind int count = 7 and int size = 2' },
        { lines: [6, 6], label: 'Compute int quotient (3) and remainder (1)' },
        { lines: [7, 7], label: 'Convert left operand to double before dividing (3.5)' }
      ],
      columns: ['Expression', 'Operand types', 'Result', 'Why'],
      rows: [
        ['count / size', 'int / int', '3', 'Fraction .5 discarded before storing'],
        ['count % size', 'int % int', '1', 'Remainder of 7 divided by 2'],
        ['static_cast<double>(count) / size', 'double / int', '3.5', 'size promotes to double before /']
      ],
      experiment: {
        prompt: 'Compare casting before vs after /, and check signed C++ truncation vs Python floor division.',
        inputs: [
          {
            id: 'cast-before-vs-after',
            label: 'Cast after division vs cast an operand before /',
            code: cppProgram('int total = 9, n = 2;\ndouble late = static_cast<double>(total / n);\ndouble early = static_cast<double>(total) / n;\nstd::cout << late << " " << early << "\\n";'),
            observed: '4 4.5',
            explanation: 'static_cast<double>(total / n) converts integer 4 after truncation; casting total before / performs floating-point division (4.5).'
          },
          {
            id: 'negative-truncation',
            label: 'Signed / and % truncate toward zero on -7',
            code: cppProgram('std::cout << (-7 / 2) << " " << (-7 % 2) << " " << (7 / 2) << " " << (7 % 2) << "\\n";'),
            observed: '-3 -1 3 1',
            explanation: 'C++ truncates toward zero: (-7 / 2) * 2 + (-7 % 2) == -6 + -1 == -7, unlike Python floor division (-4, 1).'
          }
        ]
      },
      reflection: {
        question: 'Why can testing double avg = sum / count; with sum = 6 and count = 2 miss an integer-division bug?',
        answer: 'Even multiples divide with zero remainder, so 6 / 2 produces 3 in both int and double arithmetic; an odd numerator like 7 or 9 exposes the lost fraction.'
      }
    }),
    block('cpp-values-state', 'Trace and edit assignments that update a stored value', [
      'A learner sees int before = score; score += 4; and wonders whether before becomes 10 alongside score, or writes score + 4; expecting score to change. Why does before stay 6 while score updates to 10?',
      'In C++, each named scalar variable owns its own separate typed memory box (ES.20). Initializing int before = score; copies the value 6 out of score’s box into before’s independent box. Subsequent writes to score never touch before.',
      'An update statement such as score += 4; runs in two phases: first read score (6) and compute 6 + 4 = 10 on the right-hand side; second overwrite only score’s box with 10. Writing bare score + 4; computes 10 and discards it without storing back. Keep a step-by-step state table whenever one variable updates across multiple lines.'
    ], cppProgram('int score = 6;\nint before = score;\nscore += 4;\nstd::cout << before << " " << score << "\\n";'), '6 10',
    io('cp-cpp-update', 'cpp-values-state', 'Finish the two updates. Increase balance by incoming, decrease it by outgoing, and keep the provided print statement.',
      ['balance', 'incoming', 'outgoing'], 'balance += incoming;\nbalance -= outgoing;\nstd::cout << balance << "\\n";',
      [['10 4 2', 12, 'Gain and loss'], ['1 0 1', 0, 'No gain'], ['2 5 0', 7, 'No loss']],
      'Update the same variable twice. The second update uses the value after the first.',
      '// Add the two updates.\nstd::cout << balance << "\\n";'), undefined, {
      predict: 'Before running, trace what boxes before and score hold after each statement.',
      subgoals: [
        { lines: [4, 5], label: 'Initialize score = 6 and copy into independent box before' },
        { lines: [6, 7], label: 'Add 4 to score only, then print before and score' }
      ],
      columns: ['Statement', 'before', 'score', 'Note'],
      rows: [
        ['int score = 6;', '—', '6', 'Allocates 4-byte box score'],
        ['int before = score;', '6', '6', 'Copies 6 into separate box'],
        ['score += 4;', '6', '10', 'Reads 6, computes 10, overwrites score']
      ],
      walkthrough: {
        id: 'walk-cpp-values-state',
        title: 'Trace independent typed boxes and compound updates',
        purpose: 'Watch int before copy 6 into its own box so later compound updates change only score.',
        code: [
          'int score = 6;',
          'int before = score;',
          'score += 4;',
          'score *= 2;'
        ],
        steps: [
          { title: 'Initialize score box', line: 1,
            memory: [{ label: 'int score', value: '6', tag: 'updated' }],
            note: 'score reserves 4 bytes initialized to 6.',
            predict: 'When before = score runs, do they share one box or occupy two?' },
          { title: 'Copy 6 into separate box before', line: 2,
            memory: [{ label: 'int score', value: '6' }, { label: 'int before', value: '6', tag: 'updated' }],
            note: 'before copies the integer 6 into its own independent storage box.',
            predict: 'After score += 4, what does before hold?' },
          { title: 'Evaluate 6 + 4 and overwrite score', line: 3,
            memory: [{ label: 'int before', value: '6' }, { label: 'int score', value: '10', tag: 'changed' }],
            note: 'score reads 6, computes 10, and writes back only to score; before stays 6.',
            predict: 'What value does score *= 2 read on line 4?' },
          { title: 'Compound update reads latest score (10)', line: 4,
            memory: [{ label: 'int before', value: '6' }, { label: 'int score', value: '20', tag: 'changed' }],
            note: 'score *= 2 reads 10 (not 6) and stores 20 while before remains 6.' }
        ]
      },
      experiment: {
        prompt: 'Check whether update order matters and expose the no-op expression bug score + 4;.',
        inputs: [
          {
            id: 'order-matters',
            label: 'Swap += 4 and *= 2 order',
            code: cppProgram('int a = 6, b = 6;\na += 4; a *= 2;\nb *= 2; b += 4;\nstd::cout << a << " " << b << "\\n";'),
            observed: '20 16',
            explanation: 'Each compound assignment reads the latest box value: (6 + 4) * 2 = 20, while (6 * 2) + 4 = 16.'
          },
          {
            id: 'discarded-sum',
            label: 'Evaluating score + 4 does not update score until += runs',
            code: cppProgram('int score = 6;\nstd::cout << "expr=" << (score + 4) << " score=" << score << "\\n";\nscore += 4;\nstd::cout << "after +=: " << score << "\\n";'),
            observed: 'expr=10 score=6\nafter +=: 10',
            explanation: 'Computing score + 4 yields 10 without changing score (still 6); += reads 6, adds 4, and stores 10 back into score.'
          }
        ]
      },
      reflection: {
        question: 'Why does copying int before = score; before updating score leave before unchanged, unlike two Python names pointing at one mutable list?',
        answer: 'An int is a self-contained value inside its own typed storage box; copying it duplicates the integer value rather than sharing a mutable object.'
      }
    })
  ], [
    predict('q-cpp-deposit', 'cpp-values-input', cppProgram('int deposit = 8;\nint daily = 3;\nint days = 4;\nstd::cout << deposit + daily * days << "\\n";'), 20,
      'The multiplication computes the daily charges for all four days. The deposit is added once.'),
    choice('q-cpp-fraction', 'cpp-values-divide', 'Both distance and time are int. Which calculation preserves a fractional speed such as 2.5?',
      ['double speed = distance / time;', 'double speed = static_cast<double>(distance) / time;', 'int speed = distance / time;'], 1,
      'Converting distance before division makes the division use fractional arithmetic.',
      { mistakes: { 0: 'The right side performs integer division before assigning to speed.', 2: 'Storing into int discards any fraction even if the division had one.' } }),
    predict('q-cpp-points', 'cpp-values-state', cppProgram('int points = 4;\nint initial = points;\npoints += initial;\npoints += 2;\nstd::cout << points - initial << "\\n";'), 6,
      'The two updates leave points at 10. initial still contains 4, so the difference is 6.'),
    io('q-cpp-packing', 'cpp-values-divide', 'Read the shelf length and positive box width. Print the number of complete boxes that fit and the unused length, in that order, separated by a space.',
      ['length', 'width'], 'std::cout << length / width << " " << length % width << "\\n";',
      [['23 6', '3 5', 'With leftover space'], ['16 4', '4 0', 'Exact fit'], ['4 7', '0 4', 'No boxes fit']],
      'Use integer division for the number of complete boxes, and remainder for the unused length.'),
    choice('q-cpp-update', 'cpp-values-state', 'The name total holds 9. What does total += 4; do?',
      ['Changes total to 4.', 'Computes 13 and stores it back in total.', 'Prints 13 without changing total.'], 1,
      'The compound assignment reads the old value, adds the right operand, and stores the result.',
      { mistakes: { 0: 'total = 4 would overwrite 9 with 4; += adds onto the existing 9.', 2: '+= stores the result in total without printing anything to std::cout.' } })
  ]),
  chapter('cpp-branches', 'greenhouse', [
    block('cpp-branches-compare', 'Choose a comparison that handles the threshold', [
      'Suppose a reorder rule says "order when stock is 5 or fewer", and a developer writes if (stock < 5). Inputs of 2 and 9 behave properly, yet at exactly stock = 5 the warehouse silently skips the reorder! Even sneakier, writing if (stock = 5) compiles and sets stock to 5 instead of comparing.',
      'In C++, relational comparisons (<, <=, >, >=, ==, !=) evaluate to a bool (true or false) (ES.70). An if / else statement checks that bool once: true executes only the if braces, while false jumps straight to the else braces.',
      'Strict operators (<, >) exclude equality at the boundary, whereas <= and >= include it. Always use == (two equals signs) for equality tests, and verify all three neighbors around any threshold: one below (4), the exact boundary (5), and one above (6).'
    ], cppProgram('int stock = 5;\nif (stock <= 5) {\n    std::cout << "order";\n} else {\n    std::cout << "wait";\n}'), 'order',
    predict('cp-cpp-compare', 'cpp-branches-compare', cppProgram('int size = 9;\nif (size > 9) { std::cout << "big"; }\nelse { std::cout << "regular"; }'), 'regular',
      'The test is strict, so equality reaches the else branch.'), undefined, {
      predict: 'Before running, check stock = 5 against <= 5: which branch executes, and what would print if <= were changed to < ?',
      subgoals: [
        { lines: [4, 4], label: 'Set stock exactly on the cutoff (5)' },
        { lines: [5, 9], label: 'Test inclusive stock <= 5 and pick one branch' }
      ],
      columns: ['stock', 'stock < 5', 'stock <= 5', 'Output here'],
      rows: [['4', 'true', 'true', 'order'], ['5', 'false', 'true', 'order'], ['6', 'false', 'false', 'wait']],
      experiment: {
        prompt: 'Test strict < against inclusive <= across 4, 5, and 6, and compare == vs !=.',
        inputs: [
          {
            id: 'strict-vs-inclusive-neighbors',
            label: 'Compare < 5 vs <= 5 at 4, 5, 6',
            code: cppProgram('for (int stock : {4, 5, 6}) {\n    std::cout << stock << ": <=" << (stock <= 5 ? "order" : "wait") << " <" << (stock < 5 ? "order" : "wait") << "\\n";\n}'),
            observed: '4: <=order <order\n5: <=order <wait\n6: <=wait <wait',
            explanation: 'Ordinary inputs 4 and 6 agree; only exact boundary 5 exposes the difference between strict < and inclusive <=.'
          },
          {
            id: 'eq-vs-neq-threshold',
            label: 'Test exact match == 5 vs != 5',
            code: cppProgram('int stock = 5;\nstd::cout << (stock == 5) << " " << (stock != 5) << "\\n";'),
            observed: '1 0',
            explanation: 'Comparisons yield bool (printed as 1 for true and 0 for false); == tests equality while = would overwrite stock.'
          }
        ]
      },
      reflection: {
        question: 'Why does testing only stock = 4 and stock = 6 fail to verify whether <= 5 or < 5 is correct?',
        answer: 'Both operators return the same bool at 4 (true) and 6 (false); they disagree only at the exact threshold stock == 5.'
      }
    }),
    block('cpp-branches-order', 'Trace the first matching branch in a chain', [
      'Suppose a grading rule prints "high" for 80+, "mid" for 50–79, and "low" below 50, but the code tests if (score >= 50) first and else if (score >= 80) second. Passing score = 86 prints "mid" even though 86 >= 80 is true! Why was the >= 80 branch ignored?',
      'An if / else if / else chain evaluates conditions strictly from top to bottom and halts as soon as ONE test evaluates to true (ES.70). Every subsequent else if and else is skipped completely, so only one branch can ever run.',
      'To keep every tier reachable, order overlapping threshold tests from narrowest (highest cutoff >= 80) to broadest (>= 50), and let else catch remaining inputs. Beware replacing else if with separate independent if statements—at score = 86, two independent ifs run both bodies!'
    ], cppProgram('int score = 86;\nif (score >= 80) { std::cout << "high"; }\nelse if (score >= 50) { std::cout << "mid"; }\nelse { std::cout << "low"; }'), 'high',
    explain('cp-cpp-order', 'cpp-branches-order', 'Explain why score >= 80 goes first. What would print for 86 if score >= 50 came first?',
      'Both conditions are true at 86. The first successful branch would print mid and skip the later test. Putting the narrower high range first gives 86 the intended label.'), undefined, {
      predict: 'Trace score = 86 top to bottom: does the >= 50 test run after >= 80 succeeds?',
      subgoals: [
        { lines: [4, 4], label: 'Bind score = 86 above both cutoffs' },
        { lines: [5, 7], label: 'Enter first matching branch (>= 80) and skip rest of chain' }
      ],
      columns: ['score', 'score >= 80', 'else if (score >= 50)', 'Output'],
      rows: [['86', 'true (runs)', 'skipped', 'high'], ['80', 'true (runs)', 'skipped', 'high'], ['50', 'false', 'true (runs)', 'mid'], ['35', 'false', 'false (else runs)', 'low']],
      experiment: {
        prompt: 'Contrast an inverted else-if chain and unlinked if statements against the ordered chain.',
        inputs: [
          {
            id: 'inverted-vs-ordered-chain',
            label: 'Inverted chain (>= 50 before >= 80) at 86',
            code: cppProgram('for (int s : {86, 50, 35}) {\n    if (s >= 50) std::cout << s << ":mid ";\n    else if (s >= 80) std::cout << s << ":high ";\n    else std::cout << s << ":low ";\n}'),
            observed: '86:mid 50:mid 35:low',
            explanation: 'At 86, the broader >= 50 branch matches first and exits the chain, making the >= 80 branch dead code.'
          },
          {
            id: 'missing-else-double-print',
            label: 'Independent ifs (missing else) run multiple branches',
            code: cppProgram('int score = 86;\nif (score >= 80) std::cout << "high ";\nif (score >= 50) std::cout << "mid";'),
            observed: 'high mid',
            explanation: 'Without else, the second if executes independently of the first, printing both labels for 86.'
          }
        ]
      },
      reflection: {
        question: 'In an if / else if / else chain, when is it safe to omit the upper-bound check like score < 80 inside the second branch?',
        answer: 'Whenever the earlier if already handled every score >= 80, reaching else if proves score < 80 automatically.'
      }
    }),
    block('cpp-branches-logic', 'Combine alternative and mandatory requirements', [
      'A gate requires a worker on site AND either a badge OR an escort, so someone writes worker && badge || escort without parentheses. When worker is false and escort is true, the gate opens anyway! Why did omitting parentheses break the rule?',
      'In C++, logical NOT (!) binds tightest, logical AND (&&) binds tighter than logical OR (||), and both && and || evaluate left to right with short-circuiting. Without parentheses, worker && badge || escort groups as (worker && badge) || escort, letting an escort bypass the mandatory worker check.',
      'Wrap alternatives in explicit parentheses—worker && (badge || escort)—so C++ checks worker first: if worker is false, && short-circuits immediately and skips evaluating badge || escort altogether. Always place guards (such as divisor != 0 or !v.empty()) on the left of &&.'
    ], cppProgram('bool worker = true;\nbool badge = false;\nbool escort = true;\nif (worker && (badge || escort)) { std::cout << "enter"; }\nelse { std::cout << "wait"; }'), 'enter',
    io('cp-cpp-logic', 'cpp-branches-logic', 'Read online, ticket, and overrideFlag as 0 or 1. Print go if online and at least one of the other flags is on. Otherwise print wait.',
      ['online', 'ticket', 'overrideFlag'], 'if (online && (ticket || overrideFlag)) { std::cout << "go"; }\nelse { std::cout << "wait"; }',
      [['1 0 1', 'go', 'Override while online'], ['0 1 1', 'wait', 'Offline despite both flags'], ['1 0 0', 'wait', 'No authorizing flag']],
      'Online status is required. The other two flags are alternatives in a grouped expression.'), undefined, {
      predict: 'Evaluate (badge || escort) when badge=false and escort=true, then combine with worker=true.',
      subgoals: [
        { lines: [4, 6], label: 'Bind mandatory flag worker and alternative flags' },
        { lines: [7, 8], label: 'Group (badge || escort) inside mandatory worker && ...' }
      ],
      columns: ['worker', 'badge', 'escort', 'worker && (badge || escort)', 'worker && badge || escort'],
      rows: [
        ['true', 'false', 'true', 'true -> enter', 'true'],
        ['false', 'false', 'true', 'false -> wait (short-circuit)', 'true (bug!)'],
        ['true', 'false', 'false', 'false -> wait', 'false']
      ],
      experiment: {
        prompt: 'Expose operator precedence when worker=false and test short-circuit guard order.',
        inputs: [
          {
            id: 'precedence-missing-parens',
            label: 'Unparenthesized worker && badge || escort when worker=false',
            code: cppProgram('bool worker = false, badge = false, escort = true;\nstd::cout << (worker && (badge || escort)) << " " << (worker && badge || escort) << "\\n";'),
            observed: '0 1',
            explanation: '&& binds tighter than ||, so unparenthesized code parses as (worker && badge) || escort, evaluating to 1 even with worker=false.'
          },
          {
            id: 'short-circuit-guard',
            label: 'Left operand of && guards safe division',
            code: cppProgram('for (int n : {0, 3}) {\n    if (n != 0 && 12 / n > 2) std::cout << n << ":ok ";\n    else std::cout << n << ":skip ";\n}'),
            observed: '0:skip 3:ok',
            explanation: 'When n is 0, n != 0 is false so && short-circuits immediately and never executes 12 / 0.'
          }
        ]
      },
      reflection: {
        question: 'Why must a safety check such as !values.empty() appear on the left side of && rather than the right side?',
        answer: 'C++ evaluates && left to right and skips the right operand whenever the left is false; placing the guard second would index an empty container before testing empty().'
      }
    })
  ], [
    choice('q-cpp-staff', 'cpp-branches-compare', 'A workshop admits visitors at age 16 or older. Which expression sends a visitor to the too-young line?',
      ['age <= 16', 'age < 16', 'age == 16'], 1, 'A person aged exactly 16 qualifies. The rejection comparison is strict.',
      { mistakes: { 0: 'age <= 16 rejects 16-year-olds, who should be admitted.', 2: 'age == 16 only catches 16-year-olds and admits ages below 16.' } }),
    predict('q-cpp-late-bus', 'cpp-branches-order', cppProgram('int delay = 16;\nif (delay >= 5) { std::cout << "note"; }\nelse if (delay >= 15) { std::cout << "call"; }\nelse { std::cout << "none"; }'), 'note',
      'The >= 5 branch already matches, so the later branch cannot run.'),
    choice('q-cpp-receipt', 'cpp-branches-logic', 'A receipt is ready when payment succeeded and the printer is not jammed. Which condition matches?',
      ['paid || !jammed', '!paid && jammed', 'paid && !jammed'], 2,
      'Payment is mandatory, and the exclamation mark reverses the jammed flag.',
      { mistakes: { 0: '|| prints a receipt even when unpaid as long as the printer is unjammed.', 1: '!paid && jammed triggers only when unpaid AND jammed.' } }),
    io('q-cpp-noise', 'cpp-branches-order', 'Read level. Print mute for 0, quiet for 1 through 3, and loud for 4 or more. Inputs are nonnegative.',
      ['level'], 'if (level == 0) { std::cout << "mute"; }\nelse if (level <= 3) { std::cout << "quiet"; }\nelse { std::cout << "loud"; }',
      [['0', 'mute', 'Silence'], ['1', 'quiet', 'Lower quiet bound'], ['3', 'quiet', 'Upper quiet bound'], ['4', 'loud', 'First loud value']],
      'Handle silence first. The quiet range then starts at one because zero already took its branch.'),
    predict('q-cpp-missing-flag', 'cpp-branches-logic', cppProgram('bool ready = false;\nbool priority = true;\nbool approved = false;\nif (ready || (priority && approved)) { std::cout << "start"; }\nelse { std::cout << "hold"; }'), 'hold',
      'Ready is false and the priority route requires approval too.')
  ]),
  chapter('cpp-loops', 'inspection', [
    block('cpp-loops-bounds', 'Trace the start, test, and update of a for loop', [
      'Why does changing < to <= in for (int i = 2; i < 8; i += 2) print an extra number, while starting i at 10 runs zero times instead of once? Beginners often assume a loop runs at least once or treats the stop limit as the last visited value.',
      'A C++ for loop executes in four strict steps (ES.70): (1) run the initializer int i = 2 once; (2) test i < 8 before every visit, including the first; (3) run the loop body when true; (4) run the update i += 2 at the closing brace and return to step 2. The variable i belongs to the loop scope and vanishes when the loop exits.',
      'With i < 8, visits occur at 2, 4, and 6; after 6, the update computes 8, which fails 8 < 8 and ends the loop. Always test a zero-visit range (like i = 10; i < 8) and exact endpoint equality (i <= 8 vs i < 8).'
    ], cppProgram('for (int i = 2; i < 8; i += 2) {\n    std::cout << i << " ";\n}'), '2 4 6',
    predict('cp-cpp-bounds', 'cpp-loops-bounds', cppProgram('int last = 0;\nfor (int n = 1; n <= 5; n += 2) { last = n; }\nstd::cout << last;'), 5,
      'The inclusive test gives visits at 1, 3, and 5. last retains the value from the final visit.'), undefined, {
      predict: 'Before running, list every value of i that passes i < 8, and predict what i equals when the loop finally exits.',
      subgoals: [
        { lines: [4, 4], label: 'Initialize i = 2 once, test i < 8, and step by 2' },
        { lines: [5, 5], label: 'Print each visited i inside the loop body' }
      ],
      columns: ['Visit', 'i at test', 'i < 8?', 'Printed', 'i after i += 2'],
      rows: [
        ['1', '2', 'true', '2', '4'],
        ['2', '4', 'true', '4', '6'],
        ['3', '6', 'true', '6', '8'],
        ['Exit', '8', 'false', '—', 'loop ends']
      ],
      experiment: {
        prompt: 'Compare strict < against inclusive <= at 8, and verify a zero-visit loop.',
        inputs: [
          {
            id: 'strict-vs-inclusive-bound',
            label: 'Contrast i < 8 vs i <= 8',
            code: cppProgram('std::cout << "<8: ";\nfor (int i = 2; i < 8; i += 2) std::cout << i << " ";\nstd::cout << "| <=8: ";\nfor (int i = 2; i <= 8; i += 2) std::cout << i << " ";'),
            observed: '<8: 2 4 6 | <=8: 2 4 6 8',
            explanation: 'Changing < to <= adds one final visit at i == 8 before i += 2 pushes i to 10.'
          },
          {
            id: 'zero-visit-loop',
            label: 'Zero-visit loop: condition false on entry',
            code: cppProgram('int visits = 0;\nfor (int i = 10; i < 8; i += 2) ++visits;\nstd::cout << "visits=" << visits << "\\n";'),
            observed: 'visits=0',
            explanation: 'Because 10 < 8 is tested before the first pass and fails immediately, the body runs zero times.'
          }
        ]
      },
      reflection: {
        question: 'In for (int i = 2; i < 8; i += 2), what happens if code after the closing brace tries to print i?',
        answer: 'It fails to compile: declaring int i inside the for header limits i’s scope strictly to the loop header and body.'
      }
    }),
    block('cpp-loops-total', 'Maintain an accumulator across loop visits', [
      'Suppose a loop intends to add 1 + 2 + 3 = 6, yet prints only 3—or fails to compile with "undeclared identifier total"! Why does placing int total = 0; inside the loop braces destroy both the partial sum and visibility after the loop?',
      'In C++, every pair of curly braces defines a block scope (ES.20, ES.70). A variable declared inside a loop body is created fresh on every pass and destroyed at the closing brace, so main() cannot read it afterward. Even resetting an outer total = 0 inside the loop wipes out every prior visit except the last.',
      'Follow the three-step accumulator pattern: (1) declare and initialize int total = 0; once BEFORE the loop; (2) update total += n inside the body; (3) read total AFTER the loop. When zero iterations run, the pre-loop initializer ensures total cleanly equals 0.'
    ], cppProgram('int total = 0;\nfor (int n = 1; n <= 3; ++n) { total += n; }\nstd::cout << total;'), '6',
    explain('cp-cpp-accumulator', 'cpp-loops-total', 'Why would moving int total = 0 inside the loop prevent this program from printing the full result afterward?',
      'A name declared inside the body has scope only there, so main cannot print it after the loop. Resetting an outer total inside the body would also discard earlier contributions.'), undefined, {
      predict: 'Trace total across n = 1, 2, 3. On which pass would resetting total = 0 inside the body first diverge from 6?',
      subgoals: [
        { lines: [4, 4], label: 'Declare and initialize total = 0 once in outer scope' },
        { lines: [5, 5], label: 'Accumulate n across visits 1, 2, 3' },
        { lines: [6, 6], label: 'Print completed total (6) after loop exits' }
      ],
      columns: ['Visit n', 'total before', 'total += n', 'total after'],
      rows: [
        ['Before loop', '—', 'init 0', '0'],
        ['n = 1', '0', '0 + 1', '1'],
        ['n = 2', '1', '1 + 2', '3'],
        ['n = 3', '3', '3 + 3', '6']
      ],
      walkthrough: {
        id: 'walk-cpp-loops-total',
        title: 'Follow outer accumulator persistence vs loop-scoped counter n',
        purpose: 'See how total lives outside the loop braces while n updates inside the loop scope.',
        code: [
          'int total = 0;',
          'for (int n = 1; n <= 3; ++n) {',
          '    total += n;',
          '}',
          'std::cout << total;'
        ],
        steps: [
          { title: 'Initialize outer accumulator once', line: 1,
            memory: [{ label: 'main: total', value: '0', tag: 'updated' }],
            note: 'total lives in main’s outer scope, so it survives every pass.',
            predict: 'What value does loop variable n start with at line 2?' },
          { title: 'Pass 1: add n = 1 to total', line: 3,
            memory: [{ label: 'for: n', value: '1' }, { label: 'main: total', value: '1', tag: 'updated' }],
            note: '1 <= 3 is true; 0 + 1 stores 1 into outer total.',
            predict: 'Before pass 2, does total reset to 0 or keep 1?' },
          { title: 'Pass 2: carry 1 and add n = 2', line: 3,
            memory: [{ label: 'for: n', value: '2' }, { label: 'main: total', value: '3', tag: 'changed' }],
            note: 'Outer total kept 1 across iterations, so 1 + 2 gives 3.',
            predict: 'What will total equal after pass 3 (n = 3)?' },
          { title: 'Pass 3: carry 3 and add n = 3', line: 3,
            memory: [{ label: 'for: n', value: '3' }, { label: 'main: total', value: '6', tag: 'changed' }],
            note: '++n pushes n to 4, which fails 4 <= 3 and exits the loop scope.',
            predict: 'Which variables remain in scope at line 5?' },
          { title: 'Exit loop and print outer total', line: 5,
            memory: [{ label: 'main: total', value: '6' }, { label: 'for: n', value: 'out of scope' }, { label: 'stdout', value: '6', tag: 'updated' }],
            note: 'n is gone at the closing brace, while main’s total retains 6 and prints.' }
        ]
      },
      experiment: {
        prompt: 'Contrast outer initialization against resetting total inside the body and a zero-visit loop.',
        inputs: [
          {
            id: 'inner-reset-bug',
            label: 'Resetting total = 0 inside loop discards earlier passes',
            code: cppProgram('int outer = 0, buggy = 0;\nfor (int n = 1; n <= 3; ++n) {\n    outer += n;\n    buggy = 0; buggy += n;\n}\nstd::cout << "outer=" << outer << " buggy=" << buggy << "\\n";'),
            observed: 'outer=6 buggy=3',
            explanation: 'Resetting buggy = 0 inside the loop wipes out passes 1 and 2, leaving only the final value 3.'
          },
          {
            id: 'zero-visit-safe-default',
            label: 'Empty range preserves starting 0',
            code: cppProgram('int total = 0;\nfor (int n = 5; n <= 3; ++n) { total += n; }\nstd::cout << total << "\\n";'),
            observed: '0',
            explanation: 'Because 5 <= 3 is false before pass 1, total remains at its safe initialized default 0.'
          }
        ]
      },
      reflection: {
        question: 'If you forget the = 0 in int total; before a loop, what happens when total += n; runs on pass 1?',
        answer: 'total starts with indeterminate garbage rather than 0, making every subsequent += result undefined behaviour (ES.20).'
      }
    }),
    block('cpp-loops-filter', 'Update a counter only for qualifying visits', [
      'A task asks for the sum of multiples of 3 up to 10 (3 + 6 + 9 = 18), yet a solution prints 3 because it wrote ++matches instead of total += n! Separating "which values are visited" from "what each match adds" prevents mixing up counting and summing.',
      'In the loop-and-filter template (ES.70), the for header generates each candidate integer in sequence, and an if inside the braces acts as a gate: only qualifying candidates update the accumulator. Counting matches increments by 1 (++matches), whereas summing adds the candidate itself (total += n).',
      'Watch interval bounds carefully: when first > last (for instance 8 through 5), n <= last is false on entry, so zero iterations execute and the initialized counter cleanly returns 0 without any special-case branch.'
    ], cppProgram('int matches = 0;\nfor (int n = 1; n <= 10; ++n) {\n    if (n % 3 == 0) { ++matches; }\n}\nstd::cout << matches;'), '3',
    io('cp-cpp-count', 'cpp-loops-filter', 'Count the even integers from first through last inclusive. Print zero if first is greater than last.',
      ['first', 'last'], 'int count = 0;\nfor (int n = first; n <= last; ++n) { if (n % 2 == 0) { ++count; } }\nstd::cout << count;',
      [['1 6', 3, 'Several even integers'], ['8 8', 1, 'Single even integer'], ['8 5', 0, 'Empty interval']],
      'Visit each integer in the range exactly once. Increment the count when its remainder modulo 2 is zero.'), undefined, {
      predict: 'Which values of n in 1..10 satisfy n % 3 == 0, and what would print if ++matches were replaced with matches += n ?',
      subgoals: [
        { lines: [4, 4], label: 'Initialize counter matches = 0 before loop' },
        { lines: [5, 7], label: 'Generate 1..10 and increment matches only when n % 3 == 0' },
        { lines: [8, 8], label: 'Print total matching count (3)' }
      ],
      columns: ['n', 'n % 3 == 0', 'matches (++count)', 'sum if total += n'],
      rows: [['1, 2', 'false', '0', '0'], ['3', 'true', '1', '3'], ['4, 5', 'false', '1', '3'], ['6', 'true', '2', '9'], ['9', 'true', '3', '18']],
      experiment: {
        prompt: 'Contrast counting matches vs summing matching values, and check an inverted empty interval.',
        inputs: [
          {
            id: 'count-vs-sum-multiples',
            label: 'Count (++matches) vs sum (total += n) on multiples of 3',
            code: cppProgram('int matches = 0, total = 0;\nfor (int n = 1; n <= 10; ++n) {\n    if (n % 3 == 0) { ++matches; total += n; }\n}\nstd::cout << "count=" << matches << " sum=" << total << "\\n";'),
            observed: 'count=3 sum=18',
            explanation: 'The filter condition n % 3 == 0 is identical, while ++matches counts 3 values and total += n sums 3 + 6 + 9 = 18.'
          },
          {
            id: 'empty-interval-8-to-5',
            label: 'Empty interval (first = 8, last = 5) yields 0',
            code: cppProgram('int first = 8, last = 5, count = 0;\nfor (int n = first; n <= last; ++n) { if (n % 2 == 0) ++count; }\nstd::cout << count << "\\n";'),
            observed: '0',
            explanation: 'Because 8 <= 5 fails immediately, the loop makes zero visits and prints 0.'
          }
        ]
      },
      reflection: {
        question: 'In a loop counting even numbers from first to last, why does n % 2 == 0 work for both positive and negative integers while n % 2 == 1 would miss odd negatives?',
        answer: 'In C++, (-3) % 2 is -1, not 1! Testing n % 2 == 0 for even and n % 2 != 0 for odd works reliably for all signed ints.'
      }
    })
  ], [
    predict('q-cpp-last-visit', 'cpp-loops-bounds', cppProgram('int last = -1;\nfor (int n = 8; n >= 3; n -= 2) { last = n; }\nstd::cout << last;'), 4,
      'The visits are 8, 6, and 4. The update after 4 gives 2, which fails the test.'),
    predict('q-cpp-prod', 'cpp-loops-total', cppProgram('int value = 2;\nfor (int i = 0; i < 3; ++i) { value *= 2; }\nstd::cout << value;'), 16,
      'There are three visits, so the value progresses from 2 to 4 to 8 to 16.'),
    choice('q-cpp-empty-visit', 'cpp-loops-bounds', 'Which loop makes no visits?',
      ['for (int i = 2; i < 2; ++i)', 'for (int i = 2; i <= 2; ++i)', 'for (int i = 2; i < 3; ++i)'], 0,
      'The initializer sets i to 2. A strict comparison with 2 then fails before the first body visit.',
      { mistakes: { 1: '2 <= 2 is true on entry, so it visits i = 2 once.', 2: '2 < 3 is true on entry, so it visits i = 2 once.' } }),
    io('q-cpp-sum-odd', 'cpp-loops-filter', 'Read limit. Add the positive odd integers up to and including limit, and print their sum. For limit = 0 print 0.',
      ['limit'], 'int total = 0;\nfor (int n = 1; n <= limit; ++n) { if (n % 2 != 0) { total += n; } }\nstd::cout << total;',
      [['7', 16, 'Includes odd upper bound'], ['6', 9, 'Even upper bound'], ['0', 0, 'No contributors'], ['1', 1, 'One contributor']],
      'Each odd integer contributes its own value. Counting matches would answer a different question.'),
    choice('q-cpp-total-scope', 'cpp-loops-total', 'Where should a total be declared if it must keep earlier contributions and be printed after the loop?',
      ['Inside the body before every addition.', 'Before the loop.', 'After the loop, initialized to zero.'], 1,
      'Declaring it before the loop gives it both the required scope and one starting value.',
      { mistakes: { 0: 'Declaring inside the body resets total every pass and hides it after the closing brace.', 2: 'Declaring after the loop means the loop body cannot see or update total.' } })
  ]),
  chapter('cpp-functions', 'delivery', [
    block('cpp-functions-parameters', 'Bind call arguments to parameters by position', [
      'Suppose main defines int total = 14, used = 4; and calls missing(used, total) where missing begins int missing(int total, int used). Even though the caller and callee names are identical, missing receives 4 in total and 14 in used, returning -10! Why did C++ ignore the variable names?',
      'In C++, each function call creates its own callee stack frame whose parameter boxes bind strictly by argument position—first argument to first parameter, second argument to second parameter (F.15–F.16). Parameter names are purely local to the callee frame.',
      'For small built-in types like int, each parameter receives an independent copy of its argument value, so mutating a parameter inside the helper never alters the caller’s variables. Always check argument order at every call site, especially when two parameters share the same type.'
    ], '#include <iostream>\nint cost(int count, int unit) {\n    return count * unit;\n}\nint main() {\n    std::cout << cost(3, 7);\n}', '21',
    predict('cp-cpp-bind', 'cpp-functions-parameters', '#include <iostream>\nint delta(int oldValue, int newValue) { return newValue - oldValue; }\nint main() { std::cout << delta(8, 5); }', -3,
      'The first argument is oldValue and the second is newValue. The calculation is 5 minus 8.'), undefined, {
      predict: 'Before running, match each argument in cost(3, 7) to its parameter box inside cost.',
      subgoals: [
        { lines: [2, 4], label: 'Declare return type int and positional parameters (count, unit)' },
        { lines: [5, 7], label: 'Pass 3 and 7 by position from main and print return value' }
      ],
      columns: ['Call', '1st param (count)', '2nd param (unit)', 'Returned'],
      rows: [['cost(3, 7)', '3', '7', '21'], ['delta(8, 5) [old, new]', 'oldValue = 8', 'newValue = 5', '-3']],
      experiment: {
        prompt: 'Verify positional binding when caller variable names match parameters in reverse, and check parameter copy isolation.',
        inputs: [
          {
            id: 'positional-over-names',
            label: 'Positional binding ignores caller variable names',
            code: '#include <iostream>\nint delta(int oldV, int newV) { return newV - oldV; }\nint main() {\n    int oldV = 10, newV = 3;\n    std::cout << delta(oldV, newV) << " " << delta(newV, oldV) << "\\n";\n}',
            observed: '-7 7',
            explanation: 'delta(newV, oldV) passes 3 into parameter oldV and 10 into parameter newV—names in main do not match names across frames.'
          },
          {
            id: 'value-param-isolation',
            label: 'Modifying an int parameter does not mutate caller',
            code: '#include <iostream>\nint bump(int n) { n += 5; return n; }\nint main() {\n    int x = 4;\n    int y = bump(x);\n    std::cout << "x=" << x << " y=" << y << "\\n";\n}',
            observed: 'x=4 y=9',
            explanation: 'n holds a copy of x inside bump’s frame; adding 5 changes only n and returns 9 while caller x stays 4.'
          }
        ]
      },
      reflection: {
        question: 'Why can the C++ compiler catch calling cost(3) with one argument, yet compile cost(unit, count) silently when both arguments are ints?',
        answer: 'The compiler checks parameter count and types, which still match (int, int) when swapped; only careful reading and asymmetric test cases like delta(8, 5) catch swapped arguments.'
      }
    }),
    block('cpp-functions-return', 'Use returned values in another expression', [
      'A classic mistake in beginner code is writing std::cout << n * 2; inside an int function instead of return n * 2;. The value appears on screen, yet int subtotal = doubleIt(7); either refuses to compile (on void) or exhibits undefined behaviour if the non-void function falls off its closing brace!',
      'Think of std::cout as a one-way whiteboard that prints text to standard output without handing anything back to the caller (F.20). By contrast, return terminates the callee frame immediately and places a typed value directly into the caller expression that made the call.',
      'Because doubleIt(7) evaluates to the integer 14, callers can store it (int subtotal = doubleIt(7);), compose calls (doubleIt(doubleIt(3))), or verify it directly in unit tests. Every path through a non-void function must execute a return statement.'
    ], '#include <iostream>\nint doubleIt(int n) { return n * 2; }\nint main() {\n    int subtotal = doubleIt(7);\n    std::cout << subtotal + 3;\n}', '17',
    explain('cp-cpp-return', 'cpp-functions-return', 'Why should doubleIt use return instead of printing the doubled number inside the helper?',
      'The caller needs an integer for subtotal. Printing a value has a visible side effect but does not provide that integer to the caller.'), undefined, {
      predict: 'Trace what doubleIt(7) hands back to subtotal on line 4 before line 5 prints subtotal + 3.',
      subgoals: [
        { lines: [2, 2], label: 'Return n * 2 directly to caller without printing' },
        { lines: [4, 5], label: 'Bind returned 14 in subtotal, add 3, and print 17' }
      ],
      columns: ['Call step', 'Callee action', 'Returned value', 'main state'],
      rows: [
        ['doubleIt(7)', 'Computes 7 * 2 = 14', '14', 'subtotal = 14'],
        ['std::cout << subtotal + 3', '—', '—', 'prints 17']
      ],
      walkthrough: {
        id: 'walk-cpp-functions-return',
        title: 'Follow return values across callee and caller frames',
        purpose: 'Distinguish handing a value back through return from printing onto stdout.',
        code: [
          'int doubleIt(int n) {',
          '    return n * 2;',
          '}',
          'int main() {',
          '    int subtotal = doubleIt(7);',
          '    std::cout << subtotal + 3;',
          '}'
        ],
        steps: [
          { title: 'Enter doubleIt(7) callee frame', line: 1,
            memory: [{ label: 'doubleIt: n', value: '7', tag: 'updated' }, { label: 'main: subtotal', value: 'waiting' }],
            note: 'Argument 7 binds to parameter n in doubleIt’s new stack frame.',
            predict: 'Does doubleIt print anything to stdout when return n * 2 executes?' },
          { title: 'Return 14 and pop callee frame', line: 2,
            memory: [{ label: 'return slot', value: '14', tag: 'changed' }, { label: 'stdout', value: '(empty)' }],
            note: 'return exits doubleIt immediately, passing 14 back without touching stdout.',
            predict: 'What does main store in subtotal on line 5?' },
          { title: 'Store returned 14 in subtotal', line: 5,
            memory: [{ label: 'main: subtotal', value: '14', tag: 'updated' }, { label: 'doubleIt frame', value: 'popped' }],
            note: 'main receives 14 as the value of doubleIt(7) and initializes subtotal.',
            predict: 'What single number does line 6 write to stdout?' },
          { title: 'Compute subtotal + 3 and write to stdout', line: 6,
            memory: [{ label: 'main: subtotal', value: '14' }, { label: 'stdout', value: '17', tag: 'changed' }],
            note: 'Caller adds 3 to 14 and prints 17.' }
        ]
      },
      experiment: {
        prompt: 'Contrast composable return helpers against a void helper that prints directly.',
        inputs: [
          {
            id: 'nested-return-composition',
            label: 'Compose returned values: doubleIt(doubleIt(3)) + 1',
            code: '#include <iostream>\nint doubleIt(int n) { return n * 2; }\nint main() { std::cout << doubleIt(doubleIt(3)) + 1 << "\\n"; }',
            observed: '13',
            explanation: 'Inner doubleIt(3) returns 6, outer doubleIt(6) returns 12, and + 1 produces 13.'
          },
          {
            id: 'void-prints-cannot-compose',
            label: 'void helper writes stdout instead of returning a value',
            code: '#include <iostream>\nvoid showDouble(int n) { std::cout << n * 2 << " "; }\nint main() {\n    showDouble(7);\n    std::cout << "(cannot assign void to int)\\n";\n}',
            observed: '14 (cannot assign void to int)',
            explanation: 'showDouble prints 14 to stdout, but produces no value for a caller expression or variable.'
          }
        ]
      },
      reflection: {
        question: 'Why can a testable C++ helper return an int while leaving all std::cout calls in main() or the test driver?',
        answer: 'Separating computation from I/O (F.20) lets the driver call the function directly across many inputs and assert its exact return values.'
      }
    }),
    block('cpp-functions-guard', 'Return a special value before the normal calculation', [
      'Suppose bill(int hours) returns 3 + 5 * hours without checking hours <= 0. Calling bill(0) charges a $3 base fee for zero hours, and bill(-2) yields -7! How can a function cleanly refuse edge cases without nesting the whole calculation inside an else?',
      'A guard clause is an early if (...) return ...; at the top of a function that exits immediately when a special or invalid case holds (F.15, F.20). Because return pops the callee frame at once, statements below the guard never run on that call.',
      'Placing guards first keeps the main formula flat and easy to verify. Always check that every branch—both the guard and the fallback path—returns a value matching the return type, and test exact threshold equality such as hours == 0 or cost == covered.'
    ], '#include <iostream>\nint bill(int hours) {\n    if (hours <= 0) { return 0; }\n    return 3 + 5 * hours;\n}\nint main() { std::cout << bill(0) << " " << bill(2); }', '0 13',
    coding('cp-cpp-guard', 'cpp-functions-guard', 'Complete int extra(int cost, int covered). Return the excess cost or zero if the cost is covered.',
      'int extra(int cost, int covered) {\n    return 0;\n}', 'int extra(int cost, int covered) {\n    if (cost <= covered) { return 0; }\n    return cost - covered;\n}',
      [['11 5', 6, 'Excess cost'], ['5 5', 0, 'Exactly covered'], ['2 5', 0, 'Fully covered']],
      'Return zero early when there is no excess. Otherwise the excess is cost minus covered.', scalarDriver('extra', ['cost', 'covered'])), undefined, {
      predict: 'Trace bill(0) and bill(2): which lines execute for 0, and which execute for 2?',
      subgoals: [
        { lines: [2, 3], label: 'Guard special case hours <= 0 with early return 0' },
        { lines: [4, 4], label: 'Compute 3 + 5 * hours only when guard passed' },
        { lines: [6, 6], label: 'Test both guarded (0) and ordinary (2) paths' }
      ],
      columns: ['Call', 'hours <= 0', 'Path taken', 'Returned'],
      rows: [['bill(0)', 'true', 'Early guard returns 0 immediately', '0'], ['bill(2)', 'false', 'Skips guard, computes 3 + 5 * 2', '13']],
      experiment: {
        prompt: 'Compare guarded vs unguarded bill across 0 and -2, and check exact boundary cost == covered.',
        inputs: [
          {
            id: 'guarded-vs-unguarded',
            label: 'With vs without early guard on hours = 0 and -2',
            code: '#include <iostream>\nint safeBill(int h) { if (h <= 0) return 0; return 3 + 5 * h; }\nint rawBill(int h) { return 3 + 5 * h; }\nint main() {\n    for (int h : {-2, 0, 2}) std::cout << h << ":" << safeBill(h) << "/" << rawBill(h) << " ";\n}',
            observed: '-2:0/-7 0:0/3 2:13/13',
            explanation: 'Without the guard, 0 charges 3 and -2 produces -7; the early guard handles both cleanly before the formula.'
          },
          {
            id: 'exact-covered-boundary',
            label: 'Exact equality cost == covered returns 0',
            code: '#include <iostream>\nint extra(int cost, int covered) { if (cost <= covered) return 0; return cost - covered; }\nint main() { std::cout << extra(5, 5) << " " << extra(2, 5) << " " << extra(11, 5) << "\\n"; }',
            observed: '0 0 6',
            explanation: 'At exact equality (5, 5), the guard returns 0 just like (2, 5), avoiding negative excess on any covered input.'
          }
        ]
      },
      reflection: {
        question: 'Why does writing if (hours <= 0) return 0; followed by return 3 + 5 * hours; still work identically without an else keyword?',
        answer: 'Once return 0; executes, the function terminates immediately, so execution only reaches the second return when hours <= 0 was false.'
      }
    })
  ], [
    predict('q-cpp-argument-order', 'cpp-functions-parameters', '#include <iostream>\nint missing(int total, int used) { return total - used; }\nint main() {\n    int total = 14;\n    int used = 4;\n    std::cout << missing(used, total);\n}', -10,
      'The call passes 4 first and 14 second. Caller variable names do not change parameter positions.'),
    choice('q-cpp-return-v-print', 'cpp-functions-return', 'Which statement in an int helper gives the caller a value that can be used in total = fee(8) + 3?',
      ['std::cout << amount;', 'return amount;', 'int copy = amount;'], 1, 'The return statement passes amount to the caller.',
      { mistakes: { 0: 'std::cout writes text to stdout without returning any value to the caller expression.', 2: 'Creating a local variable only lives inside the callee frame and returns nothing.' } }),
    predict('q-cpp-early-zero', 'cpp-functions-guard', '#include <iostream>\nint batches(int count, int size) {\n    if (size == 0) { return -1; }\n    return count / size;\n}\nint main() { std::cout << batches(6, 0); }', -1,
      'The zero-size branch returns immediately, before division.'),
    coding('q-cpp-cap', 'cpp-functions-guard', 'Write int credit(int minutes, int cap). Return minutes unless it exceeds cap. Do not add a main function.',
      'int credit(int minutes, int cap) {\n    return 0;\n}', 'int credit(int minutes, int cap) {\n    if (minutes > cap) { return cap; }\n    return minutes;\n}',
      [['15 10', 10, 'Above cap'], ['7 10', 7, 'Below cap'], ['10 10', 10, 'At cap'], ['7 0', 0, 'Zero cap']],
      'Return the bound when the input exceeds it. The normal path returns the input.', scalarDriver('credit', ['minutes', 'cap'])),
    predict('q-cpp-calls-combined', 'cpp-functions-return', '#include <iostream>\nint addFee(int n) { return n + 2; }\nint main() { std::cout << addFee(addFee(6)) - 1; }', 9,
      'The inner call yields 8. The outer call yields 10. The caller subtracts 1.')
  ]),
  chapter('cpp-vectors', 'count-zero', [
    block('cpp-vectors-index', 'Predict accesses and updates to a vector', [
      'Suppose a 3-element vector readings tries readings[readings.size()], or an empty vector computes readings.size() - 1 expecting -1! Instead of raising an IndexError like Python, C++ [i] performs NO bounds check at runtime (undefined behaviour), and empty.size() - 1 wraps unsigned std::size_t around to 4294967295 on 32-bit WASI (Core Guidelines ES.107, SL.con.1–SL.con.4)!',
      'Model std::vector<int> as a small header (holding size and storage pointer) managing a contiguous row of int boxes indexed 0 through size() - 1. Assigning readings[1] = 3 overwrites slot 1 in place; readings.push_back(8) appends a new slot at the back and raises size() by 1; readings.back() reads the final slot.',
      'Unlike unchecked [i], readings.at(i) validates bounds at runtime and aborts cleanly if out of range, while readings.empty() safely checks size() == 0. Always verify !readings.empty() before calling front() or subtracting 1 from size(), and verify size() >= 2 before indexing readings[1].'
    ], cppProgram('std::vector<int> readings{5, 7, 9};\nreadings[1] = 3;\nreadings.push_back(8);\nstd::cout << readings[1] << " " << readings.back();', ['vector']), '3 8',
    predict('cp-cpp-index', 'cpp-vectors-index', cppProgram('std::vector<int> labels{6, 1, 4};\nlabels[0] = labels.back();\nlabels.push_back(2);\nstd::cout << labels[0] + labels.back();', ['vector']), 6,
      'The first item becomes 4 before the append, and the new last item becomes 2.'), undefined, {
      predict: 'Trace readings slot by slot after readings[1] = 3 and readings.push_back(8). What are size() and back() at the end?',
      subgoals: [
        { lines: [5, 5], label: 'Initialize 3-slot vector {5, 7, 9}' },
        { lines: [6, 7], label: 'Overwrite slot 1 with 3, then push_back(8) to grow size to 4' },
        { lines: [8, 8], label: 'Print slot 1 (3) and last element via back() (8)' }
      ],
      columns: ['Statement', 'Slots', 'size()', 'Valid indices'],
      rows: [
        ['readings{5, 7, 9}', '[5, 7, 9]', '3', '0..2'],
        ['readings[1] = 3;', '[5, 3, 9]', '3', '0..2'],
        ['readings.push_back(8);', '[5, 3, 9, 8]', '4', '0..3']
      ],
      experiment: {
        prompt: 'Inspect vector size growth and unsigned size() - 1 underflow on an empty vector.',
        inputs: [
          {
            id: 'growth-and-back',
            label: 'Track size() and back() before and after push_back',
            code: cppProgram('std::vector<int> v{5, 7, 9};\nstd::cout << "before:" << v.size() << "," << v.back();\nv[1] = 3;\nv.push_back(8);\nstd::cout << " after:" << v.size() << "," << v.back() << "\\n";', ['vector']),
            observed: 'before:3,9 after:4,8',
            explanation: 'push_back appends at index size() and increases size() from 3 to 4, making 8 the new back().'
          },
          {
            id: 'empty-size-underflow',
            label: 'Unsigned size() - 1 wraps on an empty vector (ES.107)',
            code: cppProgram('std::vector<int> empty;\nstd::size_t wrapped = empty.size() - 1;\nstd::cout << "empty=" << empty.empty() << " wrapped=" << wrapped << "\\n";', ['vector', 'cstddef']),
            observed: 'empty=1 wrapped=4294967295',
            explanation: 'Because size() is unsigned (size_t), 0 - 1 wraps modulo 2^32 to 4294967295 instead of -1—always check !empty() first.'
          }
        ]
      },
      reflection: {
        question: 'Why does checking values.size() >= 2 guarantee values[1] is in bounds, whereas !values.empty() does not?',
        answer: '!values.empty() only proves size() >= 1 (index 0 exists); index 1 is the second element, so it requires at least 2 elements.'
      }
    }),
    block('cpp-vectors-collect', 'Scan values and append the qualifying results in order', [
      'Suppose values holds {4, -1, 4, 2} and a helper filters values >= 4. Declaring std::vector<int> kept; inside the loop loses the first 4 on every iteration, while removing duplicates drops the second real measurement!',
      'Pass read-only collections using const std::vector<int>& values so C++ shares read access to the caller’s vector with zero element copies (F.16, SL.con.1–SL.con.3). Initialize the output vector std::vector<int> kept; ONCE before the loop, then visit each element in order using for (int n : values).',
      'Inside the loop, test the original input element first and call kept.push_back(n) (or transformed n + 1) only when it qualifies. Order and duplicates are preserved automatically, and an empty input or all-rejected input skips push_back and returns an empty vector.'
    ], cppProgram('std::vector<int> values{4, -1, 4, 2};\nstd::vector<int> kept;\nfor (int n : values) { if (n >= 4) { kept.push_back(n); } }\nstd::cout << kept.size();', ['vector']), '2',
    explain('cp-cpp-collect', 'cpp-vectors-collect', 'Why is kept declared before the loop? Explain what would happen to the first match if a new vector were created on each visit.',
      'The result outlives individual visits, so the second matching 4 joins the first. A fresh vector on each visit has no record of the earlier 4.'), undefined, {
      predict: 'Trace values {4, -1, 4, 2}: why is kept.size() equal to 2 instead of 1, and what happens if values is {} ?',
      subgoals: [
        { lines: [5, 6], label: 'Bind input vector and initialize kept outside loop' },
        { lines: [7, 7], label: 'Filter >= 4 and append matching duplicates in order' },
        { lines: [8, 8], label: 'Print collected count (2)' }
      ],
      columns: ['Visit n', 'n >= 4', 'kept after visit'],
      rows: [
        ['4 (first)', 'true', '{4}'],
        ['-1', 'false', '{4}'],
        ['4 (second)', 'true', '{4, 4}'],
        ['2', 'false', '{4, 4}']
      ],
      experiment: {
        prompt: 'Verify duplicate preservation, empty/no-match returns, and inner-vector reset bug.',
        inputs: [
          {
            id: 'duplicates-and-empty',
            label: 'Preserves duplicate 4s and returns size 0 on empty/no-match',
            code: '#include <iostream>\n#include <vector>\nstd::vector<int> keepGe4(const std::vector<int>& values) {\n    std::vector<int> kept;\n    for (int n : values) if (n >= 4) kept.push_back(n);\n    return kept;\n}\nint main() {\n    auto a = keepGe4({4, -1, 4, 2}), b = keepGe4({}), c = keepGe4({1, 2});\n    std::cout << a.size() << " " << b.size() << " " << c.size() << "\\n";\n}',
            observed: '2 0 0',
            explanation: 'Both 4s append independently (size 2), while empty and all-rejected vectors cleanly return size 0.'
          },
          {
            id: 'inner-kept-loses-prior',
            label: 'Recreating kept inside loop loses earlier matches',
            code: cppProgram('std::vector<int> values{4, -1, 4, 2};\nfor (int n : values) {\n    std::vector<int> kept;\n    if (n >= 4) kept.push_back(n);\n    std::cout << n << ":" << kept.size() << " ";\n}', ['vector']),
            observed: '4:1 -1:0 4:1 2:0',
            explanation: 'A vector declared inside the loop body resets to size 0 on every pass, dropping earlier matches (4:1 again at the second 4, then 2:0) and staying invisible outside.'
          }
        ]
      },
      reflection: {
        question: 'Why does const std::vector<int>& values work better than std::vector<int> values as a parameter when filtering or summing?',
        answer: 'const& reads the caller’s vector directly without copying all its elements, while preventing accidental mutation (F.16).'
      }
    }),
    block('cpp-vectors-stop', 'Guard empty access and stop scanning at a marker', [
      'Calling values[0] or values.front() on an empty vector {} triggers undefined behaviour, while writing continue instead of break on a sentinel marker 0 skips only that marker and keeps counting later entries! How do empty guards and early exits prevent both silent defects?',
      'A sentinel scan halts immediately at the first marker (if (n == 0) break;), leaving every trailing element unvisited (Core Guidelines SL.con.1–SL.con.3). Unlike continue (which skips only the current pass), break leaves the loop at once—separating {7, 2, 0, 9} -> 2 from continue -> 3.',
      'When accessing specific positions such as values[0] or values[1], guard first with if (values.empty()) or values.size() < 2 before indexing (ES.107). A range-for loop over {} runs zero passes cleanly, whereas firstOr({}) needs an explicit empty() guard so {} returns -1 while a real leading zero {0} still returns 0.'
    ], cppProgram('std::vector<int> values{7, 2, 0, 9};\nint count = 0;\nfor (int n : values) {\n    if (n == 0) { break; }\n    ++count;\n}\nstd::cout << count;', ['vector']), '2',
    coding('cp-cpp-empty', 'cpp-vectors-stop', 'Complete firstOr(const std::vector<int>& values). Return the first entry or -1 when empty. Sample input is the count followed by the values.',
      '#include <vector>\nint firstOr(const std::vector<int>& values) {\n    return 0;\n}', '#include <vector>\nint firstOr(const std::vector<int>& values) {\n    if (values.empty()) { return -1; }\n    return values[0];\n}',
      [['3 8 4 2', 8, 'First value exists'], ['0', -1, 'Empty input'], ['1 0', 0, 'First value is zero']],
      'Use the empty guard first. A nonempty vector always has index zero.', vectorDriver('firstOr')), undefined, {
      predict: 'Trace count for {7, 2, 0, 9}. Does the loop visit 9, and what happens if 0 is the first element?',
      subgoals: [
        { lines: [5, 6], label: 'Initialize input vector and count = 0' },
        { lines: [7, 10], label: 'Check sentinel n == 0 before incrementing; break immediately' },
        { lines: [11, 11], label: 'Print count before marker (2)' }
      ],
      columns: ['Visit', 'n', 'n == 0?', 'Action', 'count after'],
      rows: [
        ['1', '7', 'false', '++count', '1'],
        ['2', '2', 'false', '++count', '2'],
        ['3', '0', 'true', 'break (9 unvisited)', '2']
      ],
      walkthrough: {
        id: 'walk-cpp-vectors-stop',
        title: 'Trace sentinel break vs empty-vector guard',
        purpose: 'Watch break terminate the scan at 0 before 9 is ever read.',
        code: [
          'std::vector<int> values{7, 2, 0, 9};',
          'int count = 0;',
          'for (int n : values) {',
          '    if (n == 0) { break; }',
          '    ++count;',
          '}',
          'std::cout << count;'
        ],
        steps: [
          { title: 'Initialize vector and counter', line: 2,
            memory: [{ label: 'values', value: '[7, 2, 0, 9] (size=4)' }, { label: 'count', value: '0', tag: 'updated' }],
            note: 'count starts at 0 before visiting any slots.',
            predict: 'After visiting 7 and 2, what does count hold?' },
          { title: 'Visit slot 0 (7) and slot 1 (2)', line: 5,
            memory: [{ label: 'n', value: '2 (slot 1)' }, { label: 'count', value: '2', tag: 'updated' }],
            note: 'Both 7 and 2 pass n != 0, advancing count to 2.',
            predict: 'When slot 2 (n = 0) runs line 4, does ++count execute?' },
          { title: 'Hit sentinel 0 and break immediately', line: 4,
            memory: [{ label: 'n', value: '0 (slot 2)' }, { label: 'control', value: 'break -> exit loop', tag: 'changed' }, { label: 'count', value: '2' }],
            note: 'break exits the loop before ++count runs; slot 3 (9) is never visited.',
            predict: 'What value prints at line 7?' },
          { title: 'Print final count before marker', line: 7,
            memory: [{ label: 'count', value: '2' }, { label: 'stdout', value: '2', tag: 'updated' }],
            note: 'Program prints 2 and ignores 9 after the sentinel.' }
        ]
      },
      experiment: {
        prompt: 'Contrast break vs continue on {7, 2, 0, 9} and test empty() guard on {} vs {0}.',
        inputs: [
          {
            id: 'break-vs-continue',
            label: 'break stops at 0 while continue still counts 9',
            code: cppProgram('std::vector<int> values{7, 2, 0, 9};\nint stopped = 0, skipped = 0;\nfor (int n : values) { if (n == 0) break; ++stopped; }\nfor (int n : values) { if (n == 0) continue; ++skipped; }\nstd::cout << "break=" << stopped << " continue=" << skipped << "\\n";', ['vector']),
            observed: 'break=2 continue=3',
            explanation: 'break ends the loop at 0 (excluding 9); continue skips only 0 and goes on to count 9.'
          },
          {
            id: 'empty-vs-leading-zero',
            label: 'Distinguish empty {} (-1) from valid first zero {0} (0)',
            code: '#include <iostream>\n#include <vector>\nint firstOr(const std::vector<int>& values) {\n    if (values.empty()) return -1;\n    return values[0];\n}\nint main() { std::cout << firstOr({}) << " " << firstOr({0}) << " " << firstOr({8, 4}) << "\\n"; }',
            observed: '-1 0 8',
            explanation: 'Checking empty() avoids UB on {} and cleanly separates missing input (-1) from a real leading 0.'
          }
        ]
      },
      reflection: {
        question: 'Why does firstOr return -1 for {} while still returning 0 when values is {0}?',
        answer: 'The empty() guard distinguishes "no element exists" from "the first element exists and happens to hold 0".'
      }
    })
  ], [
    predict('q-cpp-size-growth', 'cpp-vectors-index', cppProgram('std::vector<int> data{3, 8};\ndata.push_back(data[0] + 2);\nstd::cout << data.size() << " " << data.back();', ['vector']), '3 5',
      'Appending one item raises the size to 3 and stores 5 at the final position.'),
    choice('q-cpp-duplicates', 'cpp-vectors-collect', 'A loop appends every even item from {6, 3, 6, 8} to a fresh vector. Which result does it build?',
      ['{6, 8}', '{6, 6, 8}', '{8, 6, 6}'], 1, 'The loop visits both sixes and preserves the order of the original input.',
      { mistakes: { 0: 'push_back does not deduplicate; both sixes satisfy the test and are appended.', 2: 'push_back appends in input order, not reversed.' } }),
    predict('q-cpp-break-before', 'cpp-vectors-stop', cppProgram('std::vector<int> input{5, 2, -1, 6};\nint sum = 0;\nfor (int value : input) {\n    if (value < 0) { break; }\n    sum += value;\n}\nstd::cout << sum;', ['vector']), 7,
      'The first negative ends the scan before it is added, and the loop never reaches 6.'),
    coding('q-cpp-adjust', 'cpp-vectors-collect', 'Write std::vector<int> raised(const std::vector<int>& values). Add 1 to each strictly positive input, returning the transformed values in order. Skip zero and negatives.',
      '#include <vector>\nstd::vector<int> raised(const std::vector<int>& values) {\n    return {};\n}',
      '#include <vector>\nstd::vector<int> raised(const std::vector<int>& values) {\n    std::vector<int> result;\n    for (int n : values) { if (n > 0) { result.push_back(n + 1); } }\n    return result;\n}',
      [['5 0 3 -1 3 6', '4 4 7', 'Filter and transform'], ['0', '', 'Empty vector'], ['2 -1 0', '', 'Nothing qualifies']],
      'Test the original value first, then append its transformed result for each match.', vectorDriver('raised', true)),
    choice('q-cpp-access', 'cpp-vectors-stop', 'Which test safely allows reading values[1]?',
      ['values.size() >= 1', '!values.empty()', 'values.size() >= 2'], 2,
      'Index one is the second element, which requires at least two items.',
      { mistakes: { 0: 'A vector of size 1 only has valid index 0; values[1] is out of bounds.', 1: '!empty() only guarantees size() >= 1, not 2.' } })
  ]),
  chapter('cpp-debug', 'allocation', [
    block('cpp-debug-phase', 'Distinguish compiler errors, runtime errors, and wrong results', [
      'A program compiles cleanly with zero Clang errors, yet fails on empty input—or exits 0 and silently ships the wrong answer! Beginners often treat "it compiled" as "it works," or chase the fifth error message instead of the first.',
      'C++ separates failures into three phases: (1) Compile time, when Clang refuses syntax, missing headers, const violations, or undeclared typos like tota1 before generating an executable; (2) Runtime, when built code traps or aborts (such as checked empty.at(0)); and (3) Logic errors, when execution completes normally yet disagrees with the specification.',
      'Always fix the FIRST compiler diagnostic and rebuild because later diagnostics often cascade from the first typo (ES.20). Once built, verify bounds before indexing (SL.con.3) and test boundaries against the specification.'
    ], cppProgram('int total = 9;\nstd::cout << tota1;'), 'compile',
    { ...choice('cp-cpp-diagnostic', 'cpp-debug-phase', 'What should you fix first in this program?',
      ['The misspelled identifier in the print.', 'The output formatting.', 'The integer type of width.'], 0,
      'The name widh has no declaration. Match the use to width and compile again.',
      { snippet: cppProgram('int width = 6;\nstd::cout << widh;'), observed: 'compile' }),
      mistakes: {
        1: 'The compiler has not even produced an executable yet—output formatting cannot be the cause of an undeclared identifier error.',
        2: 'int width = 6; is valid C++; the error is that the next line spells widh instead of width.'
      } }, undefined, {
      predict: 'Which phase catches tota1 vs total before the program runs: compile time, runtime, or logic check?',
      subgoals: [
        { lines: [4, 4], label: 'Declare int total = 9' },
        { lines: [5, 5], label: 'Compiler flags undeclared typo tota1 before execution' }
      ],
      columns: ['Defect example', 'Phase', 'Observable symptom'],
      rows: [
        ['std::cout << tota1;', 'Compile time', 'Clang stops build at undeclared identifier'],
        ['empty_vec.at(0)', 'Runtime', 'Compiles cleanly, aborts during execution'],
        ['score > 30 for >= 30', 'Logic', 'Builds and exits 0, wrong answer at 30']
      ],
      experiment: {
        prompt: 'Verify how a program can compile and exit 0 with a logic bug, and how bounds checking catches runtime misses before .at() aborts.',
        inputs: [
          {
            id: 'clean-compile-logic-bug',
            label: 'Compiles and exits 0 yet fails logic at boundary 30',
            code: cppProgram('for (int score : {29, 30, 31}) {\n    std::cout << score << ":bug=" << (score > 30) << ",want=" << (score >= 30) << " ";\n}'),
            observed: '29:bug=0,want=0 30:bug=0,want=1 31:bug=1,want=1',
            explanation: 'Zero compiler errors and zero crashes, yet score > 30 silently rejects 30—showing why a clean compile never proves logic.'
          },
          {
            id: 'runtime-bounds-guard',
            label: 'Explicit bounds check intercepts empty-vector access cleanly',
            code: cppProgram('std::vector<int> v;\nstd::size_t idx = 0;\nif (idx < v.size()) std::cout << v.at(idx);\nelse std::cout << "blocked before runtime abort\\n";', ['vector']),
            observed: 'blocked before runtime abort',
            explanation: 'Calling v.at(0) unguarded passes compilation and fails at runtime; checking idx < v.size() intercepts it safely.'
          }
        ]
      },
      reflection: {
        question: 'Why should you fix only the very first compiler error when Clang reports five errors after one typo?',
        answer: 'One undeclared name or missing semicolon causes later lines to look broken to the parser; fixing the first error often eliminates the cascading messages.'
      }
    }),
    block('cpp-debug-trace', 'Find the first step where the actual state diverges', [
      'Suppose a loop meant to sum 2 + 3 + 4 = 9 prints 4 instead, yet passing a single-element range 2..2 prints 2 cleanly! How do you pinpoint the exact line causing a wrong output without guessing blindly?',
      'Build a step-by-step trace table on a small input comparing Expected state against Actual state at every pass (ES.20, ES.70). Stop at the VERY FIRST row where Actual diverges from Expected—the bug lives in the statement executed right before that row.',
      'Here, total = n agrees by coincidence on pass 1 (total becomes 2). Divergence begins on pass 2 (n = 3): Expected total is 2 + 3 = 5, whereas Actual overwrites total to 3. Repairing total = n; to total += n; fixes the divergence at its source.'
    ], cppProgram('int total = 0;\nfor (int n = 2; n <= 4; ++n) {\n    total = n;\n}\nstd::cout << total;'), '4',
    explain('cp-cpp-debug-trace', 'cpp-debug-trace', 'Which statement first erases a valid total, and on which visit does that first matter?',
      'total = n replaces the running sum. On the first visit it happens to produce 2. On the second it stores 3 instead of adding 3 to the earlier 2.'), undefined, {
      predict: 'Write Expected vs Actual total for n = 2, 3, 4. Which n first separates total = n from total += n ?',
      subgoals: [
        { lines: [4, 4], label: 'Initialize total = 0 before loop' },
        { lines: [5, 7], label: 'Locate overwriting statement total = n inside loop body' },
        { lines: [8, 8], label: 'Observe printed 4 instead of expected 9' }
      ],
      columns: ['Visit n', 'Expected total', 'Actual (total = n)', 'Diverges?'],
      rows: [
        ['2', '2', '2', 'No (coincidence)'],
        ['3', '5', '3', 'YES — overwrote 2!'],
        ['4', '9', '4', 'Still overwritten']
      ],
      experiment: {
        prompt: 'Print Expected vs Actual per pass to locate the first divergence, and see how a 1-visit input hides it.',
        inputs: [
          {
            id: 'first-divergence-trace',
            label: 'Compare expected vs actual step by step across n = 2..4',
            code: cppProgram('int expected = 0, actual = 0;\nfor (int n = 2; n <= 4; ++n) {\n    expected += n;\n    actual = n;\n    std::cout << "n=" << n << ":exp=" << expected << ",act=" << actual << " ";\n}'),
            observed: 'n=2:exp=2,act=2 n=3:exp=5,act=3 n=4:exp=9,act=4',
            explanation: 'Step n = 2 matches by accident (0 + 2 == 2); divergence appears immediately at n = 3 where 2 + 3 = 5 becomes 3.'
          },
          {
            id: 'single-item-hides-overwrite',
            label: 'Single-visit range (2..2) hides overwrite bug',
            code: cppProgram('int expected = 0, actual = 0;\nfor (int n = 2; n <= 2; ++n) { expected += n; actual = n; }\nstd::cout << expected << " " << actual << "\\n";'),
            observed: '2 2',
            explanation: 'A one-element test passes because nothing accumulated before n = 2; at least two passes are needed to expose total = n.'
          }
        ]
      },
      reflection: {
        question: 'Why is tracing a 3-item input by hand faster than making random edits when a program prints the wrong number?',
        answer: 'Random edits can break working logic elsewhere; pinpointing the first divergent row isolates the exact offending statement on evidence.'
      }
    }),
    block('cpp-debug-cases', 'Test a small repair against the failing edge case and ordinary cases', [
      'A developer writes return n % 2 != 0; inside a loop for hasOdd. It passes {3} and {2, 4}, so it ships—and fails {2, 7} because returning false on the first even item exits before ever reaching 7! Similarly, testing only 29 and 31 misses whether score > 30 should be score >= 30.',
      'In a search loop, finding a positive witness justifies an immediate return true / break (Core Guidelines SL.con.1, ES.70). Proving "no element matches" requires visiting every element, so return false belongs strictly AFTER the loop’s closing brace.',
      'Derive test cases from the specification rather than from your own code: include (1) empty input {}, (2) exact cutoff equality such as score == 30, (3) an ordinary non-matching input, and (4) a late match after non-matching entries. After one targeted repair, rerun both the failing edge case and the ordinary cases.'
    ], cppProgram('std::vector<int> values{2, 7};\nbool seen = false;\nfor (int n : values) {\n    if (n == 7) { seen = true; break; }\n}\nstd::cout << seen;', ['vector']), '1',
    coding('cp-cpp-debug-repair', 'cpp-debug-cases', 'Repair hasOdd so it returns 1 if any entry is odd, and 0 otherwise. Test a late match, no match, and an empty vector.',
      '#include <vector>\nint hasOdd(const std::vector<int>& values) {\n    for (int n : values) { return n % 2 != 0; }\n    return 0;\n}',
      '#include <vector>\nint hasOdd(const std::vector<int>& values) {\n    for (int n : values) { if (n % 2 != 0) { return 1; } }\n    return 0;\n}',
      [['3 2 4 5', 1, 'Late odd value'], ['2 4 8', 0, 'No odd value'], ['0', 0, 'Empty input']],
      'Return early only when a match has been found. Reaching the end proves there was no match.', vectorDriver('hasOdd')), undefined, {
      predict: 'Trace {2, 7}: what happens at n = 2 vs n = 7, and why must the default "not found" stay false until after the loop?',
      subgoals: [
        { lines: [5, 6], label: 'Initialize input {2, 7} and seen = false' },
        { lines: [7, 9], label: 'Set seen = true and break only when n == 7 matches' },
        { lines: [10, 10], label: 'Print result (1) after scan completes' }
      ],
      columns: ['Case', 'Early-return bug', 'Fixed search', 'Reason'],
      rows: [
        ['{2, 7}', '0 (exits at 2)', '1', 'Late match requires scanning past 2'],
        ['{2, 4}', '0', '0', 'No match reaches post-loop return 0'],
        ['{}', '0', '0', 'Empty input skips loop cleanly']
      ],
      experiment: {
        prompt: 'Contrast early-miss exit vs fixed search across {3}, {2, 4}, {2, 7}, {} and check a boundary case.',
        inputs: [
          {
            id: 'early-exit-vs-fixed',
            label: 'Early return on item 0 fails only on late match {2, 7}',
            code: '#include <iostream>\n#include <vector>\nint buggyOdd(const std::vector<int>& v) { for (int n : v) return n % 2 != 0; return 0; }\nint fixedOdd(const std::vector<int>& v) { for (int n : v) if (n % 2 != 0) return 1; return 0; }\nint main() {\n    for (auto v : {std::vector<int>{3}, {2, 4}, {2, 7}, {}}) {\n        std::cout << buggyOdd(v) << "/" << fixedOdd(v) << " ";\n    }\n}',
            observed: '1/1 0/0 0/1 0/0',
            explanation: '{3}, {2, 4}, and {} all agree; only a late odd value after an even item ({2, 7}) exposes the premature return.'
          },
          {
            id: 'spec-boundary-30',
            label: 'Boundary test at 30 exposes > vs >= defect',
            code: cppProgram('for (int s : {29, 30, 31}) std::cout << (s > 30) << "/" << (s >= 30) << " ";'),
            observed: '0/0 0/1 1/1',
            explanation: 'Testing 29 and 31 misses the defect; exact boundary 30 immediately separates > from >=.'
          }
        ]
      },
      reflection: {
        question: 'Why does a search loop need both a late-match test case and an empty-vector test case?',
        answer: 'A late match catches premature exits inside the loop, while an empty vector catches missing defaults or unguarded [0] indexing before the loop.'
      }
    })
  ], [
    choice('q-cpp-misspelled', 'cpp-debug-phase', 'What happens when this program is built and run?',
      ['It prints 8.', 'It reports an undeclared name while compiling.', 'It runs and reports an invalid index.'], 1,
      'The name limit exists, but limits does not. The compiler diagnoses that before the program starts.',
      { snippet: cppProgram('int limit = 8;\nstd::cout << limits + 1;'), observed: 'compile',
        mistakes: { 0: 'Clang refuses to build an executable when limits has no declaration.', 2: 'The failure occurs at compile time before any executable starts running.' } }),
    predict('q-cpp-replace', 'cpp-debug-trace', cppProgram('int total = 10;\nfor (int n = 1; n <= 3; ++n) {\n    total = total - n;\n    total = n;\n}\nstd::cout << total;'), 3,
      'The second assignment replaces the running value with the current n on each visit. The last visit leaves 3.'),
    choice('q-cpp-boundary-test', 'cpp-debug-cases', 'A check should accept scores of 30 and above but uses score > 30. Which input most directly exposes the bug?',
      ['29', '30', '31'], 1, 'The two comparisons disagree only at the exact boundary.',
      { mistakes: { 0: 'Both > 30 and >= 30 reject 29 (false).', 2: 'Both > 30 and >= 30 accept 31 (true).' } }),
    coding('q-cpp-debug-count', 'cpp-debug-cases', 'Repair countBelow so it counts every entry strictly below limit. Input is the vector size and its entries. The limit is fixed at 4 for this quiz.',
      '#include <vector>\nint countBelow(const std::vector<int>& values) {\n    int count = 0;\n    for (int n : values) {\n        if (n <= 4) { ++count; }\n        return count;\n    }\n    return 0;\n}',
      '#include <vector>\nint countBelow(const std::vector<int>& values) {\n    int count = 0;\n    for (int n : values) { if (n < 4) { ++count; } }\n    return count;\n}',
      [['4 8 2 4 3', 2, 'Later matches and equality'], ['1 4', 0, 'Equality excluded'], ['0', 0, 'Empty vector']],
      'Use the strict comparison and return once the scan is over.', vectorDriver('countBelow')),
    choice('q-cpp-runtime-class', 'cpp-debug-phase', 'A program builds successfully, then stops when it asks an empty vector for its checked element at(0). What kind of failure is that?',
      ['A compile error.', 'An execution-time failure.', 'A successful run with incorrect text.'], 1,
      'The code starts and then fails during checked element access, so this is a runtime failure.',
      { mistakes: { 0: 'The program compiled cleanly; the error happened only when at(0) ran on an empty vector.', 2: 'at(0) aborts execution rather than exiting normally with wrong output.' } })
  ])
]

const units = [
  unit('cpp-fundamentals', 'C++ fundamentals', ['cpp-values', 'cpp-branches', 'cpp-loops'], [
    predict('u1-cpp-order', 'cpp-values-input', cppProgram('int fixedFee = 7;\nint each = 3;\nint copies = 4;\nstd::cout << fixedFee + copies * each;'), 19,
      'Multiply the per-copy cost by the number of copies, then add the fee once.'),
    predict('u1-cpp-left', 'cpp-values-divide', cppProgram('int units = 9;\nint bundle = 4;\nstd::cout << units / bundle << " " << units % bundle;'), '2 1',
      'Two full bundles fit and one unit remains. Enter the quotient and remainder in the displayed order.',
      'Type the two integers printed, separated by a space.'),
    predict('u1-cpp-copied', 'cpp-values-state', cppProgram('int count = 3;\nint prior = count;\ncount += 5;\nprior += count;\nstd::cout << prior;'), 11,
      'count becomes 8. The copied prior is still 3 until its own update adds the new count.'),
    choice('u1-cpp-capacity', 'cpp-branches-compare', 'A room can be booked for at most 40 people. Which condition handles requests that must be rejected?',
      ['people >= 40', 'people <= 40', 'people > 40'], 2,
      'A group of 40 still fits. Rejection starts strictly above 40.',
      { mistakes: { 0: '40 is "at most 40" and still fits; >= 40 wrongly rejects 40.', 1: '<= 40 selects requests that fit rather than requests to reject.' } }),
    predict('u1-cpp-route', 'cpp-branches-order', cppProgram('int level = 2;\nif (level > 4) { std::cout << "red"; }\nelse if (level >= 2) { std::cout << "amber"; }\nelse { std::cout << "green"; }'), 'amber',
      'The first comparison fails. The second includes equality at 2.'),
    choice('u1-cpp-valve', 'cpp-branches-logic', 'A valve opens only if powered and either the timer or override is active. Which expression is correct?',
      ['(powered && timer) || override', 'powered && (timer || override)', 'powered || (timer && override)'], 1,
      'Power is required for both routes. Only the timer and override are alternatives.',
      { mistakes: { 0: 'That lets override open the valve even when powered is false.', 2: 'That lets powered alone open the valve with neither timer nor override.' } }),
    predict('u1-cpp-last', 'cpp-loops-bounds', cppProgram('int mark = 0;\nfor (int n = 3; n < 12; n += 4) { mark = n; }\nstd::cout << mark;'), 11,
      'The values visited are 3, 7, and 11. The next update produces 15 and stops the loop.'),
    predict('u1-cpp-stock', 'cpp-loops-total', cppProgram('int stock = 14;\nfor (int day = 1; day <= 3; ++day) { stock -= day; }\nstd::cout << stock;'), 8,
      'The visits remove 1, 2, and 3 from the same stored total.'),
    io('u1-cpp-keycard', 'cpp-loops-filter', 'Read first and end. Inspect each badge number from first up to but excluding end. Each badge divisible by 4 takes 3 minutes. All others take 1 minute. Print the total minutes.',
      ['first', 'end'], 'int total = 0;\nfor (int badge = first; badge < end; ++badge) {\n    if (badge % 4 == 0) { total += 3; } else { ++total; }\n}\nstd::cout << total;',
      [['3 6', 5, 'Mixed badge numbers'], ['4 5', 3, 'One longer inspection'], ['3 4', 1, 'Exclusive endpoint'], ['6 6', 0, 'Empty batch']],
      'Visit each badge once. The remainder selects which duration to add, and the accumulator stores the total.')
  ]),
  unit('cpp-programs', 'Building and debugging C++ programs', ['cpp-functions', 'cpp-vectors', 'cpp-debug'], [
    choice('u2-cpp-coverage', 'cpp-branches-compare', 'To guard against a sample smaller than three, which condition should return early?',
      ['count < 3', 'count <= 3', 'count == 3'], 0,
      'The guard includes all smaller counts. Three is sufficient and must stay on the normal path.',
      { mistakes: { 1: 'count <= 3 also rejects 3, which is already large enough.', 2: 'count == 3 misses 0, 1, and 2 while wrongly rejecting 3.' } }),
    predict('u2-cpp-binding', 'cpp-functions-parameters', '#include <iostream>\nint balance(int debit, int credit) { return credit - debit; }\nint main() {\n    std::cout << balance(5, 12) + balance(12, 5);\n}', 0,
      'The positions reverse between the calls. The returns 7 and -7 cancel.'),
    choice('u2-cpp-return', 'cpp-functions-return', 'An int helper currently writes its calculation to std::cout. What should the helper do to let the caller retain the result in a variable?',
      ['Print a newline afterward.', 'Increase the output length.', 'Return the computed integer.'], 2,
      'A return gives the caller an integer directly. Output text does not populate the caller’s variable.',
      { mistakes: { 0: 'Printing more characters to stdout still hands nothing back to the caller.', 1: 'Output formatting never fills a caller variable; only return does.' } }),
    predict('u2-cpp-edge', 'cpp-functions-guard', '#include <iostream>\nint credit(int n) {\n    if (n < 1) { return -5; }\n    return 2 * n;\n}\nint main() { std::cout << credit(0) << " " << credit(3); }', '-5 6',
      'Zero takes the early return. Three reaches the normal calculation.',
      'Type the two numbers printed, separated by a space.'),
    predict('u2-cpp-position', 'cpp-vectors-index', cppProgram('std::vector<int> ids{8, 6, 2};\nids[1] = ids[0];\nids.push_back(5);\nstd::cout << ids[1] + ids.back();', ['vector']), 13,
      'The middle element is replaced by 8. The last item is 5 after append.'),
    coding('u2-cpp-measurements', 'cpp-vectors-collect', 'Write std::vector<int> deduct(const std::vector<int>& values). For each input above 2, keep its value minus 2. Keep the order and duplicates.',
      '#include <vector>\nstd::vector<int> deduct(const std::vector<int>& values) {\n    return {};\n}',
      '#include <vector>\nstd::vector<int> deduct(const std::vector<int>& values) {\n    std::vector<int> result;\n    for (int value : values) { if (value > 2) { result.push_back(value - 2); } }\n    return result;\n}',
      [['5 8 2 5 8 0', '6 3 6', 'Order, duplicates, and threshold'], ['0', '', 'Empty input'], ['2 0 2', '', 'No qualifying values']],
      'Apply the threshold to the original input and append the adjusted value when it qualifies.', vectorDriver('deduct', true)),
    choice('u2-cpp-marker', 'cpp-vectors-stop', 'A scan stops on the first negative value. What happens to later zeroes or positive values after that first negative?',
      ['The loop skips the negative and resumes at the next value.', 'The loop never visits them.', 'The loop counts them a second time.'], 1,
      'Break ends the loop immediately. It does not merely skip one item.',
      { mistakes: { 0: 'Skipping one item and resuming is continue, not break.', 2: 'break exits the loop immediately without revisiting any elements.' } }),
    choice('u2-cpp-typo', 'cpp-debug-phase', 'What happens with this program?',
      ['The compiler reports an undeclared identifier.', 'The program runs and prints 15.', 'The program starts, then aborts.'], 0,
      'The output expression uses metres, while the declaration spells the name meters.',
      { snippet: cppProgram('int meters = 5;\nstd::cout << metres * 3;'), observed: 'compile',
        mistakes: { 1: 'Clang stops before producing an executable because metres is undeclared.', 2: 'The misspelling is caught at compile time, not runtime.' } }),
    coding('u2-cpp-window-sum', 'cpp-debug-cases', 'Repair aboveLimit. Return the sum of values strictly above 10 before the first negative marker. A marker itself and later values never contribute.',
      '#include <vector>\nint aboveLimit(const std::vector<int>& values) {\n    int total = 0;\n    for (int n : values) { if (n >= 10) { total += n; } }\n    return total;\n}',
      '#include <vector>\nint aboveLimit(const std::vector<int>& values) {\n    int total = 0;\n    for (int n : values) {\n        if (n < 0) { break; }\n        if (n > 10) { total += n; }\n    }\n    return total;\n}',
      [['5 10 12 8 -1 14', 12, 'Threshold and negative marker'], ['2 -3 19', 0, 'Marker first'], ['0', 0, 'Empty input'],
        ['4 3 11 14 10', 25, 'No marker']],
      'Stop before collecting a negative marker, and use a strict comparison so ten is excluded.', vectorDriver('aboveLimit'))
  ])
]
export const cppCourse = makeCourse(chapters, units)

