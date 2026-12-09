// C course. Chapter 1: typed values and printf, sizes and exact widths, arrays, and bounds. Chapter 2:
// pointers and addresses, out-parameters, pointer arithmetic over ranges, and lifetime (stack, static, heap).
// Chapter 3: strings and terminators, bounded copies and comparison, parsing a record, and a one-pass report.
// Programs compile as C17 with the bundled Clang (runtime/cpp/engine.mjs, executeC). The target is
// 32-bit WebAssembly, so int, long, size_t and pointers are 4 bytes; the lessons say so where it matters.
import { block, chapter, choice, exercise, practice, short, unit } from './studio-defs.mjs'
import { cppCase as cCase } from './cpp-bank.mjs'
import { makeCourse } from './course.mjs'
import { crcCBank, crcCSkill } from './capstone-crc.mjs'

export const cSkill = {
  id: 'c-values-arrays', title: 'Values, sizes and arrays',
  summary: 'Print typed values, measure sizes with sizeof, and keep every array index inside its bounds.', requires: []
}

const indent = text => text.split('\n').map(line => line ? '    ' + line : line).join('\n')
export const cProgram = (body, headers = []) =>
  ['stdio.h', ...headers].map(header => '#include <' + header + '>').join('\n') + '\n\nint main(void) {\n' + indent(body) + '\n    return 0;\n}'
const source = (headers, signature, body) =>
  ['stdio.h', ...headers].map(header => '#include <' + header + '>').join('\n') + '\n\n' + signature + ' {\n' + indent(body) + '\n}'
// Drivers follow the learner's function in the same file. They read stdin with scanf.
const readArray = 'size_t n = 0;\nscanf("%zu", &n);\nint values[64] = {0};\nfor (size_t i = 0; i < n && i < 64; i++) scanf("%d", &values[i]);\n'
const drive = body => 'int main(void) {\n' + indent(body) + '\n    return 0;\n}\n'
const printArray = 'for (size_t i = 0; i < n; i++) printf("%d ", values[i]);\nprintf("\\n");'

function functionTask(id, objective, prompt, headers, signature, body, cases, explanation, driver, starter) {
  return exercise(id, objective, prompt, source(headers, signature, starter), source(headers, signature, body),
    cases.map(row => cCase(...row)), explanation, { input: cases[0][0], driver })
}
const task = (kind, title, hints, item) => practice(item.id, cSkill.id, kind, title, { ...item, kind, hints })

// ---------- Lessons ----------------------------------------------------------------------------
const printfTypes = {
  ...block('c-printf-types', 'Declare typed values and print them with printf', [
    'Why does double share = 7 / 2; store 3.000000 instead of 3.5, while \'A\' + 1 prints B with %c and 66 with %d? A C program starts in main, as a C++ program does, with no std::cout. The header stdio.h provides printf, which takes a format string followed by values. Each conversion in the format string, written with %, says how to print the next value: %d for an int, %f for a double, %c for a char shown as a character and %zu for a size, which later lessons use. %.1f prints a double with one digit after the point. Everything else in the format string, including \\n for a new line, is printed as written.',
    'Every variable in C has a type that is fixed when the program is compiled. A Python name can hold a number now and a string later; a C int always holds an int. The type decides how arithmetic behaves before assignment ever runs. When both operands of / are ints, the division is done in whole numbers and the fraction is dropped, exactly as in C++, and only then is the result converted for the variable it is stored in.',
    'A char is a small integer. Characters are stored as their codes, so \'A\' is 65 and \'A\' + 1 is 66, which is the code of B. Printing the same value with %c shows the character and with %d shows the number. printf trusts the format string: it has no runtime type tag for variadic arguments, so a conversion that does not match its value reads the wrong byte width or encoding and is undefined behaviour. Clang warns about a mismatch, and the warning is worth fixing every time.',
    'The program divides 7 by 2 twice, once with two ints and once with a double operand, and prints a char three ways.'
  ], { code: cProgram('int count = 7;\ndouble share = count / 2;\ndouble exact = count / 2.0;\nchar grade = \'A\';\nprintf("%d %f %.1f\\n", count, share, exact);\nprintf("%c %d %c\\n", grade, grade, grade + 1);'),
    observed: '7 3.000000 3.5\nA 65 B' },
  { ...choice('cp-c-printf', 'c-printf-types', 'What does printf("%d %c", \'C\', \'C\' + 2); print?', ['67 E', 'C E', '67 69'], 0,
    'The first value is printed with %d, so it shows the code of C, 67. The second, 69, is printed with %c, which shows the character E.'),
    mistakes: { 1: '%d prints the number stored in a char, not its character. \'C\' is stored as 67.', 2: '%c prints the second value as a character. 69 is the code of E.' } }),
  teaching: {
    predict: 'Before running, predict both numbers on the first line. share is a double, so why might it still not hold 3.5?',
    columns: ['Expression', 'Operand types', 'Value', 'Printed with', 'Output'],
    rows: [['count / 2', 'int / int', '3', '%f, after conversion to double', '3.000000'], ['count / 2.0', 'int / double', '3.5', '%.1f', '3.5'],
      ['grade', 'char', '65', '%c, then %d', 'A, then 65'], ['grade + 1', 'int', '66', '%c', 'B']],
    subgoals: [
      { lines: [4, 4], label: 'Declare typed integer input', note: 'count has fixed compile-time type int.' },
      { lines: [5, 6], label: 'Contrast int/int vs int/double division', note: 'count / 2 truncates to 3 before double conversion; 2.0 forces double division.' },
      { lines: [7, 9], label: 'Format one char as character and code', note: 'grade holds code 65; %c displays A and %d displays 65.' }
    ],
    experiment: {
      prompt: 'Only the cast position or char literal changes. Predict both outputs before running.',
      inputs: [
        { id: 'cast-after-vs-before', label: 'Cast after division vs cast an operand',
          code: cProgram('double late = (double)(7 / 2);\ndouble early = (double)7 / 2;\nprintf("%.1f %.1f\\n", late, early);'),
          observed: '3.0 3.5',
          explanation: 'Casting (double)(7 / 2) happens after integer division has already dropped the .5, giving 3.0. Converting one operand first keeps 3.5.' },
        { id: 'digit-char-vs-number', label: 'Digit character \'0\' vs integer 0',
          code: cProgram('char digit = \'0\';\nprintf("%c %d %c %d\\n", digit, digit, digit + 5, digit + 5);'),
          observed: '0 48 5 53',
          explanation: '\'0\' is stored as ASCII code 48, not the number 0. Adding 5 reaches 53, which %c shows as \'5\' and %d shows as 53.' }
      ]
    },
    reflection: { question: 'A program passes a double to printf with %d. Clang warns, but the program compiles. Why does printf not simply convert the double to an int?',
      answer: 'printf cannot see the types of the values after the format string. It reads each one as the type its conversion names, so it reads the bits of a double as if they were an int. The result is undefined behaviour: usually a meaningless number that can change between compilers. Write %f, or convert the value yourself with (int)x before passing it.' }
  }
}

const sizes = {
  ...block('c-sizes', 'Measure sizes with sizeof and choose exact widths', [
    'Why does adding 10 to uint8_t level = 250; store 4, and why can reading sizeof(long) bytes from a binary file work here yet break on a 64-bit Linux PC? sizeof gives the number of bytes a type or a value occupies, as a size_t printed with %zu. The C standard fixes only one size: a char is 1 byte. For the other types it sets minimum ranges, so an int has at least 16 bits and a long at least 32, and each platform chooses the rest. This app compiles to 32-bit WebAssembly, where int, long and addresses are all 4 bytes. On a typical 64-bit Linux PC a long and an address are 8 bytes.',
    'When the width matters, as it does in file formats, network messages and bit masks, use the types in stdint.h. int8_t, uint8_t, int32_t and uint64_t have exactly the number of bits in their names on every platform that provides them, and the u types are unsigned. limits.h and stdint.h name the ends of each range, such as INT_MAX and UINT8_MAX.',
    'Unsigned arithmetic wraps modulo 2ⁿ, the fixed-width arithmetic of the binary lesson. Signed overflow is different: going past INT_MAX is undefined behaviour, and the compiler may assume it never happens, so test INT_MAX - b before adding rather than testing after. Values narrower than int, such as a uint8_t, are first promoted to int, so level + 10 is computed as the int 260. The wrap happens when 260 is stored back into the 8-bit variable.',
    'The program prints the sizes of four basic types and two exact-width types, then the largest int and uint8_t values, then what a uint8_t holds after 250 + 10.'
  ], { code: cProgram('printf("%zu %zu %zu %zu\\n", sizeof(char), sizeof(int), sizeof(long), sizeof(double));\nprintf("%zu %zu\\n", sizeof(int64_t), sizeof(uint8_t));\nprintf("%d %d\\n", INT_MAX, UINT8_MAX);\nuint8_t level = 250;\nlevel = level + 10;\nprintf("%d\\n", level);', ['stdint.h', 'limits.h']),
    observed: '1 4 4 8\n8 1\n2147483647 255\n4' },
  { ...choice('cp-c-sizes', 'c-sizes', 'Which type is exactly 32 bits on every platform that provides it?', ['int32_t', 'int', 'long'], 0,
    'int32_t is defined to have exactly 32 bits. int and long only have minimum sizes, and platforms differ.'),
    mistakes: { 1: 'int is only promised 16 bits. It is 32 on most current machines, but the standard does not require that.', 2: 'long is at least 32 bits, and it is 64 on most 64-bit Linux systems.' } }),
  teaching: {
    predict: 'Predict the four sizes on the first line and the final value of level. Which of the sizes would you expect to change on a 64-bit Linux PC?',
    columns: ['Step', 'Expression', 'Type', 'Value'],
    rows: [['Start', 'level', 'uint8_t', '250'], ['Promote', 'level + 10', 'int', '260'], ['Store', 'level = 260', 'uint8_t', '260 mod 256 = 4'], ['Print', 'level with %d', 'int', '4']],
    subgoals: [
      { lines: [6, 7], label: 'Compare ABI sizes vs exact widths', note: 'long varies between 32-bit WASI and 64-bit LP64; int64_t and uint8_t do not.' },
      { lines: [8, 8], label: 'Inspect type limits', note: 'INT_MAX and UINT8_MAX name the top of each range.' },
      { lines: [9, 11], label: 'Trace promotion and 8-bit wrap', note: 'level + 10 computes 260 as int, then truncates to 4 on store.' }
    ],
    walkthrough: {
      id: 'walk-c-sizes',
      title: 'Follow integer promotion and 8-bit modular wrap',
      purpose: 'Watch how uint8_t widens to int before arithmetic and wraps modulo 256 only when stored back.',
      code: [
        'uint8_t level = 250;',
        'int sum = level + 10;',
        'level = (uint8_t)sum;',
        'uint8_t low = 3;',
        'low = (uint8_t)(low - 5);'
      ],
      steps: [
        { title: 'Store 250 in 8 unsigned bits', line: 1,
          memory: [{ label: 'level (uint8_t)', value: '250 (1111 1010)', tag: 'updated' }],
          note: '250 fits in 0..255 and occupies 1 byte.',
          predict: 'What type and value does level + 10 have before being stored back into uint8_t?' },
        { title: 'Promote level to int and add 10', line: 2,
          memory: [{ label: 'level (uint8_t)', value: '250' }, { label: 'sum (int)', value: '260 (4 bytes)', tag: 'updated' }],
          note: 'Integer promotion widens level to int before adding, so sum holds 260 without overflowing.',
          predict: 'Which bits survive when 260 is stored back into 8-bit level?' },
        { title: 'Store back into 8 bits (mod 256)', line: 3,
          memory: [{ label: 'sum (int)', value: '260' }, { label: 'level (uint8_t)', value: '4 (0000 0100)', tag: 'updated' }],
          note: '260 needs 9 bits; dropping the 256 bit leaves 260 mod 256 = 4.',
          predict: 'Next, low starts at 3. What does (uint8_t)(low - 5) wrap to?' },
        { title: 'Initialize low = 3', line: 4,
          memory: [{ label: 'level (uint8_t)', value: '4' }, { label: 'low (uint8_t)', value: '3 (0000 0011)', tag: 'updated' }],
          note: 'low holds 3 in 8 unsigned bits.',
          predict: 'Does low - 5 compute -2 as int first?' },
        { title: 'Wrap -2 modulo 256 to 254', line: 5,
          memory: [{ label: 'low - 5 (int)', value: '-2' }, { label: 'low (uint8_t)', value: '254 (1111 1110)', tag: 'updated' }],
          note: 'low - 5 evaluates as int (-2); converting to uint8_t produces -2 mod 256 = 254.' }
      ]
    },
    experiment: {
      prompt: 'Test integer promotion vs unsigned wrap and a pre-addition signed overflow guard.',
      inputs: [
        { id: 'uint8-promote-and-wrap', label: 'int promotion vs uint8_t wrap up and down',
          code: cProgram('uint8_t a = 250;\nint promoted = a + 10;\nuint8_t up = a + 10;\nuint8_t down = (uint8_t)(3 - 5);\nprintf("%d %d %d\\n", promoted, up, down);', ['stdint.h']),
          observed: '260 4 254',
          explanation: 'a + 10 stays 260 in an int, wraps to 4 when stored in uint8_t, and 3 - 5 wraps down modulo 256 to 254.' },
        { id: 'pre-add-saturation-guard', label: 'Pre-check INT_MAX - b before adding',
          code: cProgram('int a = INT_MAX - 2, b = 5;\nint fits = !(b > 0 && a > INT_MAX - b);\nint safe = fits ? a + b : INT_MAX;\nprintf("%d %d %zu\\n", fits, safe, sizeof(int32_t));', ['stdint.h', 'limits.h']),
          observed: '0 2147483647 4',
          explanation: 'Testing a > INT_MAX - b detects overflow before any undefined signed addition runs, clamping safely to INT_MAX.' }
      ]
    },
    reflection: { question: 'A program reads sizeof(long) bytes from a file for each count, and the file stores each count in 4 bytes. It works on one machine and reads nonsense on another. What changed, and how would you fix it?',
      answer: 'The size of long. Where long is 4 bytes each read matches one count. Where it is 8 bytes, each read swallows the next count as well. Declare the count as uint32_t or int32_t and read sizeof(uint32_t) bytes, so the program means 4 bytes on every platform.' }
  }
}

