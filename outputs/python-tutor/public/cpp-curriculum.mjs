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
const block = (id, objective, prose, example, observed, checkpoint, input) =>
  tagged(id, { objective, prose, checkpoint, example: { code: example, observed, ...(input ? { execution: { input } } : {}) } })
const chapter = (id, practice, blocks, items) => {
  const title = cppSkills.find(skill => skill.id === id).title
  return tagged(id, { title, practice: id + '-' + practice, blocks, quiz: tagged(id + '-quiz', { title: title + ' quiz', items, chapter: id }) })
}
const unit = (id, title, members, items) =>
  tagged(id, { title, members, quiz: items && tagged(id + '-quiz', { title: title + ' quiz', items, unit: id }) })

const chapters = [
  chapter('cpp-values', 'crates', [
    block('cpp-values-input', 'Read integers and combine them in an expression', [
      'A C++ program starts in main. Lines ending in a semicolon usually declare a variable, assign a value, or perform an action. Braces mark the body of main. The iostream header provides std::cin for input and std::cout for output.',
      'int boxes{} declares an integer and starts it at zero. The input operation reads 4 into boxes and then 6 into perBox. The program multiplies those values and prints 24 followed by a newline.'
    ], cppProgram(readInts(['boxes', 'perBox']) + 'int pieces = boxes * perBox;\nstd::cout << pieces << "\\n";'), '24',
    predict('cp-cpp-input', 'cpp-values-input', cppProgram('int meters = 5;\nint extra = 3;\nstd::cout << meters * 2 + extra << "\\n";'), 13,
      'Both declarations store integers. Multiplication doubles 5 before addition adds 3.'), '4 6'),
    block('cpp-values-divide', 'Predict integer division and use a double for fractions', [
      'With two integer operands, / produces an integer quotient by discarding the fractional part. The % operator gives the remainder. For nonnegative counts, quotient answers how many complete groups fit and remainder answers how many items are left.',
      'Use double for fractional quantities. static_cast<double>(count) converts one operand before dividing. Assigning the result of integer division to a double afterward cannot recover a fraction already dropped.'
    ], cppProgram('int count = 7;\nint size = 2;\nstd::cout << count / size << " " << count % size << "\\n";\nstd::cout << static_cast<double>(count) / size << "\\n";'), '3 1\n3.5',
    explain('cp-cpp-division', 'cpp-values-divide', 'Explain why double average = 9 / 2; stores 4.0. What change to an operand would preserve the fraction?',
      'Both operands are int, so division yields the integer 4 before assignment converts it to double. Change 9 to 9.0 or cast an operand to double before division.')),
    block('cpp-values-state', 'Trace and edit assignments that update a stored value', [
      'Assignment with = evaluates the right side first and then replaces the value on the left. score += 3 is an update that adds three to the current score. A separate int initialized with the score keeps the copied value.',
      'Write down the two values after each line. Then edit the checkpoint to add the incoming number and remove the outgoing number from the same stored count.'
    ], cppProgram('int score = 6;\nint before = score;\nscore += 4;\nstd::cout << before << " " << score << "\\n";'), '6 10',
    io('cp-cpp-update', 'cpp-values-state', 'Finish the two updates. Increase balance by incoming, decrease it by outgoing, and keep the provided print statement.',
      ['balance', 'incoming', 'outgoing'], 'balance += incoming;\nbalance -= outgoing;\nstd::cout << balance << "\\n";',
      [['10 4 2', 12, 'Gain and loss'], ['1 0 1', 0, 'No gain'], ['2 5 0', 7, 'No loss']],
      'Update the same variable twice. The second update uses the value after the first.',
      '// Add the two updates.\nstd::cout << balance << "\\n";'))
  ], [
    predict('q-cpp-deposit', 'cpp-values-input', cppProgram('int deposit = 8;\nint daily = 3;\nint days = 4;\nstd::cout << deposit + daily * days << "\\n";'), 20,
      'The multiplication computes the daily charges for all four days. The deposit is added once.'),
    choice('q-cpp-fraction', 'cpp-values-divide', 'Both distance and time are int. Which calculation preserves a fractional speed such as 2.5?',
      ['double speed = distance / time;', 'double speed = static_cast<double>(distance) / time;', 'int speed = distance / time;'], 1,
      'Converting distance before division makes the division use fractional arithmetic.',
      { mistakes: { 0: 'The right side performs integer division before assigning to speed.' } }),
    predict('q-cpp-points', 'cpp-values-state', cppProgram('int points = 4;\nint initial = points;\npoints += initial;\npoints += 2;\nstd::cout << points - initial << "\\n";'), 6,
      'The two updates leave points at 10. initial still contains 4, so the difference is 6.'),
    io('q-cpp-packing', 'cpp-values-divide', 'Read the shelf length and positive box width. Print the number of complete boxes that fit and the unused length, in that order, separated by a space.',
      ['length', 'width'], 'std::cout << length / width << " " << length % width << "\\n";',
      [['23 6', '3 5', 'With leftover space'], ['16 4', '4 0', 'Exact fit'], ['4 7', '0 4', 'No boxes fit']],
      'Use integer division for the number of complete boxes, and remainder for the unused length.'),
    choice('q-cpp-update', 'cpp-values-state', 'The name total holds 9. What does total += 4; do?',
      ['Changes total to 4.', 'Computes 13 and stores it back in total.', 'Prints 13 without changing total.'], 1,
      'The compound assignment reads the old value, adds the right operand, and stores the result.')
  ]),
  chapter('cpp-branches', 'greenhouse', [
    block('cpp-branches-compare', 'Choose a comparison that handles the threshold',
      ['Comparisons produce a bool, either true or false. Use < or > for a strict threshold, <= or >= to include it, and == to compare equality. A single = assigns a value.',
        'The body of if runs when the comparison is true. The else body handles the other values. Follow the example at exactly its threshold.'],
      cppProgram('int stock = 5;\nif (stock <= 5) {\n    std::cout << "order";\n} else {\n    std::cout << "wait";\n}'), 'order',
      predict('cp-cpp-compare', 'cpp-branches-compare', cppProgram('int size = 9;\nif (size > 9) { std::cout << "big"; }\nelse { std::cout << "regular"; }'), 'regular',
        'The test is strict, so equality reaches the else branch.')),
    block('cpp-branches-order', 'Trace the first matching branch in a chain',
      ['An if / else if / else chain checks each condition in order. The first true test runs its body and ends the chain. An else catches what remains.',
        'Position a narrower upper range before a broader one when both would match high values. Read the example from top to bottom.'],
      cppProgram('int score = 86;\nif (score >= 80) { std::cout << "high"; }\nelse if (score >= 50) { std::cout << "mid"; }\nelse { std::cout << "low"; }'), 'high',
      explain('cp-cpp-order', 'cpp-branches-order', 'Explain why score >= 80 goes first. What would print for 86 if score >= 50 came first?',
        'Both conditions are true at 86. The first successful branch would print mid and skip the later test. Putting the narrower high range first gives 86 the intended label.')),
    block('cpp-branches-logic', 'Combine alternative and mandatory requirements',
      ['&& requires both conditions. || needs at least one. ! reverses a bool. Parentheses make the intended grouping visible.',
        'The example requires a worker on site plus either a badge or an escort. Trace the inner choice before checking the mandatory condition.'],
      cppProgram('bool worker = true;\nbool badge = false;\nbool escort = true;\nif (worker && (badge || escort)) { std::cout << "enter"; }\nelse { std::cout << "wait"; }'), 'enter',
      io('cp-cpp-logic', 'cpp-branches-logic', 'Read online, ticket, and overrideFlag as 0 or 1. Print go if online and at least one of the other flags is on. Otherwise print wait.',
        ['online', 'ticket', 'overrideFlag'], 'if (online && (ticket || overrideFlag)) { std::cout << "go"; }\nelse { std::cout << "wait"; }',
        [['1 0 1', 'go', 'Override while online'], ['0 1 1', 'wait', 'Offline despite both flags'], ['1 0 0', 'wait', 'No authorizing flag']],
        'Online status is required. The other two flags are alternatives in a grouped expression.'))
  ], [
    choice('q-cpp-staff', 'cpp-branches-compare', 'A workshop admits visitors at age 16 or older. Which expression sends a visitor to the too-young line?',
      ['age <= 16', 'age < 16', 'age == 16'], 1, 'A person aged exactly 16 qualifies. The rejection comparison is strict.'),
    predict('q-cpp-late-bus', 'cpp-branches-order', cppProgram('int delay = 16;\nif (delay >= 5) { std::cout << "note"; }\nelse if (delay >= 15) { std::cout << "call"; }\nelse { std::cout << "none"; }'), 'note',
      'The >= 5 branch already matches, so the later branch cannot run.'),
    choice('q-cpp-receipt', 'cpp-branches-logic', 'A receipt is ready when payment succeeded and the printer is not jammed. Which condition matches?',
      ['paid || !jammed', '!paid && jammed', 'paid && !jammed'], 2,
      'Payment is mandatory, and the exclamation mark reverses the jammed flag.'),
    io('q-cpp-noise', 'cpp-branches-order', 'Read level. Print mute for 0, quiet for 1 through 3, and loud for 4 or more. Inputs are nonnegative.',
      ['level'], 'if (level == 0) { std::cout << "mute"; }\nelse if (level <= 3) { std::cout << "quiet"; }\nelse { std::cout << "loud"; }',
      [['0', 'mute', 'Silence'], ['1', 'quiet', 'Lower quiet bound'], ['3', 'quiet', 'Upper quiet bound'], ['4', 'loud', 'First loud value']],
      'Handle silence first. The quiet range then starts at one because zero already took its branch.'),
    predict('q-cpp-missing-flag', 'cpp-branches-logic', cppProgram('bool ready = false;\nbool priority = true;\nbool approved = false;\nif (ready || (priority && approved)) { std::cout << "start"; }\nelse { std::cout << "hold"; }'), 'hold',
      'Ready is false and the priority route requires approval too.')
  ]),
  chapter('cpp-loops', 'inspection', [
    block('cpp-loops-bounds', 'Trace the start, test, and update of a for loop',
      ['A for loop runs its initializer once, tests its condition before each visit, and performs its update after each body visit. ++i adds one to i. A false test ends the loop, including before its first visit.',
        'Here the counter begins at 2 and advances by 2. Since i < 8 is strict, the body sees 2, 4, and 6.'],
      cppProgram('for (int i = 2; i < 8; i += 2) {\n    std::cout << i << " ";\n}'), '2 4 6',
      predict('cp-cpp-bounds', 'cpp-loops-bounds', cppProgram('int last = 0;\nfor (int n = 1; n <= 5; n += 2) { last = n; }\nstd::cout << last;'), 5,
        'The inclusive test gives visits at 1, 3, and 5. last retains the value from the final visit.')),
    block('cpp-loops-total', 'Maintain an accumulator across loop visits',
      ['An accumulator stores partial results. Initialize it once before the loop. Update it in the loop and read the completed result afterward.',
        'Trace total after adding 1, then 2, then 3. If no visit happens, the initial zero still gives a well-defined result.'],
      cppProgram('int total = 0;\nfor (int n = 1; n <= 3; ++n) { total += n; }\nstd::cout << total;'), '6',
      explain('cp-cpp-accumulator', 'cpp-loops-total', 'Why would moving int total = 0 inside the loop prevent this program from printing the full result afterward?',
        'A name declared inside the body has scope only there, so main cannot print it after the loop. Resetting an outer total inside the body would also discard earlier contributions.')),
    block('cpp-loops-filter', 'Update a counter only for qualifying visits',
      ['The loop decides which values to visit, and an if inside its body decides what to do for each. A counter adds one for each match. A total adds the quantity that matched.',
        'A remainder of zero when dividing by 3 means the current integer is a multiple of 3. The example counts three such integers.'],
      cppProgram('int matches = 0;\nfor (int n = 1; n <= 10; ++n) {\n    if (n % 3 == 0) { ++matches; }\n}\nstd::cout << matches;'), '3',
      io('cp-cpp-count', 'cpp-loops-filter', 'Count the even integers from first through last inclusive. Print zero if first is greater than last.',
        ['first', 'last'], 'int count = 0;\nfor (int n = first; n <= last; ++n) { if (n % 2 == 0) { ++count; } }\nstd::cout << count;',
        [['1 6', 3, 'Several even integers'], ['8 8', 1, 'Single even integer'], ['8 5', 0, 'Empty interval']],
        'Visit each integer in the range exactly once. Increment the count when its remainder modulo 2 is zero.'))
  ], [
    predict('q-cpp-last-visit', 'cpp-loops-bounds', cppProgram('int last = -1;\nfor (int n = 8; n >= 3; n -= 2) { last = n; }\nstd::cout << last;'), 4,
      'The visits are 8, 6, and 4. The update after 4 gives 2, which fails the test.'),
    predict('q-cpp-prod', 'cpp-loops-total', cppProgram('int value = 2;\nfor (int i = 0; i < 3; ++i) { value *= 2; }\nstd::cout << value;'), 16,
      'There are three visits, so the value progresses from 2 to 4 to 8 to 16.'),
    choice('q-cpp-empty-visit', 'cpp-loops-bounds', 'Which loop makes no visits?',
      ['for (int i = 2; i < 2; ++i)', 'for (int i = 2; i <= 2; ++i)', 'for (int i = 2; i < 3; ++i)'], 0,
      'The initializer sets i to 2. A strict comparison with 2 then fails before the first body visit.'),
    io('q-cpp-sum-odd', 'cpp-loops-filter', 'Read limit. Add the positive odd integers up to and including limit, and print their sum. For limit = 0 print 0.',
      ['limit'], 'int total = 0;\nfor (int n = 1; n <= limit; ++n) { if (n % 2 != 0) { total += n; } }\nstd::cout << total;',
      [['7', 16, 'Includes odd upper bound'], ['6', 9, 'Even upper bound'], ['0', 0, 'No contributors'], ['1', 1, 'One contributor']],
      'Each odd integer contributes its own value. Counting matches would answer a different question.'),
    choice('q-cpp-total-scope', 'cpp-loops-total', 'Where should a total be declared if it must keep earlier contributions and be printed after the loop?',
      ['Inside the body before every addition.', 'Before the loop.', 'After the loop, initialized to zero.'], 1,
      'Declaring it before the loop gives it both the required scope and one starting value.')
  ]),
  chapter('cpp-functions', 'delivery', [
    block('cpp-functions-parameters', 'Bind call arguments to parameters by position',
      ['The header int cost(int count, int unit) declares an integer return type and two integer parameters. The argument order at the call determines which parameter receives each value.',
        'The call supplies 3 to count and 7 to unit. The local parameters are available inside the function body.'],
      '#include <iostream>\nint cost(int count, int unit) {\n    return count * unit;\n}\nint main() {\n    std::cout << cost(3, 7);\n}', '21',
      predict('cp-cpp-bind', 'cpp-functions-parameters', '#include <iostream>\nint delta(int oldValue, int newValue) { return newValue - oldValue; }\nint main() { std::cout << delta(8, 5); }', -3,
        'The first argument is oldValue and the second is newValue. The calculation is 5 minus 8.')),
    block('cpp-functions-return', 'Use returned values in another expression',
      ['return passes a value back to the caller and ends the current call. Printing sends text to output. A function with an int return type should return a number on every path.',
        'The example stores the first returned value in subtotal and adds something in main. The helper performs no printing.'],
      '#include <iostream>\nint doubleIt(int n) { return n * 2; }\nint main() {\n    int subtotal = doubleIt(7);\n    std::cout << subtotal + 3;\n}', '17',
      explain('cp-cpp-return', 'cpp-functions-return', 'Why should doubleIt use return instead of printing the doubled number inside the helper?',
        'The caller needs an integer for subtotal. Printing a value has a visible side effect but does not provide that integer to the caller.')),
    block('cpp-functions-guard', 'Return a special value before the normal calculation',
      ['An early return handles a special case and prevents later statements from executing. Write the normal calculation underneath and check that every path returns an int.',
        'For this checkpoint and other function-only tasks, the runner supplies main. Define the requested function and use Run to call it with the displayed sample.'],
      '#include <iostream>\nint bill(int hours) {\n    if (hours <= 0) { return 0; }\n    return 3 + 5 * hours;\n}\nint main() { std::cout << bill(0) << " " << bill(2); }', '0 13',
      coding('cp-cpp-guard', 'cpp-functions-guard', 'Complete int extra(int cost, int covered). Return the excess cost or zero if the cost is covered.',
        'int extra(int cost, int covered) {\n    return 0;\n}', 'int extra(int cost, int covered) {\n    if (cost <= covered) { return 0; }\n    return cost - covered;\n}',
        [['11 5', 6, 'Excess cost'], ['5 5', 0, 'Exactly covered'], ['2 5', 0, 'Fully covered']],
        'Return zero early when there is no excess. Otherwise the excess is cost minus covered.', scalarDriver('extra', ['cost', 'covered'])))
  ], [
    predict('q-cpp-argument-order', 'cpp-functions-parameters', '#include <iostream>\nint missing(int total, int used) { return total - used; }\nint main() {\n    int total = 14;\n    int used = 4;\n    std::cout << missing(used, total);\n}', -10,
      'The call passes 4 first and 14 second. Caller variable names do not change parameter positions.'),
    choice('q-cpp-return-v-print', 'cpp-functions-return', 'Which statement in an int helper gives the caller a value that can be used in total = fee(8) + 3?',
      ['std::cout << amount;', 'return amount;', 'int copy = amount;'], 1, 'The return statement passes amount to the caller.'),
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
    block('cpp-vectors-index', 'Predict accesses and updates to a vector',
      ['A std::vector<int> holds integers in order and can grow. Include the vector header. Index 0 is the first element. The final index is size() minus one, or use back() for the last element.',
        'An indexed assignment replaces an element. push_back adds a new one at the end. Trace which value back() reads after the append.'],
      cppProgram('std::vector<int> readings{5, 7, 9};\nreadings[1] = 3;\nreadings.push_back(8);\nstd::cout << readings[1] << " " << readings.back();', ['vector']), '3 8',
      predict('cp-cpp-index', 'cpp-vectors-index', cppProgram('std::vector<int> labels{6, 1, 4};\nlabels[0] = labels.back();\nlabels.push_back(2);\nstd::cout << labels[0] + labels.back();', ['vector']), 6,
        'The first item becomes 4 before the append, and the new last item becomes 2.')),
    block('cpp-vectors-collect', 'Scan values and append the qualifying results in order',
      ['For (int n : values) visits the values directly. In a function header, const std::vector<int>& values gives read-only access to the caller’s vector without copying the whole collection.',
        'Create a separate result vector once, then append inside the matching branch. Duplicates are preserved because each matching input produces its own append.'],
      cppProgram('std::vector<int> values{4, -1, 4, 2};\nstd::vector<int> kept;\nfor (int n : values) { if (n >= 4) { kept.push_back(n); } }\nstd::cout << kept.size();', ['vector']), '2',
      explain('cp-cpp-collect', 'cpp-vectors-collect', 'Why is kept declared before the loop? Explain what would happen to the first match if a new vector were created on each visit.',
        'The result outlives individual visits, so the second matching 4 joins the first. A fresh vector on each visit has no record of the earlier 4.')),
    block('cpp-vectors-stop', 'Guard empty access and stop scanning at a marker',
      ['Use empty() or size() before accessing an element that might not exist. [] requires a valid index. at() checks the index but cannot create a missing item.',
        'A range loop already handles an empty vector by making no visits. Inside a scan, break ends that loop immediately. The code below counts the items before the first zero.'],
      cppProgram('std::vector<int> values{7, 2, 0, 9};\nint count = 0;\nfor (int n : values) {\n    if (n == 0) { break; }\n    ++count;\n}\nstd::cout << count;', ['vector']), '2',
      coding('cp-cpp-empty', 'cpp-vectors-stop', 'Complete firstOr(const std::vector<int>& values). Return the first entry or -1 when empty. Sample input is the count followed by the values.',
        '#include <vector>\nint firstOr(const std::vector<int>& values) {\n    return 0;\n}', '#include <vector>\nint firstOr(const std::vector<int>& values) {\n    if (values.empty()) { return -1; }\n    return values[0];\n}',
        [['3 8 4 2', 8, 'First value exists'], ['0', -1, 'Empty input'], ['1 0', 0, 'First value is zero']],
        'Use the empty guard first. A nonempty vector always has index zero.', vectorDriver('firstOr')))
  ], [
    predict('q-cpp-size-growth', 'cpp-vectors-index', cppProgram('std::vector<int> data{3, 8};\ndata.push_back(data[0] + 2);\nstd::cout << data.size() << " " << data.back();', ['vector']), '3 5',
      'Appending one item raises the size to 3 and stores 5 at the final position.'),
    choice('q-cpp-duplicates', 'cpp-vectors-collect', 'A loop appends every even item from {6, 3, 6, 8} to a fresh vector. Which result does it build?',
      ['{6, 8}', '{6, 6, 8}', '{8, 6, 6}'], 1, 'The loop visits both sixes and preserves the order of the original input.'),
    predict('q-cpp-break-before', 'cpp-vectors-stop', cppProgram('std::vector<int> input{5, 2, -1, 6};\nint sum = 0;\nfor (int value : input) {\n    if (value < 0) { break; }\n    sum += value;\n}\nstd::cout << sum;', ['vector']), 7,
      'The first negative ends the scan before it is added, and the loop never reaches 6.'),
    coding('q-cpp-adjust', 'cpp-vectors-collect', 'Write std::vector<int> raised(const std::vector<int>& values). Add 1 to each strictly positive input, returning the transformed values in order. Skip zero and negatives.',
      '#include <vector>\nstd::vector<int> raised(const std::vector<int>& values) {\n    return {};\n}',
      '#include <vector>\nstd::vector<int> raised(const std::vector<int>& values) {\n    std::vector<int> result;\n    for (int n : values) { if (n > 0) { result.push_back(n + 1); } }\n    return result;\n}',
      [['5 0 3 -1 3 6', '4 4 7', 'Filter and transform'], ['0', '', 'Empty vector'], ['2 -1 0', '', 'Nothing qualifies']],
      'Test the original value first, then append its transformed result for each match.', vectorDriver('raised', true)),
    choice('q-cpp-access', 'cpp-vectors-stop', 'Which test safely allows reading values[1]?',
      ['values.size() >= 1', '!values.empty()', 'values.size() >= 2'], 2,
      'Index one is the second element, which requires at least two items.')
  ]),
  chapter('cpp-debug', 'allocation', [
    block('cpp-debug-phase', 'Distinguish compiler errors, runtime errors, and wrong results',
      ['A compiler error stops the build, often with a source line and an error message. Fix the first clear diagnostic and rebuild. A runtime error happens after a build succeeds. Code can also run and print the wrong value.',
        'This example has a misspelled name. Run it to see a genuine compiler diagnostic, then compare the spelling in the declaration and the print expression.'],
      cppProgram('int total = 9;\nstd::cout << tota1;'), 'compile',
      choice('cp-cpp-diagnostic', 'cpp-debug-phase', 'What should you fix first in this program?',
        ['The misspelled identifier in the print.', 'The output formatting.', 'The integer type of width.'], 0,
        'The name widh has no declaration. Match the use to width and compile again.',
        { snippet: cppProgram('int width = 6;\nstd::cout << widh;'), observed: 'compile' })),
    block('cpp-debug-trace', 'Find the first step where the actual state diverges',
      ['A wrong result is easier to find with a small input. List the expected state after each step, then trace what the current code actually does. Focus the repair on the first difference.',
        'This example is meant to sum 2, 3, and 4, but returns 4. Watch the assignment in the second visit, where the total should increase from 2 to 5.'],
      cppProgram('int total = 0;\nfor (int n = 2; n <= 4; ++n) {\n    total = n;\n}\nstd::cout << total;'), '4',
      explain('cp-cpp-debug-trace', 'cpp-debug-trace', 'Which statement first erases a valid total, and on which visit does that first matter?',
        'total = n replaces the running sum. On the first visit it happens to produce 2. On the second it stores 3 instead of adding 3 to the earlier 2.')),
    block('cpp-debug-cases', 'Test a small repair against the failing edge case and ordinary cases',
      ['Make one targeted repair, rerun the smallest failing input, then check an ordinary input. Try equality at a boundary, an empty vector, and a match that appears after the first position.',
        'The corrected search below returns true as soon as it finds a match. The false return belongs after the loop because a later item might match.'],
      cppProgram('std::vector<int> values{2, 7};\nbool seen = false;\nfor (int n : values) {\n    if (n == 7) { seen = true; break; }\n}\nstd::cout << seen;', ['vector']), '1',
      coding('cp-cpp-debug-repair', 'cpp-debug-cases', 'Repair hasOdd so it returns 1 if any entry is odd, and 0 otherwise. Test a late match, no match, and an empty vector.',
        '#include <vector>\nint hasOdd(const std::vector<int>& values) {\n    for (int n : values) { return n % 2 != 0; }\n    return 0;\n}',
        '#include <vector>\nint hasOdd(const std::vector<int>& values) {\n    for (int n : values) { if (n % 2 != 0) { return 1; } }\n    return 0;\n}',
        [['3 2 4 5', 1, 'Late odd value'], ['2 4 8', 0, 'No odd value'], ['0', 0, 'Empty input']],
        'Return early only when a match has been found. Reaching the end proves there was no match.', vectorDriver('hasOdd')))
  ], [
    choice('q-cpp-misspelled', 'cpp-debug-phase', 'What happens when this program is built and run?',
      ['It prints 8.', 'It reports an undeclared name while compiling.', 'It runs and reports an invalid index.'], 1,
      'The name limit exists, but limits does not. The compiler diagnoses that before the program starts.',
      { snippet: cppProgram('int limit = 8;\nstd::cout << limits + 1;'), observed: 'compile' }),
    predict('q-cpp-replace', 'cpp-debug-trace', cppProgram('int total = 10;\nfor (int n = 1; n <= 3; ++n) {\n    total = total - n;\n    total = n;\n}\nstd::cout << total;'), 3,
      'The second assignment replaces the running value with the current n on each visit. The last visit leaves 3.'),
    choice('q-cpp-boundary-test', 'cpp-debug-cases', 'A check should accept scores of 30 and above but uses score > 30. Which input most directly exposes the bug?',
      ['29', '30', '31'], 1, 'The two comparisons disagree only at the exact boundary.'),
    coding('q-cpp-debug-count', 'cpp-debug-cases', 'Repair countBelow so it counts every entry strictly below limit. Input is the vector size and its entries. The limit is fixed at 4 for this quiz.',
      '#include <vector>\nint countBelow(const std::vector<int>& values) {\n    int count = 0;\n    for (int n : values) {\n        if (n <= 4) { ++count; }\n        return count;\n    }\n    return 0;\n}',
      '#include <vector>\nint countBelow(const std::vector<int>& values) {\n    int count = 0;\n    for (int n : values) { if (n < 4) { ++count; } }\n    return count;\n}',
      [['4 8 2 4 3', 2, 'Later matches and equality'], ['1 4', 0, 'Equality excluded'], ['0', 0, 'Empty vector']],
      'Use the strict comparison and return once the scan is over.', vectorDriver('countBelow')),
    choice('q-cpp-runtime-class', 'cpp-debug-phase', 'A program builds successfully, then stops when it asks an empty vector for its checked element at(0). What kind of failure is that?',
      ['A compile error.', 'An execution-time failure.', 'A successful run with incorrect text.'], 1,
      'The code starts and then fails during checked element access, so this is a runtime failure.')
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
      'A group of 40 still fits. Rejection starts strictly above 40.'),
    predict('u1-cpp-route', 'cpp-branches-order', cppProgram('int level = 2;\nif (level > 4) { std::cout << "red"; }\nelse if (level >= 2) { std::cout << "amber"; }\nelse { std::cout << "green"; }'), 'amber',
      'The first comparison fails. The second includes equality at 2.'),
    choice('u1-cpp-valve', 'cpp-branches-logic', 'A valve opens only if powered and either the timer or override is active. Which expression is correct?',
      ['(powered && timer) || override', 'powered && (timer || override)', 'powered || (timer && override)'], 1,
      'Power is required for both routes. Only the timer and override are alternatives.'),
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
      'The guard includes all smaller counts. Three is sufficient and must stay on the normal path.'),
    predict('u2-cpp-binding', 'cpp-functions-parameters', '#include <iostream>\nint balance(int debit, int credit) { return credit - debit; }\nint main() {\n    std::cout << balance(5, 12) + balance(12, 5);\n}', 0,
      'The positions reverse between the calls. The returns 7 and -7 cancel.'),
    choice('u2-cpp-return', 'cpp-functions-return', 'An int helper currently writes its calculation to std::cout. What should the helper do to let the caller retain the result in a variable?',
      ['Print a newline afterward.', 'Increase the output length.', 'Return the computed integer.'], 2,
      'A return gives the caller an integer directly. Output text does not populate the caller’s variable.'),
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
      'Break ends the loop immediately. It does not merely skip one item.'),
    choice('u2-cpp-typo', 'cpp-debug-phase', 'What happens with this program?',
      ['The compiler reports an undeclared identifier.', 'The program runs and prints 15.', 'The program starts, then aborts.'], 0,
      'The output expression uses metres, while the declaration spells the name meters.',
      { snippet: cppProgram('int meters = 5;\nstd::cout << metres * 3;'), observed: 'compile' }),
    coding('u2-cpp-window-sum', 'cpp-debug-cases', 'Repair aboveLimit. Return the sum of values strictly above 10 before the first negative marker. A marker itself and later values never contribute.',
      '#include <vector>\nint aboveLimit(const std::vector<int>& values) {\n    int total = 0;\n    for (int n : values) { if (n >= 10) { total += n; } }\n    return total;\n}',
      '#include <vector>\nint aboveLimit(const std::vector<int>& values) {\n    int total = 0;\n    for (int n : values) {\n        if (n < 0) { break; }\n        if (n > 10) { total += n; }\n    }\n    return total;\n}',
      [['5 10 12 8 -1 14', 12, 'Threshold and negative marker'], ['2 -3 19', 0, 'Marker first'], ['0', 0, 'Empty input'],
        ['4 3 11 14 10', 25, 'No marker']],
      'Stop before collecting a negative marker, and use a strict comparison so ten is excluded.', vectorDriver('aboveLimit'))
  ])
]
export const cppCourse = makeCourse(chapters, units)

