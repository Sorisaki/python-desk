import { block, choice, exercise, short } from './studio-defs.mjs'
import { cppCase, cppProgram } from './cpp-bank.mjs'

function extension(skill, target, title, text, code, observed, prompt, answer, feedback) {
  const id = skill + '-extension'
  return [skill, { ...block(id, title, [text], { code, observed },
    short(id + '-check', target, prompt, answer, feedback)), relatedObjective: target }]
}

export const extensions = Object.fromEntries([
  extension('expressions', 'expressions-order', 'Round after combining quantities',
    'Floor division with // rounds the quotient down. Combine the loads first when leftovers from one load can complete a box with leftovers from another.',
    'east = 7\nwest = 5\nprint((east + west) // 4)', '3',
    'If you floor-divide the two loads separately and then add the quotients, what do you get?', 2,
    '7 // 4 and 5 // 4 each produce one. Their remainders together would fill a third box.'),
  extension('conditionals', 'conditionals-boundary', 'Test both ends of an inclusive range',
    'A range that includes both endpoints needs equality at each boundary. Test the endpoint itself before testing a comfortably interior value.',
    'reading = 12\nprint(8 <= reading <= 12)', 'True',
    'If the last comparison changes from <= 12 to < 12, what Boolean prints?', 'False',
    'A strict upper comparison rejects exactly 12.'),
  extension('loops', 'loops-total', 'Keep a total valid with an empty loop',
    'An empty iterable never enters the loop body. Give the accumulator a meaning before the loop begins.',
    'total = 0\nfor price in []:\n    total += price\nprint(total)', '0',
    'What exception would print(total) raise if total had never been initialized?', 'NameError',
    'An assignment inside the loop cannot create the name when the body never runs.'),
  extension('functions', 'functions-return', 'Follow a return value into the caller',
    'A function can display a number and still return None. Trace what the caller receives independently of printed output.',
    'def display(amount):\n    print(amount)\n\nresult = display(8)\nprint(result)', '8\nNone',
    'What value gets stored in result?', 'None',
    'The function reaches its end without a return statement that supplies a value.'),
  extension('lists', 'lists-empty', 'Guard a short list before indexing',
    'Checking whether a list is nonempty only proves index 0 exists. To read index 1, first establish a length of at least two.',
    'values = [8]\nprint(values[1] if len(values) >= 2 else 0)', '0',
    'How many items are needed to safely access index 2?', 3, 'Indexes start at zero, so index 2 is the third item.'),
  extension('debugging', 'debugging-errors', 'Read the first failing operation',
    'The error identifies the operation Python reached. Look back to where the incompatible value was created.',
    'count = "7"\nprint(count + 1)', 'TypeError',
    'Which conversion creates an integer from the string count? Type the expression.', 'int(count)',
    'Convert the text reading before using it in integer arithmetic.'),
  extension('cpp-values', 'cpp-values-divide', 'Preserve a fraction before division',
    'Assigning an already truncated result to double cannot restore the fraction. Convert an operand before calculating.',
    cppProgram('double after = 7 / 2;\nstd::cout << after << " " << 7.0 / 2;'), '3 3.5',
    'What is the result of the integer expression 11 / 4?', 2, 'Both operands are integers, so the fractional part is discarded.'),
  extension('cpp-branches', 'cpp-branches-compare', 'Check the exact threshold',
    'For a rule that includes the limit, use an inclusive comparison and run a case exactly at the limit.',
    cppProgram('int weight = 15;\nif (weight <= 15) { std::cout << "fits"; } else { std::cout << "large"; }'), 'fits',
    'What prints if <= becomes < with the same input?', 'large', 'With a strict comparison, equality reaches else.'),
  extension('cpp-loops', 'cpp-loops-bounds', 'Trace the first failing loop condition',
    'The upper bound can be exclusive. Write the first value that fails the test as well as the values that enter.',
    cppProgram('for (int i = 2; i < 8; i += 3) { std::cout << i << " "; }'), '2 5',
    'What is the first value of i that fails the condition?', 8, 'After visiting 5 the update produces 8, which fails the strict comparison.'),
  extension('cpp-functions', 'cpp-functions-guard', 'Protect the calculation with an early return',
    'Check an argument before an operation that requires it to be valid. A return inside the guard exits the whole call.',
    '#include <iostream>\nint per(int total, int count) {\n    if (count == 0) { return -1; }\n    return total / count;\n}\nint main() { std::cout << per(8, 0); }', '-1',
    'What number would per(9, 2) return?', 4, 'It skips the guard and uses integer division.'),
  extension('cpp-vectors', 'cpp-vectors-stop', 'Handle an empty vector before reading its end',
    'Use empty() first. A vector with zero items has no valid last item.',
    cppProgram('std::vector<int> readings;\nstd::cout << (readings.empty() ? -1 : readings.back());', ['vector']), '-1',
    'What would this print if readings were initialized to {9, 2}?', 2, 'The vector is nonempty, so back() supplies the second and final item.'),
  extension('cpp-debug', 'cpp-debug-phase', 'Check the line before a compiler diagnostic',
    'The parser can discover a missing semicolon when the next statement begins. Inspect the preceding line as well as the highlighted token.',
    cppProgram('int total = 9\nstd::cout << total;'), 'compile',
    'Which punctuation mark belongs after the declaration? Type the mark.', ';',
    'Terminate the declaration with a semicolon before the output statement.')
])