const arrays = {
  ...block('c-arrays', 'Store a fixed number of values in an array', [
    'Why does an uninitialized local array hold garbage while int counts[6] = {3, 1}; fills the rest with zeros, and why is starting best at 0 a bug when values can be negative? An array holds a fixed number of values of one type, side by side in memory. int scores[4] reserves room for four ints, named scores[0] to scores[3]. The length is part of the declaration and fixed when the program is compiled, so unlike a Python list an array cannot grow. An initializer such as {12, 7, 9, 15} sets the elements in order. When it lists fewer values than the length, every remaining element is set to 0, so int counts[5] = {0} starts five zeros.',
    'Element i starts i × sizeof(int) bytes after element 0. Finding an element is a multiplication and an addition, which is why indexing is fast, and it is why indexes start at 0: an index is a distance from the start. sizeof scores is the size of the whole array, 4 × 4 = 16 bytes here, so sizeof scores / sizeof scores[0] counts the elements. That works only where the array itself is declared, as the next lesson shows.',
    'A loop visits every element with for (size_t i = 0; i < n; i++). The test is i < n, not i <= n, because the last valid index is n − 1. size_t is the natural type for an index, since an index is a size and never negative. The program finds the number of elements, then keeps a running total and the largest value so far, printing one line per element.'
  ], { code: cProgram('int scores[4] = {12, 7, 9, 15};\nsize_t n = sizeof scores / sizeof scores[0];\nint total = 0;\nint best = scores[0];\nfor (size_t i = 0; i < n; i++) {\n    total += scores[i];\n    if (scores[i] > best) best = scores[i];\n    printf("%zu %d %d %d\\n", i, scores[i], total, best);\n}\nprintf("n=%zu bytes=%zu\\n", n, sizeof scores);'),
    observed: '0 12 12 12\n1 7 19 12\n2 9 28 12\n3 15 43 15\nn=4 bytes=16' },
  { ...choice('cp-c-arrays', 'c-arrays', 'After int counts[6] = {3, 1}; what is counts[4]?', ['0', '1', 'An unpredictable value'], 0,
    'The initializer sets counts[0] and counts[1]. Every element it does not list is set to 0.'),
    mistakes: { 1: 'The last listed value is not repeated. Elements after the list are set to 0.', 2: 'A local array with no initializer does hold unpredictable values, but once there is an initializer, every element it does not list is 0.' } }),
  teaching: {
    predict: 'Predict each line before running: the index, the element, the running total and the largest value so far. Then predict n and the number of bytes.',
    columns: ['i', 'scores[i]', 'total', 'best', 'Bytes after scores[0]'],
    rows: [['0', '12', '12', '12', '0'], ['1', '7', '19', '12', '4'], ['2', '9', '28', '12', '8'], ['3', '15', '43', '15', '12']],
    subgoals: [
      { lines: [4, 5], label: 'Declare array and compute element count', note: 'sizeof scores / sizeof scores[0] computes 16 / 4 = 4 in this scope.' },
      { lines: [6, 7], label: 'Seed accumulators from real elements', note: 'Starting best at scores[0] prevents 0 from winning over negative inputs.' },
      { lines: [8, 13], label: 'Visit indexes 0 to n − 1', note: 'Every element sits at offset i × sizeof(int) bytes from scores[0].' }
    ],
    experiment: {
      prompt: 'Test two common array assumptions: partial initializers and starting max at 0.',
      inputs: [
        { id: 'partial-init-zeros', label: 'Partial initializer {3, 1} in 6-element array',
          code: cProgram('int counts[6] = {3, 1};\nfor (size_t i = 0; i < 6; i++) printf("%d ", counts[i]);\nprintf("\\n");'),
          observed: '3 1 0 0 0 0',
          explanation: 'Unlisted elements after a partial brace initializer are zero-initialized rather than repeating 1 or holding garbage.' },
        { id: 'all-negative-best', label: 'best = 0 vs best = neg[0] on negative values',
          code: cProgram('int neg[3] = {-12, -4, -9};\nint wrong = 0, right = neg[0];\nfor (size_t i = 0; i < 3; i++) {\n    if (neg[i] > wrong) wrong = neg[i];\n    if (neg[i] > right) right = neg[i];\n}\nprintf("%d %d\\n", wrong, right);'),
          observed: '0 -4',
          explanation: 'Starting wrong at 0 returns 0, a value not in the array; seeding right from neg[0] gives the true maximum -4.' }
      ]
    },
    reflection: { question: 'Why does best start at scores[0] rather than at 0?',
      answer: 'If every score were negative, a best that started at 0 would stay 0 and report a value that is not in the array. Starting from the first element means best is always a real element. The first pass then compares scores[0] with itself, which changes nothing.' }
  }
}

const bounds = {
  ...block('c-bounds', 'Keep every index inside an array’s bounds', [
    'Why does passing (size_t)-1 into an array lookup print 4294967295, and why does C raise no IndexError if you read scores[4] in a 4-element array? C does not check indexes. In a 4-element array, scores[4] is computed like any other element, 16 bytes past the start, and that memory belongs to something else. Reading or writing it is undefined behaviour. The program may print a stray value, silently change another variable, crash, or appear to work until the compiler, the input or a nearby line changes.',
    'So the program itself must keep every index between 0 and n − 1. Loops use i < n. An index that comes from input or from a calculation is tested before it is used. With size_t a single test is enough: a negative number converted to size_t wraps around to a huge value, so i < n rejects it too. On this platform (size_t)-1 is 4294967295, the largest 32-bit unsigned value. Watch the reverse trap when n is 0: computing n - 1 on an empty size_t wraps to 4294967295 instead of -1.',
    'When an array is passed to a function, the function receives only where the first element is, not the whole array. Chapter 2 explains how. The function cannot find the length from its parameter, so the caller passes the length as well, and a header such as int sum(const int values[], size_t n) says so. const promises the function only reads the elements.',
    'The program sums all five readings and then only the first three, using the same function with a different length. Then it asks for four indexes and returns a fallback of −1 for any that are out of range.'
  ], { code: '#include <stdio.h>\n\nint sum(const int values[], size_t n) {\n    int total = 0;\n    for (size_t i = 0; i < n; i++) total += values[i];\n    return total;\n}\n\nint get_or(const int values[], size_t n, size_t i, int fallback) {\n    return i < n ? values[i] : fallback;\n}\n\nint main(void) {\n    int readings[5] = {4, 8, 15, 16, 23};\n    size_t n = sizeof readings / sizeof readings[0];\n    printf("%d %d\\n", sum(readings, n), sum(readings, 3));\n    size_t asks[] = {0, 4, 5, (size_t)-1};\n    for (size_t k = 0; k < 4; k++) printf("%zu -> %d\\n", asks[k], get_or(readings, n, asks[k], -1));\n    return 0;\n}',
    observed: '66 27\n0 -> 4\n4 -> 23\n5 -> -1\n4294967295 -> -1' },
  { ...choice('cp-c-bounds', 'c-bounds', 'A function begins void clear(int a[], size_t n). Inside it, what does sizeof a measure?', ['The size of an address', 'The whole array, n × sizeof(int)', 'One element, sizeof(int)'], 0,
    'An array parameter is really the address of the first element, so sizeof a is the size of an address. That is why the length arrives separately as n.'),
    mistakes: { 1: 'The function never receives the whole array, only where it starts, so it cannot measure the array. That is why n is passed.', 2: 'sizeof a[0] would measure one element. a itself is an address. On this platform both happen to be 4 bytes, but they measure different things.' } }),
  teaching: {
    predict: 'Predict the two sums, then which requested indexes fall inside the array. What does (size_t)-1 become?',
    columns: ['Requested i', 'i < n?', 'Result', 'Why'],
    rows: [['0', 'yes', '4', 'The first element'], ['4', 'yes', '23', 'The last element, n − 1'], ['5', 'no', '−1', 'One past the end'], ['4294967295', 'no', '−1', '−1 converted to size_t wraps to the largest value']],
    subgoals: [
      { lines: [3, 7], label: 'Receive array address plus explicit length n', note: 'sum cannot inspect the array size from values alone.' },
      { lines: [9, 11], label: 'Guard index before indexing', note: 'Unsigned i < n catches both negative wrapped values and n or above.' },
      { lines: [14, 18], label: 'Probe valid bounds, n, and (size_t)-1', note: 'sum(..., 3) processes a prefix; get_or rejects 5 and wrapped -1.' }
    ],
    experiment: {
      prompt: 'Inspect how negative signed values and empty-array subtraction behave when cast or stored in size_t.',
      inputs: [
        { id: 'signed-to-size-wrap', label: 'Signed long index cast to unsigned size_t',
          code: cProgram('long asks[] = {0, 4, -1, 5};\nsize_t n = 5;\nfor (size_t k = 0; k < 4; k++) {\n    size_t u = (size_t)asks[k];\n    int safe = (asks[k] >= 0 && u < n);\n    printf("%ld -> size_t=%zu safe=%d\\n", asks[k], u, safe);\n}'),
          observed: '0 -> size_t=0 safe=1\n4 -> size_t=4 safe=1\n-1 -> size_t=4294967295 safe=0\n5 -> size_t=5 safe=0',
          explanation: '-1 wraps to 4294967295 when converted to size_t, which fails u < n cleanly as long as you check before indexing.' },
        { id: 'empty-n-minus-one-wrap', label: 'Why n - 1 underflows when size_t n is 0',
          code: cProgram('size_t n = 0;\nsize_t wrapped = n - 1;\nsize_t i = 0;\nprintf("n=0: n-1=%zu i+1<n=%d\\n", wrapped, i + 1 < n);'),
          observed: 'n=0: n-1=4294967295 i+1<n=0',
          explanation: 'Subtracting 1 from unsigned 0 wraps to 4294967295, making i < n - 1 loop past the array! Checking n < 2 or i + 1 < n prevents it.' }
      ]
    },
    reflection: { question: 'The loop for (size_t i = 0; i <= n; i++) total += values[i]; compiles without a warning. What is wrong with it, and why might its tests still pass?',
      answer: 'On its last pass it reads values[n], one element past the end, which is undefined behaviour. The memory after an array often happens to hold 0 or an unrelated small value, so a total can look right on the machine where the tests run. Only the correct bound, i < n, makes the program right; tools such as a sanitizer can catch the mistake, but tests alone may not.' }
  }
}

// ---------- Practice ---------------------------------------------------------------------------
const priceDriver = drive('int cents = 0;\nscanf("%d", &cents);\nprint_price(cents);')
const scalar = (call, read) => drive(read + 'printf("%d\\n", ' + call + ');')
export const cBank = [
  practice('c-arrays-example', cSkill.id, 'worked', arrays.objective, {
    objective: arrays.id, difficulty: 'intro', prompt: 'Trace the running total and the largest value before reading the output.',
    example: { code: arrays.example.code, why: 'Why does the loop stop when i reaches n instead of running while i <= n?',
      reasoning: 'The four elements have indexes 0 to 3, and n is 4. i < n allows exactly the indexes 0, 1, 2 and 3. With i <= n the last pass would read scores[4], which is not part of the array.' }
  }),
  task('guided', 'Print an amount of money from cents', ['Divide by 100 for whole units and use % 100 for the cents left over.', 'Print the cents with %02d so that 5 cents prints as 05.'],
    functionTask('c-printf-price', printfTypes.id,
      'Complete print_price(cents). cents is 0 or more. Print the amount as units and hundredths with a point between them, followed by a new line: 1234 prints 12.34 and 5 prints 0.05. Use integer division and remainder, not a double. The runner reads cents and calls your function.',
      [], 'void print_price(int cents)', 'printf("%d.%02d\\n", cents / 100, cents % 100);',
      [['1234', '12.34', 'Units and cents'], ['5', '0.05', 'Fewer than 10 cents'], ['100', '1.00', 'Whole units'], ['0', '0.00', 'Nothing'], ['70', '0.70', 'A trailing zero']],
      '%02d pads a number to at least two digits with leading zeros, so the cents always take two places.', priceDriver,
      'int units = cents / 100;\n// Print units, a point, and the cents in two digits.')),
  task('independent', 'Total the values in an array', ['Start total at 0 before the loop.', 'Visit indexes 0 to n − 1 with i < n and add values[i] each time.'],
    functionTask('c-arrays-total', arrays.id,
      'Complete total(values, n): return the sum of the first n elements of values. n may be 0. The runner reads n and then n integers.',
      [], 'int total(const int values[], size_t n)', 'int sum = 0;\nfor (size_t i = 0; i < n; i++) sum += values[i];\nreturn sum;',
      [['4 12 7 9 15', 43, 'Four values'], ['1 -5', -5, 'One negative value'], ['0', 0, 'No values'], ['3 0 0 0', 0, 'All zero']],
      'Visit every index from 0 up to but not including n, and add each element to a running total.', drive(readArray + 'printf("%d\\n", total(values, n));'),
      'return 0;')),
  task('independent', 'Count values above a limit', ['Keep a count that starts at 0.', 'Compare each element with limit using >, so a value equal to limit is not counted.'],
    functionTask('c-arrays-above', arrays.id,
      'Complete count_above(values, n, limit): return how many of the first n elements are strictly greater than limit. The runner reads limit, then n, then n integers.',
      [], 'size_t count_above(const int values[], size_t n, int limit)', 'size_t count = 0;\nfor (size_t i = 0; i < n; i++) {\n    if (values[i] > limit) count++;\n}\nreturn count;',
      [['10 5 4 11 10 25 9', 2, 'Some above'], ['0 3 -1 -2 0', 0, 'None above'], ['-3 2 -2 -1', 2, 'Negative limit'], ['7 0', 0, 'No values']],
      'Each element strictly greater than the limit adds one to the count. Equal values do not.', drive('int limit = 0;\nscanf("%d", &limit);\n' + readArray + 'printf("%zu\\n", count_above(values, n, limit));'),
      'size_t count = 0;\n// Visit every element.\nreturn count;')),
  task('delayed', 'Read an index that may be out of range', ['A negative i is out of range, and so is any i of n or more.', 'Test i >= 0 first. Then it is safe to compare (size_t)i < n.'],
    functionTask('c-bounds-value-at', bounds.id,
      'Complete value_at(values, n, i, fallback). i is a long that came from input and may be negative or too large. Return values[i] when i is a valid index for an array of n elements, and fallback otherwise. Never read outside the array. The runner reads i, fallback, n and then n integers.',
      [], 'int value_at(const int values[], size_t n, long i, int fallback)', 'if (i < 0 || (size_t)i >= n) return fallback;\nreturn values[i];',
      [['2 -1 4 4 8 15 16', 15, 'Inside the array'], ['0 -1 4 4 8 15 16', 4, 'The first index'], ['3 -1 4 4 8 15 16', 16, 'The last index'], ['4 -1 4 4 8 15 16', -1, 'One past the end'], ['-1 0 4 4 8 15 16', 0, 'A negative index'], ['0 9 0', 9, 'An empty array']],
      'Reject negative indexes and indexes of n or more before reading. Check the sign first, because converting a negative long to size_t wraps it to a huge value.',
      drive('long i = 0;\nint fallback = 0;\nscanf("%ld %d", &i, &fallback);\n' + readArray + 'printf("%d\\n", value_at(values, n, i, fallback));'),
      'return values[i];')),
  task('delayed', 'Print the average of two whole numbers', ['Make one operand a double before dividing, for example by dividing by 2.0.', 'Print with %.1f for one digit after the point.'],
    functionTask('c-printf-average', printfTypes.id,
      'Complete print_average(a, b): print the average of the ints a and b with exactly one digit after the point, followed by a new line. 3 and 4 print 3.5, and 2 and 2 print 2.0. The runner reads a and b and calls your function.',
      [], 'void print_average(int a, int b)', 'printf("%.1f\\n", (a + b) / 2.0);',
      [['3 4', '3.5', 'A half'], ['2 2', '2.0', 'Equal values'], ['-3 0', '-1.5', 'A negative average'], ['0 7', '3.5', 'Zero and odd']],
      'Dividing by 2.0 makes the division a double division, so the half survives. (a + b) / 2 would divide whole numbers and drop it.',
      drive('int a = 0, b = 0;\nscanf("%d %d", &a, &b);\nprint_average(a, b);'),
      'printf("%.1f\\n", (double)((a + b) / 2));')),
  task('delayed', 'Pack a colour into one exact-width number', ['Shift red left by 16 and green left by 8, then combine the three parts with |.', 'Convert each part to uint32_t before shifting so the arithmetic happens in 32 unsigned bits.'],
    functionTask('c-sizes-pack', sizes.id,
      'Complete pack_rgb(r, g, b): return one uint32_t holding red in bits 16 to 23, green in bits 8 to 15 and blue in bits 0 to 7, as in the bitwise lesson. The runner reads three numbers from 0 to 255 and prints your result in hexadecimal.',
      ['stdint.h'], 'uint32_t pack_rgb(uint8_t r, uint8_t g, uint8_t b)', 'return ((uint32_t)r << 16) | ((uint32_t)g << 8) | (uint32_t)b;',
      [['51 102 204', '3366cc', 'A blue'], ['255 0 0', 'ff0000', 'Red only'], ['0 0 255', 'ff', 'Blue only'], ['255 255 255', 'ffffff', 'White'], ['0 0 0', '0', 'Black']],
      'Each byte moves to its own place and | combines them. uint32_t guarantees the result has exactly 32 bits.',
      drive('unsigned r = 0, g = 0, b = 0;\nscanf("%u %u %u", &r, &g, &b);\nprintf("%x\\n", (unsigned)pack_rgb((uint8_t)r, (uint8_t)g, (uint8_t)b));'),
      'return 0;')),
  task('transfer', 'Add two ints without overflowing', ['Overflow can happen only when b > 0 and a > INT_MAX − b, or b < 0 and a < INT_MIN − b.', 'Test those conditions before adding, so the addition itself never overflows.'],
    functionTask('c-sizes-saturate', sizes.id,
      'Complete add_saturating(a, b): return a + b when it fits in an int, INT_MAX when the true sum is larger, and INT_MIN when it is smaller. Signed overflow is undefined, so decide before adding, never after. The runner reads a and b.',
      ['limits.h'], 'int add_saturating(int a, int b)', 'if (b > 0 && a > INT_MAX - b) return INT_MAX;\nif (b < 0 && a < INT_MIN - b) return INT_MIN;\nreturn a + b;',
      [['5 7', 12, 'Small values'], ['2147483647 1', 2147483647, 'One past the maximum'], ['2147483640 7', 2147483647, 'Exactly the maximum'], ['-2147483648 -1', -2147483648, 'One below the minimum'], ['2147483647 -1', 2147483646, 'Large and negative'], ['-2147483648 2147483647', -1, 'Opposite signs never overflow']],
      'INT_MAX − b cannot overflow when b > 0, and INT_MIN − b cannot overflow when b < 0, so the tests are safe. If neither is true, a + b fits.',
      scalar('add_saturating(a, b)', 'int a = 0, b = 0;\nscanf("%d %d", &a, &b);\n'), 'return a + b;')),
  task('transfer', 'Rotate an array one place to the left', ['Save values[0] first, then move each later element one place left.', 'With n == 0 there is nothing to do. Watch n − 1: for a size_t n of 0 it wraps to the largest value.'],
    functionTask('c-bounds-rotate', bounds.id,
      'Complete rotate_left(values, n): move every element one index lower and put the old first element at the end, so 1 2 3 4 becomes 2 3 4 1. Arrays of 0 or 1 elements stay as they are. Read and write only indexes 0 to n − 1. The runner reads n and n integers, then prints the array.',
      [], 'void rotate_left(int values[], size_t n)', 'if (n < 2) return;\nint first = values[0];\nfor (size_t i = 0; i + 1 < n; i++) values[i] = values[i + 1];\nvalues[n - 1] = first;',
      [['4 1 2 3 4', '2 3 4 1', 'Four values'], ['2 9 5', '5 9', 'Two values swap'], ['1 7', '7', 'One value'], ['0', '', 'Empty'], ['3 0 0 1', '0 1 0', 'Repeated values']],
      'Keep the first element, shift the rest left with i + 1 < n so values[i + 1] is always inside, then store the saved element at n − 1.',
      drive(readArray + 'rotate_left(values, n);\n' + printArray), '// Move each element one place left.'))
]

