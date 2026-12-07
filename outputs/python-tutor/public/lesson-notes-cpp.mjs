// C++ lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const cppNotes = {
  // Values and input
  'cpp-values-input': {
    more: ['Every variable in C++ has a **type** that is fixed when it is declared. `int boxes{}` says "boxes holds a whole number, starting at 0". The compiler uses the type to decide how much memory to reserve and which operations are allowed, and it rejects a program that mixes types in a way it cannot convert. `std::cin >> a >> b` reads whitespace-separated values from input, left to right, into the named variables.'],
    key: 'A program runs the statements in `main` from top to bottom. Each variable is **declared with a type** before use; `std::cin >>` reads into a variable and `std::cout <<` writes a value out.',
    terms: [['declaration', 'introduces a name with its type, such as `int pieces`'], ['`{}` initializer', '`int boxes{}` starts the value at zero'], ['`#include <iostream>`', 'makes `std::cin` and `std::cout` available']],
    pitfall: 'Declaring `int boxes;` with no initializer and reading it before anything is stored. Its value is indeterminate and the program\'s behaviour is undefined. Initialize with `{}` or a value every time.',
    contrast: {
      bad: 'int boxes, perBox;\nstd::cout << boxes * perBox;',
      fixed: 'int boxes{}, perBox{};\nstd::cin >> boxes >> perBox;\nstd::cout << boxes * perBox;',
      why: 'Uninitialized locals hold indeterminate bits (**undefined behaviour**). Brace-initializing `{}` guarantees `0` before `std::cin >>` reads values.'
    },
    sources: ['`cpp-core-guidelines` §ES.20, §ES.23, §SL.io.3', '`fincher-2020-notional-machines` (typed boxes)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-values-divide': {
    more: ['C++ chooses the operation from the operand types, not from where the result is going. `9 / 2` has two `int` operands, so the compiler emits integer division and the answer is 4 before any assignment happens. Converting one operand first, `static_cast<double>(9) / 2`, makes it a `double` division and gives 4.5.'],
    key: 'Two `int` operands make `/` an **integer** division that drops the fraction; `%` gives the remainder. Convert an operand to `double` **before** dividing to keep the fraction.',
    terms: [['integer division', '`7 / 2` is 3: the fractional part is discarded'], ['`%`', 'remainder: `7 % 2` is 1'], ['`static_cast<double>(x)`', 'an explicit conversion of `x` to `double`']],
    pitfall: 'Writing `double average = sum / count;` with two `int`s. The fraction is already gone when the assignment happens. Write `static_cast<double>(sum) / count` instead.',
    contrast: {
      bad: 'int sum = 9, count = 2;\ndouble avg = sum / count;',
      fixed: 'int sum = 9, count = 2;\ndouble avg = static_cast<double>(sum) / count;',
      why: 'C++ selects integer `/` from the two `int` operands on the right (`4`) before converting to `double`. Casting `sum` **before** dividing produces `4.5`.'
    },
    sources: ['`cpp-core-guidelines` §ES.20', '`xie-2019-theory-of-instruction` (S2 contrast)', '`fincher-2020-notional-machines` (operand-driven division)']
  },
  'cpp-values-state': {
    more: ['`int before = score;` copies the **current value** of `score` into a separate variable. The two are independent from then on: updating `score` leaves `before` unchanged. The compound operators `+=`, `-=`, `*=` and `/=` read the current value, apply the operation and store the result in one step.'],
    key: 'Assignment evaluates the right side and **replaces** the stored value. Copying an `int` makes an independent value, so later updates to the original do not affect the copy.',
    pitfall: 'Writing `balance + incoming;` as a statement. It computes a value and throws it away; `balance` never changes. Store the result with `balance += incoming;` or `balance = balance + incoming;`.',
    contrast: {
      bad: 'int balance = 10;\nbalance + 4;\nstd::cout << balance;  // still 10!',
      fixed: 'int balance = 10;\nbalance += 4;\nstd::cout << balance;  // 14',
      why: '`balance + 4;` computes `14` and discards it without storing. `balance += 4;` reads `10`, adds `4`, and writes `14` back into `balance`.'
    },
    sources: ['`cpp-core-guidelines` §ES.20, §ES.23', '`lister-2004-reading-tracing` (state trace)', '`fincher-2020-notional-machines` (independent storage boxes)']
  },

  // Branches
  'cpp-branches-compare': {
    more: ['Decide what should happen **exactly at** the threshold before you choose an operator. "Order when stock is 5 or fewer" includes 5, so it is `stock <= 5`. The compiler accepts `if (stock = 5)`, which assigns 5 and is always true, so many compilers warn about it; treat that warning as an error.'],
    key: 'A comparison gives a `bool`. Use `<`/`>` when the limit itself is excluded and `<=`/`>=` when it is included, and always test the exact limit.',
    terms: [['`bool`', 'the type with values `true` and `false`']],
    pitfall: 'Writing `if (stock = 5)` instead of `==`. It assigns 5 to `stock` and the condition is always true. Use `==` to compare.',
    contrast: {
      bad: 'if (stock < 5) { std::cout << "order"; }  // misses 5!\nif (stock = 5) { ... }                    // assigns 5!',
      fixed: 'if (stock <= 5) { std::cout << "order"; }\nif (stock == 5) { ... }',
      why: '`< 5` excludes the boundary `5`, and single `=` overwrites `stock` with `5` (always truthy). Use `<=` for inclusive bounds and `==` to compare.'
    },
    sources: ['`cpp-core-guidelines` §ES.70–§ES.79', '`bijlsma-2021-student-testing` (boundary values)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-branches-order': {
    more: ['Only one branch of an `if` / `else if` / `else` chain ever runs. The chain is tested from the top, and the first true condition wins even if later ones are also true. Order ranges from the most restrictive (highest threshold) to the least.'],
    key: 'The chain runs **only the first** branch whose condition is true; `else` catches everything left. Put narrower ranges above broader ones.',
    pitfall: 'Putting `score >= 50` before `score >= 80`. A score of 86 matches the first test, prints "mid", and the "high" branch can never run.',
    contrast: {
      bad: 'if (score >= 50) { std::cout << "mid"; }\nelse if (score >= 80) { std::cout << "high"; }  // unreachable!',
      fixed: 'if (score >= 80) { std::cout << "high"; }\nelse if (score >= 50) { std::cout << "mid"; }',
      why: 'Any score `>= 80` also satisfies `>= 50`. Testing the broader condition first makes the `"high"` branch unreachable; put narrower ranges first.'
    },
    sources: ['`cpp-core-guidelines` §ES.70–§ES.79', '`xie-2019-theory-of-instruction` (S2 contrast)', '`lister-2004-reading-tracing`']
  },
  'cpp-branches-logic': {
    more: ['C++ evaluates `!` first, then `&&`, then `||`, and it stops early: in `a && b`, `b` is not evaluated when `a` is false, and in `a || b`, `b` is skipped when `a` is true. Parentheses around the alternatives make the rule readable and stop `&&` from binding more tightly than you meant.'],
    key: '`&&` needs both sides true, `||` needs at least one, `!` flips a `bool`. Wrap the alternatives that satisfy one requirement in parentheses.',
    terms: [['`&&`', 'logical and'], ['`||`', 'logical or'], ['`!`', 'logical not'], ['short-circuit', 'the right side is skipped when the left side already decides the answer']],
    pitfall: 'Writing `worker && badge || escort`. Because `&&` binds tighter, that means `(worker && badge) || escort`, which lets an escort in with nobody on site.',
    contrast: {
      bad: 'if (worker && badge || escort)  // parses as (worker && badge) || escort',
      fixed: 'if (worker && (badge || escort))',
      why: '`&&` binds tighter than `||`, so missing parentheses let `escort == true` pass even when `worker == false`. Parentheses enforce the mandatory `worker` gate.'
    },
    sources: ['`cpp-core-guidelines` §ES.70–§ES.79', '`xie-2019-theory-of-instruction` (S2 contrast)', '`fincher-2020-notional-machines` (short-circuit flow)']
  },

  // Loops
  'cpp-loops-bounds': {
    more: ['Read a `for` header as three separate jobs: `int i = 2` runs **once** before anything else; `i < 8` is checked **before every** visit, including the first; `i += 2` runs **after every** visit. If the test is false at the start, the body never runs at all.'],
    key: 'A `for` loop runs its initializer once, tests the condition **before each** visit, and runs the update **after each** visit. The body sees every value that passes the test.',
    terms: [['initializer', 'the first part of the header, run once'], ['`++i`', 'adds one to `i`']],
    pitfall: 'Writing `i <= 8` when the limit should be excluded, or `i < 8` when it should be included. Trace the last two values of the counter to check the boundary.',
    contrast: {
      bad: 'for (int i = 2; i <= 8; i += 2) { std::cout << i << " "; }\n// prints 2 4 6 8 (one extra visit!)',
      fixed: 'for (int i = 2; i < 8; i += 2) { std::cout << i << " "; }\n// prints 2 4 6',
      why: 'The stop condition is tested **before** each pass: `<= 8` accepts `i == 8`, whereas `< 8` halts once `i` reaches `8`.'
    },
    sources: ['`cpp-core-guidelines` §ES.70–§ES.79', '`margulieux-2020-subgoals` (loop structure)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-loops-total': {
    more: ['Every accumulator follows three steps: **initialize** before the loop, **update** inside it from the previous value, **use** it after the loop. Declaring the accumulator outside the loop also matters for **scope**: a variable declared inside the braces is destroyed at the end of each visit and does not exist after the loop.'],
    key: 'Declare and initialize an accumulator **once, before** the loop, update it on each visit, and read it after the loop ends.',
    terms: [['accumulator', 'a variable that collects a result across visits'], ['scope', 'the region of code where a name exists, usually up to the closing brace']],
    pitfall: 'Writing `int total = 0;` inside the loop body. Each visit gets a fresh `total`, and code after the loop cannot even see it, so the program will not compile or will print the wrong variable.',
    contrast: {
      bad: 'for (int n = 1; n <= 3; ++n) {\n    int total = 0;\n    total += n;\n}\nstd::cout << total;  // compile error: total out of scope',
      fixed: 'int total = 0;\nfor (int n = 1; n <= 3; ++n) { total += n; }\nstd::cout << total;  // prints 6',
      why: 'Declaring `total` inside the braces both wipes earlier passes and confines `total` to loop scope. Declare and initialize once **before** the loop.'
    },
    sources: ['`cpp-core-guidelines` §ES.20, §ES.70–§ES.79', '`margulieux-2020-subgoals` (accumulator subgoals)', '`lister-2004-reading-tracing`']
  },
  'cpp-loops-filter': {
    more: ['Keep two decisions apart: the loop header decides **which values are visited**, and the `if` inside decides **which visits change the result**. That way you can change the range without touching the filter, and the trace has one row per visit: value, test result, counter.'],
    key: 'The loop chooses the values to visit; an `if` inside chooses which visits count. `n % k == 0` tests whether `n` is a multiple of `k`.',
    pitfall: 'Adding the value when the task asks for a count, or one when it asks for a total. `++matches` counts; `total += n` sums.',
    contrast: {
      bad: 'int total = 0;\nfor (int n = 1; n <= 10; ++n) {\n    if (n % 3 == 0) ++total;  // counted matches (3), not sum (18)!\n}',
      fixed: 'int total = 0;\nfor (int n = 1; n <= 10; ++n) {\n    if (n % 3 == 0) total += n;  // sums 3 + 6 + 9 = 18\n}',
      why: 'Both inspect `n % 3 == 0`, but `++total` adds `1` per match instead of adding the qualifying value `n` itself.'
    },
    sources: ['`cpp-core-guidelines` §ES.70–§ES.79', '`xie-2019-theory-of-instruction` (S3 templates)', '`margulieux-2020-subgoals`']
  },

  // Functions
  'cpp-functions-parameters': {
    more: ['A function header is a contract: `int cost(int count, int unit)` says the function needs two `int`s and gives back one `int`. The compiler checks every call against that contract, so passing the wrong number of arguments is a compile error. Within the body, the parameters are local variables that start with the argument values.'],
    key: 'Arguments bind to parameters **by position**: the first argument goes to the first parameter. The return type before the name says what kind of value comes back.',
    terms: [['parameter', 'a typed name in the function header'], ['argument', 'a value supplied at the call'], ['return type', 'the type written before the function name']],
    pitfall: 'Swapping arguments of the same type. `cost(7, 3)` compiles fine and binds `count` to 7. The compiler cannot catch this, so name parameters clearly and check the order at each call.',
    contrast: {
      bad: 'int delta(int oldVal, int newVal) { return newVal - oldVal; }\nint oldVal = 10, newVal = 3;\ndelta(newVal, oldVal);  // binds oldVal=3, newVal=10 -> +7!',
      fixed: 'int delta(int oldVal, int newVal) { return newVal - oldVal; }\nint oldVal = 10, newVal = 3;\ndelta(oldVal, newVal);  // binds oldVal=10, newVal=3 -> -7',
      why: 'Parameters bind strictly **by position**, ignoring caller variable names. Swapping same-typed `int` arguments compiles cleanly yet flips the sign.'
    },
    sources: ['`cpp-core-guidelines` §F.15–§F.16', '`fincher-2020-notional-machines` (call frames)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-functions-return': {
    more: ['`return` hands a value back to the expression that made the call, so `doubleIt(7)` simply **becomes** 14 wherever it appears. Printing inside a helper is a side effect: the text appears on screen, but the caller gets nothing it can compute with. Helpers that return values are easier to test and reuse.'],
    key: '`return` gives a value **back to the caller** and ends the call. A function declared to return `int` must return an `int` on every path.',
    pitfall: 'Falling off the end of a non-`void` function without a `return`. The behaviour is undefined and the program may print garbage. Turn on compiler warnings and give every path a `return`.',
    contrast: {
      bad: 'int doubleIt(int n) {\n    std::cout << n * 2;  // prints, then falls off without return (UB)!\n}',
      fixed: 'int doubleIt(int n) {\n    return n * 2;\n}',
      why: 'Printing to `std::cout` is a side effect and does not hand an `int` to `subtotal = doubleIt(7);`. Falling off a non-`void` function is **undefined behaviour**.'
    },
    sources: ['`cpp-core-guidelines` §F.20', '`fincher-2020-notional-machines` (return slot vs stdout)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-functions-guard': {
    more: ['A **guard clause** is an early `return` for a special case. It keeps the normal calculation unindented and lets it assume ordinary input. Before finishing, list every path through the function and say what each one returns.'],
    key: 'Handle special cases first with an early `return`, then write the normal calculation underneath. Check that **every path** ends in a `return`.',
    terms: [['guard clause', 'an early `if (...) { return ...; }` for an edge case']],
    pitfall: 'Returning a negative "excess" when the cost is covered. Ask what the caller expects at and below the boundary, and return that (here, 0) before the subtraction.',
    contrast: {
      bad: 'int extra(int cost, int covered) {\n    return cost - covered;  // returns -3 on (2, 5)!\n}',
      fixed: 'int extra(int cost, int covered) {\n    if (cost <= covered) return 0;\n    return cost - covered;\n}',
      why: 'Without an early guard at `cost <= covered`, covered expenses return negative excess. Guard first so the normal branch assumes `cost > covered`.'
    },
    sources: ['`cpp-core-guidelines` §F.15, §F.20', '`bijlsma-2021-student-testing` (boundary paths)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },

  // Vectors
  'cpp-vectors-index': {
    more: ['`readings[i]` does **no bounds check**: reading index 3 of a three-element vector is undefined behaviour, which may print garbage, crash, or seem to work. `readings.at(i)` checks the index and throws `std::out_of_range` instead. Valid indexes run from 0 to `size() - 1`.'],
    key: 'A `std::vector` stores elements in order from index 0 to `size() - 1`. `v[i] = x` **replaces** an element; `push_back(x)` **adds** one at the end; `back()` reads the last.',
    terms: [['`std::vector<int>`', 'a resizable sequence of `int`s, from `<vector>`'], ['`size()`', 'how many elements the vector holds'], ['`at(i)`', 'index access that checks the bounds']],
    pitfall: 'Using `v[v.size()]` for the last element. The last valid index is `size() - 1`; use `v.back()` and check `!v.empty()` first.',
    contrast: {
      bad: 'int last = v[v.size()];        // one past end (UB!)\nint lastIdx = v.size() - 1;    // wraps to SIZE_MAX when empty!',
      fixed: 'if (!v.empty()) {\n    int last = v.back();\n}',
      why: '`v[v.size()]` accesses out of bounds (**UB**), and subtracting `1` from unsigned `size()` on an empty vector wraps to `4294967295`. Guard with `!v.empty()` first.'
    },
    sources: ['`cpp-core-guidelines` §SL.con.1–§SL.con.4, §ES.107', '`fincher-2020-notional-machines` (contiguous slots)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-vectors-collect': {
    more: ['`const std::vector<int>& values` in a parameter list means "refer to the caller\'s vector, and promise not to change it". It avoids copying every element, which matters for large inputs. Inside, a range-based `for` visits each value in order.'],
    key: 'Declare the result vector **once, before** the loop, and `push_back` each qualifying value. Order and duplicates are preserved.',
    terms: [['range-based `for`', '`for (int n : values)` visits each element in order'], ['`const &`', 'read-only access to the caller\'s object without a copy']],
    pitfall: 'Declaring `std::vector<int> kept;` inside the loop. Each visit gets a new empty vector, so earlier matches vanish and `kept` does not exist after the loop.',
    contrast: {
      bad: 'for (int n : values) {\n    std::vector<int> kept;  // reset every pass & lost after }\n    if (n >= 4) kept.push_back(n);\n}',
      fixed: 'std::vector<int> kept;\nfor (int n : values) {\n    if (n >= 4) kept.push_back(n);\n}',
      why: 'Declaring `kept` inside the loop destroys earlier matches on every iteration and leaves `kept` out of scope afterward. Declare `kept` once **before** the loop.'
    },
    sources: ['`cpp-core-guidelines` §F.16, §SL.con.1–§SL.con.3', '`margulieux-2020-subgoals`', '`xie-2019-theory-of-instruction` (S3 templates)']
  },
  'cpp-vectors-stop': {
    more: ['Reading `values[0]` or `values.front()` on an empty vector is undefined behaviour, not a clean error, so the check has to come first: `if (values.empty()) return -1;`. `break` leaves the innermost loop immediately; code after the loop sees only what was counted before the stop.'],
    key: 'Check `empty()` before reading an element that might not exist. `break` ends a scan at the first stopping value.',
    terms: [['`empty()`', '`true` when the vector has no elements'], ['`break`', 'leaves the innermost loop at once']],
    pitfall: 'Calling `values.front()` without checking for an empty vector. Tests with data pass and the first empty input misbehaves unpredictably. Guard first, then read.',
    contrast: {
      bad: 'int firstOr(const std::vector<int>& v) {\n    return v[0];  // UB when v is empty!\n}',
      fixed: 'int firstOr(const std::vector<int>& v) {\n    if (v.empty()) return -1;\n    return v[0];\n}',
      why: 'Indexing `[0]` or calling `front()` on an empty vector is **undefined behaviour**. Guard with `v.empty()` before reading any slot.'
    },
    sources: ['`cpp-core-guidelines` §SL.con.1–§SL.con.3, §ES.107', '`bijlsma-2021-student-testing` (empty edge cases)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },

  // Debugging
  'cpp-debug-phase': {
    more: ['C++ problems show up in three phases. **Compile time**: the compiler refuses to build and points at a line. **Run time**: the program builds, then crashes or throws. **Logic**: it runs and prints a wrong answer. Each phase needs a different first move: read the first diagnostic, find the failing operation, or trace the values.'],
    key: 'Fix the **first** compiler error first: later messages are often consequences of it. A clean build only rules out compile errors, not wrong results.',
    terms: [['compiler error', 'the program cannot be built'], ['runtime error', 'the program builds but fails while running'], ['logic error', 'the program runs and produces a wrong result']],
    pitfall: 'Scrolling to the last of a long list of compiler errors. One misspelled name can cause a cascade; fix the first diagnostic and rebuild before reading the rest.',
    contrast: {
      bad: '// Builds cleanly -> assumed bug-free!\nint pass = (score > 30);   // misses boundary 30\nreturn v.at(0);            // aborts at runtime if empty',
      fixed: 'int pass = (score >= 30);\nif (!v.empty()) return v.at(0);',
      why: 'A clean Clang build only rules out syntax/type/name errors—runtime aborts (`.at(0)` on empty) and silent boundary logic bugs still fail unless tested.'
    },
    sources: ['`cpp-core-guidelines` §ES.20, §SL.con.3', '`bijlsma-2021-student-testing`', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-debug-trace': {
    more: ['For a wrong result, make a table with one row per step: the **expected** value and the **actual** value. The first row where they differ points at the statement that ran just before it. This works on any program, because it relies on evidence rather than guessing.'],
    key: 'Trace expected and actual state step by step on a small input, and repair the statement just before the **first** difference.',
    pitfall: 'Writing `total = n;` where an accumulation needs `total += n;`. Each visit overwrites the previous sum, so only the last value survives.',
    contrast: {
      bad: 'int total = 0;\nfor (int n = 2; n <= 4; ++n) {\n    total = n;  // agrees at n=2, diverges at n=3 (3 vs 5)!\n}',
      fixed: 'int total = 0;\nfor (int n = 2; n <= 4; ++n) {\n    total += n;  // 2 -> 5 -> 9\n}',
      why: '`total = n` matches expected `2` by coincidence on pass 1 (`0 + 2 == 2`). Tracing step by step exposes the first divergence at pass 2 (`n = 3`).'
    },
    sources: ['`cpp-core-guidelines` §ES.20, §ES.70', '`lister-2004-reading-tracing`', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-debug-cases': {
    more: ['After a repair, rerun three kinds of input: the **failing** case, an **ordinary** case that already worked, and an **edge** case such as an empty vector or a value exactly at a boundary. Together they show the fix works and nothing else broke.'],
    key: 'Make one targeted repair, then rerun the failing case, an ordinary case and an edge case. A "not found" answer belongs **after** the loop.',
    pitfall: 'Returning `false` (or 0) from an `else` inside the loop. The search gives up after the first element and misses a later match.',
    contrast: {
      bad: 'for (int n : values) {\n    return n % 2 != 0;  // exits at item 0, misses {2, 7}!\n}',
      fixed: 'for (int n : values) {\n    if (n % 2 != 0) return 1;\n}\nreturn 0;',
      why: 'Returning `n % 2 != 0` on pass 1 exits with `0` on `{2, 7}` before checking `7`. Return early only on a match; return `0` after the loop.'
    },
    sources: ['`cpp-core-guidelines` §SL.con.1, §ES.70', '`bijlsma-2021-student-testing` (witness & edge cases)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },

  // Strings and records
  'records-string': {
    more: ['`std::string` owns its characters and grows as needed, and `==` compares the **contents** of two strings. (Comparing two string literals such as `"a" == "a"` without `std::string` compares addresses, not text.) `size()` counts bytes; for the plain ASCII text here, that is one per character, spaces included.'],
    key: 'Use `std::string` for text. `==` compares contents, and `size()` counts every character, including spaces.',
    terms: [['`std::string`', 'a text value from `<string>`']],
    pitfall: 'Forgetting that the space counts. `"Lab 2"` has 5 characters, not 4.',
    contrast: {
      bad: 'const char *a = "Lab 2";\n// a == "Lab 2" compares pointer addresses, not text!',
      fixed: 'std::string a = "Lab 2";\nif (a == "Lab 2") { /* compares contents; a.size() == 5 */ }',
      why: '`std::string` owns its characters and defines `==` as content equality (`SL.str.1`–`SL.str.2`), whereas raw C pointers compare memory addresses.'
    },
    sources: ['`cpp-core-guidelines` §SL.str.1–§SL.str.2', '`beej-c` (C strings contrast)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'records-lines': {
    more: ['`std::cin >> word` skips leading whitespace and stops at the next space, so it reads one token. `std::getline(std::cin, line)` reads everything up to the newline and removes the newline. Mixing them needs care: after `std::cin >> n`, the newline that ended the number is still waiting, so the next `getline` returns an empty line.'],
    key: '`>>` reads one whitespace-separated token; `std::getline` reads a whole line, spaces included.',
    terms: [['token', 'a run of characters with no whitespace'], ['`std::getline`', 'reads up to the end of the line']],
    pitfall: 'Calling `std::getline` right after `std::cin >> number`. It reads the leftover newline and returns an empty string. Consume the rest of the line first, for example with `std::cin.ignore(...)` or a throwaway `getline`.',
    contrast: {
      bad: 'int count{};\nstd::cin >> count;\nstd::getline(std::cin, label);  // reads leftover "\\n" -> ""!',
      fixed: 'int count{};\nstd::cin >> count;\nstd::getline(std::cin >> std::ws, label);  // skips "\\n", reads full line',
      why: '`>>` leaves the trailing `\'\\n\'` in the stream buffer, causing the next `std::getline` to return `""`. Consuming whitespace with `std::ws` aligns the cursor.'
    },
    sources: ['`cpp-core-guidelines` §SL.io.3', '`fincher-2020-notional-machines` (stream cursor)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'records-scan': {
    more: ['A `struct` keeps the fields of one record together, so a label can never drift away from its duration the way two parallel vectors can. `const auto& entry` in a range loop reads each record in place without copying its string.'],
    key: 'A `struct` groups the fields of one record; read a field with a dot, `entry.minutes`. A `std::vector` of structs keeps each record\'s fields together.',
    terms: [['`struct`', 'a type that groups named fields'], ['member access', '`object.field`']],
    pitfall: 'Keeping labels and durations in two separate vectors. Sorting or removing from one without the other silently pairs the wrong values. Keep each record in one `struct`.',
    contrast: {
      bad: 'Entry best = entries.front();  // UB if empty!\nfor (auto e : entries)         // copies Entry string every pass',
      fixed: 'if (entries.empty()) return "";\nEntry best = entries.front();\nfor (const auto& e : entries) { /* read-only alias, no copy */ }',
      why: 'Calling `front()` on an empty vector is **undefined behaviour**, and `auto e` copies each `std::string`. Guard `empty()` first and loop with `const auto&`.'
    },
    sources: ['`cpp-core-guidelines` §F.16, §SL.con.1–§SL.con.3', '`fincher-2020-notional-machines` (struct bundles)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'records-split': {
    key: '`find(\',\')` gives the comma\'s index or `std::string::npos`. Check for `npos` **before** using it, then `substr(0, comma)` is the label and `std::stoi(substr(comma + 1))` the number.',
    terms: [['`npos`', 'the special "not found" value returned by `find`'], ['`substr(pos, len)`', 'copies part of a string'], ['`std::stoi`', 'converts text to an `int`, throwing if there are no digits']],
    pitfall: 'Skipping the `npos` check. `npos + 1` wraps to 0, so `substr(comma + 1)` returns the whole line and `std::stoi` throws or reads the wrong number.',
    contrast: {
      bad: 'std::size_t comma = line.find(\',\');\nauto tail = line.substr(comma + 1);  // if npos, npos + 1 == 0!',
      fixed: 'std::size_t comma = line.find(\',\');\nif (comma == std::string::npos) return "";\nauto tail = line.substr(comma + 1);',
      why: 'When no comma exists, `comma` equals `std::string::npos` (`SIZE_MAX`), so `comma + 1` wraps modulo `2^32` to `0` and copies the whole line instead of failing.'
    },
    sources: ['`cpp-core-guidelines` §SL.str.1–§SL.str.2, §ES.107', '`bijlsma-2021-student-testing` (missing delimiter)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'records-map': {
    key: '`std::map<std::string, int>` keeps one value per distinct key, in sorted key order. `++counts[label]` creates a missing key at 0 and then adds one.',
    terms: [['`std::map`', 'an ordered key-value collection from `<map>`'], ['`count(key)`', '1 if the key exists, else 0, without inserting'], ['`find(key)`', 'an iterator to the entry, or `end()` if missing']],
    pitfall: 'Using `counts[label]` just to check whether a label exists. `[]` **inserts** a missing key, so the map grows. Use `count` or `find` to ask without changing it.',
    contrast: {
      bad: 'int get(const std::map<std::string, int>& c, const std::string& k) {\n    return c[k];  // compile error: [] is non-const and inserts!\n}',
      fixed: 'int get(const std::map<std::string, int>& c, const std::string& k) {\n    auto it = c.find(k);\n    return it == c.end() ? 0 : it->second;\n}',
      why: '`operator[]` inserts missing keys and refuses `const std::map`. `find(k)` compared against `end()` performs a read-only lookup without mutating `size()`.'
    },
    sources: ['`cpp-core-guidelines` §SL.con.1–§SL.con.4, §Con.1–§Con.4', '`fincher-2020-notional-machines` (map node insertion)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'records-tally': {
    key: 'Total per key with `totals[label] += minutes`: a new key starts at 0, so no special case is needed. To pick a leader, walk the finished map and replace the best only on a **strictly greater** total.',
    pitfall: 'Using `>=` when picking the leader. On a tie, the later (alphabetically larger) label replaces the earlier one, breaking the stated tie rule.',
    contrast: {
      bad: 'int most = 0;\nfor (const auto& [k, t] : totals) {\n    if (t >= most) { best = k; most = t; }  // tie overwrites Bay!\n}',
      fixed: 'int most = -1;\nfor (const auto& [k, t] : totals) {\n    if (t > most) { best = k; most = t; }   // accepts 0, keeps 1st tie\n}',
      why: 'Starting `most = 0` drops a `0`-minute record under strict `t > most` (`0 > 0` is false), and changing to `t >= most` overwrites `"Bay"` with `"Pit"` on a tie. Use `most = -1` and strict `>`.'
    },
    sources: ['`cpp-core-guidelines` §SL.con.*, §ES.70', '`bijlsma-2021-student-testing` (zero & tie boundaries)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },

  // Parameter modes
  'cpp-param-value': {
    key: 'A **value parameter** receives a copy. Changes inside the function affect only the copy; return it if the caller needs the new version.',
    terms: [['pass by value', 'the parameter is a copy of the argument']],
    pitfall: 'Expecting a `void` function with a value parameter to change the caller\'s record. It changes its own copy, which is destroyed at the end of the call.',
    contrast: {
      bad: 'void revise(Entry row) {\n    row.priority = 8;  // lost on return!\n}',
      fixed: 'Entry revised(Entry row) {\n    row.priority = 8;\n    return row;\n}',
      why: 'A value parameter copies the caller’s `Entry` into the callee’s stack frame. Without returning the updated copy, the caller never sees `8`.'
    },
    sources: ['`cpp-core-guidelines` §F.15–§F.16, §P.10', '`fincher-2020-notional-machines` (value boxes)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-param-const': {
    key: '`const std::vector<Entry>&` gives **read-only access** to the caller\'s vector with no copy. It accepts both ordinary and `const` vectors.',
    terms: [['reference (`&`)', 'another name for an existing object'], ['`const`', 'the object cannot be changed through this name']],
    pitfall: 'Taking a large vector by value just to read it. Every call copies all its elements. Use `const &` for read-only parameters.',
    contrast: {
      bad: 'int total(std::vector<Entry>& rows);  // rejects const caller vectors!\nint total(std::vector<Entry> rows);   // copies every Entry string!',
      fixed: 'int total(const std::vector<Entry>& rows);',
      why: 'Non-`const` `&` cannot bind to a `const` vector, and pass-by-value copies all strings. `const &` binds both `const` and mutable vectors with zero copy.'
    },
    sources: ['`cpp-core-guidelines` §F.16, §Con.1–§Con.4', '`fincher-2020-notional-machines` (const alias)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-param-mutate': {
    key: 'A non-const reference parameter, `std::vector<Entry>&`, lets the function **change the caller\'s object**. In the loop, `auto& row` is needed too, so each change reaches the stored element.',
    pitfall: 'Writing `for (auto row : rows)` inside a mutating function. `row` is a copy of each element, so the changes vanish. Use `auto& row`.',
    contrast: {
      bad: 'void raise(std::vector<Entry>& rows) {\n    for (auto row : rows) ++row.priority;  // compiles, mutates copy!\n}',
      fixed: 'void raise(std::vector<Entry>& rows) {\n    for (auto& row : rows) ++row.priority;\n}',
      why: 'Mutating caller elements requires `&` at **both** links: the parameter `rows&` and the loop variable `auto& row`. Without `&` on `auto row`, edits vanish.'
    },
    sources: ['`cpp-core-guidelines` §F.17, §Con.1–§Con.4', '`fincher-2020-notional-machines` (dual-reference chain)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },

  // Algorithms
  'cpp-algo-find': {
    key: '`std::find_if(begin, end, predicate)` returns an iterator to the **first** match, or `end()` when there is none. Compare with `end()` before reading `match->field`.',
    terms: [['iterator', 'an object that points at one element of a collection'], ['predicate', 'a function that returns `true` for a match'], ['lambda', 'an inline function, such as `[](const Entry& r) { return r.priority >= 5; }`']],
    pitfall: 'Dereferencing the result without checking. If nothing matched, `match` equals `end()`, and `match->name` is undefined behaviour.',
    contrast: {
      bad: 'auto match = std::find_if(rows.begin(), rows.end(), pred);\nreturn match->name;  // UB when nothing matches or rows is empty!',
      fixed: 'auto match = std::find_if(rows.begin(), rows.end(), pred);\nreturn match == rows.end() ? "none" : match->name;',
      why: '`std::find_if` returns the `rows.end()` sentinel whenever nothing matches. Always compare `match != rows.end()` before dereferencing `match->name`.'
    },
    sources: ['`cpp-core-guidelines` §SL.con.1–§SL.con.3, §ES.107', '`fincher-2020-notional-machines` (iterator sentinel)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-algo-compare': {
    key: 'A `std::sort` comparator answers "must `a` come **strictly before** `b`?" Compare the main key, and only on a tie fall back to the second key.',
    terms: [['comparator', 'a function `(a, b)` returning `true` when `a` goes first'], ['strict weak ordering', 'the rules a comparator must follow, including `false` for equal items']],
    pitfall: 'Using `>=` or `<=` in a comparator. Equal items would each "come before" the other, which breaks `std::sort` and can crash it. Use strict `>` and `<`.',
    contrast: {
      bad: 'std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) {\n    return a.priority >= b.priority;  // true on ties -> breaks strict weak order!\n});',
      fixed: 'std::sort(rows.begin(), rows.end(), [](const Entry& a, const Entry& b) {\n    if (a.priority != b.priority) return a.priority > b.priority;\n    return a.name < b.name;\n});',
      why: 'A comparator must return `false` for equal keys (`irreflexivity`) and check `a.priority != b.priority` before falling back to `a.name < b.name`.'
    },
    sources: ['`cpp-core-guidelines` §F.15, §Con.1', '`bijlsma-2021-student-testing` (identical-key ties)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  },
  'cpp-algo-compose': {
    key: 'Take the vector **by value** when the function needs to reorder it but the caller\'s order must survive: sort the copy, then search it. Capture outside values a lambda needs, as in `[minimum]`.',
    terms: [['capture list', 'the `[...]` that brings outside variables into a lambda']],
    pitfall: 'Taking the vector by reference and sorting it. The caller\'s arrival order is lost as a side effect. Sort a copy unless reordering the caller\'s data is the point.',
    contrast: {
      bad: 'std::string firstReady(std::vector<Entry>& rows, int minimum) {\n    std::sort(rows.begin(), rows.end(), byName);  // scrambles caller order!\n}',
      fixed: 'std::string firstReady(std::vector<Entry> rows, int minimum) {\n    std::sort(rows.begin(), rows.end(), byName);  // sorts copy only\n}',
      why: '`std::sort` mutates its range in place. Accepting `std::vector<Entry> rows` **by value** lets you sort and search freely while leaving the caller’s arrival order intact.'
    },
    sources: ['`cpp-core-guidelines` §F.16, §P.10', '`fincher-2020-notional-machines` (copy vs alias isolation)', '`xie-2019-theory-of-instruction` (S2 contrast)']
  }
}
