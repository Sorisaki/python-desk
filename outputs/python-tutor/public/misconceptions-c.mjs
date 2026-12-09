// C misconceptions: wrong beliefs about values, pointers, lifetime and strings
// that the C course's Learn distractors (and the probes below) can reveal.
// Entry shape matches misconceptions-python.mjs, plus the two fields the
// Physics registry introduced:
//   appeal   why a sensible person holds the belief (feedback starts here)
//   breaker  one run or calculation the belief cannot survive
//
// `basis`: research = a cited study reports the belief (or the same error) in
// students; reference = only the correct rule is documented (the cited
// reference) and the belief is the one the item's distractor was written for.
// Checked against the full text of Craig and Petersen 2016 and Tshukudu and
// Cutts 2020 on 2026-12-09; Adcock 2007 and Kaczmarczyk 2010 are still read
// from summaries.
//
// Every snippet assumes the app's runner: 32-bit WebAssembly, where int, long,
// size_t and pointers are 4 bytes. Probes with a deterministic answer carry a
// `check` program that tests/diagnose-c-cpp.test.mjs builds and runs with the
// bundled Clang, so the keyed answer is the one the runner prints.
//
// Craig and Petersen found that updating a pointer's address was no harder
// than ordinary assignment; dereferencing was the hard part. So the
// rebind-versus-write belief below is a distractor-led belief, not one that
// paper reports.

export const cMisconceptions = {
  'c.pointer-rebind-writes': {
    belief: 'Assigning a new address to a pointer (`p = &b`) also changes the value stored where it pointed before.',
    appeal: '`p = &b` and `*p = b` look almost alike, and in everyday speech "p is b now" sounds like a copy.',
    breaker: 'Run `int a = 1, b = 2; int *p = &a; p = &b; printf("%d", a);`. It prints 1: a was never written. Only a store through `*p` reaches an object.',
    model: 'A pointer holds an address. Assigning to the pointer changes where it points and writes nothing else; only `*p = value` stores into the object it points to.',
    sources: ['modern-c'], basis: 'reference', kind: 'belief',
    confront: 'c-pointer-address', prereq: []
  },
  'c.pointer-arith-bytes': {
    belief: 'Adding n to a pointer, or subtracting two pointers, counts bytes rather than elements.',
    appeal: 'Addresses are numbered in bytes, so arithmetic on an address seems as if it should move by bytes too.',
    breaker: 'With `int a[10];`, `(a + 7) - (a + 2)` prints 5, not 20, and `a + 1` lands on `a[1]`, which starts 4 bytes after `a[0]`.',
    model: 'Pointer arithmetic counts elements of the pointed-to type. `p + n` moves n × sizeof *p bytes, and `p - q` gives the number of elements between them.',
    sources: ['modern-c'], basis: 'reference', kind: 'belief',
    confront: 'c-pointer-arithmetic', prereq: ['c-sizes']
  },
  'c.array-param-keeps-size': {
    belief: 'An array passed to a function, or assigned to a pointer, still carries its length, so `sizeof` measures the whole array.',
    appeal: 'The parameter is even written `int a[]` or `char label[32]`, which looks like the same array as the caller\'s.',
    breaker: 'Inside `void show(char label[32])`, `sizeof label` prints 4 on this runner, the size of an address, even when the caller passed a 32-char array.',
    model: 'An array used as a value turns into a pointer to its first element. A function receives only that address, so the length must travel as a separate argument.',
    sources: ['modern-c'], basis: 'reference', kind: 'belief',
    confront: 'c-bounds', prereq: ['c-arrays']
  },
  'c.last-index-is-length': {
    belief: 'An array of n elements has a valid element at index n.',
    appeal: 'Counting starts at 1 in daily life, so "the 8th element" sounds like it should be at index 8. Learners from Python also lean on negative indices for the last item and then have to compute length − 1.',
    breaker: '`int a[4]` has elements a[0], a[1], a[2] and a[3]: four of them. a[4] would be a fifth.',
    model: 'Indexes run from 0 to n − 1. The address `a + n` may be formed and compared as an end marker, but never read.',
    sources: ['craig-petersen-2016-pointers', 'kaczmarczyk-2010-misconceptions', 'modern-c'], basis: 'research', kind: 'belief',
    confront: 'c-bounds', prereq: ['c-arrays']
  },
  'c.unsigned-holds-negative': {
    belief: 'Subtracting below zero in an unsigned type gives a negative number, as it would on paper.',
    appeal: 'Arithmetic in school has no lower limit, and a signed int does go negative.',
    breaker: '`unsigned int n = 0; n = n - 1;` prints 4294967295. The test `n < 0` can never be true for an unsigned value.',
    model: 'Unsigned arithmetic is modular: results wrap around modulo 2 to the power of the width, so 0 − 1 is the largest value the type can hold.',
    sources: ['modern-c'], basis: 'reference', kind: 'belief',
    confront: 'c-sizes', prereq: ['math-binary-representation']
  },
  'c.dangling-still-valid': {
    belief: 'A pointer to memory whose lifetime has ended (a returned local, a freed block) can still be read safely until something overwrites it.',
    appeal: 'The pointer still holds the same address, and reading it often shows the old value, so it looks fine.',
    breaker: 'The C standard calls any use of that memory undefined. On a real build the old value can vanish as soon as the next call reuses the frame, so a test that "worked" proves nothing.',
    model: 'Every object has a lifetime: a local ends when its function returns, a malloc block ends at free. After that the address is dangling, and reading or writing through it is undefined behaviour.',
    sources: ['adcock-2007-pointer-errors', 'modern-c'], basis: 'research', kind: 'belief',
    confront: 'c-lifetime', prereq: ['c-pointer-params']
  },
  'c.string-size-is-length': {
    belief: 'A string needs exactly as many chars as it has visible letters.',
    appeal: '"pine" is four letters, and nothing else is shown when it is printed.',
    breaker: '`sizeof "pine"` is 5. The extra char is the terminator \'\\0\', which every C string function looks for to know where the text stops.',
    model: 'A C string is its characters followed by \'\\0\'. An array that holds a string of length n needs at least n + 1 chars.',
    sources: ['modern-c'], basis: 'reference', kind: 'belief',
    confront: 'c-strings', prereq: ['c-arrays']
  },
  'c.string-equals-compares-text': {
    belief: '`a == b` compares the text of two strings.',
    appeal: 'In Python and in C++ `std::string`, `==` compares text, and C\'s string literals look the same.',
    breaker: 'Two arrays `char a[8] = "fir", b[8] = "fir";` hold identical text, yet `a == b` is false: it compares the two arrays\' addresses.',
    model: 'A C string used as a value is the address of its first char, so `==` compares addresses. Compare text with `strcmp(a, b) == 0`.',
    sources: ['modern-c', 'beej-c', 'tshukudu-cutts-2020-transfer'], basis: 'reference', kind: 'belief',
    confront: 'c-string-copy', prereq: ['c-strings']
  }
}