// ---------- Quiz -------------------------------------------------------------------------------
const quizTask = functionTask('q-c-first-index', bounds.id,
  'Complete first_index(values, n, target): return the index of the first element equal to target, or n when no element matches. The runner reads target, n and n integers.',
  [], 'size_t first_index(const int values[], size_t n, int target)', 'for (size_t i = 0; i < n; i++) {\n    if (values[i] == target) return i;\n}\nreturn n;',
  [['8 4 3 8 1 8', 1, 'Two matches'], ['3 3 3 8 3', 0, 'A match at index 0'], ['5 3 1 2 3', 3, 'No match'], ['2 0', 0, 'Empty array']],
  'Return as soon as an element matches. After the loop every index has been checked, so return n.',
  drive('int target = 0;\nscanf("%d", &target);\n' + readArray + 'printf("%zu\\n", first_index(values, n, target));'), 'return n;')

export const cChapter = chapter(cSkill, [printfTypes, sizes, arrays, bounds], cBank, [
  short('q-c-int-division', printfTypes.id, 'What does printf("%d", 7 / 2 * 2); print?', 6, '7 / 2 is the int 3, because both operands are ints. 3 × 2 = 6.'),
  choice('q-c-char-size', sizes.id, 'Which size does the C standard fix on every platform?', ['sizeof(char), which is 1', 'sizeof(int), which is 4', 'sizeof(long), which is 8'], 0,
    'Only char has a fixed size. int and long have minimum ranges, and their sizes vary between platforms.'),
  short('q-c-uint8-down', sizes.id, 'uint8_t x = 3; x = x - 5; What does printf("%d", x); print?', 254, '3 − 5 is −2 as an int. Stored in 8 unsigned bits it becomes −2 mod 256 = 254.'),
  short('q-c-array-bytes', arrays.id, 'double samples[6]; A double is 8 bytes. What is sizeof samples?', 48, 'sizeof an array is its length times the size of one element: 6 × 8 = 48.'),
  choice('q-c-last-index', bounds.id, 'After int a[8]; which index is the last valid one?', ['7', '8', 'It depends on the values stored'], 0,
    'Indexes run from 0 to n − 1, so an 8-element array ends at index 7.'),
  quizTask
])


// ================================================================================================
// Chapter 2: pointers, addresses and lifetime. Addresses depend on the platform and the run, so the
// examples print what can be relied on (values, comparisons, distances and sizes) and never a raw %p.
export const cPointerSkill = {
  id: 'c-pointers-memory', title: 'Pointers, addresses and lifetime',
  summary: 'Follow an address to the value it names, let functions change the caller’s variables, walk an array with pointers, and know how long the memory behind a pointer lives.',
  requires: [cSkill.id]
}

const pointerAddress = {
  ...block('c-pointer-address', 'Store an address in a pointer and follow it', [
    'After int a = 3, b = 7; int *p = &a; p = &b; *p = 1;, why does a stay 3 while b becomes 1, and why does p = &b never copy 7 into a? Every variable lives somewhere in memory, and that place has a number called its address. The operator & gives the address of a variable: &count is where count is stored. A pointer is a variable that holds an address. int *p declares p as a pointer to an int, and int *p = &count makes p point to count. In this app an address is 4 bytes, because the target is 32-bit WebAssembly; on a 64-bit PC it is 8. The actual numbers change between platforms and even between runs, so programs compare addresses rather than print them.',
    'The operator * follows a pointer to the value it points to. Reading *p reads count, and writing *p = 6 stores 6 in count. There is still only one int: count and *p are two names for the same object, much as two Python names can refer to one list. The * in a declaration and the * in an expression are related but different. int *p says what p is; *p in a statement means follow p.',
    'A pointer is itself a value. int *q = p copies the address, not the int, so afterwards p and q point to the same place and a change through either is seen through both. Assigning a new address, p = &other, changes only where p points; it never changes count. Comparing pointers with == asks whether they hold the same address, that is, whether they name the same object.',
    'The program changes count through p, copies p into q, changes count again through q, and checks that p still holds the address of count. Then it prints the size of an int and of a pointer.'
  ], { code: cProgram('int count = 5;\nint *p = &count;\n*p = *p + 1;\nprintf("%d %d\\n", count, *p);\nint *q = p;\n*q = 10;\nprintf("%d %d %d\\n", count, *p, p == &count);\nprintf("%zu %zu\\n", sizeof count, sizeof p);'),
    observed: '6 6\n10 10 1\n4 4' },
  { ...choice('cp-c-pointer-address', 'c-pointer-address', 'After int a = 3, b = 7; int *p = &a; p = &b; *p = 1; what do a and b hold?', ['a is 3 and b is 1', 'a is 1 and b is 7', 'a is 1 and b is 1'], 0,
    'p = &b moves the pointer to b before anything is written, so *p = 1 stores into b. a was never written.'),
    mistakes: { 1: 'p = &b changes where p points; it does not copy b into a. By the time *p = 1 runs, p points to b.', 2: 'Only one store happens, *p = 1, and it goes to the one object p points to at that moment, which is b.' } }),
  teaching: {
    predict: 'Before running, predict count and *p on each line. After *q = 10, which variable has changed, and does p still point to count?',
    columns: ['Statement', 'count', 'p points to', 'q points to', '*p'],
    rows: [['int *p = &count;', '5', 'count', '—', '5'], ['*p = *p + 1;', '6', 'count', '—', '6'], ['int *q = p;', '6', 'count', 'count', '6'], ['*q = 10;', '10', 'count', 'count', '10']],
    subgoals: [
      { lines: [4, 5], label: 'Store the address of count in p', note: 'int *p = &count binds p to count’s location rather than copying 5.' },
      { lines: [6, 7], label: 'Update count in place through *p', note: '*p = *p + 1 changes count itself from 5 to 6.' },
      { lines: [8, 11], label: 'Copy pointer p into q and inspect sizes', note: 'q holds the same address as p; sizeof p measures the 4-byte address.' }
    ],
    walkthrough: {
      id: 'walk-c-pointer-address',
      title: 'Trace pointer rebinding vs dereferencing two aliases',
      purpose: 'Distinguish p = &b (moving the arrow) from *p = 1 (writing through the arrow) and copying a pointer.',
      code: [
        'int a = 3, b = 7;',
        'int *p = &a;',
        'int *q = p;',
        'p = &b;',
        '*p = 1;',
        '*q = 9;'
      ],
      steps: [
        { title: 'Allocate a and b at separate addresses', line: 1,
          memory: [{ label: 'a @ 0x1000', value: '3', tag: 'updated' }, { label: 'b @ 0x1004', value: '7', tag: 'updated' }],
          note: 'a and b occupy distinct 4-byte slots in main’s stack frame.',
          predict: 'What will p hold after int *p = &a;?' },
        { title: 'Point p at a', line: 2,
          memory: [{ label: 'a @ 0x1000', value: '3' }, { label: 'b @ 0x1004', value: '7' }, { label: 'p @ 0x1008', value: '0x1000 (&a)', tag: 'updated' }],
          note: 'p stores the address of a; *p and a now refer to the same int.',
          predict: 'When q = p runs, does q point to p or to a?' },
        { title: 'Copy the address from p into q', line: 3,
          memory: [{ label: 'p @ 0x1008', value: '0x1000 (&a)' }, { label: 'q @ 0x100c', value: '0x1000 (&a)', tag: 'alias' }],
          note: 'Copying p copies the address 0x1000, so q also points directly at a.',
          predict: 'Does p = &b change a or q?' },
        { title: 'Rebind p to b', line: 4,
          memory: [{ label: 'a @ 0x1000', value: '3' }, { label: 'p @ 0x1008', value: '0x1004 (&b)', tag: 'changed' }, { label: 'q @ 0x100c', value: '0x1000 (&a)' }],
          note: 'Rebinding p updates only p’s slot (0x1008 -> 0x1004); a stays 3 and q still holds 0x1000.',
          predict: 'Which variables change after *p = 1; and *q = 9;?' },
        { title: 'Write through p to b', line: 5,
          memory: [{ label: 'a @ 0x1000', value: '3' }, { label: 'b @ 0x1004', value: '1', tag: 'updated' }, { label: 'p @ 0x1008', value: '0x1004 (&b)' }],
          note: '*p follows 0x1004 and stores 1 into b; a is untouched.',
          predict: 'Where does *q = 9 write?' },
        { title: 'Write through q to a', line: 6,
          memory: [{ label: 'a @ 0x1000', value: '9', tag: 'updated' }, { label: 'b @ 0x1004', value: '1' }, { label: 'q @ 0x100c', value: '0x1000 (&a)' }],
          note: 'q still points to 0x1000, so *q = 9 updates a to 9 while b stays 1.' }
      ]
    },
    experiment: {
      prompt: 'Contrast rebinding a pointer (p = &b) against writing through it (*p = b) and copying a value vs copying an address.',
      inputs: [
        { id: 'rebind-vs-deref', label: 'p = &b; *p = 1 vs *p = b',
          code: cProgram('int a1 = 3, b1 = 7;\nint *p1 = &a1;\np1 = &b1;\n*p1 = 1;\nint a2 = 3, b2 = 7;\nint *p2 = &a2;\n*p2 = b2;\nprintf("rebind: a=%d b=%d\\n", a1, b1);\nprintf("deref:  a=%d b=%d\\n", a2, b2);'),
          observed: 'rebind: a=3 b=1\nderef:  a=7 b=7',
          explanation: 'p1 = &b1 redirects the pointer so *p1 = 1 writes into b1; *p2 = b2 keeps p2 aimed at a2 and copies 7 into a2.' },
        { id: 'alias-address-equality', label: 'Scalar copy vs pointer alias equality',
          code: cProgram('int count = 5;\nint copy = count;\nint *q = &count;\n*q = 12;\nprintf("count=%d copy=%d same_copy=%d same_q=%d\\n", count, copy, &copy == &count, q == &count);'),
          observed: 'count=12 copy=5 same_copy=0 same_q=1',
          explanation: 'copy sits at its own address (&copy == &count is 0) and stays 5, whereas q stores &count (q == &count is 1) so *q updates count.' }
      ]
    },
    reflection: { question: 'Python has no & or *, yet two names can still share one list. What does C make visible that Python keeps hidden?',
      answer: 'A Python name always refers to an object, so sharing happens without you writing it, and you cannot hold or compare the reference itself as a number. In C the address is an ordinary value with its own type and size. You choose when to take one with &, when to follow one with *, and whether a variable holds the value or only its address.' }
  }
}

