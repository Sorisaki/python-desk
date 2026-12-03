// C course, chapter 1: typed values and printf, sizes and exact widths, arrays, and bounds.
// Programs compile as C17 with the bundled Clang (runtime/cpp/engine.mjs, executeC). The target is
// 32-bit WebAssembly, so int, long, size_t and pointers are 4 bytes; the lessons say so where it matters.
import { block, chapter, choice, exercise, practice, short, unit } from './studio-defs.mjs'
import { cppCase as cCase } from './cpp-bank.mjs'
import { makeCourse } from './course.mjs'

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
    'A C program starts in main, as a C++ program does. There is no std::cout. The header stdio.h provides printf, which takes a format string followed by values. Each conversion in the format string, written with %, says how to print the next value: %d for an int, %f for a double, %c for a char shown as a character and %zu for a size, which later lessons use. %.1f prints a double with one digit after the point. Everything else in the format string, including \\n for a new line, is printed as written.',
    'Every variable in C has a type that is fixed when the program is compiled. A Python name can hold a number now and a string later; a C int always holds an int. The type decides how arithmetic behaves. When both operands of / are ints, the division is done in whole numbers and the fraction is dropped, exactly as in C++, and only then is the result converted for the variable it is stored in.',
    'A char is a small integer. Characters are stored as their codes, so \'A\' is 65 and \'A\' + 1 is 66, which is the code of B. Printing the same value with %c shows the character and with %d shows the number. printf trusts the format string: it cannot see what type each value has, so a conversion that does not match its value is undefined behaviour. Clang warns about a mismatch, and the warning is worth fixing every time.',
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
    reflection: { question: 'A program passes a double to printf with %d. Clang warns, but the program compiles. Why does printf not simply convert the double to an int?',
      answer: 'printf cannot see the types of the values after the format string. It reads each one as the type its conversion names, so it reads the bits of a double as if they were an int. The result is undefined behaviour: usually a meaningless number that can change between compilers. Write %f, or convert the value yourself with (int)x before passing it.' }
  }
}

const sizes = {
  ...block('c-sizes', 'Measure sizes with sizeof and choose exact widths', [
    'sizeof gives the number of bytes a type or a value occupies. Its result has type size_t, an unsigned type for sizes, printed with %zu. The C standard fixes only one size: a char is 1 byte. For the other types it sets minimum ranges, so an int has at least 16 bits and a long at least 32, and each platform chooses the rest. This app compiles to 32-bit WebAssembly, where int, long and addresses are all 4 bytes. On a typical 64-bit Linux PC a long and an address are 8 bytes.',
    'When the width matters, as it does in file formats, network messages and bit masks, use the types in stdint.h. int8_t, uint8_t, int32_t and uint64_t have exactly the number of bits in their names on every platform that provides them, and the u types are unsigned. limits.h and stdint.h name the ends of each range, such as INT_MAX and UINT8_MAX.',
    'Unsigned arithmetic wraps modulo 2ⁿ, the fixed-width arithmetic of the binary lesson. Signed overflow is different: going past INT_MAX is undefined behaviour, and the compiler may assume it never happens. Values narrower than int, such as a uint8_t, are first promoted to int, so level + 10 is computed as the int 260. The wrap happens when 260 is stored back into the 8-bit variable.',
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
    reflection: { question: 'A program reads sizeof(long) bytes from a file for each count, and the file stores each count in 4 bytes. It works on one machine and reads nonsense on another. What changed, and how would you fix it?',
      answer: 'The size of long. Where long is 4 bytes each read matches one count. Where it is 8 bytes, each read swallows the next count as well. Declare the count as uint32_t or int32_t and read sizeof(uint32_t) bytes, so the program means 4 bytes on every platform.' }
  }
}

const arrays = {
  ...block('c-arrays', 'Store a fixed number of values in an array', [
    'An array holds a fixed number of values of one type, side by side in memory. int scores[4] reserves room for four ints, named scores[0] to scores[3]. The length is part of the declaration and fixed when the program is compiled, so unlike a Python list an array cannot grow. An initializer such as {12, 7, 9, 15} sets the elements in order. When it lists fewer values than the length, every remaining element is set to 0, so int counts[5] = {0} starts five zeros.',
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
    reflection: { question: 'Why does best start at scores[0] rather than at 0?',
      answer: 'If every score were negative, a best that started at 0 would stay 0 and report a value that is not in the array. Starting from the first element means best is always a real element. The first pass then compares scores[0] with itself, which changes nothing.' }
  }
}

const bounds = {
  ...block('c-bounds', 'Keep every index inside an array’s bounds', [
    'C does not check indexes. In a 4-element array, scores[4] is computed like any other element, 16 bytes past the start, and that memory belongs to something else. Reading or writing it is undefined behaviour. The program may print a stray value, silently change another variable, crash, or appear to work until the compiler, the input or a nearby line changes. There is no IndexError to tell you.',
    'So the program itself must keep every index between 0 and n − 1. Loops use i < n. An index that comes from input or from a calculation is tested before it is used. With size_t a single test is enough: a negative number converted to size_t wraps around to a huge value, so i < n rejects it too. On this platform (size_t)-1 is 4294967295, the largest 32-bit unsigned value.',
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

export const cUnit = unit('c-unit-foundations', 'C foundations', [cSkill.id])
export const cCourse = makeCourse([cChapter], [cUnit])
export const cSolutionNotes = Object.fromEntries(cBank.filter(item => item.explanation).map(item => [item.id, item.explanation]))
export const cTrack = { language: 'C', notes: cSolutionNotes, bank: cBank, skills: [cSkill], course: cCourse }