export const cTags = {
  // Pointer assignment writes through the pointer
  'cp-c-pointer-address@1': { 1: 'c.pointer-rebind-writes' },
  // Pointer arithmetic counts bytes
  'cp-c-pointer-arithmetic@1': { 1: 'c.pointer-arith-bytes' },
  'q-c-pointer-distance@1': { '20': 'c.pointer-arith-bytes' },
  // Array parameters keep their size
  'cp-c-bounds@1': { 1: 'c.array-param-keeps-size' },
  // Index n is valid
  'q-c-last-index@1': { 1: 'c.last-index-is-length' },
  // Unsigned values go negative
  'q-c-uint8-down@1': { '-2': 'c.unsigned-holds-negative' },
  // Dangling pointers stay readable
  'cp-c-lifetime@1': { 1: 'c.dangling-still-valid' },
  'q-c-after-free@1': { 1: 'c.dangling-still-valid' },
  // Strings need no terminator room
  'q-c-sizeof-literal@1': { '4': 'c.string-size-is-length' },
  'cp-c-string-copy@1': { 1: 'c.string-size-is-length' },
  // == compares text
  'q-c-compare-strings@1': { 1: 'c.string-equals-compares-text' }
}

// Probes: as in misconceptions-python.mjs. Only the option the belief predicts
// is tagged; every wrong option has its own feedback.
const probe = (id, objective, misconception, prompt, snippet, options, correct, tagged, explanation, mistakes, check) => ({
  id, version: 1, kind: 'choice', probe: true, objective, prompt, snippet, options, correct, explanation, mistakes,
  misconceptions: { [tagged]: misconception }, ...(check ? { check } : {})
})

const program = body => `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n\n${body}\n`