const pointerParams = {
  ...block('c-pointer-params', 'Let a function change the caller’s variables through pointers', [
    'Why does swap_copies(x, y) execute its three lines cleanly and still leave x = 1 and y = 2 in main, while scanf("%d", &n) requires &n? C passes every argument by value. A function receives copies of its arguments in its own parameters, so assigning to a parameter changes the copy and never the caller’s variable. swap_copies in the program below swaps its two copies perfectly and then returns, and the caller’s x and y are untouched.',
    'To let a function change a variable, the caller passes the variable’s address, and the function writes through the pointer. swap(&x, &y) gives swap two addresses; inside, *a and *b are x and y themselves. The addresses are still copied, but a copy of an address points to the same place. You have used this already: scanf("%d", &n) needs the address of n because scanf must store into it.',
    'The same idea lets a function produce more than one result. Its return value reports whether it succeeded, and the results go out through pointer parameters, often called out-parameters. split below refuses a box size of 0 or less and returns 0 without touching its outputs. Otherwise it writes the number of full boxes and the remainder, and returns 1. The caller checks the return value before reading the outputs. When a function only reads through a pointer, declare it const int *, as with the arrays in chapter 1.',
    'The program swaps two values the wrong way and then the right way, then splits 17 items into boxes of 5, then asks for boxes of 0.'
  ], { code: '#include <stdio.h>\n\nvoid swap_copies(int a, int b) {\n    int t = a;\n    a = b;\n    b = t;\n}\n\nvoid swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\n\nint split(int total, int per_box, int *boxes, int *left) {\n    if (per_box <= 0) return 0;\n    *boxes = total / per_box;\n    *left = total % per_box;\n    return 1;\n}\n\nint main(void) {\n    int x = 1, y = 2;\n    swap_copies(x, y);\n    printf("%d %d\\n", x, y);\n    swap(&x, &y);\n    printf("%d %d\\n", x, y);\n    int boxes = 0, left = 0;\n    if (split(17, 5, &boxes, &left)) printf("%d %d\\n", boxes, left);\n    int ok = split(17, 0, &boxes, &left);\n    printf("%d %d %d\\n", ok, boxes, left);\n    return 0;\n}',
    observed: '1 2\n2 1\n3 2\n0 3 2' },
  { ...choice('cp-c-pointer-params', 'c-pointer-params', 'void reset(int *n) { *n = 0; } sets an int to zero. With int k = 4; which call sets k to 0?', ['reset(&k);', 'reset(k);', 'reset(*k);'], 0,
    'reset needs to know where k is stored, so the caller passes its address, &k. Inside, *n is k.'),
    mistakes: { 1: 'reset(k) passes the value 4 where an address is expected. The compiler complains; if it ran, reset would write to address 4, not to k.', 2: 'k is an int, not a pointer, so there is nothing to follow and *k does not compile. The caller takes an address with &; the function follows it with *.' } }),
  teaching: {
    predict: 'Predict each line before running. Which call leaves x and y as they were? What do boxes and left hold after the call that returns 0?',
    columns: ['Call', 'Inside the function', 'Caller afterwards'],
    rows: [['swap_copies(x, y)', 'a = 2, b = 1 (copies)', 'x = 1, y = 2'], ['swap(&x, &y)', '*a = 2, *b = 1 (x and y)', 'x = 2, y = 1'], ['split(17, 5, &boxes, &left)', '*boxes = 17 / 5 = 3, *left = 17 % 5 = 2', 'returns 1; boxes = 3, left = 2'], ['split(17, 0, &boxes, &left)', 'per_box <= 0, nothing written', 'returns 0; boxes = 3, left = 2']],
    subgoals: [
      { lines: [3, 7], label: 'Observe value parameters staying local', note: 'swap_copies swaps copies a and b that disappear on return.' },
      { lines: [9, 13], label: 'Mutate caller storage through pointer parameters', note: '*a and *b follow &x and &y back into main’s stack frame.' },
      { lines: [15, 20], label: 'Validate precondition before writing out-parameters', note: 'Returning 0 early leaves *boxes and *left untouched.' },
      { lines: [22, 32], label: 'Contrast value swap, pointer swap, and refused split', note: 'boxes and left keep 3 and 2 after the refused call.' }
    ],
    walkthrough: {
      id: 'walk-c-pointer-params',
      title: 'Step across caller and callee stack frames',
      purpose: 'See how pointer parameters connect callee writes to caller variables and how early guards protect out-parameters.',
      code: [
        'int x = 1, y = 2;',
        'swap(&x, &y);',
        'int boxes = 3, left = 2;',
        'int ok = split(17, 0, &boxes, &left);'
      ],
      steps: [
        { title: 'Caller initializes x and y', line: 1,
          memory: [{ label: 'main: x @ 0x1000', value: '1' }, { label: 'main: y @ 0x1004', value: '2' }],
          note: 'x and y live inside main’s frame.',
          predict: 'What does swap receive in its own parameters a and b?' },
        { title: 'Enter swap(&x, &y) and exchange *a and *b', line: 2,
          memory: [{ label: 'swap: a', value: '0x1000 (&x)', tag: 'alias' }, { label: 'swap: b', value: '0x1004 (&y)', tag: 'alias' }, { label: 'main: x', value: '2', tag: 'changed' }, { label: 'main: y', value: '1', tag: 'changed' }],
          note: 'swap receives copies of &x and &y, then swaps the ints at 0x1000 and 0x1004 before returning.',
          predict: 'Next, boxes = 3 and left = 2. What happens inside split(17, 0, &boxes, &left)?' },
        { title: 'Prepare prior caller results', line: 3,
          memory: [{ label: 'main: boxes @ 0x1008', value: '3' }, { label: 'main: left @ 0x100c', value: '2' }],
          note: 'boxes and left hold valid results from an earlier split(17, 5, ...).',
          predict: 'Does split overwrite boxes or left before returning 0?' },
        { title: 'Guard refuses per_box <= 0 without touching *boxes or *left', line: 4,
          memory: [{ label: 'ok', value: '0 (refused)', tag: 'updated' }, { label: 'main: boxes', value: '3' }, { label: 'main: left', value: '2' }],
          note: 'Because per_box <= 0 returns 0 first, boxes and left stay 3 and 2 intact.' }
      ]
    },
    experiment: {
      prompt: 'Test writing out-parameters before vs after a guard, and distinguish a valid 0 result from a refused call.',
      inputs: [
        { id: 'guard-before-vs-after-write', label: 'Guard before write vs write before guard',
          code: '#include <stdio.h>\n\nint split_safe(int total, int per_box, int *boxes, int *left) {\n    if (per_box <= 0) return 0;\n    *boxes = total / per_box;\n    *left = total % per_box;\n    return 1;\n}\n\nint split_clobber(int total, int per_box, int *boxes, int *left) {\n    *boxes = 0;\n    *left = 0;\n    if (per_box <= 0) return 0;\n    *boxes = total / per_box;\n    *left = total % per_box;\n    return 1;\n}\n\nint main(void) {\n    int b1 = 3, l1 = 2, b2 = 3, l2 = 2;\n    int ok1 = split_safe(17, 0, &b1, &l1);\n    int ok2 = split_clobber(17, 0, &b2, &l2);\n    printf("safe:    ok=%d boxes=%d left=%d\\n", ok1, b1, l1);\n    printf("clobber: ok=%d boxes=%d left=%d\\n", ok2, b2, l2);\n    return 0;\n}',
          observed: 'safe:    ok=0 boxes=3 left=2\nclobber: ok=0 boxes=0 left=0',
          explanation: 'Writing outputs before checking the guard wipes out valid caller state even when the function returns 0.' },
        { id: 'zero-items-vs-refusal', label: 'Valid 0 items (ok=1) vs negative box size (ok=0)',
          code: '#include <stdio.h>\n\nint split(int total, int per_box, int *boxes, int *left) {\n    if (per_box <= 0) return 0;\n    *boxes = total / per_box;\n    *left = total % per_box;\n    return 1;\n}\n\nint main(void) {\n    int boxes = 9, left = 9;\n    int ok_zero = split(0, 5, &boxes, &left);\n    printf("zero items: ok=%d boxes=%d left=%d\\n", ok_zero, boxes, left);\n    int ok_bad = split(17, -2, &boxes, &left);\n    printf("bad size:   ok=%d boxes=%d left=%d\\n", ok_bad, boxes, left);\n    return 0;\n}',
          observed: 'zero items: ok=1 boxes=0 left=0\nbad size:   ok=0 boxes=0 left=0',
          explanation: 'Both leave boxes=0 and left=0, so only the return value (ok=1 vs ok=0) tells the caller whether those zeros came from a valid calculation.' }
      ]
    },
    reflection: { question: 'split returns 0 and leaves its outputs alone when the box size is 0. Why is that safer than writing 0 into both outputs and returning nothing?',
      answer: 'Zero boxes with nothing left over is a real answer, for 0 items, so a caller could not tell it from a refusal. The return value says whether the outputs mean anything, and leaving them alone means a refused call cannot overwrite good values the caller already had. The caller must still check the return value before trusting the outputs.' }
  }
}

const pointerArithmetic = {
  ...block('c-pointer-arithmetic', 'Walk an array with pointer arithmetic', [
    'If p points to an int at 0x1000, why does p + 1 land at 0x1004 instead of 0x1001, and why is end = data + 5 legal to compute when data[5] is out of bounds? In almost every expression the name of an array turns into a pointer to its first element: data means &data[0]. That is why a function that takes an array receives an address, as chapter 1 showed. Adding an integer to a pointer moves it by whole elements, not bytes. If p points to an int, p + 1 points to the next int, 4 bytes further on here, and p + i points i elements on. The compiler multiplies by the element size for you, which is exactly the i × sizeof calculation behind indexing.',
    'Indexing is defined this way. a[i] means *(a + i): move i elements from the start, then follow. Subtracting two pointers into the same array gives the distance between them in elements, as a ptrdiff_t printed with %td. A pointer may also be compared with <, which asks which element comes first.',
    'A range of elements is often given by two pointers, begin to the first element and end one past the last, so the loop runs while p < end. The one-past-the-end pointer is special. C lets you compute it and compare with it, but not follow it, because there is no element there. Any other pointer outside the array, before the first element or further than one past the end, is undefined even to compute. The same bound you kept with i < n is now p < end.',
    'The program totals an array by walking a pointer from begin to end. Then it reads through a pointer to the third element, measures distances in elements, and measures the whole array in bytes by viewing the same two addresses as char pointers, which move one byte at a time.'
  ], { code: cProgram('int data[5] = {3, 1, 4, 1, 5};\nint *begin = data;\nint *end = data + 5;\nint total = 0;\nfor (int *p = begin; p < end; p++) total += *p;\nprintf("%d\\n", total);\nint *third = data + 2;\nprintf("%d %d %d\\n", *third, third[1], *(data + 4));\nprintf("%td %td\\n", third - begin, end - third);\nprintf("%td\\n", (char *)end - (char *)begin);'),
    observed: '14\n4 1 5\n2 3\n20' },
  { ...choice('cp-c-pointer-arithmetic', 'c-pointer-arithmetic', 'double v[4]; double *p = v + 1; A double is 8 bytes. How many bytes after the start of v does p + 2 point?', ['24', '3', '16'], 0,
    'p is one element in, and p + 2 is three elements in. Each element is 8 bytes, so 3 × 8 = 24.'),
    mistakes: { 1: '3 is the distance in elements. Pointer arithmetic counts elements, but each double occupies 8 bytes, so the address is 3 × 8 bytes further on.', 2: '16 bytes is two elements, which is how far p + 2 is from p. p itself already starts one element, 8 bytes, after v.' } }),
  teaching: {
    predict: 'Before running, predict the total, then *third, third[1] and *(data + 4). How many elements lie between begin and third, and how many bytes between begin and end?',
    columns: ['p − begin', 'Bytes after data', '*p', 'total after this pass'],
    rows: [['0', '0', '3', '3'], ['1', '4', '1', '4'], ['2', '8', '4', '8'], ['3', '12', '1', '9'], ['4', '16', '5', '14'], ['5 (end)', '20', 'not read', 'loop stops: p < end is false']],
    subgoals: [
      { lines: [4, 6], label: 'Form half-open pointer range [begin, end)', note: 'end = data + 5 points one element past data[4] and must never be dereferenced.' },
      { lines: [7, 9], label: 'Walk p < end by element strides', note: 'p++ advances sizeof(int) = 4 bytes per element and sums to 14.' },
      { lines: [10, 13], label: 'Compare element differences vs byte differences', note: 'third - begin counts elements (2); char * subtraction counts bytes (20).' }
    ],
    experiment: {
      prompt: 'Compare int vs double pointer stride in elements and bytes, and run a range helper on an empty half-open range.',
      inputs: [
        { id: 'int-vs-double-stride', label: 'Element stride vs byte stride for int and double',
          code: cProgram('int ints[4] = {10, 20, 30, 40};\ndouble dbls[4] = {0.5, 1.25, 2.0, 3.75};\nint *pi = ints + 1;\ndouble *pd = dbls + 1;\nprintf("int:    elem=%td bytes=%td\\n", (pi + 2) - ints, (char *)(pi + 2) - (char *)ints);\nprintf("double: elem=%td bytes=%td\\n", (pd + 2) - dbls, (char *)(pd + 2) - (char *)dbls);'),
          observed: 'int:    elem=3 bytes=12\ndouble: elem=3 bytes=24',
          explanation: 'Adding +2 after +1 moves 3 elements in both types, which is 3 × 4 = 12 bytes for int and 3 × 8 = 24 bytes for double.' },
        { id: 'empty-half-open-range', label: 'Empty range [begin, begin) vs subrange [data + 1, data + 4)',
          code: '#include <stdio.h>\n\nint sum_range(const int *begin, const int *end) {\n    int total = 0;\n    for (const int *p = begin; p < end; p++) total += *p;\n    return total;\n}\n\nint main(void) {\n    int data[5] = {3, 1, 4, 1, 5};\n    printf("empty: len=%td sum=%d\\n", data - data, sum_range(data, data));\n    printf("slice: len=%td sum=%d\\n", (data + 4) - (data + 1), sum_range(data + 1, data + 4));\n    return 0;\n}',
          observed: 'empty: len=0 sum=0\nslice: len=3 sum=6',
          explanation: 'When begin == end, p < end is immediately false so nothing is dereferenced and end - begin is 0.' }
      ]
    },
    reflection: { question: 'Why does a range end at one past the last element instead of at the last element itself?',
      answer: 'With a one-past-the-end pointer the number of elements is simply end − begin, an empty range is begin == end, and the loop test p < end stops at the right place with no − 1 anywhere. Splitting a range at a middle pointer gives two ranges that share no element. C allows that one extra pointer to be computed and compared precisely so this pattern is legal, as long as nothing reads through it.' }
  }
}

