// What a particular wrong answer to a typed question suggests went wrong. Each entry names the slip that
// produces that answer and the step to redo, without stating the right answer. Items are keyed id@version, so a revised question drops its old entry; answers
// are written as gradeAnswer compares them (lower case, single spaces). Feedback only: grading, versions and
// saved records are unaffected.
export const answerFeedback = {
  python: {
    'cp-fn-bind@1': {
      '14': 'That adds the two arguments. Read the operator on the return line.',
      '-8': 'That subtracts start from used. Arguments fill the parameters in order: 11 goes to start, 3 to used.',
      '11': 'That is the value of start. The function returns the result of the subtraction.'
    },
    'cp-lists-index@1': {
      '13': 'The last item is no longer 9 when print runs: the assignment copies readings[0] into that position.',
      '12': 'Check which item readings[1] names: counting starts at 0.'
    },
    'cp-text-normalize@1': {
      'greentea': 'strip only trims the two ends. The space between the words stays.',
      'green_tea': 'Neither strip nor casefold changes the space between the words.'
    },
    'cp-text-dict@1': {
      'none': 'None is what get returns with no second argument. This call supplies a default.',
      'keyerror': 'Square brackets raise KeyError for a missing key. get returns its default instead.',
      'water': 'get returns a value, never the key you asked for.'
    },
    'cp-text-count@1': {
      '1': 'That is the number of different keys. The question asks what is stored under the one key.',
      '2': 'Count the first appearance too: it is what creates the count.'
    },
    'cp-py-record-group@1': {
      '6': 'That keeps only the first row. A later row with the same label adds to the total.',
      '4': 'That keeps only the last row, as if it replaced the total. Grouping adds to what is already there.',
      '2': 'That is the number of rows, not the units they carry.'
    },
    'cp-py-record-order@1': {
      'zoe': 'Zoe and Ari tie on 3. The tie is broken by name in alphabetical order, not by which row came first.',
      'max': 'The higher count comes first, so 2 sorts after both 3s.'
    },
    'cp-py-test-rule@1': {
      '6': 'That is one of the inputs. The helper returns what is left after subtracting.',
      '12': 'That adds the inputs. remaining takes the amount used away from the start.',
      'none': 'The boundary is still a valid call, so the helper returns a number.'
    },
    'cp-py-combine-trace@1': {
      '2': 'That is the number of refunds. Ask how many orders share this refund’s ID: it is added once for each.',
      '6': 'That counts every pair of an order and a refund. The question is about one particular refund.',
      '1': 'The inner loop runs again for every order, so this refund is met more than once.'
    },
    'cp-py-combine-aggregate@1': {
      '25': 'Two distinct refunds both count, even though their amounts are equal.',
      '2': 'That is how many refunds there are. The dictionary holds their total in cents.'
    },
    'cp-py-search-scan@1': {
      '2': 'That is the index where 11 sits. Count the items looked at, including the match.',
      '4': 'A scan stops at the first match, so the items after it are never inspected.'
    },
    'cp-py-sort-work@1': {
      '3': 'That counts the insertions. Each insertion may shift several items; add every shift.',
      '4': 'Count one shift for every earlier item that is larger than the one being inserted, not one per item in the list.',
      '5': 'Trace the last insertion again: how many items must move to put 0 in front?'
    },
    'cp-py-graph-hops@1': {
      '3': 'That counts the places on the route. A hop is one link between two places.',
      '1': 'A has no direct link to E, so one hop cannot reach it.'
    },
    'cp-py-stream-exhaustion@1': {
      '4': 'A generator does not rewind. list(scan) has already taken every item from it.'
    },
    'cp-py-stream-file-boundary@1': {
      '2': 'The blank line is still a line: "\\n" runs the loop body like any other string.',
      '4': 'The loop runs once for each string the source yields. Count the strings, not the newline characters and words.'
    },
    'cp-py-stream-report@1': {
      '2': 'The blank line still has a line number, so count it even though it is skipped.',
      '1': 'Which line cannot be read as a label and a whole number? Line numbers start at the blank line.',
      '4': 'That line holds a whole number, -1, so it reads successfully. Look for the line that does not.'
    },
    'q-expr-seats@1': {
      '12': 'That is only extra. The print line adds row to it.',
      '6': 'That is only row. extra was bound to row * 2, and both are added.'
    },
    'q-loops-cursor@1': {
      '1': 'range stops before its stop value, so 1 is never visited.',
      '7': 'where is reassigned on every pass, so it ends with the last value visited, not the first.',
      '15': 'where = step replaces the old value. It does not add to it.'
    },
    'q-loops-deductions@1': {
      '1': 'range(2, 5) stops before 5. Check which fees are subtracted.',
      '11': 'That subtracts only the last fee. left keeps every earlier subtraction.',
      '9': 'That is the sum of the fees. The question asks what is left.'
    },
    'q-fn-difference@1': {
      '5': 'Look at the call: change(new, old) passes 8 first. Inside the function, parameter names follow position, not the outer names.'
    },
    'q-fn-early@1': {
      '3': 'The n < 3 branch returns at once, so n + 1 is never reached.',
      '2': 'The function returns a value of its own, not its argument.'
    },
    'q-fn-compose@1': {
      '13': 'That adds 1 after the second doubling. The + 1 is inside the outer call’s argument.',
      '12': 'The + 1 inside the outer call has been left out.',
      '7': 'That stops at the argument of the outer call. twice still has to double it.'
    },
    'q-lists-corner@1': {
      '11': 'corners[-1] is now the item just appended, not 7.',
      '4': 'len(corners) counts the appended item too.'
    },
    'q-lists-scan@1': {
      '2': 'count goes up before the test, so the negative reading is counted before break runs.',
      '4': 'break leaves the loop, so the reading after the negative one is never visited.'
    },
    'q-text-inner@1': {
      'navyblue': 'strip only trims the two ends. The space between the words stays.'
    },
    'q-text-repeat@1': {
      '3': '"Oak" and " oak " become the same key once spaces are stripped and case is folded.',
      '1': '"elm" normalizes to a different key from the two spellings of oak.'
    },
    'q-py-record-field@1': {
      'valve': 'row["count"] looks up the count field. The label is stored under a different key.',
      'count': 'The brackets return the value stored under the key, not the key itself.'
    },
    'q-py-record-add@1': {
      '4': 'That keeps only the last quantity. Each one is added to the total already stored.',
      '2': 'That keeps only the first quantity. Later rows add to it.',
      '3': 'That counts the rows. Add the quantities they carry.'
    },
    'q-py-test-at-cap@1': {
      '10': 'min returns the smaller of its two arguments. It never adds to them.',
      '8': 'At the cap the two arguments are equal, so nothing is taken off.'
    },
    'q-py-combine-pair-count@1': {
      '7': 'That adds orders to refunds. The inner loop runs through every refund once for each order.',
      '4': 'That is the number of orders. Each one is paired with every refund.'
    },
    'q-py-combine-times-refund@1': {
      '1': 'The refund is met once on every pass of the outer loop over orders with that ID.',
      '10': 'Only orders drive this count: one addition per order that shares the ID.'
    },
    'q-py-combine-subtotal@1': {
      '40': 'Two equal orders are still two orders. Add both 38s.'
    },
    'q-py-combine-signed@1': {
      '16': 'With no orders, the refunds are subtracted from zero, so check the sign.',
      '-8': 'Both refunds count, even though they are equal.',
      '0': 'A customer with no orders can still have refunds, and those lower the balance.'
    },
    'q-py-search-scan@1': {
      '2': 'That is the index of the first 8. Count the candidates looked at, including the match.',
      '4': 'The scan stops at the first match and never reaches the second 8.'
    },
    'q-py-sort-ordered@1': {
      '5': 'A shift happens only when an earlier item is larger. Equal items stay where they are in a stable sort.',
      '4': 'An insertion that finds its place at once shifts nothing.',
      '1': 'The two 4s are equal, and a stable sort does not move one past the other.'
    },
    'q-py-sort-reversed@1': {
      '4': 'That counts insertions. Each one shifts every earlier, larger item.',
      '5': 'That is the length. In reversed order, each new item moves past all the items before it: add those moves.'
    },
    'q-py-queue-front@1': {
      '8': 'Items before the front index have already been served.',
      '6': 'That is the index of the front, which equals the number already served. Subtract it from the arrivals.'
    },
    'q-py-graph-layer@1': {
      '2': 'C is marked as seen when the first neighbor adds it, so the second neighbor skips it.'
    },
    'q-py-graph-self@1': {
      '1': 'A hop is a move along a link. Starting where you want to be needs no move.',
      '-1': 'The target is reachable: it is the start itself.'
    },
    'q-py-stream-loop-again@1': {
      '5': 'A generator does not rewind. The first loop consumed it.'
    },
    'q-py-stream-physical-count@1': {
      '1': 'Blank lines are lines too, and the loop visits them.',
      '2': 'The final line counts even without a newline at its end.'
    },
    'q-py-stream-total-zero@1': {
      '8': 'The -4 is a signed amount. Add it with its sign.',
      '4': 'All three lines belong to bay. Include the negative one.'
    },
    'q-py-stream-line-number@1': {
      '2': 'The blank line still takes line number 1.',
      '1': 'That counts only the unreadable lines. The question asks for its position in the source.'
    },
    'u1-read-names@1': {
      '6': 'That is seats. The print line adds alone to it.',
      '16': 'pairs * 2 happens first; alone is added once, not doubled.'
    },
    'u1-update@1': {
      '3': 'received is reassigned on the last assignment line, so it no longer holds its first value.',
      '13': 'That is credit. The print line shows received.',
      '6': 'By the last assignment credit has already changed, so subtract from its new value.'
    },
    'u1-branch@1': {
      'review': 'score < 0 is false when score is 0.',
      'file': 'The elif test matches 0, so else is skipped.'
    },
    'u1-range@1': {
      '11': 'range stops before its stop value.',
      '2': 'last is reassigned on every pass, so the first value is overwritten.',
      '99': 'The loop does run, so last is replaced.'
    },
    'u1-total@1': {
      '12': 'That is what the passes add. budget starts at 3, not 0.',
      '9': 'That keeps only the last pass. Each pass adds to the budget from the pass before.',
      '23': 'range(1, 4) stops before 4.'
    },
    'u2-bind@1': {
      '3': 'The call passes paid first, so it fills the parameter owed. Inside the function, position decides.'
    },
    'u2-short-circuit@1': {
      '0': 'The guard returns before the division is reached. Read which value the guard returns.',
      'zerodivisionerror': 'The if line returns early, so the division never runs.',
      'error': 'The if line returns early, so the division never runs.'
    },
    'u2-position@1': {
      '3': 'notes[0] has already been replaced by the old last item when the sum is taken.',
      '16': 'notes[-1] on the print line is the item appended last, not 8.'
    },
    'q-py-unit-total@1': {
      '5': 'That keeps only the last duration. Grouping adds every one for the room.',
      '3': 'That counts the durations. Add them.'
    },
    'q-py-unit-return@1': {
      '7': 'min returns the smaller argument.',
      'none': 'The helper returns the result of min, so the caller receives it.'
    },
    'q-py-combine-unit-pairs@1': {
      '6': 'That adds the two lists’ lengths. The inner loop runs over all four withdrawals for each deposit.',
      '4': 'The inner loop runs again for the second deposit.'
    },
    'q-py-combine-unit-charge@1': {
      '200': 'The order is added once for every refund it is paired with, not once in all.',
      '800': 'There are three pairs, one for each refund.'
    },
    'q-py-combine-unit-total@1': {
      '140': 'That is what was ordered. Take both refunds away.',
      '170': 'Refunds lower the balance. Subtract them.',
      '30': 'That is the total refunded. The net balance is orders minus refunds.'
    },
    'q-cs-alg-scan@1': {
      '1': 'A scan cannot stop early when the target is missing: any unchecked item could be it.',
      '0': 'Nothing is known about an item until it has been inspected.'
    },
    'q-cs-alg-steps@1': {
      '8': 'That is a scan. Midpoint search discards half of the range with each probe.',
      '4': 'Trace lo and hi: lo moves to mid + 1 each time, and the loop ends when lo reaches hi.'
    },
    'q-cs-struct-front@1': {
      '1': 'Without compaction the items stay put and the front index moves forward.',
      '3': 'Each successful removal advances the front index by one.',
      '4': 'There are two removals, and each advances the index.'
    },
    'q-cs-struct-miss@1': {
      '0': '0 would mean the target is the start itself. The function uses another value for unreachable.',
      'none': 'Read what min_hops returns after the loop ends. It is a number that no real route can have.'
    },
    'qu-py-stream-first-remaining@1': {
      '5': 'A generator does not restart. The first loop has already taken items from it.',
      '9': 'The first loop reads 9 before it can decide to break, so 9 is already consumed.',
      '7': 'That item was read by the first loop. Find the item that triggered the break, then take the next.'
    }
  },
  cpp: {
    'cp-cpp-input@1': {
      '16': 'Multiplication happens before addition, so extra is not doubled.',
      '10': 'That is meters * 2. extra is still to be added.'
    },
    'cp-cpp-compare@1': {
      'big': '9 > 9 is false: > does not include equality.',
      'bigregular': 'Only one branch of an if/else runs.'
    },
    'cp-cpp-bounds@1': {
      '7': 'The condition is tested before each pass, so a value above 5 never enters the body.',
      '1': 'last is overwritten on every pass, so it ends with the final value that entered the loop.',
      '9': 'last is assigned, not added to.'
    },
    'cp-cpp-bind@1': {
      '3': 'delta returns newValue - oldValue, and 8 is the first argument, so it is oldValue.'
    },
    'cp-cpp-index@1': {
      '8': 'Check both terms after both changes: labels[0] was overwritten, and labels.back() is now the pushed item.',
      '10': 'Read both positions after both changes: element 0 was overwritten and a new element is at the back.'
    },
    'cp-records-string@1': {
      '4': 'The space is a character too.',
      '3': 'Count every character: letters, the space and the digit.'
    },
    'cp-records-fields@1': {
      'entry->label': 'The arrow is for a pointer. entry is the record itself.',
      'entry[label]': 'A struct field is reached with a dot, not with brackets.',
      'label': 'The field needs the record it belongs to in front of it.'
    },
    'cp-records-split@1': {
      '4': 'String positions start at 0.',
      '2': 'Count from 0 through each character up to the comma.'
    },
    'cp-records-tally@1': {
      '4': 'That keeps only the last Pit line. += adds to the stored total.',
      '3': 'That keeps only the first Pit line. Later lines add to it.',
      '16': 'Bay has its own entry in the map, so its value stays out of Pit’s total.'
    },
    'cp-cpp-param-value@1': {
      '9': 'A value parameter is a copy. Changing it leaves the caller’s variable alone.'
    },
    'cp-cpp-algo-find@1': {
      'c': 'find_if returns the first match and stops there, even when a later value is larger.',
      'a': 'Check A against the rule before accepting it.'
    },
    'cp-cpp-algo-compose@1': {
      'lou': 'The order among the qualifying records decides which is returned. Lou is not first under this rule.',
      'ana': 'Ana does not meet the minimum of 4.'
    },
    'q-cpp-deposit@1': {
      '44': 'Multiplication happens before addition: daily * days is worked out first.',
      '15': 'daily is multiplied by days, not added to it.'
    },
    'q-cpp-points@1': {
      '10': 'That is points. The output subtracts initial from it.',
      '2': 'points += initial has already added 4 before the + 2.'
    },
    'q-cpp-late-bus@1': {
      'call': 'The conditions are tested in order, and the first true one wins. 16 >= 5 is already true.',
      'notecall': 'Only one branch of an if / else if chain runs.'
    },
    'q-cpp-missing-flag@1': {
      'start': '&& needs both sides true. approved is false, and ready is false too.'
    },
    'q-cpp-last-visit@1': {
      '2': 'The condition n >= 3 is false for 2, so the body never sees it.',
      '3': 'Starting at 8 and stepping by 2 visits only even numbers.',
      '8': 'last is overwritten on every pass.'
    },
    'q-cpp-prod@1': {
      '8': 'Count the passes: i takes 0, 1 and 2, and each doubles value.',
      '32': 'i < 3 stops before 3, so count the passes again.'
    },
    'q-cpp-argument-order@1': {
      '10': 'The call passes used first, so it becomes the parameter total. Position decides, not the name.'
    },
    'q-cpp-early-zero@1': {
      '0': 'The guard returns before any division. Read the value it returns.',
      '6': 'size is 0, so the first line of batches returns before count / size.'
    },
    'q-cpp-calls-combined@1': {
      '10': 'The - 1 applies after both calls have returned.',
      '7': 'addFee runs twice, once on the result of the other.'
    },
    'q-cpp-size-growth@1': {
      '2 8': 'push_back adds an element, so the size grows and back() is the new value.',
      '3 8': 'back() is the element just pushed, not the old last element.',
      '3 10': 'data[0] is the first element, not the last.',
      '2 5': 'size() counts the pushed element too.'
    },
    'q-cpp-break-before@1': {
      '12': 'That adds every value. The loop ends at -1, so neither it nor anything after it is added.',
      '6': 'The break comes before sum += value, so -1 is not added.',
      '13': 'break stops the whole loop. continue would be the statement that only skips one item.'
    },
    'q-cpp-replace@1': {
      '4': 'The second assignment replaces total on every pass, so the subtraction is lost.',
      '6': 'total = n replaces the value. It does not add to it.'
    },
    'q-records-size@1': {
      '4': 'The space counts as a character.',
      '6': 'size() does not count a terminating zero.'
    },
    'q-records-member@1': {
      'booking->minutes': 'The arrow is for a pointer. booking is the record itself.',
      'minutes': 'Name the record before the field.'
    },
    'q-tallies-substr@1': {
      ',25': 'Positions start at 0, so check which character sits at position 6.',
      '5': 'substr(6) takes everything from position 6 to the end. Count positions from 0.',
      '3': 'The argument is a starting position, not a count.'
    },
    'q-tallies-insert@1': {
      '0': 'operator[] on a missing key inserts it with a zero value, even when you only meant to read.'
    },
    'q-cpp-param-copy@1': {
      '2': 'The helper takes the record by value, so it changes its own copy.'
    },
    'q-cpp-algo-first@1': {
      'pine': 'find_if stops at the first record that passes, not the largest.',
      'elm': '2 is not greater than 3.'
    },
    'u1-cpp-order@1': {
      '40': 'Multiplication happens before addition: copies * each is worked out first.',
      '14': 'copies and each are multiplied, not added.'
    },
    'u1-cpp-left@1': {
      '2.25 1': 'Both operands are int, so / discards the fraction.',
      '1 2': 'The quotient is printed first, then the remainder.',
      '2 2': '% is what is left over after taking as many whole bundles of 4 out of 9 as will fit.'
    },
    'u1-cpp-copied@1': {
      '16': 'prior was copied before count changed, so it did not follow count’s new value.',
      '8': 'That is count. The program prints prior.',
      '6': 'prior += count adds the new count, not the old one.'
    },
    'u1-cpp-route@1': {
      'green': 'level >= 2 includes 2.',
      'red': '2 > 4 is false.'
    },
    'u1-cpp-last@1': {
      '15': 'The condition n < 12 is tested before the body, so a value that fails it is never assigned.',
      '3': 'mark is overwritten on every pass.',
      '7': 'Check whether one more value passes n < 12.'
    },
    'u1-cpp-stock@1': {
      '11': 'That takes only one day’s amount. Each pass subtracts from the previous result.',
      '6': 'That is the total taken away. The program prints what remains.'
    },
    'u2-cpp-binding@1': {
      '14': 'The two calls have opposite signs, because the arguments swap places.',
      '7': 'Work out each call separately, keeping the sign: credit - debit.'
    },
    'u2-cpp-edge@1': {
      '0 6': '0 < 1 is true, so the first call returns the value inside the if.'
    },
    'u2-cpp-position@1': {
      '11': 'ids[1] was overwritten with a copy of ids[0] before the sum.',
      '10': 'ids.back() is now the element just pushed.'
    },
    'q-cpp-unit-copy@1': {
      '7': 'A value parameter is a copy, so adding to it leaves the original record unchanged.'
    },
    'q-cpp-unit-find@1': {
      'm': 'The search stops at the first match, even when a later value is larger.',
      'k': '1 is not greater than 3.'
    },
    'q-cpp-unit-tie@1': {
      'yara': 'The priorities tie, so the second rule applies: names in ascending order.'
    }
  },
  c: {
    'q-c-int-division@1': {
      '7': '7 / 2 is integer division and discards the fraction before the multiplication.',
      '1': '/ and * have equal precedence and group from the left, so divide first.'
    },
    'q-c-uint8-down@1': {
      '-2': 'x is unsigned, so it cannot hold a negative value. It wraps around modulo 256.',
      '253': 'Wrapping is modulo 256, not 255.',
      '0': 'Unsigned arithmetic wraps around. It does not stop at zero.'
    },
    'q-c-array-bytes@1': {
      '6': 'sizeof counts bytes, not elements.',
      '8': 'samples here is the array itself, not a pointer, so sizeof covers every element.'
    },
    'q-c-deref-after@1': {
      '12': 'p points at x, so the later x = x + 1 changes what *p reads.',
      '5': 'The first line changes x itself through the pointer.'
    },
    'q-c-pointer-distance@1': {
      '20': 'Pointer subtraction counts elements, not bytes.',
      '-5': 'The order is p - q, and p points further along the array.'
    },
    'q-c-sizeof-literal@1': {
      '4': 'A string literal ends with a null byte, and sizeof counts it.',
      '8': 'The literal is an array, not a pointer, so sizeof gives the array’s size.'
    },
    'q-c-sscanf-count@1': {
      '2': 'Trace where %ld stops: it reads 4 and leaves ".5" for the next conversion to look at.',
      '1': 'After the word, %ld can still read the digit 4.'
    }
  }
}