export const cProbes = [
  probe('probe-c-rebind-swap', 'c-pointer-address', 'c.pointer-rebind-writes', 'Predict what is printed.',
    'int a = 1, b = 2;\nint *p = &a, *q = &b;\np = q;\n*p = 5;\nprintf("%d %d\\n", a, b);', ['1 5', '5 2', '5 5'], 0, 1,
    '`p = q` copies the address in q, so p now points to b. The store `*p = 5` then goes to b. a is never written.',
    { 1: '`p = q` does not copy b\'s value into a. It makes p point where q points, so `*p = 5` writes to b.', 2: 'Only one store happens, `*p = 5`, and it reaches the one object p points to at that moment: b.' },
    { program: program('int main(void) {\n    int a = 1, b = 2;\n    int *p = &a, *q = &b;\n    p = q;\n    *p = 5;\n    printf("%d %d\\n", a, b);\n}'), output: '1 5' }),
  probe('probe-c-rebind-param', 'c-pointer-params', 'c.pointer-rebind-writes', 'Predict what is printed.',
    'void point_at_nine(int *p) {\n    int nine = 9;\n    p = &nine;\n}\n\nint k = 4;\npoint_at_nine(&k);\nprintf("%d\\n", k);', ['4', '9', 'The program does not compile'], 0, 1,
    'The function changes its own copy of the address, so p points at nine. Nothing is stored through p, so k keeps 4.',
    { 1: '`p = &nine` changes where the local p points. To change k the function would have to write `*p = 9`.', 2: 'Assigning a new address to a pointer parameter is legal C. It just has no effect outside the function.' },
    { program: program('void point_at_nine(int *p) {\n    int nine = 9;\n    p = &nine;\n    (void)p;\n}\n\nint main(void) {\n    int k = 4;\n    point_at_nine(&k);\n    printf("%d\\n", k);\n}'), output: '4' }),

  probe('probe-c-malloc-offset', 'c-lifetime', 'c.pointer-arith-bytes', 'malloc returned the address 5000 for `int *squares = malloc(4 * sizeof *squares);`. An int is 4 bytes. At which address does `squares[3]` start?',
    null, ['5012', '5003', '5016'], 0, 1,
    '`squares[3]` is `*(squares + 3)`. Adding 3 to an int pointer moves 3 elements of 4 bytes, so 5000 + 12 = 5012.',
    { 1: '5003 adds 3 bytes. Pointer arithmetic counts elements, and each int takes 4 bytes.', 2: '5016 is one past the end of the 16-byte block. Index 3 is the fourth element, which starts 12 bytes in.' }),

  probe('probe-c-sizeof-pointer', 'c-pointer-arithmetic', 'c.array-param-keeps-size', 'On this runner an int and an address are both 4 bytes. After `int a[5]; int *p = a;` what do `sizeof a` and `sizeof p` give?',
    null, ['20 and 4', '20 and 20', '4 and 4'], 0, 1,
    'a is the array itself, 5 × 4 = 20 bytes. p holds only the address of a[0], and an address is 4 bytes here.',
    { 1: 'p points at the array but is not the array. It stores one address and nothing about the length.', 2: '`sizeof a` measures the declared array, so it sees all five ints. Only a pointer loses the length.' },
    { program: program('int main(void) {\n    int a[5];\n    int *p = a;\n    printf("%zu and %zu\\n", sizeof a, sizeof p);\n}'), output: '20 and 4' }),
  probe('probe-c-string-param-size', 'c-strings', 'c.array-param-keeps-size', 'On this runner an address is 4 bytes. What does this print?',
    'void show(char label[32]) {\n    printf("%zu\\n", sizeof label);\n}\n\nchar name[32] = "oak";\nshow(name);', ['4', '32', '3'], 0, 1,
    'A parameter written `char label[32]` is really `char *label`. sizeof measures the pointer, 4 bytes, whatever the caller passed.',
    { 1: 'The 32 in the parameter is ignored. The function receives only the address of name[0].', 2: '3 is strlen(name). sizeof never looks at the text; here it measures a pointer.' },
    { program: program('void show(char label[32]) {\n    printf("%zu\\n", sizeof label);\n}\n\nint main(void) {\n    char name[32] = "oak";\n    show(name);\n}'), output: '4' }),

  probe('probe-c-loop-every-element', 'c-arrays', 'c.last-index-is-length', 'Which loop visits every element of `int a[4]` exactly once?',
    null, ['for (int i = 0; i < 4; i++)', 'for (int i = 0; i <= 4; i++)', 'for (int i = 1; i <= 4; i++)'], 0, 1,
    'The elements are a[0] to a[3]. `i < 4` stops after 3.',
    { 1: '`i <= 4` also reads a[4], a fifth element that does not exist. The last valid index is 3.', 2: 'Starting at 1 skips a[0] and still reads the missing a[4].' }),
  probe('probe-c-end-pointer', 'c-pointer-arithmetic', 'c.last-index-is-length', 'After `double v[6]; double *end = v + 6;` what may the program do with end?',
    null, ['Compare other pointers with it, but never read *end', 'Read *end, the last element', 'Nothing: forming v + 6 is already undefined'], 0, 1,
    'C lets you form the address one past the last element and compare with it, which is how `for (p = v; p < end; p++)` stops. There is no element there to read.',
    { 1: 'The last element is v[5], at v + 5. v + 6 is one past it.', 2: 'One past the end is the single extra address C allows. Going further, or reading there, is undefined.' }),

  probe('probe-c-unsigned-below-zero', 'c-sizes', 'c.unsigned-holds-negative', 'An unsigned int is 32 bits here. Predict what is printed.',
    'unsigned int n = 0;\nn = n - 1;\nif (n < 0) puts("negative");\nelse printf("%u\\n", n);', ['4294967295', 'negative', '0'], 0, 1,
    '0 − 1 wraps modulo 2³², giving 4294967295, the largest unsigned int. `n < 0` is never true for an unsigned value.',
    { 1: 'An unsigned int has no negative values. The subtraction wraps to the top of the range.', 2: 'Unsigned arithmetic does not stop at 0; it wraps around.' },
    { program: program('int main(void) {\n    unsigned int n = 0;\n    n = n - 1;\n    if (n < 0) puts("negative");\n    else printf("%u\\n", n);\n}'), output: '4294967295' }),
  probe('probe-c-countdown-size-t', 'c-bounds', 'c.unsigned-holds-negative', 'What happens when this loop runs?',
    'size_t n = 3;\nfor (size_t i = n - 1; i >= 0; i--)\n    printf("%zu ", i);', ['It never stops: i >= 0 is always true', 'It prints 2 1 0 and stops', 'It prints 2 1 and stops'], 0, 1,
    'size_t is unsigned. After 0, `i--` wraps to the largest size_t, which is still ≥ 0, so the condition never fails.',
    { 1: 'Stopping after 0 would need i to become −1. An unsigned i wraps to its maximum instead.', 2: 'The loop does print 0, because 0 >= 0 is true. The trouble is what comes after it.' }),

  probe('probe-c-return-local', 'c-pointer-params', 'c.dangling-still-valid', 'What can you rely on when this runs?',
    'int *make_seven(void) {\n    int seven = 7;\n    return &seven;\n}\n\nint *p = make_seven();\nprintf("%d\\n", *p);', ['Nothing: seven no longer exists, so reading *p is undefined', 'It prints 7, because p still holds the address of seven', 'It prints 0, because the frame is cleared on return'], 0, 1,
    'seven lives only while make_seven runs. The caller gets the address of storage that has been given back, and any read through it is undefined.',
    { 1: 'p does hold the old address, but the object there ended with the call. A read may show 7, garbage, or crash.', 2: 'Nothing clears the frame. That is why the old value sometimes seems to survive, which hides the bug.' }),

  probe('probe-c-terminator-room', 'c-strings', 'c.string-size-is-length', 'What is the smallest char array that can hold the string "oak"?',
    null, ['char s[4]', 'char s[3]', 'char s[8]'], 0, 1,
    'Three letters plus the terminator \'\\0\' make 4 chars.',
    { 1: 'Three chars hold o, a and k but leave no room for \'\\0\', so the array is not a string.', 2: 'Eight works, but it is not the smallest: 4 is enough.' }),

  probe('probe-c-eq-arrays', 'c-strings', 'c.string-equals-compares-text', 'Predict what is printed.',
    'char a[8] = "fir", b[8] = "fir";\nif (a == b) puts("same");\nelse puts("different");', ['different', 'same', 'It does not compile'], 0, 1,
    'a and b are two arrays at two addresses. `==` compares those addresses, which differ, whatever text they hold.',
    { 1: '`==` does not look at the characters. Use `strcmp(a, b) == 0` to compare text.', 2: 'Comparing two addresses is legal. The compiler may warn that it is always false, but it builds.' },
    { program: program('int main(void) {\n    char a[8] = "fir", b[8] = "fir";\n    if (a == b) puts("same");\n    else puts("different");\n}'), output: 'different' }),
  probe('probe-c-eq-parsed', 'c-parse-record', 'c.string-equals-compares-text', 'Predict what is printed.',
    'char word[17];\nsscanf("end 3", "%16s", word);\nif (word == "end") puts("stop");\nelse puts("go");', ['go', 'stop', 'It does not compile'], 0, 1,
    'word holds the text "end", but `word == "end"` compares the array\'s address with the literal\'s address. They differ, so it prints go.',
    { 1: 'The text matches, but `==` never compares text in C. `strcmp(word, "end") == 0` would.', 2: 'Comparing an array with a string literal compiles; it compares two addresses.' },
    { program: program('int main(void) {\n    char word[17];\n    sscanf("end 3", "%16s", word);\n    if (word == "end") puts("stop");\n    else puts("go");\n}'), output: 'go' })
]