const lifetime = {
  ...block('c-lifetime', 'Know how long the memory behind a pointer lives', [
    'Why does a static counter keep 1 between calls while an ordinary local variable loses its storage the instant its function returns—and why must a caller free(squares) once? A pointer is only as good as the object it points to, and every object has a lifetime. A variable declared inside a function has automatic storage: it is created when the function runs and destroyed when the function returns. A pointer to it that outlives the call is a dangling pointer. It still holds the old address, but the memory there may already belong to the next call. Returning the address of a local variable is the classic mistake, and Clang warns about it. Reading through a dangling pointer is undefined behaviour, and it often seems to work until another call reuses the memory.',
    'A variable declared static inside a function lives for the whole program and keeps its value between calls. next_ticket in the program uses one to count calls. Static storage has a fixed size chosen when the program is compiled.',
    'For memory whose size is known only while the program runs, and which must outlive the function that creates it, use the heap. malloc from stdlib.h takes a number of bytes and returns a pointer to that much new memory, or NULL when it cannot. Write malloc(n * sizeof *p) so the size follows p’s type. The memory lives until it is passed to free, and its owner must free it exactly once. After free the pointer dangles like any other, so set it to NULL. Using memory after freeing it, freeing it twice and never freeing it at all are the three heap mistakes, and C reports none of them.',
    'make_squares allocates an array on the heap, fills it and returns it. main owns the result: it checks for NULL, uses it and frees it. Then two calls to next_ticket show a static variable keeping its value.'
  ], { code: '#include <stdio.h>\n#include <stdlib.h>\n\nint *make_squares(size_t n) {\n    int *squares = malloc(n * sizeof *squares);\n    if (squares == NULL) return NULL;\n    for (size_t i = 0; i < n; i++) squares[i] = (int)(i * i);\n    return squares;\n}\n\nint next_ticket(void) {\n    static int issued = 0;\n    issued++;\n    return issued;\n}\n\nint main(void) {\n    int *squares = make_squares(4);\n    if (squares == NULL) return 1;\n    printf("%d %d %d %d\\n", squares[0], squares[1], squares[2], squares[3]);\n    free(squares);\n    squares = NULL;\n    int first = next_ticket();\n    int second = next_ticket();\n    printf("%d %d\\n", first, second);\n    return 0;\n}',
    observed: '0 1 4 9\n1 2' },
  { ...choice('cp-c-lifetime', 'c-lifetime', 'Which function returns a pointer the caller can safely read after the call?', ['One that returns memory from malloc that it has not freed', 'One that returns the address of a local array it filled', 'One that frees its buffer and then returns the pointer'], 0,
    'Memory from malloc lives until someone frees it, so it outlives the function that allocated it. The caller now owns it and must free it once.'),
    mistakes: { 1: 'A local array is destroyed when its function returns, so the caller receives a dangling pointer. The values may even look right until the next call reuses that memory.', 2: 'After free the memory no longer belongs to the program. The pointer still holds the old address, but reading through it is undefined behaviour.' } }),
  teaching: {
    predict: 'Predict both lines before running. Why does the second call to next_ticket not return 1 again, and why is it safe for main to read squares after make_squares has returned?',
    columns: ['Point in the program', 'squares in main', 'Memory behind it', 'Safe to read?'],
    rows: [['make_squares returns', 'heap address', '0 1 4 9, owned by main', 'yes'], ['After printf', 'heap address', '0 1 4 9', 'yes'], ['After free(squares)', 'same old address', 'returned to the allocator', 'no: dangling'], ['After squares = NULL', 'NULL', 'none', 'no, and a NULL check now says so']],
    subgoals: [
      { lines: [4, 9], label: 'Allocate n * sizeof *squares on the heap', note: 'Check malloc for NULL before filling; the block survives return.' },
      { lines: [11, 15], label: 'Keep static counter across calls', note: 'issued lives in static storage for the entire run.' },
      { lines: [18, 22], label: 'Own, read, free once, and nullify', note: 'Setting squares = NULL removes the stale dangling address.' },
      { lines: [23, 25], label: 'Observe persistent static state across calls', note: 'first is 1 and second is 2.' }
    ],
    walkthrough: {
      id: 'walk-c-lifetime',
      title: 'Follow heap allocation, frame pop, free, and NULL clearing',
      purpose: 'Contrast heap storage (explicitly owned until free) against stack frame pop and a cleared NULL pointer.',
      code: [
        'int *squares = make_squares(4);',
        'if (squares == NULL) return 1;',
        'int last = squares[3];',
        'free(squares);',
        'squares = NULL;'
      ],
      steps: [
        { title: 'make_squares allocates 16 heap bytes and pops its stack frame', line: 1,
          memory: [{ label: 'squares (main)', value: '0x2000', tag: 'updated' }, { label: 'heap @ 0x2000', value: '[0, 1, 4, 9] (alive)', tag: 'updated' }],
          note: 'make_squares’ local frame disappears on return, while heap block 0x2000 stays alive and owned by main.',
          predict: 'Why must we test squares == NULL before indexing?' },
        { title: 'Guard against allocation failure', line: 2,
          memory: [{ label: 'squares', value: '0x2000 != NULL' }],
          note: 'malloc returns NULL if memory is exhausted; checking first prevents dereferencing NULL.',
          predict: 'What does last receive on line 3?' },
        { title: 'Read squares[3] while heap block is alive', line: 3,
          memory: [{ label: 'last', value: '9', tag: 'updated' }, { label: 'heap @ 0x2000', value: '[0, 1, 4, 9] (alive)' }],
          note: 'Reading 0x2000 is valid because main owns the allocated block.',
          predict: 'What value does squares still hold right after free(squares) before line 5 runs?' },
        { title: 'Release heap memory — squares now dangles!', line: 4,
          memory: [{ label: 'squares', value: '0x2000 (DANGLING)', tag: 'changed' }, { label: 'heap @ 0x2000', value: 'freed', tag: 'changed' }],
          note: 'free returns 0x2000 to the allocator, but C leaves the old address inside squares; reading or freeing it again is UB.',
          predict: 'How does squares = NULL protect later code?' },
        { title: 'Clear dangling pointer to NULL', line: 5,
          memory: [{ label: 'squares', value: 'NULL', tag: 'updated' }, { label: 'heap @ 0x2000', value: 'freed' }],
          note: 'NULL means "points nowhere", so a NULL check cleanly rejects any later access.' }
      ]
    },
    experiment: {
      prompt: 'Compare caller-owned buffer vs malloc ownership, and automatic local reset vs static persistence.',
      inputs: [
        { id: 'caller-buffer-vs-malloc', label: 'Caller-owned fill_squares vs heap make_squares',
          code: '#include <stdio.h>\n#include <stdlib.h>\n\nvoid fill_squares(int *out, size_t n) {\n    for (size_t i = 0; i < n; i++) out[i] = (int)(i * i);\n}\n\nint *make_squares(size_t n) {\n    int *p = malloc(n * sizeof *p);\n    if (p != NULL) fill_squares(p, n);\n    return p;\n}\n\nint main(void) {\n    int local_buf[4];\n    fill_squares(local_buf, 4);\n    int *heap_buf = make_squares(4);\n    if (heap_buf == NULL) return 1;\n    printf("stack: %d %d %d %d\\n", local_buf[0], local_buf[1], local_buf[2], local_buf[3]);\n    printf("heap:  %d %d %d %d\\n", heap_buf[0], heap_buf[1], heap_buf[2], heap_buf[3]);\n    free(heap_buf);\n    heap_buf = NULL;\n    return 0;\n}',
          observed: 'stack: 0 1 4 9\nheap:  0 1 4 9',
          explanation: 'Both produce 0 1 4 9: fill_squares lets the caller own local_buf with zero malloc/free needed, whereas make_squares transfers heap ownership that main must free.' },
        { id: 'static-vs-automatic-counter', label: 'Automatic local counter vs static local counter across 2 calls',
          code: '#include <stdio.h>\n\nint auto_tick(void) {\n    int c = 0;\n    c++;\n    return c;\n}\n\nint static_tick(void) {\n    static int c = 0;\n    c++;\n    return c;\n}\n\nint main(void) {\n    printf("auto:   %d %d\\n", auto_tick(), auto_tick());\n    printf("static: %d %d\\n", static_tick(), static_tick());\n    return 0;\n}',
          observed: 'auto:   1 1\nstatic: 1 2',
          explanation: 'Automatic c is recreated and zeroed on every call (1, 1); static c keeps its single storage slot across calls (1, 2).' }
      ]
    },
    reflection: { question: 'make_squares could instead take a buffer from its caller: void fill_squares(int *out, size_t n). What does that change about who owns the memory?',
      answer: 'The caller provides the memory, so the caller decides its lifetime: a local array, a static one or one from malloc. fill_squares only writes into it and never allocates or frees, so it cannot leak or free twice. The cost is that the caller must know n in advance and pass a buffer at least that large. Many C libraries choose this style for exactly that reason.' }
  }
}

// ---------- Chapter 2 Practice -----------------------------------------------------------------
const pointerTask = (kind, title, hints, item) => practice(item.id, cPointerSkill.id, kind, title, { ...item, kind, hints })
const printOwned = name => 'if (' + name + ' == NULL) {\n    printf("none\\n");\n    return 0;\n}\n'
export const cPointerBank = [
  practice('c-pointer-arithmetic-example', cPointerSkill.id, 'worked', pointerArithmetic.objective, {
    objective: pointerArithmetic.id, difficulty: 'intro', prompt: 'Trace p − begin, *p and the total on each pass before reading the output.',
    example: { code: pointerArithmetic.example.code, why: 'Why is it safe to compute end = data + 5 when data has no element at index 5?',
      reasoning: 'C allows a pointer one past the last element to be computed and compared, so that a range can end there. The loop only compares p with end and stops when they are equal; it never reads *end.' }
  }),
  pointerTask('guided', 'Keep a value inside limits through a pointer', ['Read the int with *value and compare it with lo and hi.', 'Store through the pointer with *value = lo. Writing value = &lo only changes the function’s copy of the address.'],
    functionTask('c-pointer-clamp', pointerAddress.id,
      'Complete clamp(value, lo, hi). value points to an int. If that int is below lo, set it to lo; if it is above hi, set it to hi; otherwise leave it. lo is never above hi. The runner reads the int, lo and hi, calls clamp(&n, lo, hi) and prints n.',
      [], 'void clamp(int *value, int lo, int hi)', 'if (*value < lo) *value = lo;\nelse if (*value > hi) *value = hi;',
      [['15 0 10', 10, 'Above the limit'], ['-3 0 10', 0, 'Below the limit'], ['7 0 10', 7, 'Inside'], ['0 0 10', 0, 'On the lower limit'], ['10 0 10', 10, 'On the upper limit']],
      'Compare the value the pointer points to, *value, and store the limit back through the pointer so the caller’s variable changes.',
      drive('int n = 0, lo = 0, hi = 0;\nscanf("%d %d %d", &n, &lo, &hi);\nclamp(&n, lo, hi);\nprintf("%d\\n", n);'),
      'if (*value < lo) value = &lo;\n// Handle a value above hi too.')),
  pointerTask('independent', 'Return the smallest and largest values through pointers', ['Start *lo and *hi at values[0], not at 0, so negative arrays work.', 'Visit the rest of the array and update *lo and *hi as you go.'],
    functionTask('c-pointer-min-max', pointerParams.id,
      'Complete min_max(values, n, lo, hi): store the smallest of the first n elements in *lo and the largest in *hi. n is at least 1. The runner reads n and n integers, calls your function and prints both results.',
      [], 'void min_max(const int values[], size_t n, int *lo, int *hi)', '*lo = values[0];\n*hi = values[0];\nfor (size_t i = 1; i < n; i++) {\n    if (values[i] < *lo) *lo = values[i];\n    if (values[i] > *hi) *hi = values[i];\n}',
      [['4 12 7 9 15', '7 15', 'Mixed values'], ['1 -5', '-5 -5', 'One value'], ['3 -2 -8 -1', '-8 -1', 'All negative'], ['5 3 3 3 3 3', '3 3', 'All equal'], ['3 40 2 9', '2 40', 'Largest first']],
      'Both results go out through pointers, so the function writes *lo and *hi. Starting from the first element keeps both results real elements of the array.',
      drive(readArray + 'int lo = 0, hi = 0;\nmin_max(values, n, &lo, &hi);\nprintf("%d %d\\n", lo, hi);'),
      '// Start *lo and *hi at the first element, then visit the rest.')),
  pointerTask('delayed', 'Split minutes into hours and minutes, or refuse', ['Check total before writing anything, and return 0 straight away when it is negative.', 'Otherwise write *hours = total / 60 and *minutes = total % 60, and return 1.'],
    functionTask('c-pointer-split-minutes', pointerParams.id,
      'Complete split_minutes(total, hours, minutes). When total is negative, return 0 and leave *hours and *minutes unchanged. Otherwise store the whole hours and the minutes left over and return 1: 135 gives 2 hours and 15 minutes. The runner starts both outputs at −1 and prints the return value and both outputs.',
      [], 'int split_minutes(int total, int *hours, int *minutes)', 'if (total < 0) return 0;\n*hours = total / 60;\n*minutes = total % 60;\nreturn 1;',
      [['135', '1 2 15', 'Hours and minutes'], ['59', '1 0 59', 'Under an hour'], ['0', '1 0 0', 'Nothing'], ['600', '1 10 0', 'Whole hours'], ['-30', '0 -1 -1', 'Refused, outputs untouched']],
      'The return value says whether the outputs mean anything. Test first, so a refused call cannot overwrite the caller’s values.',
      drive('int total = 0;\nscanf("%d", &total);\nint hours = -1, minutes = -1;\nint ok = split_minutes(total, &hours, &minutes);\nprintf("%d %d %d\\n", ok, hours, minutes);'),
      'return 0;')),
  pointerTask('delayed', 'Find a value in a range of pointers', ['Walk a pointer p from begin while p < end.', 'Return p as soon as *p equals target. When the loop finishes, return end, not NULL.'],
    functionTask('c-pointer-find', pointerArithmetic.id,
      'Complete find_value(begin, end, target): return a pointer to the first element in the range from begin up to, but not including, end that equals target, or end when none does. The runner reads target, n and n integers, calls find_value(values, values + n, target) and prints how many elements the result is from the start.',
      [], 'const int *find_value(const int *begin, const int *end, int target)', 'for (const int *p = begin; p < end; p++) {\n    if (*p == target) return p;\n}\nreturn end;',
      [['8 4 3 8 1 8', 1, 'Two matches'], ['9 4 1 2 3 9', 3, 'The last element'], ['3 3 3 8 3', 0, 'The first element'], ['5 3 1 2 3', 3, 'No match gives end'], ['2 0', 0, 'An empty range']],
      'Returning end for no match keeps the result inside the range’s rules: the caller compares it with end, and end − begin is the number of elements searched.',
      drive('int target = 0;\nscanf("%d", &target);\n' + readArray + 'const int *found = find_value(values, values + n, target);\nprintf("%td\\n", found - values);'),
      'return begin;')),
  pointerTask('delayed', 'Reverse a range with two pointers', ['end points one past the last element, so step it back before using it.', 'Swap *begin and *end, move begin forward, and stop when fewer than two elements are left between them.'],
    functionTask('c-pointer-reverse', pointerArithmetic.id,
      'Complete reverse(begin, end): reverse the elements from begin up to, but not including, end, in place, so 1 2 3 4 becomes 4 3 2 1. A range of 0 or 1 elements stays as it is. Never read or write *end. The runner reads n and n integers, calls reverse(values, values + n) and prints the array.',
      [], 'void reverse(int *begin, int *end)', 'while (end - begin > 1) {\n    end--;\n    int t = *begin;\n    *begin = *end;\n    *end = t;\n    begin++;\n}',
      [['4 1 2 3 4', '4 3 2 1', 'Even length'], ['3 5 6 7', '7 6 5', 'Odd length'], ['2 8 3', '3 8', 'Two values'], ['1 9', '9', 'One value'], ['0', '', 'Empty']],
      'Move end back to the last element before each swap, then bring begin forward. When the two meet or cross, every pair has been swapped once.',
      drive(readArray + 'reverse(values, values + n);\n' + printArray),
      '// Swap the outermost pair, then move both pointers inward.')),
  pointerTask('delayed', 'Copy an array into memory the caller owns', ['Allocate n * sizeof *copy bytes with malloc and check the result for NULL.', 'Copy every element. Returning values itself is not a copy: the caller’s later changes would show through it.'],
    functionTask('c-lifetime-copy', lifetime.id,
      'Complete copy_values(values, n): return a pointer to new memory from malloc holding a copy of the first n elements. Return NULL when n is 0 or malloc fails. The caller frees the copy. The runner overwrites the original after your function returns, then prints the copy, or none for NULL.',
      ['stdlib.h'], 'int *copy_values(const int values[], size_t n)', 'if (n == 0) return NULL;\nint *copy = malloc(n * sizeof *copy);\nif (copy == NULL) return NULL;\nfor (size_t i = 0; i < n; i++) copy[i] = values[i];\nreturn copy;',
      [['3 4 8 15', '4 8 15', 'Three values'], ['1 -7', '-7', 'One value'], ['5 1 1 2 3 5', '1 1 2 3 5', 'Five values'], ['0', 'none', 'Nothing to copy']],
      'Heap memory outlives the call, so the copy is still there when the caller reads it, and it stays unchanged when the original changes.',
      drive(readArray + 'int *copy = copy_values(values, n);\n' + printOwned('copy') + 'for (size_t i = 0; i < n; i++) values[i] = -1;\nfor (size_t i = 0; i < n; i++) printf("%d ", copy[i]);\nprintf("\\n");\nfree(copy);'),
      'return NULL;')),
  pointerTask('transfer', 'Return running totals in a new array', ['Allocate room for n ints, then keep one running sum while you fill it.', 'Return NULL for n of 0. The caller frees the result.'],
    functionTask('c-lifetime-totals', lifetime.id,
      'Complete running_totals(values, n): return new memory from malloc whose element i is the sum of values[0] to values[i]. Return NULL when n is 0 or malloc fails. The caller prints and frees the result, or prints none for NULL.',
      ['stdlib.h'], 'int *running_totals(const int values[], size_t n)', 'if (n == 0) return NULL;\nint *totals = malloc(n * sizeof *totals);\nif (totals == NULL) return NULL;\nint sum = 0;\nfor (size_t i = 0; i < n; i++) {\n    sum += values[i];\n    totals[i] = sum;\n}\nreturn totals;',
      [['4 3 1 4 1', '3 4 8 9', 'Four values'], ['3 2 -2 7', '2 0 7', 'A negative value'], ['1 5', '5', 'One value'], ['0', 'none', 'Nothing to total']],
      'The result must outlive the function, so it comes from malloc. Its size is n * sizeof *totals: n ints, not n bytes.',
      drive(readArray + 'int *totals = running_totals(values, n);\n' + printOwned('totals') + 'for (size_t i = 0; i < n; i++) printf("%d ", totals[i]);\nprintf("\\n");\nfree(totals);'),
      'return NULL;'))
]

const pointerQuizTask = functionTask('q-c-count-between', pointerArithmetic.id,
  'Complete count_between(begin, end, lo, hi): return how many elements from begin up to, but not including, end lie between lo and hi, inclusive. The runner reads lo, hi, n and n integers and calls count_between(values, values + n, lo, hi).',
  [], 'size_t count_between(const int *begin, const int *end, int lo, int hi)', 'size_t count = 0;\nfor (const int *p = begin; p < end; p++) {\n    if (*p >= lo && *p <= hi) count++;\n}\nreturn count;',
  [['1 5 4 0 1 5 6', 2, 'Both ends inclusive'], ['3 3 3 3 3 4', 2, 'lo equals hi'], ['-2 2 3 -3 -2 2', 2, 'Negative values'], ['0 9 0', 0, 'An empty range']],
  'Walk p from begin while p < end and count each *p that is at least lo and at most hi.',
  drive('int lo = 0, hi = 0;\nscanf("%d %d", &lo, &hi);\n' + readArray + 'printf("%zu\\n", count_between(values, values + n, lo, hi));'), 'return 0;')

