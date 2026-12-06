// C lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const cNotes = {
  'c-printf-types': {
    key: 'Every C variable has a **type fixed at compile time**, and the type decides the arithmetic. `printf` prints each value with the conversion its format string names, such as `%d`, `%f`, `%c` or `%zu`, so the conversion must match the value.',
    terms: [['format string', 'the first argument of `printf`, with a `%` conversion for each value that follows'], ['conversion', 'a code such as `%d` or `%.1f` that says how to print one value'], ['`char`', 'a one-byte integer that also stands for a character code']],
    pitfall: 'Expecting `double half = 7 / 2;` to store 3.5. Both operands are `int`, so the division is done in whole numbers and gives 3 before the result is converted to `double`. Write `7 / 2.0` or convert an operand first.',
    contrast: {
      bad: 'double avg = 7 / 2;\nprintf("%d\\n", avg);',
      fixed: 'double avg = 7 / 2.0;\nprintf("%.1f\\n", avg);',
      why: '`7 / 2` performs integer division (`3`) before converting to `double`, and `%d` reads an 8-byte `double` as a 4-byte `int` (**undefined behaviour**). Writing `7 / 2.0` keeps `3.5` and `%.1f` matches `double`.'
    },
    sources: ['`beej-c` (types & printf)', '`modern-c` (arithmetic & conversions)', '`xie-2019-theory-of-instruction` (S2 contrast)', '`fincher-2020-notional-machines` (value boxes)']
  },
  'c-sizes': {
    key: '`sizeof` gives a size in bytes. Only `char` has the same size everywhere; use the `stdint.h` types such as `uint8_t` and `int32_t` when the width must be exact. **Unsigned** arithmetic wraps modulo 2ⁿ, and **signed** overflow is undefined.',
    terms: [['`size_t`', 'the unsigned type of sizes and indexes, printed with `%zu`'], ['exact-width type', 'a type such as `int32_t` whose name states its number of bits'], ['integer promotion', 'a value narrower than `int` is converted to `int` before arithmetic']],
    pitfall: 'Testing for overflow after it happens, as in `if (a + b < a)` with signed ints. Signed overflow is undefined, so the compiler may assume it cannot happen and remove the test. Compare with `INT_MAX - b` **before** adding.',
    contrast: {
      bad: 'if (a + b < a) return INT_MAX;\nreturn a + b;',
      fixed: 'if (b > 0 && a > INT_MAX - b) return INT_MAX;\nreturn a + b;',
      why: 'Signed overflow is **undefined behaviour**, so a post-addition check on `a + b` can be assumed false and deleted by the compiler. Comparing `a > INT_MAX - b` beforehand never overflows.'
    },
    sources: ['`modern-c` (integer representation & UB)', '`beej-c` (stdint.h & types)', '`xie-2019-theory-of-instruction` (S2 contrast)', '`fincher-2020-notional-machines` (fixed-width containers)']
  },
  'c-arrays': {
    key: 'An array is a **fixed number** of elements of one type stored side by side. Element `i` starts `i × sizeof` one element after element 0, and `sizeof a / sizeof a[0]` counts the elements where the array is declared.',
    terms: [['element', 'one value in an array, reached as `a[i]`'], ['initializer', 'the `{...}` list that sets elements in order; unlisted elements become 0'], ['index', 'the distance in elements from the first element, from 0 to n − 1']],
    pitfall: 'Expecting an array to grow like a Python list. Its length is fixed when it is declared. Writing past the end does not add an element; it overwrites memory that belongs to something else.',
    contrast: {
      bad: 'int best = 0;\nfor (size_t i = 0; i <= n; i++) {\n    if (scores[i] > best) best = scores[i];\n}',
      fixed: 'int best = scores[0];\nfor (size_t i = 1; i < n; i++) {\n    if (scores[i] > best) best = scores[i];\n}',
      why: 'Starting `best` at `0` fails when every element is negative, and `i <= n` reads `scores[n]` past the end (**UB**). Seed `best` from `scores[0]` and loop while `i < n`.'
    },
    sources: ['`beej-c` (arrays & initializers)', '`modern-c` (array objects)', '`xie-2019-theory-of-instruction` (S2/S3 templates)', '`margulieux-2020-subgoals` (loop subgoals)']
  },
  'c-bounds': {
    key: 'C **never checks** an index. Keep every index between 0 and n − 1 yourself, test an index that comes from input with `i < n` before using it, and give every function that takes an array its length too.',
    terms: [['out of bounds', 'an index below 0 or at least n; using one is undefined behaviour'], ['undefined behaviour', 'an operation the C standard gives no meaning, so any result is possible'], ['`const` parameter', 'a promise that the function only reads the elements']],
    pitfall: 'Writing `i >= 0 && i < n` for a `size_t` index and believing the first test protects against negative input. A `size_t` cannot be negative, so the first test is always true; a negative value has already wrapped to a huge number, and only `i < n` rejects it.',
    contrast: {
      bad: 'if (i >= 0 && (size_t)i <= n) return values[i];\nreturn fallback;',
      fixed: 'if (i < 0 || (size_t)i >= n) return fallback;\nreturn values[i];',
      why: 'Casting negative `long i` to `size_t` wraps to a huge positive value, and `<= n` still allows `values[n]` (**one past the end**). Guard `i < 0 || (size_t)i >= n` **before** indexing.'
    },
    sources: ['`modern-c` (bounds & unsigned conversion)', '`beej-c` (array parameters)', '`xie-2019-theory-of-instruction` (S2 contrast)', '`bijlsma-2021-student-testing` (boundary cases)']
  },
  'c-pointer-address': {
    key: '`&x` is the **address** of `x`, and a pointer is a variable that holds one. `*p` follows the pointer, so reading or writing `*p` reads or writes the object it points to. Copying a pointer copies the address, not the object.',
    terms: [['address', 'the number that says where an object is stored in memory'], ['pointer', 'a variable whose value is an address, declared as `int *p` for an `int`'], ['dereference', 'follow a pointer with `*` to the object it points to']],
    pitfall: 'Confusing the two meanings of `*`. In `int *p = &x;` the star is part of the type, so this stores an address in `p`. In a statement, `*p = 5;` follows `p` and stores 5 in `x`. Writing `p = 5;` would try to make the address itself 5.',
    contrast: {
      bad: 'int a = 3, b = 7;\nint *p = &a;\np = 1;',
      fixed: 'int a = 3, b = 7;\nint *p = &b;\n*p = 1;',
      why: '`p = 1` tries to write `1` into the pointer variable `p` as an address. `p = &b` aims `p` at `b`, and `*p = 1` follows `p` to store `1` inside `b`.'
    },
    sources: ['`beej-c` (pointers & `&`/`*`)', '`modern-c` (pointers & aliasing)', '`fincher-2020-notional-machines` (pointer arrows)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'c-pointer-params': {
    key: 'C passes **copies** of arguments. To let a function change a caller’s variable, pass its address and write through the pointer. Report success with the return value and send results out through pointer parameters.',
    terms: [['pass by value', 'the function receives copies of its arguments'], ['out-parameter', 'a pointer parameter the function writes a result through'], ['`NULL`', 'a pointer value that points to no object']],
    pitfall: 'Assigning to the pointer parameter instead of through it. Inside `void set(int *n)`, writing `n = &zero;` only changes the function’s copy of the address, and the caller sees nothing. Write `*n = 0;`.',
    contrast: {
      bad: 'void clamp(int *value, int lo) {\n    if (*value < lo) value = &lo;\n}',
      fixed: 'void clamp(int *value, int lo) {\n    if (*value < lo) *value = lo;\n}',
      why: '`value = &lo` only rebinds the parameter’s local copy of the address to local `lo`, leaving the caller unchanged. Writing `*value = lo` stores directly into the caller’s `int`.'
    },
    sources: ['`beej-c` (pointer parameters)', '`modern-c` (mutation & out-parameters)', '`fincher-2020-notional-machines` (caller/callee frames)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'c-pointer-arithmetic': {
    key: 'An array name becomes a pointer to its first element, and `p + i` moves **i elements**, not i bytes. `a[i]` means `*(a + i)`. A range runs from `begin` to one past the last element, `end`, which may be compared with but never followed.',
    terms: [['one past the end', 'the pointer just after the last element; legal to compute and compare, never to dereference'], ['`ptrdiff_t`', 'the signed type of the difference between two pointers, printed with `%td`'], ['half-open range', 'the elements from `begin` up to but not including `end`']],
    pitfall: 'Multiplying by the element size yourself, as in `p + i * sizeof *p`. The compiler already scales pointer arithmetic by the element size, so this moves i × 4 elements for an `int`, far past the intended one.',
    contrast: {
      bad: 'int *q = p + i * sizeof *p;\nreturn *(values + n);',
      fixed: 'int *q = p + i;\nreturn q < end ? *q : fallback;',
      why: 'Adding `i` to `p` already steps by `i * sizeof *p` bytes, so multiplying manually overshoots `4×` or `8×`. And `values + n` is the **one-past-the-end** pointer (`end`): compare `q < end` before dereferencing.'
    },
    sources: ['`modern-c` (pointer arithmetic & `[begin, end)`)', '`beej-c` (pointer arithmetic)', '`crafting-interpreters` (C pointer scanning)', '`fincher-2020-notional-machines` (address-stride boxes)']
  },
  'c-lifetime': {
    key: 'Every object has a **lifetime**. Locals end when their function returns, `static` variables last the whole program, and memory from `malloc` lasts until its owner calls `free` exactly once. A pointer that outlives its object **dangles**.',
    terms: [['automatic storage', 'locals, created when a function runs and destroyed when it returns'], ['heap', 'memory from `malloc` that lives until it is passed to `free`'], ['dangling pointer', 'a pointer that still holds an address whose object no longer exists'], ['owner', 'the part of the program responsible for freeing a block of heap memory']],
    pitfall: 'Asking `malloc` for `n` bytes when you need `n` ints. `malloc(n)` gives too little room, and writing `n` ints overruns it, often without any visible error. Write `malloc(n * sizeof *p)` so the size follows the pointer’s type.',
    contrast: {
      bad: 'int *make_buf(size_t n) {\n    int local[4] = {0};\n    return local;\n}',
      fixed: 'int *make_buf(size_t n) {\n    int *p = malloc(n * sizeof *p);\n    return p;\n}',
      why: 'Returning `local` hands the caller a **dangling pointer** whose stack frame pops on return. `malloc(n * sizeof *p)` reserves `n` elements on the heap that survive until the caller calls `free(p)` once.'
    },
    sources: ['`modern-c` (storage duration & lifetimes)', '`beej-c` (scope & manual allocation)', '`crafting-interpreters` (explicit C memory ownership)', '`fincher-2020-notional-machines` (stack/static/heap lifetime)']
  },
  'c-strings': {
    key: 'A C string is a char array that ends at the **terminator** `\'\\0\'`. `strlen` counts the chars before it; `sizeof` measures the whole array. A string needs one more char than its length.',
    terms: [['terminator', 'the char with code 0 that marks where a string ends'], ['`strlen`', 'counts the chars before the terminator by reading them all'], ['string literal', 'text in double quotes, stored as a char array with a terminator added']],
    pitfall: 'Sizing a buffer for the visible text only. `char code[3] = "oak";` compiles in C but leaves no room for the terminator, so `strlen(code)` and `printf("%s", code)` keep reading past the end of the array.',
    contrast: {
      bad: 'char code[3] = "oak";\nfor (size_t i = 0; i < strlen(code); i++) {}',
      fixed: 'char code[4] = "oak";\nfor (size_t i = 0; code[i] != \'\\0\'; i++) {}',
      why: '`char code[3] = "oak"` omits the `\'\\0\'` terminator so string functions overrun the array, and calling `strlen(code)` inside the loop condition re-scans from the start on every pass (`O(n²)`).'
    },
    sources: ['`beej-c` (strings & NUL terminator)', '`modern-c` (char arrays & string semantics)', '`crafting-interpreters` (C string representation)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'c-string-copy': {
    key: 'Copy text with `snprintf(dst, sizeof dst, "%s", src)`: it never writes past the buffer, always terminates, and returns the length it **needed**. Compare text with `strcmp(a, b) == 0`; `a == b` compares addresses.',
    terms: [['truncation', 'text cut short because the destination was too small'], ['`strcmp`', 'compares two strings char by char; returns 0, a negative or a positive number'], ['lexicographic order', 'dictionary order by char code, so capitals come before lower-case letters']],
    pitfall: 'Writing `if (strcmp(a, b))` to mean "they match". `strcmp` returns 0 for equal strings, so that test is true when they **differ**. Write the comparison out: `strcmp(a, b) == 0`.',
    contrast: {
      bad: 'strcpy(label, src);\nif (a == b || strcmp(a, b)) {}',
      fixed: 'int need = snprintf(label, sizeof label, "%s", src);\nif (need >= (int)sizeof label) return 0;\nif (strcmp(a, b) == 0) {}',
      why: '`strcpy` ignores destination capacity, `a == b` compares addresses, and `strcmp(a, b)` is `0` (false) when strings match. `snprintf` bounds writes and reports needed length; `strcmp(a, b) == 0` checks text.'
    },
    sources: ['`beej-c` (string functions & snprintf)', '`modern-c` (bounds-checked formatting & strcmp)', '`xie-2019-theory-of-instruction` (S2 contrast)', '`bijlsma-2021-student-testing` (truncation boundary)']
  },
  'c-parse-record': {
    key: 'A **struct** groups the fields of one record. `sscanf` returns how many conversions succeeded, so a parser accepts a line only when that count is exactly what the format expects, and an extra `%c` proves nothing follows the last field.',
    terms: [['struct', 'a type made of named fields, such as `struct reading { char label[16]; long amount; }`'], ['`->`', 'reaches a field through a pointer: `out->amount` is `(*out).amount`'], ['field width', 'the 16 in `%16s`, the most chars a conversion may store; it stops there even in the middle of a word']],
    pitfall: 'Writing `%s` without a width. A long label is then copied past the end of a 16-char array. Make the width one less than the array size, so there is room for the terminator. A width alone also cuts a long word silently, so to refuse a label that is too long, read one char more than it may hold and check `strlen`.',
    contrast: {
      bad: 'if (sscanf(line, "%15s %ld", out->label, &out->amount) != 2) return 0;',
      fixed: 'struct reading r; char word[17], extra;\nif (sscanf(line, "%16s %ld %c", word, &r.amount, &extra) != 2 || strlen(word) > 15) return 0;\nsnprintf(r.label, sizeof r.label, "%s", word);\n*out = r;',
      why: '`%15s %ld` splits a 16-char token into label + digits, ignores trailing `.5` or extra words, and mutates `*out` before refusing. Reading `%16s %ld %c` into locals keeps `*out` unchanged on failure.'
    },
    sources: ['`beej-c` (structs, sscanf & strtol)', '`modern-c` (struct copy & parsing checks)', '`crafting-interpreters` (scanning & token boundaries)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'c-stream-report': {
    key: 'Read with `fgets` until it returns `NULL`, number each line, skip blanks, and update the totals and the diagnostics in the **same pass**. A fixed table states its capacity and reports what does not fit instead of writing past it.',
    terms: [['`fgets`', 'reads one line, `\'\\n\'` included, into a buffer of a given size; returns `NULL` at the end of input'], ['diagnostic', 'a record of an input problem, here the number of a malformed line'], ['capacity', 'how many rows a fixed table can hold']],
    pitfall: 'Testing `feof(stdin)` before each read, as in `while (!feof(stdin))`. End of input is only known after a read fails, so that loop runs once too often with a stale line. Test the value `fgets` returns.',
    contrast: {
      bad: 'while (!feof(in)) {\n    fgets(line, sizeof line, in);\n    if (sscanf(line, " %c", &first) != 1) continue;\n    number++;\n}',
      fixed: 'while (fgets(line, sizeof line, in) != NULL) {\n    number++;\n    if (sscanf(line, " %c", &first) != 1) continue;\n}',
      why: '`!feof(in)` stays true until **after** a read fails (reprocessing the final line), and skipping blanks before `number++` shifts later diagnostic line numbers. Loop on `fgets(...) != NULL` and advance `number` first.'
    },
    sources: ['`beej-c` (file I/O, fgets & EOF)', '`modern-c` (stream state & error bounds)', '`xie-2019-theory-of-instruction` (S2/S3 stream template)', '`bijlsma-2021-student-testing` (EOF & blank-line edge cases)']
  }
}