export const debuggingStudies = {
  loops: { ...block('loops-reset-study', 'Trace the scope of a reset', [
    'A total per group resets once per group. A grand total starts before the outer loop and carries through both groups. Trace which loop owns each initialization.',
    'The first group adds 2 then 3, giving a subtotal of 5 and a grand total of 5. The second group starts its subtotal at zero and adds 4. The grand total is now 9.'
  ], { code: 'grand = 0\nfor group in [[2, 3], [4]]:\n    subtotal = 0\n    for n in group:\n        subtotal += n\n    grand += subtotal\n    print(subtotal, grand)', observed: '5 5\n4 9' },
  choice('cp-loop-reset-study', 'loops-total', 'A weekly report keeps a total across daily lists. It reports only the last day because weekly = 0 runs at the start of every day. Where should that initialization go?',
    ['Before the loop over days', 'Inside the loop over items for a day', 'After adding each day’s total'], 0, 'Initialize the weekly total once before the loop that accumulates days.')),
  relatedObjective: 'loops-total' },
  lists: { ...block('lists-copy-study', 'Trace an alias and a separate list', [
    'Assigning one list name to another copies the reference to the list. Appending through the new name still changes the shared list.',
    'Use copy() to create a separate outer list of the same elements. Follow each append to the list its name refers to. The elements here are numbers. With nested mutable objects, a shallow copy still shares the inner objects.'
  ], { code: 'original = [4]\nalias = original\nseparate = original.copy()\nalias.append(7)\nseparate.append(9)\nprint(original, separate)', observed: '[4, 7] [4, 9]' },
  exercise('cp-list-copy-study', 'lists-build',
    'Repair with_extra(values, item). Return a list with item appended and leave the original unchanged. Return both lists as [original, expanded] so the check can inspect both.',
    'def with_extra(values, item):\n    expanded = values\n    expanded.append(item)\n    return [values, expanded]',
    'def with_extra(values, item):\n    expanded = values.copy()\n    expanded.append(item)\n    return [values, expanded]',
    [{ fn: 'with_extra', args: [[2], 8], want: [[2], [2, 8]], label: 'Original remains separate', category: 'return' },
      { fn: 'with_extra', args: [[], 0], want: [[], [0]], label: 'Empty original', category: 'return' }],
    'Make a separate list before appending. The original name still refers to its untouched list.')),
  relatedObjective: 'lists-build' },
  'cpp-functions': { ...block('cpp-functions-search-study', 'Return the fallback only after the search', [
    'A return inside a loop ends both the loop and the function. Return immediately on a match. A failed comparison means this item missed, so the scan still needs to inspect later items.',
    'The broken search sees 2, rejects it, and returns -1 before reaching 7. The repaired search returns -1 only after all visits, so it returns 7 here. An empty vector reaches the same fallback.'
  ], { code: '#include <iostream>\n#include <vector>\nint broken(const std::vector<int>& nums) {\n    for (int n : nums) { if (n > 5) return n; return -1; }\n    return -1;\n}\nint repaired(const std::vector<int>& nums) {\n    for (int n : nums) { if (n > 5) return n; }\n    return -1;\n}\nint main() { std::cout << broken({2, 7}) << " " << repaired({2, 7}); }', observed: '-1 7' },
  choice('cp-cpp-functions-search-study', 'cpp-functions-guard', 'A lookup reports “missing” after the first nonmatch, even when a later name is correct. Which repair handles both late matches and an empty list?',
    ['Return “missing” after the loop', 'Return “missing” on the first nonmatch', 'Return “missing” inside the match branch'], 0,
    'Each nonmatch lets the scan continue. Reaching the end proves there was no matching name.')),
  relatedObjective: 'cpp-functions-guard' },
  'cpp-vectors': { ...block('cpp-vectors-size-study', 'Separate vector size from reserved capacity', [
    'reserve asks for room to grow and leaves size unchanged. A reserved position is not an element you can index. resize creates or removes actual elements so size becomes the requested count.',
    'The empty vector still has size zero after reserve. One push_back adds one element. Use push_back when collecting a variable number of results.'
  ], { code: cppProgram('std::vector<int> readings;\nreadings.reserve(5);\nstd::cout << readings.size() << " ";\nreadings.push_back(7);\nstd::cout << readings.size() << " " << readings.back();', ['vector']), observed: '0 1 7' },
  exercise('cp-cpp-vectors-size-study', 'cpp-vectors-collect',
    'Repair the code. Reserve room for four readings, append the supplied reading, and print the size followed by the last reading.',
    cppProgram('int value{};\nstd::cin >> value;\nstd::vector<int> readings;\nreadings.resize(4);\nreadings.push_back(value);\nstd::cout << readings.size() << " " << readings.back();', ['vector']),
    cppProgram('int value{};\nstd::cin >> value;\nstd::vector<int> readings;\nreadings.reserve(4);\nreadings.push_back(value);\nstd::cout << readings.size() << " " << readings.back();', ['vector']),
    [cppCase('8', '1 8', 'One appended reading'), cppCase('-2', '1 -2', 'Negative reading still counts')],
    'reserve keeps size at zero until push_back adds the only reading.', { input: '8' })),
  relatedObjective: 'cpp-vectors-collect' }
}