export const cPointerChapter = chapter(cPointerSkill, [pointerAddress, pointerParams, pointerArithmetic, lifetime], cPointerBank, [
  short('q-c-deref-after', pointerAddress.id, 'int x = 4; int *p = &x; *p = *p * 3; x = x + 1; What does printf("%d", *p); print?', 13, '*p = *p * 3 stores 12 in x. x = x + 1 makes it 13, and *p reads x.'),
  choice('q-c-scanf-address', pointerParams.id, 'Why is n written as &n in scanf("%d", &n)?', ['scanf must store into n, so it needs where n is', '& turns the input text into a number', '& tells scanf that n is an int'], 0,
    'Arguments are copies. Passing n would give scanf only its current value; passing &n lets scanf write through the address into n.'),
  short('q-c-pointer-distance', pointerArithmetic.id, 'int a[10]; int *p = a + 7; int *q = a + 2; What does printf("%td", p - q); print?', 5, 'Subtracting pointers into the same array counts elements: 7 − 2 = 5.'),
  choice('q-c-after-free', lifetime.id, 'After free(buf); which of these is still safe?', ['buf = NULL;', 'Reading buf[0] to check the memory was cleared', 'free(buf); again, to be sure'], 0,
    'Assigning to the pointer itself is fine; only following it or freeing it again is undefined. Setting it to NULL makes later mistakes easy to detect.'),
  pointerQuizTask
])

// ================================================================================================
// Chapter 3: strings and parsing a record. A C string is a char array that ends at '\0'. The chapter
// ends by porting the Python stream report (py-stream-report): number lines, skip blanks, parse
// "label amount", total the valid readings and list malformed line numbers, all in one pass.
export const cStringSkill = {
  id: 'c-strings-records', title: 'Strings and parsing a record',
  summary: 'Read a C string to its terminator, copy and compare text inside fixed buffers, parse a line into a struct, and report on a stream of lines in one pass.',
  requires: [cPointerSkill.id]
}

const parserSource = String.raw`struct reading {
    char label[16];
    long amount;
};

int parse_reading(const char *line, struct reading *out) {
    struct reading r;
    char word[17];
    char extra;
    if (sscanf(line, "%16s %ld %c", word, &r.amount, &extra) != 2) return 0;
    if (strlen(word) > 15) return 0;
    snprintf(r.label, sizeof r.label, "%s", word);
    *out = r;
    return 1;
}`

