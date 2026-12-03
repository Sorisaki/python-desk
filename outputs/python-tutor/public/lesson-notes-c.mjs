// C lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const cNotes = {
  'c-printf-types': {
    key: 'Every C variable has a **type fixed at compile time**, and the type decides the arithmetic. `printf` prints each value with the conversion its format string names, such as `%d`, `%f`, `%c` or `%zu`, so the conversion must match the value.',
    terms: [['format string', 'the first argument of `printf`, with a `%` conversion for each value that follows'], ['conversion', 'a code such as `%d` or `%.1f` that says how to print one value'], ['`char`', 'a one-byte integer that also stands for a character code']],
    pitfall: 'Expecting `double half = 7 / 2;` to store 3.5. Both operands are `int`, so the division is done in whole numbers and gives 3 before the result is converted to `double`. Write `7 / 2.0` or convert an operand first.'
  },
  'c-sizes': {
    key: '`sizeof` gives a size in bytes. Only `char` has the same size everywhere; use the `stdint.h` types such as `uint8_t` and `int32_t` when the width must be exact. **Unsigned** arithmetic wraps modulo 2ⁿ, and **signed** overflow is undefined.',
    terms: [['`size_t`', 'the unsigned type of sizes and indexes, printed with `%zu`'], ['exact-width type', 'a type such as `int32_t` whose name states its number of bits'], ['integer promotion', 'a value narrower than `int` is converted to `int` before arithmetic']],
    pitfall: 'Testing for overflow after it happens, as in `if (a + b < a)` with signed ints. Signed overflow is undefined, so the compiler may assume it cannot happen and remove the test. Compare with `INT_MAX - b` **before** adding.'
  },
  'c-arrays': {
    key: 'An array is a **fixed number** of elements of one type stored side by side. Element `i` starts `i × sizeof` one element after element 0, and `sizeof a / sizeof a[0]` counts the elements where the array is declared.',
    terms: [['element', 'one value in an array, reached as `a[i]`'], ['initializer', 'the `{...}` list that sets elements in order; unlisted elements become 0'], ['index', 'the distance in elements from the first element, from 0 to n − 1']],
    pitfall: 'Expecting an array to grow like a Python list. Its length is fixed when it is declared. Writing past the end does not add an element; it overwrites memory that belongs to something else.'
  },
  'c-bounds': {
    key: 'C **never checks** an index. Keep every index between 0 and n − 1 yourself, test an index that comes from input with `i < n` before using it, and give every function that takes an array its length too.',
    terms: [['out of bounds', 'an index below 0 or at least n; using one is undefined behaviour'], ['undefined behaviour', 'an operation the C standard gives no meaning, so any result is possible'], ['`const` parameter', 'a promise that the function only reads the elements']],
    pitfall: 'Writing `i >= 0 && i < n` for a `size_t` index and believing the first test protects against negative input. A `size_t` cannot be negative, so the first test is always true; a negative value has already wrapped to a huge number, and only `i < n` rejects it.'
  },
  'c-pointer-address': {
    key: '`&x` is the **address** of `x`, and a pointer is a variable that holds one. `*p` follows the pointer, so reading or writing `*p` reads or writes the object it points to. Copying a pointer copies the address, not the object.',
    terms: [['address', 'the number that says where an object is stored in memory'], ['pointer', 'a variable whose value is an address, declared as `int *p` for an `int`'], ['dereference', 'follow a pointer with `*` to the object it points to']],
    pitfall: 'Confusing the two meanings of `*`. In `int *p = &x;` the star is part of the type, so this stores an address in `p`. In a statement, `*p = 5;` follows `p` and stores 5 in `x`. Writing `p = 5;` would try to make the address itself 5.'
  },
  'c-pointer-params': {
    key: 'C passes **copies** of arguments. To let a function change a caller’s variable, pass its address and write through the pointer. Report success with the return value and send results out through pointer parameters.',
    terms: [['pass by value', 'the function receives copies of its arguments'], ['out-parameter', 'a pointer parameter the function writes a result through'], ['`NULL`', 'a pointer value that points to no object']],
    pitfall: 'Assigning to the pointer parameter instead of through it. Inside `void set(int *n)`, writing `n = &zero;` only changes the function’s copy of the address, and the caller sees nothing. Write `*n = 0;`.'
  },
  'c-pointer-arithmetic': {
    key: 'An array name becomes a pointer to its first element, and `p + i` moves **i elements**, not i bytes. `a[i]` means `*(a + i)`. A range runs from `begin` to one past the last element, `end`, which may be compared with but never followed.',
    terms: [['one past the end', 'the pointer just after the last element; legal to compute and compare, never to dereference'], ['`ptrdiff_t`', 'the signed type of the difference between two pointers, printed with `%td`'], ['half-open range', 'the elements from `begin` up to but not including `end`']],
    pitfall: 'Multiplying by the element size yourself, as in `p + i * sizeof *p`. The compiler already scales pointer arithmetic by the element size, so this moves i × 4 elements for an `int`, far past the intended one.'
  },
  'c-lifetime': {
    key: 'Every object has a **lifetime**. Locals end when their function returns, `static` variables last the whole program, and memory from `malloc` lasts until its owner calls `free` exactly once. A pointer that outlives its object **dangles**.',
    terms: [['automatic storage', 'locals, created when a function runs and destroyed when it returns'], ['heap', 'memory from `malloc` that lives until it is passed to `free`'], ['dangling pointer', 'a pointer that still holds an address whose object no longer exists'], ['owner', 'the part of the program responsible for freeing a block of heap memory']],
    pitfall: 'Asking `malloc` for `n` bytes when you need `n` ints. `malloc(n)` gives too little room, and writing `n` ints overruns it, often without any visible error. Write `malloc(n * sizeof *p)` so the size follows the pointer’s type.'
  }
}