const strings = {
  ...block('c-strings', 'Find where a C string ends', [
    'Why does writing name[1] = \'\\0\' turn "oak" into "o" with strlen 1 while sizeof name stays 8? C has no separate string type. A string is a run of chars in an array, ended by a char whose code is 0, written \'\\0\' and called the terminator. "oak" in a program is an array of four chars: o, a, k and \'\\0\'. Every function that works on strings, printf with %s included, starts at the first char and keeps going until it reaches the terminator. Nothing else records where the text ends.',
    'strlen from string.h counts the chars before the terminator, so strlen("oak") is 3. sizeof measures the array, so a char name[8] holding "oak" has sizeof 8 and strlen 3: the terminator and four unused chars follow the text. A string needs one more char than its length. The array char word[3] = "oak" has no room for \'\\0\', so it holds three chars but is not a string, and passing it to strlen or %s reads past the end.',
    'Because the terminator decides where the text ends, writing \'\\0\' into the middle of a string shortens it without moving anything. A loop over a string tests s[i] != \'\\0\' rather than i < n, since the length is not stored anywhere. That loop is exactly what strlen does, so calling strlen in a loop condition repeats the whole count on every pass.',
    'The program prints the size and length of a name, each char with its code, the name after a terminator is written at index 1, and the size of a string literal.'
  ], { code: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char name[8] = "oak";
    printf("%zu %zu\n", sizeof name, strlen(name));
    for (size_t i = 0; name[i] != '\0'; i++) printf("%c=%d\n", name[i], name[i]);
    name[1] = '\0';
    printf("%s %zu\n", name, strlen(name));
    printf("%zu\n", sizeof "oak");
    return 0;
}`, observed: '8 3\no=111\na=97\nk=107\no 1\n4' },
  { ...choice('cp-c-strings', 'c-strings', 'char tag[10] = "bay"; What do sizeof tag and strlen(tag) give?', ['10 and 3', '4 and 3', '10 and 10'], 0,
    'sizeof measures the whole array, 10 chars. strlen counts the chars before the terminator: b, a and y.'),
    mistakes: { 1: '4 is sizeof "bay", the literal by itself. tag is declared with 10 chars, and sizeof measures the array that was declared.', 2: 'strlen stops at the terminator, which comes right after y. The unused chars after it are not counted.' } }),
  teaching: {
    predict: 'Predict the first line before running. Then predict what printf("%s") shows once name[1] is \'\\0\'. Which chars are still in the array?',
    columns: ['Index', 'name[i] before', 'Code', 'name[i] after name[1] = \'\\0\''],
    rows: [['0', 'o', '111', 'o'], ['1', 'a', '97', '\\0 (end of the string)'], ['2', 'k', '107', 'k, after the end'], ['3', '\\0', '0', '\\0']],
    subgoals: [
      { lines: [5, 6], label: 'Compare array capacity (sizeof) vs text length (strlen)', note: 'name[8] holds 8 chars total, but strlen counts only the 3 chars before \'\\0\'.' },
      { lines: [7, 7], label: 'Scan chars until the \'\\0\' sentinel', note: 'name[i] != \'\\0\' visits o, a, k and stops at byte 3.' },
      { lines: [8, 10], label: 'Truncate with an earlier \'\\0\' and measure literal size', note: 'Writing \'\\0\' at index 1 cuts strlen to 1; sizeof "oak" includes its \'\\0\' (4).' }
    ],
    experiment: {
      prompt: 'Inspect pointer slicing on a shared terminator and compare array capacity against NUL position.',
      inputs: [
        { id: 'pointer-tail-slice', label: 'Pointer tail name + 1 shares the same terminator',
          code: cProgram('char name[8] = "oak";\nconst char *tail = name + 1;\nprintf("full=%s (%zu) tail=%s (%zu) lit=%zu\\n", name, strlen(name), tail, strlen(tail), sizeof "oak");', ['string.h']),
          observed: 'full=oak (3) tail=ak (2) lit=4',
          explanation: 'name + 1 points to \'a\' and reads to the same \'\\0\' terminator, forming "ak" with no allocation or copy.' },
        { id: 'early-nul-keeps-capacity', label: 'Moving \'\\0\' changes strlen without shrinking sizeof',
          code: cProgram('char buf[4] = {\'o\', \'a\', \'k\', \'\\0\'};\nprintf("before: [%s] strlen=%zu sizeof=%zu\\n", buf, strlen(buf), sizeof buf);\nbuf[1] = \'\\0\';\nprintf("after:  [%s] strlen=%zu sizeof=%zu buf2=%c\\n", buf, strlen(buf), sizeof buf, buf[2]);', ['string.h']),
          observed: 'before: [oak] strlen=3 sizeof=4\nafter:  [o] strlen=1 sizeof=4 buf2=k',
          explanation: 'Putting \'\\0\' at index 1 shrinks strlen from 3 to 1 while sizeof buf stays 4 bytes and \'k\' still sits untouched at buf[2].' }
      ]
    },
    reflection: { question: 'Why does C mark the end of a string with a terminator instead of storing its length, and what does that cost?',
      answer: 'A terminator needs no length field, so a string is just an array of chars and any pointer into it is also a string: s + 1 is the same text without its first char. The cost is that finding the length means reading every char, and a missing terminator makes every string function run past the end of the array. Many later languages store the length for exactly that reason.' }
  }
}

const stringCopy = {
  ...block('c-string-copy', 'Copy and compare strings inside fixed buffers', [
    'Why does pa == pb evaluate to 0 when both point to "oak", and why does strcmp("Oak", "bay") < 0 print 1 even though \'o\' comes after \'b\'? An array cannot be assigned, so copying a string means copying its chars, including the terminator, into another array that is big enough. The size of the destination is the whole question. strcpy copies until it reaches the terminator of the source and never looks at the destination size, so a long source overruns the buffer. Prefer snprintf(dst, sizeof dst, "%s", src). It writes at most sizeof dst chars, always ends them with \'\\0\', and returns the length the full text would have needed, so a return value of sizeof dst or more means the text was cut short.',
    'Comparing strings has the same trap in another form. a == b compares two addresses, so it asks whether a and b are the same array, not whether they hold the same text. strcmp(a, b) compares the chars one by one and returns 0 when the strings are equal, a negative number when a comes first and a positive number when b comes first. Only the sign is promised, so test strcmp(a, b) == 0 or < 0, never == 1 or == -1.',
    'Order comes from the char codes, so every capital letter sorts before every lower-case letter: "Oak" comes before "bay".',
    'The program copies a long name into a 6-char label and reports whether it fitted. Then it compares two arrays holding the same text by address and by contents, and orders two pairs of words.'
  ], { code: String.raw`#include <stdio.h>
#include <string.h>

int main(void) {
    char label[6];
    const char *source = "station";
    int needed = snprintf(label, sizeof label, "%s", source);
    printf("%s %d %d\n", label, needed, needed >= (int)sizeof label);
    char a[] = "oak";
    char b[] = "oak";
    const char *pa = a, *pb = b;
    printf("%d %d\n", pa == pb, strcmp(a, b) == 0);
    printf("%d %d\n", strcmp("bay", "oak") < 0, strcmp("Oak", "bay") < 0);
    return 0;
}`, observed: 'stati 7 1\n0 1\n1 1' },
  { ...choice('cp-c-string-copy', 'c-string-copy', 'char code[4]; snprintf(code, sizeof code, "%s", "pine"); What does code hold, and what did snprintf return?', ['"pin" and 4', '"pine" and 4', '"pin" and 3'], 0,
    'Four chars fit, and one of them must be the terminator, so code holds "pin". snprintf returns the length the whole text needed, 4, which is not less than sizeof code, so the caller can tell it was cut.'),
    mistakes: { 1: '"pine" needs five chars with its terminator, and code has four. snprintf never writes past sizeof code, so it keeps three letters and the \'\\0\'.', 2: 'The return value is the length of the full text, not of what was written. That is what makes it useful: 4 is not less than 4, so the text did not fit.' } }),
  teaching: {
    predict: 'Before running, predict what label holds and the value snprintf returns. Then predict both comparisons of a and b. Is "Oak" before or after "bay"?',
    columns: ['Expression', 'Compares', 'Result'],
    rows: [['snprintf(label, 6, "%s", "station")', 'writes 5 chars and \'\\0\'', 'label = "stati", returns 7'], ['pa == pb', 'two addresses', '0: different arrays'], ['strcmp(a, b) == 0', 'chars o, a, k, then \'\\0\'', '1: same text'], ['strcmp("bay", "oak") < 0', '\'b\' (98) with \'o\' (111)', '1: bay first'], ['strcmp("Oak", "bay") < 0', '\'O\' (79) with \'b\' (98)', '1: Oak first']],
    subgoals: [
      { lines: [5, 8], label: 'Copy with snprintf and check needed >= sizeof label', note: '5 chars plus \'\\0\' fit in label[6]; needed = 7 signals truncation.' },
      { lines: [9, 12], label: 'Compare address equality (==) vs text equality (strcmp)', note: 'pa and pb point to separate arrays so pa == pb is 0 while strcmp == 0 is 1.' },
      { lines: [13, 13], label: 'Order strings by ASCII byte codes', note: '\'O\' (79) precedes \'b\' (98), so strcmp("Oak", "bay") < 0.' }
    ],
    walkthrough: {
      id: 'walk-c-string-copy',
      title: 'Trace snprintf truncation cells and address vs content comparisons',
      purpose: 'See how snprintf reserves cell 5 for \'\\0\' while returning 7, and why distinct arrays a and b fail ==.',
      code: [
        'char label[6];',
        'int needed = snprintf(label, sizeof label, "%s", "station");',
        'int cut = needed >= (int)sizeof label;',
        'char a[] = "oak", b[] = "oak";',
        'int same = strcmp(a, b) == 0;'
      ],
      steps: [
        { title: 'Reserve 6 bytes for label', line: 1,
          memory: [{ label: 'label[0..5]', value: '[?, ?, ?, ?, ?, ?]' }, { label: 'sizeof label', value: '6' }],
          note: 'label has room for at most 5 visible chars plus the \'\\0\' terminator.',
          predict: 'Which bytes land in label and what does snprintf return for "station" (length 7)?' },
        { title: 'Write 5 chars + \'\\0\' and return full needed length 7', line: 2,
          memory: [{ label: 'label[0..5]', value: "['s','t','a','t','i','\\0']", tag: 'updated' }, { label: 'needed', value: '7', tag: 'updated' }],
          note: 'snprintf stops at index 4, places \'\\0\' at index 5, and returns strlen("station") = 7.',
          predict: 'Is needed >= 6 true?' },
        { title: 'Detect truncation via needed >= sizeof label', line: 3,
          memory: [{ label: 'cut', value: '1 (7 >= 6)', tag: 'updated' }],
          note: 'Comparing the returned length against buffer size tells the caller the copy was truncated.',
          predict: 'Next, a and b are two separate arrays holding "oak". What is a == b?' },
        { title: 'Place a and b at two different addresses', line: 4,
          memory: [{ label: 'a @ 0x1010', value: "['o','a','k','\\0']" }, { label: 'b @ 0x1014', value: "['o','a','k','\\0']" }],
          note: 'a == b compares 0x1010 == 0x1014, which is 0 even though the bytes match.',
          predict: 'What does strcmp(a, b) return?' },
        { title: 'Compare byte by byte until \'\\0\'', line: 5,
          memory: [{ label: 'strcmp(a, b)', value: '0', tag: 'updated' }, { label: 'same', value: '1 (equal)', tag: 'updated' }],
          note: 'Every pair of chars matches up to \'\\0\', so strcmp returns 0 and same becomes 1.' }
      ]
    },
    experiment: {
      prompt: 'Probe the exact off-by-one boundary in snprintf(buf, size, ...) and inspect strcmp signs.',
      inputs: [
        { id: 'snprintf-exact-boundary', label: 'Copy "pine" into buffers of size 6, 5, 4, and 1',
          code: cProgram('char b6[6], b5[5], b4[4], b1[1];\nint n6 = snprintf(b6, sizeof b6, "%s", "pine");\nint n5 = snprintf(b5, sizeof b5, "%s", "pine");\nint n4 = snprintf(b4, sizeof b4, "%s", "pine");\nint n1 = snprintf(b1, sizeof b1, "%s", "pine");\nprintf("size 6: [%s] need=%d fits=%d\\n", b6, n6, n6 < (int)sizeof b6);\nprintf("size 5: [%s] need=%d fits=%d\\n", b5, n5, n5 < (int)sizeof b5);\nprintf("size 4: [%s] need=%d fits=%d\\n", b4, n4, n4 < (int)sizeof b4);\nprintf("size 1: [%s] need=%d fits=%d\\n", b1, n1, n1 < (int)sizeof b1);'),
          observed: 'size 6: [pine] need=4 fits=1\nsize 5: [pine] need=4 fits=1\nsize 4: [pin] need=4 fits=0\nsize 1: [] need=4 fits=0',
          explanation: '"pine" needs 5 bytes (4 letters + \'\\0\'): size 5 is the exact fit (4 < 5), whereas size 4 cuts to "pin" (4 < 4 is false).' },
        { id: 'strcmp-sign-not-boolean', label: 'Compare strcmp sign across unequal and equal strings',
          code: cProgram('printf("Oak vs oak < 0: %d\\n", strcmp("Oak", "oak") < 0);\nprintf("oak vs oaks < 0: %d\\n", strcmp("oak", "oaks") < 0);\nprintf("oak == oak: %d\\n", strcmp("oak", "oak") == 0);', ['string.h']),
          observed: 'Oak vs oak < 0: 1\noak vs oaks < 0: 1\noak == oak: 1',
          explanation: 'strcmp returns < 0 when the first differing byte is smaller (\'O\'=79 < \'o\'=111) or the shorter prefix ends at \'\\0\' (0 < \'s\'=115), and 0 only on exact match.' }
      ]
    },
    reflection: { question: 'A program builds a file name with snprintf(path, sizeof path, "%s/%s", dir, name) and then opens path. Why should it check the return value first?',
      answer: 'If the result did not fit, path holds a shortened name, which may be a different file that exists. Opening it would silently read or overwrite the wrong file. When the return value is sizeof path or more, the program should refuse or report the error instead of using the cut-down text.' }
  }
}

const parseRecord = {
  ...block('c-parse-record', 'Turn one line into a typed record', [
    'Why does %ld happily read 3 from "Mesa 3.5" instead of failing, and how can "%15s %ld" split the single 16-char word "abcdefghijklmno7" into a valid label and number 7? A program that reads text must turn each line into values it can compute with, and refuse the lines it cannot. (If you took the Python course, this is its parsing lesson in C.) A line such as "Mesa -2" should become a label and a number the program can add, and anything else should be refused. A struct groups the two fields into one record: struct reading has a label of up to 15 chars plus its terminator, and a long amount. r.label names a field of a struct, and out->amount names a field through a pointer to a struct, short for (*out).amount.',
    'sscanf reads from a string the way scanf reads from input, and returns how many conversions succeeded. "%16s %ld %c" asks for a word of at most 16 chars, then a whole number, then any further char that is not white space. A good line fills exactly the first two, so the parser accepts a return value of 2 and nothing else. "Mesa" gives 1. "Mesa 3.5" gives 3, because %ld stops at the point and %c then reads it. "Mesa 3 extra" also gives 3.',
    'The width in %16s is a limit, not a boundary: sscanf stops after 16 chars even in the middle of a word, and the space after it in the format also matches no white space at all. A parser that read the label with %15s would split "abcdefghijklmno7" into the label abcdefghijklmno and the amount 7, and accept a line that holds no amount. So the parser reads one char more than a label may hold, into char word[17], and refuses the line when strlen(word) is more than 15. A word of 15 chars or fewer stopped at white space or at the end, so it is the whole label, and snprintf then copies it into r.label.',
    'The parser fills a local struct first and copies it to *out only on success. A refused line therefore never leaves a half-written record in the caller’s variable. Assigning one struct to another copies every field, arrays inside it included, which is the one way C lets you copy an array with =.',
    'The program parses the same four lines as the Python lesson, then a line whose label has 16 chars, and adds 5 to each accepted amount.'
  ], { code: '#include <stdio.h>\n#include <string.h>\n\n' + parserSource + String.raw`

int main(void) {
    const char *lines[] = {"  Mesa   -2  ", "Mesa", "Mesa 3.5", "Mesa 3 extra", "abcdefghijklmnop 4"};
    for (size_t i = 0; i < 5; i++) {
        struct reading r = {"none", 0};
        if (parse_reading(lines[i], &r)) printf("%s %ld\n", r.label, r.amount + 5);
        else printf("refused: %s (r.label is still %s)\n", lines[i], r.label);
    }
    return 0;
}`, observed: 'Mesa 3\nrefused: Mesa (r.label is still none)\nrefused: Mesa 3.5 (r.label is still none)\nrefused: Mesa 3 extra (r.label is still none)\nrefused: abcdefghijklmnop 4 (r.label is still none)' },
  { ...choice('cp-c-parse-record', 'c-parse-record', 'With the format "%16s %ld %c", what does sscanf return for the line "bay 12 "?', ['2', '3', '1'], 0,
    'bay fills %16s and 12 fills %ld. %c skips the trailing space, finds the end of the string and fails, so two conversions succeeded and the line is accepted.'),
    mistakes: { 1: 'The space in the format skips white space before %c, and after it there is nothing left. %c succeeds only when a non-space char follows the number.', 2: '12 is a whole number, so %ld succeeds. Only the third conversion fails.' } }),
  teaching: {
    predict: 'Predict what sscanf returns for each of the five lines before running, and which lines the parser accepts. What does r.label hold after a refused line?',
    columns: ['Line', '%16s', '%ld', '%c', 'sscanf returns', 'Accepted?'],
    rows: [['"  Mesa   -2  "', 'Mesa', '-2', 'fails: end of line', '2', 'yes, amount + 5 = 3'], ['"Mesa"', 'Mesa', 'fails: end of line', 'not tried', '1', 'no'], ['"Mesa 3.5"', 'Mesa', '3', '.', '3', 'no'], ['"Mesa 3 extra"', 'Mesa', '3', 'e', '3', 'no'], ['"abcdefghijklmnop 4"', 'abcdefghijklmnop, 16 chars', '4', 'fails: end of line', '2', 'no: strlen is 16']],
    subgoals: [
      { lines: [4, 7], label: 'Group label and amount in struct reading', note: 'label[16] holds up to 15 chars plus \'\\0\'.' },
      { lines: [9, 18], label: 'Parse with width 16 + trailing %c and commit atomically', note: 'Rejects >15 char labels and trailing text before copying local r to *out.' },
      { lines: [20, 27], label: 'Probe valid, missing, decimal, extra, and 16-char lines', note: 'Every refused line leaves caller r.label untouched as "none".' }
    ],
    walkthrough: {
      id: 'walk-c-parse-record',
      title: 'Step through %16s, %ld, %c, and atomic *out commit',
      purpose: 'Watch why "Mesa 3.5" hits count = 3 and why "abcdefghijklmno7" fills 16 chars to trigger refusal without overwriting *out.',
      code: [
        'struct reading r;',
        'char word[17], extra;',
        'int count = sscanf(line, "%16s %ld %c", word, &r.amount, &extra);',
        'if (count != 2 || strlen(word) > 15) return 0;',
        'snprintf(r.label, sizeof r.label, "%s", word);',
        '*out = r;'
      ],
      steps: [
        { title: 'Scan "Mesa 3.5": word and amount stop before "."', line: 3,
          memory: [{ label: 'word', value: '"Mesa" (len 4)' }, { label: 'r.amount', value: '3' }, { label: 'extra', value: "'.'", tag: 'updated' }, { label: 'count', value: '3', tag: 'changed' }],
          note: '%ld stops at the decimal point, then %c consumes \'.\', raising count to 3.',
          predict: 'Does line 4 accept or return 0?' },
        { title: 'Refuse "Mesa 3.5" before touching *out', line: 4,
          memory: [{ label: 'count != 2', value: 'true (3 != 2)', tag: 'updated' }, { label: '*out', value: 'unchanged ("none")' }],
          note: 'Returning 0 here discards the local struct r so *out keeps its prior state.',
          predict: 'Now try line = "abcdefghijklmno7". What do %16s and count produce?' },
        { title: 'Scan "abcdefghijklmno7": all 16 chars enter word', line: 3,
          memory: [{ label: 'word', value: '"abcdefghijklmno7" (len 16)', tag: 'updated' }, { label: 'count', value: '1', tag: 'updated' }],
          note: 'Reading up to 16 chars keeps the trailing \'7\' inside word instead of leaving it for %ld.',
          predict: 'If a line is "abcdefghijklmnop 4", count is 2 — what catches it on line 4?' },
        { title: 'Reject 16-char label via strlen(word) > 15', line: 4,
          memory: [{ label: 'strlen(word)', value: '16 > 15 -> return 0', tag: 'changed' }, { label: '*out', value: 'unchanged ("none")' }],
          note: 'Reading one extra char lets strlen(word) > 15 distinguish a 16-char label from a 15-char one.' },
        { title: 'On valid "  Mesa   -2  ", copy struct r into *out', line: 6,
          memory: [{ label: 'r.label', value: '"Mesa"' }, { label: 'r.amount', value: '-2' }, { label: '*out', value: '{"Mesa", -2}', tag: 'updated' }],
          note: 'Only after all checks pass does *out = r update the caller’s struct in one assignment.' }
      ]
    },
    experiment: {
      prompt: 'Test the %15s word-split trap and see where strtol sets endptr on decimals and trailing text.',
      inputs: [
        { id: 'width-15-vs-16-trap', label: 'Naive "%15s %ld" vs guarded "%16s %ld %c"',
          code: '#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char *traps[] = {"abcdefghijklmno7", "Mesa 3.5"};\n    for (size_t i = 0; i < 2; i++) {\n        char w15[16];\n        long n15 = 0;\n        int naive_ok = sscanf(traps[i], "%15s %ld", w15, &n15) == 2;\n        char w17[17], extra;\n        long n16 = 0;\n        int guard_c = sscanf(traps[i], "%16s %ld %c", w17, &n16, &extra);\n        int guard_ok = guard_c == 2 && strlen(w17) <= 15;\n        printf("line %zu: naive_ok=%d (%s, %ld) | guard_ok=%d\\n", i + 1, naive_ok, w15, n15, guard_ok);\n    }\n    return 0;\n}',
          observed: 'line 1: naive_ok=1 (abcdefghijklmno, 7) | guard_ok=0\nline 2: naive_ok=1 (Mesa, 3) | guard_ok=0',
          explanation: 'Naive "%15s %ld" splits the 16-char token at 15 and stops before .5, accepting both bad lines; "%16s %ld %c" + strlen <= 15 refuses both.' },
        { id: 'strtol-endptr-contrast', label: 'Inspect strtol(..., &endptr, 10) stopping character',
          code: '#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    const char *nums[] = {"  -2", "3.5", "3 extra"};\n    for (size_t i = 0; i < 3; i++) {\n        char *endptr = NULL;\n        long v = strtol(nums[i], &endptr, 10);\n        printf("\\"%s\\" -> val=%ld stop_char=\'%c\' (code %d)\\n", nums[i], v, *endptr ? *endptr : \'0\', (int)*endptr);\n    }\n    return 0;\n}',
          observed: '"  -2" -> val=-2 stop_char=\'0\' (code 0)\n"3.5" -> val=3 stop_char=\'.\' (code 46)\n"3 extra" -> val=3 stop_char=\' \' (code 32)',
          explanation: 'strtol always stops at the first non-digit character and points endptr there, so checking trailing characters past endptr catches "3.5" and "3 extra".' }
      ]
    },
    reflection: { question: 'Python’s int("3.5") raises ValueError, but %ld happily reads 3 from "3.5". What does the C parser rely on to refuse that line, and what would happen without the %c?',
      answer: '%ld reads as much of a number as it can and stops, so on its own it would accept "Mesa 3.5" as 3 and lose the .5 silently. The extra %c is what notices that the line did not end after the number. Every parser built on scanf needs a check like it, or an end pointer from strtol, to tell "a number" from "starts with a number".' }
  }
}

const streamReport = {
  ...block('c-stream-report', 'Update totals and diagnostics on the same pass', [
    'Why does while (!feof(stdin)) process the final line twice, and why must blank lines increment the line counter before being skipped? This ports the report from the Python course, and needs nothing from it beyond this chapter. Each line gets a number from 1, blank lines are skipped, a malformed line has its number recorded, and a good line adds its amount to the total for its label. As in Python, both jobs happen while each line is in hand, so one pass is enough even when the input can be read only once.',
    'C has no dictionary, so the totals live in a fixed array of structs, each holding a label and a sum. find_or_add searches it with strcmp and adds a new row when the label is missing. It returns a pointer to the row, so the caller can add to the sum, or NULL when the table is full, and the report then counts that line as one it could not use rather than writing past the array. The capacity is a decision the program states, not an accident.',
    'The example runs over an array of lines so that it can print its result here. Reading real input uses fgets(line, sizeof line, stdin), which stores one line, its \'\\n\' included, and returns NULL at the end of the input. A line that fills the buffer without a \'\\n\' was longer than the buffer, unless it is the last line of the input. The exercises read their input this way.',
    'A line is blank when sscanf(line, " %c", &first) finds no char that is not white space. The program prints each label’s total and then the malformed line numbers.'
  ], { code: '#include <stdio.h>\n#include <string.h>\n\n' + parserSource + String.raw`

struct total {
    char label[16];
    long sum;
};

struct total *find_or_add(struct total totals[], size_t *count, size_t capacity, const char *label) {
    for (size_t k = 0; k < *count; k++) {
        if (strcmp(totals[k].label, label) == 0) return &totals[k];
    }
    if (*count == capacity) return NULL;
    struct total *row = &totals[*count];
    snprintf(row->label, sizeof row->label, "%s", label);
    row->sum = 0;
    *count += 1;
    return row;
}

int main(void) {
    const char *lines[] = {"oak 3", "", "oak ?", "bay 0", "oak -3"};
    struct total totals[8];
    size_t count = 0;
    int bad[8];
    size_t bad_count = 0;
    for (size_t i = 0; i < 5; i++) {
        int number = (int)i + 1;
        char first;
        if (sscanf(lines[i], " %c", &first) != 1) continue;
        struct reading r;
        struct total *row = NULL;
        if (parse_reading(lines[i], &r)) row = find_or_add(totals, &count, 8, r.label);
        if (row == NULL) {
            if (bad_count < 8) bad[bad_count++] = number;
            continue;
        }
        row->sum += r.amount;
    }
    for (size_t k = 0; k < count; k++) printf("%s %ld\n", totals[k].label, totals[k].sum);
    printf("bad:");
    for (size_t k = 0; k < bad_count; k++) printf(" %d", bad[k]);
    printf("\n");
    return 0;
}`, observed: 'oak 0\nbay 0\nbad: 3' },
  { ...choice('cp-c-stream-report', 'c-stream-report', 'Number these lines from 1: blank, "Bay 0", "Bay ?", "Bay -1". Which numbers does the report record as malformed?', ['3 only', '1 and 3', '2 and 3'], 0,
    'The blank line still takes number 1 but is skipped, and a valid zero is a reading like any other. Only "Bay ?" fails to parse.'),
    mistakes: { 1: 'A blank line is skipped, not reported. It still uses up number 1, which is why "Bay ?" is line 3.', 2: '"Bay 0" parses: 0 is a valid amount. A total of zero is not an error.' } }),
  teaching: {
    predict: 'Before running, predict the rows of the totals table after each line and the malformed line numbers. Which labels remain when two oak readings cancel and bay adds zero?',
    columns: ['Line', 'Action', 'Totals table', 'Malformed so far'],
    rows: [['1 · oak 3', 'add row oak, sum 3', 'oak 3', 'none'], ['2 · blank', 'skipped', 'oak 3', 'none'], ['3 · oak ?', 'parse fails', 'oak 3', '3'], ['4 · bay 0', 'add row bay, sum 0', 'oak 3, bay 0', '3'], ['5 · oak -3', 'oak found, sum 0', 'oak 0, bay 0', '3']],
    subgoals: [
      { lines: [20, 35], label: 'Look up or insert a label within fixed capacity', note: 'find_or_add returns NULL cleanly instead of overflowing totals.' },
      { lines: [43, 55], label: 'Number lines, skip blanks, parse, and record errors in one pass', note: 'number advances before the blank test; NULL row records bad line numbers.' },
      { lines: [56, 59], label: 'Print summary totals and bad line numbers', note: 'oak 0 stays visible even after +3 and -3 cancel.' }
    ],
    experiment: {
      prompt: 'Test fixed-table capacity exhaustion and blank-line numbering order.',
      inputs: [
        { id: 'table-capacity-guard', label: 'Capacity = 2 with 4 labels (existing labels still update)',
          code: '#include <stdio.h>\n#include <string.h>\n\n' + parserSource + String.raw`

struct total {
    char label[16];
    long sum;
};

struct total *find_or_add(struct total totals[], size_t *count, size_t capacity, const char *label) {
    for (size_t k = 0; k < *count; k++) {
        if (strcmp(totals[k].label, label) == 0) return &totals[k];
    }
    if (*count == capacity) return NULL;
    struct total *row = &totals[*count];
    snprintf(row->label, sizeof row->label, "%s", label);
    row->sum = 0;
    *count += 1;
    return row;
}

int main(void) {
    const char *lines[] = {"a 1", "b 2", "c 3", "d 4", "a 5"};
    struct total totals[2];
    size_t count = 0;
    int bad[8];
    size_t bad_count = 0;
    for (size_t i = 0; i < 5; i++) {
        int number = (int)i + 1;
        struct reading r;
        struct total *row = NULL;
        if (parse_reading(lines[i], &r)) row = find_or_add(totals, &count, 2, r.label);
        if (row == NULL) bad[bad_count++] = number;
        else row->sum += r.amount;
    }
    for (size_t k = 0; k < count; k++) printf("%s %ld\n", totals[k].label, totals[k].sum);
    printf("bad:");
    for (size_t k = 0; k < bad_count; k++) printf(" %d", bad[k]);
    printf("\n");
    return 0;
}`,
          observed: 'a 6\nb 2\nbad: 3 4',
          explanation: 'Once capacity 2 fills with a and b, new labels c (line 3) and d (line 4) return NULL and are recorded in bad without overflow, while line 5 still updates existing row a.' },
        { id: 'blank-numbering-and-zero', label: 'Numbering before blank skip keeps diagnostic line 3 exact',
          code: '#include <stdio.h>\n#include <string.h>\n\n' + parserSource + String.raw`

int main(void) {
    const char *lines[] = {"", "bay 0", "bay ?"};
    int number = 0, bad_before = 0, bad_after = 0;
    for (size_t i = 0; i < 3; i++) {
        number++;
        char first;
        if (sscanf(lines[i], " %c", &first) != 1) continue;
        struct reading r;
        if (!parse_reading(lines[i], &r)) bad_before = number;
    }
    number = 0;
    for (size_t i = 0; i < 3; i++) {
        char first;
        if (sscanf(lines[i], " %c", &first) != 1) continue;
        number++;
        struct reading r;
        if (!parse_reading(lines[i], &r)) bad_after = number;
    }
    printf("before_skip=%d after_skip=%d\n", bad_before, bad_after);
    return 0;
}`,
          observed: 'before_skip=3 after_skip=2',
          explanation: 'Incrementing number before skipping blank line 1 reports "bay ?" on its true physical line 3 instead of shifting it to line 2.' }
      ]
    },
    reflection: { question: 'The Python report’s dictionary grows as new labels arrive. This C version has room for eight. Is a fixed table a weakness, and what would you change to remove the limit?',
      answer: 'It is a limit, but a visible one: the report says which lines it could not use instead of crashing or overwriting memory. To remove it, keep the table on the heap and grow it with realloc when it is full, which brings back the ownership rules of chapter 2. For many labels, a sorted table or a hash table would also make lookup faster than a linear search.' }
  }
}

// ---------- Chapter 3 Practice -----------------------------------------------------------------
const stringTask = (kind, title, hints, item) => practice(item.id, cStringSkill.id, kind, title, { ...item, kind, hints })
// Read one input line into a buffer and drop its '\n'. At end of input the buffer stays empty.
const readLine = name => 'char ' + name + '[128] = "";\nif (fgets(' + name + ', sizeof ' + name + ', stdin) != NULL) ' + name + '[strcspn(' + name + ', "\\n")] = \'\\0\';\n'
const lineDriver = body => '#include <string.h>\n' + drive(body)
const readingStruct = 'struct reading {\n    char label[16];\n    long amount;\n};\n\n'
export const cStringBank = [
  practice('c-parse-record-example', cStringSkill.id, 'worked', parseRecord.objective, {
    objective: parseRecord.id, difficulty: 'intro', prompt: 'Predict what sscanf returns for each line before reading the output.',
    example: { code: parseRecord.example.code, why: 'Why does parse_reading fill a local struct and copy it to *out only at the end?',
      reasoning: 'sscanf writes each field as it converts it. On "Mesa" it writes the label and then fails. Filling a local struct means a refused line never changes the caller’s record, so the caller can keep a sensible default.' }
  }),
  stringTask('guided', 'Count the chars before the terminator', ['Start a count at 0 and look at s[count].', 'Stop when s[count] is \'\\0\'. sizeof s measures the pointer, not the text.'],
    functionTask('c-string-length', strings.id,
      'Complete length(s): return the number of chars before the terminator, as strlen does, without calling strlen. The runner reads one line, removes its new line and prints your result.',
      [], 'size_t length(const char *s)', 'size_t n = 0;\nwhile (s[n] != \'\\0\') n++;\nreturn n;',
      [['oak', 3, 'A word'], ['two words', 9, 'A space counts'], ['', 0, 'An empty string'], ['a', 1, 'One char'], ['pinecones and acorns', 20, 'Longer than a pointer']],
      'Walk from the first char until the terminator. The index you stop at is the length.',
      lineDriver(readLine('line') + 'printf("%zu\\n", length(line));'), 'return sizeof s;')),
  stringTask('independent', 'Count one char in a string', ['Visit s[i] until the terminator, comparing each char with c.', 'A space is a char like any other.'],
    functionTask('c-string-count-char', strings.id,
      'Complete count_char(s, c): return how many times c appears in the string s. The runner reads c from the first line and s from the second.',
      [], 'size_t count_char(const char *s, char c)', 'size_t count = 0;\nfor (size_t i = 0; s[i] != \'\\0\'; i++) {\n    if (s[i] == c) count++;\n}\nreturn count;',
      [['a\nbanana', 3, 'Three matches'], ['z\nbanana', 0, 'No match'], ['n\nn', 1, 'The whole string'], ['a\n', 0, 'An empty string'], ['B\nBob and bob', 1, 'Capitals differ']],
      'Stop at the terminator, not at a length you guessed. Each char equal to c adds one.',
      lineDriver(readLine('first') + readLine('text') + 'printf("%zu\\n", count_char(text, first[0]));'), 'size_t count = 0;\n// Visit every char up to the terminator.\nreturn count;')),
  stringTask('delayed', 'Copy a string into a buffer that may be too small', ['Find the length of src first; you return it whatever happens.', 'With size of 0 write nothing. Otherwise copy at most size − 1 chars and always write \'\\0\' after them.'],
    functionTask('c-string-copy-bounded', stringCopy.id,
      'Complete copy_bounded(dst, size, src). dst has room for size chars. Copy as much of src as fits while always ending dst with \'\\0\', and never write more than size chars. When size is 0, write nothing. Return the length of src, so the caller can see whether it was cut. The runner reads size from the first line and src from the second.',
      [], 'size_t copy_bounded(char *dst, size_t size, const char *src)', 'size_t n = 0;\nwhile (src[n] != \'\\0\') n++;\nif (size == 0) return n;\nsize_t keep = n < size - 1 ? n : size - 1;\nfor (size_t i = 0; i < keep; i++) dst[i] = src[i];\ndst[keep] = \'\\0\';\nreturn n;',
      [['8\noak', '[oak] 3', 'Plenty of room'], ['4\nstation', '[sta] 7', 'Cut short'], ['4\nbay', '[bay] 3', 'Exactly fits'], ['1\noak', '[] 3', 'Room for the terminator only'], ['0\noak', '# 3', 'No room at all']],
      'One of the size chars must be the terminator, so at most size − 1 chars of text fit. Returning the full length lets the caller compare it with size.',
      lineDriver(readLine('first') + readLine('src') + 'size_t size = 0;\nsscanf(first, "%zu", &size);\nchar buf[16];\nmemset(buf, \'#\', sizeof buf);\nsize_t n = copy_bounded(buf, size, src);\nif (size == 0) printf("%c %zu\\n", buf[0], n);\nelse printf("[%s] %zu\\n", buf, n);'),
      'return 0;')),
  stringTask('delayed', 'Test whether two strings hold the same text', ['a == b compares addresses. The runner passes two different arrays.', 'Use strcmp(a, b) == 0, or compare char by char until a terminator.'],
    functionTask('c-string-same', stringCopy.id,
      'Complete same_text(a, b): return 1 when the two strings hold exactly the same chars and 0 otherwise. The runner reads a and b from two lines into two separate arrays.',
      ['string.h'], 'int same_text(const char *a, const char *b)', 'return strcmp(a, b) == 0;',
      [['oak\noak', 1, 'Same text'], ['oak\noaks', 0, 'A prefix is not equal'], ['Oak\noak', 0, 'Case matters'], ['\n', 1, 'Two empty strings'], ['bay\nbat', 0, 'Last char differs']],
      'strcmp compares the text and returns 0 when it matches. == would only be true if a and b were the same array.',
      lineDriver(readLine('a') + readLine('b') + 'printf("%d\\n", same_text(a, b));'), 'return a == b;')),
  stringTask('delayed', 'Parse a reading without touching the record on failure', ['Read the label with %16s into char word[17], so a label that is too long fills all 16 chars instead of being cut. Accept only a return value of 2 and strlen(word) <= 15.', 'Fill a local struct, copying word into its label with snprintf, and copy the struct to *out only after the line is accepted.'],
    functionTask('c-parse-reading', parseRecord.id,
      'Complete parse_reading(line, out). Accept a line holding exactly a label of 1 to 15 chars with no spaces and a whole number, separated by white space: store them in *out and return 1. For any other line return 0 and leave *out unchanged. The runner fills its record with none and −1 first, then prints your return value, the label and the amount.',
      ['string.h'], readingStruct + 'int parse_reading(const char *line, struct reading *out)', 'struct reading r;\nchar word[17];\nchar extra;\nif (sscanf(line, "%16s %ld %c", word, &r.amount, &extra) != 2) return 0;\nif (strlen(word) > 15) return 0;\nsnprintf(r.label, sizeof r.label, "%s", word);\n*out = r;\nreturn 1;',
      [['Mesa -2', '1 Mesa -2', 'A good line'], ['  bay   7  ', '1 bay 7', 'Extra white space'], ['Mesa', '0 none -1', 'No amount'], ['Mesa 3.5', '0 none -1', 'Not a whole number'], ['Mesa 3 extra', '0 none -1', 'A third field'], ['', '0 none -1', 'Blank'], ['abcdefghijklmnopqrst 4', '0 none -1', 'Label too long'], ['abcdefghijklmno7', '0 none -1', 'A long label ending in a digit'], ['abcdefghijklmnop 4', '0 none -1', 'A label of 16 chars'], ['abcdefghijklmno 4', '1 abcdefghijklmno 4', 'A label of 15 chars']],
      'Reading one char more than a label may hold shows when it is too long, the %c catches anything after the number, and the local struct keeps a refused line from changing *out.',
      lineDriver(readLine('line') + 'struct reading r = {"none", -1};\nint ok = parse_reading(line, &r);\nprintf("%d %s %ld\\n", ok, r.label, r.amount);'),
      'return 0;')),
  stringTask('transfer', 'Report a total and the malformed lines in one pass', ['Read with while (fgets(line, sizeof line, in) != NULL) and count lines from 1.', 'Skip a line when sscanf(line, " %c", &first) != 1. Otherwise parse "%16s %ld %c" into char word[17] and accept exactly 2 with strlen(word) <= 15.'],
    functionTask('c-stream-total', streamReport.id,
      'Complete report(in): read every line from in with fgets. Number lines from 1. Skip blank lines. For a line holding exactly a label and a whole number, add the number to a total. Otherwise record the line number. Then print "total " and the total on one line, and "bad:" followed by each recorded number, or "bad: none". Lines are shorter than 100 chars and there are at most 50.',
      ['string.h'], 'void report(FILE *in)', String.raw`char line[128];
long total = 0;
int bad[64];
size_t bad_count = 0;
int number = 0;
while (fgets(line, sizeof line, in) != NULL) {
    number++;
    char first;
    if (sscanf(line, " %c", &first) != 1) continue;
    char word[17];
    long amount;
    char extra;
    if (sscanf(line, "%16s %ld %c", word, &amount, &extra) == 2 && strlen(word) <= 15) total += amount;
    else bad[bad_count++] = number;
}
printf("total %ld\n", total);
printf("bad:");
if (bad_count == 0) printf(" none");
for (size_t k = 0; k < bad_count; k++) printf(" %d", bad[k]);
printf("\n");`,
      [['oak 3\n\noak ?\nbay 0\noak -3', 'total 0 bad: 3', 'The Python report’s input'], ['a 1\nb 2', 'total 3 bad: none', 'All good'], ['', 'total 0 bad: none', 'No input'], ['x\n  \ny 2 2\nz 5', 'total 5 bad: 1 3', 'Missing and extra fields'], ['p 1.5\nq 4', 'total 4 bad: 1', 'A fraction'], ['abcdefghijklmno7\nok 2', 'total 2 bad: 1', 'A long label ending in a digit']],
      'One loop reads, numbers, skips, parses and records. The blank test comes first so a blank line still uses up its number but is never reported.',
      drive('report(stdin);'), 'printf("total 0\\nbad: none\\n");'))
]

const stringQuizTask = functionTask('q-c-count-words', parseRecord.id,
  'Complete count_words(s): return the number of words in s, where a word is a run of chars that are not spaces, tabs or new lines. "  oak  bay " has 2 words. The runner reads one line.',
  [], 'size_t count_words(const char *s)', 'size_t words = 0;\nint inside = 0;\nfor (size_t i = 0; s[i] != \'\\0\'; i++) {\n    if (s[i] == \' \' || s[i] == \'\\t\' || s[i] == \'\\n\') inside = 0;\n    else if (!inside) {\n        inside = 1;\n        words++;\n    }\n}\nreturn words;',
  [['  oak  bay ', 2, 'Spaces around words'], ['Mesa -2', 2, 'A label and a number'], ['', 0, 'Empty'], ['one', 1, 'One word'], ['a b c d', 4, 'Single spaces']],
  'Count a word when a non-space char follows a space or the start. Remember whether you are inside a word.',
  lineDriver(readLine('line') + 'printf("%zu\\n", count_words(line));'), 'return 0;')

export const cStringChapter = chapter(cStringSkill, [strings, stringCopy, parseRecord, streamReport], cStringBank, [
  short('q-c-sizeof-literal', strings.id, 'What does printf("%zu", sizeof "pine"); print?', 5, 'The literal holds p, i, n, e and the terminator, five chars.'),
  choice('q-c-compare-strings', stringCopy.id, 'Two different arrays a and b hold the same text. Which test is true?', ['strcmp(a, b) == 0', 'a == b', 'strcmp(a, b) == 1'], 0,
    'strcmp returns 0 for equal text. a == b compares addresses, and the arrays are different, so it is false.'),
  short('q-c-sscanf-count', parseRecord.id, 'char word[17]; long amount; char extra; What does sscanf("oak 4.5", "%16s %ld %c", word, &amount, &extra) return?', 3,
    'oak fills %16s, 4 fills %ld and stops at the point, and %c reads the point. Three conversions succeed, so a parser that accepts only 2 refuses the line.'),
  choice('q-c-fgets-no-newline', streamReport.id, 'fgets(line, sizeof line, stdin) returns a line that does not end in \\n. Which explains it?', ['The line was longer than the buffer, or it is the last line and the input ends without a new line', 'The line was blank', 'The input has ended and line holds nothing'], 0,
    'fgets keeps the \\n when the whole line fits. Without it, either the buffer filled first or the input ended. At the end of input with nothing read, fgets returns NULL instead.'),
  stringQuizTask
])

export const cUnit = unit('c-unit-foundations', 'C foundations', [cSkill.id, cPointerSkill.id, cStringSkill.id])
export const cCourse = makeCourse([cChapter, cPointerChapter, cStringChapter], [cUnit])
const cAllBank = [...cBank, ...cPointerBank, ...cStringBank, ...crcCBank]
export const cSolutionNotes = Object.fromEntries(cAllBank.filter(item => item.explanation).map(item => [item.id, item.explanation]))
export const cTrack = { language: 'C', notes: cSolutionNotes, bank: cAllBank, skills: [cSkill, cPointerSkill, cStringSkill, crcCSkill], course: cCourse }
