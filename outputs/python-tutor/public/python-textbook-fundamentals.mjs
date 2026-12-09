export const fundamentals = [
  {
    id: 'names-and-updates', chapter: 'expressions', blocks: ['expressions-values', 'expressions-update'],
    title: 'Names, values, and assignment', terms: ['assignment', 'expression'],
    reading: [
      'A name lets you reuse a value. Python evaluates the expression to the right of an assignment first. It then binds the name on the left to the resulting value. An assignment is an instruction that runs each time execution reaches that line, including each pass through a loop.',
      'A dispatch desk records how many items would be left, then receives another delivery. The earlier arithmetic has already produced a number. Changing stock later does not recalculate left. A useful paper trace records the current values after each assignment.'
    ],
    example: { code: `stock = 9
dispatch = 4
left = stock - dispatch
stock = stock + 6
print(left, stock)`, output: '5 15',
      trace: ['stock starts at 9 and dispatch starts at 4.', 'The subtraction reads 9 and 4, then stores 5 in left.', 'The next assignment reads the old stock value, adds 6, and stores 15 in stock. left stays 5.'] },
    boundary: 'If you want left to include the delivery, calculate it after updating stock. Reusing the name left does not replay its assignment.',
    use: 'Name intermediate results when it helps someone see what goes into a calculation. A snapshot of an earlier value is useful when you want to compare before and after.',
    prediction: { question: 'Move the stock update one line earlier, before assigning left. What prints?', answer: '11 15. The subtraction now reads 15 for stock.' },
    takeaways: ['Evaluate the right-hand side before writing the new value.', 'Trace names in execution order.'],
    practice: ['expressions-update', 'expressions-tickets'], sources: ['python-numbers'], related: ['arithmetic-and-division'],
    topics: [
      { id: 'swap-without-losing-a-value', title: 'Update two names without losing the first value', aliases: ['swap', 'reassignment'],
        paragraphs: [
          'Two display boards show the morning and afternoon queue sizes. To swap the values, predict what is still available after the first assignment. Once morning has taken the value in afternoon, reading morning produces that new value. Both boards now show 9.',
          'Keep the old morning value in a third name before replacing it. The temporary name makes the dependency visible: the first update reads afternoon, and the second reads the saved value. Use this trace when two updates depend on each other. Start with different values, because swapping two equal values cannot expose the bug.'
        ],
        comparison: { code: `morning = 4
afternoon = 9
morning = afternoon
afternoon = morning
print("lost:", morning, afternoon)

morning = 4
afternoon = 9
saved = morning
morning = afternoon
afternoon = saved
print("swapped:", morning, afternoon)`, output: 'lost: 9 9\nswapped: 9 4' }
      }
    ]
  },
  {
    id: 'arithmetic-and-division', chapter: 'expressions', blocks: ['expressions-order'],
    title: 'Grouping arithmetic and choosing a division', terms: ['expression', 'precedence', 'floor-division'],
    reading: [
      'Start with the quantity you want to calculate. A seating plan has four identical rows with three window seats and two aisle seats per row. Calculate the seats in one row before multiplying by the number of rows. Parentheses put that decision into the expression.',
      'Python follows a fixed evaluation priority called operator precedence. Multiplication runs before addition unless you group the addition. For division, / gives a quotient that can contain a fraction. Use // when you want the quotient rounded down, such as counting complete groups.'
    ],
    example: { code: `window = 3
aisle = 2
rows = 4
print((window + aisle) * rows)
print(window + aisle * rows)
print(19 / 4, 19 // 4)`, output: '20\n11\n4.75 4',
      trace: ['The grouped sum produces 5 seats per row, then four rows make 20.', 'Without the group only the aisle seats multiply by 4, so the result is 11.', 'Nineteen divided by four gives 4.75. Floor division rounds it down to 4 complete groups.'] },
    boundary: 'Flooring rounds toward negative infinity. For signed adjustments, -19 // 4 gives -5. Dropping the fractional part toward zero would give a different answer.',
    use: 'Use parentheses to show which quantities belong together. Decide whether the unit requires a fractional quotient or complete groups.',
    prediction: { question: 'If there are 20 people instead of 19, what will 20 / 4 and 20 // 4 print?', answer: '5.0 and 5. The values are numerically equal here, but / still returns a float for these integer inputs.' },
    depth: { title: 'Why Python has two division operators', text: 'In older Python, the meaning of / depended on the operand types. Python 3 made / true division. The separate // operator makes rounding down an explicit choice, so integer inputs do not silently discard a fraction you wanted.', sources: ['python-division'] },
    takeaways: ['Group the quantities that should be calculated together first.', 'Choose / for a fractional quotient and // for a floor.'],
    practice: ['expressions-notebooks', 'expressions-download'], sources: ['python-numbers', 'python-division'], related: ['names-and-updates'],
    topics: [
      { id: 'trace-units-through-division', title: 'Track the units before choosing a quotient', aliases: ['remainder', 'complete groups', 'operator precedence'],
        paragraphs: [
          'To pack 23 tiles into trays of 6, first ask what the number represents. The calculation 23 // 6 yields 3 full trays. Multiplying 3 by 6 accounts for 18 tiles, and 23 % 6 gives the 5 left over. Adding a tray for a nonzero remainder answers a different question: how many trays are needed to hold everything?',
          'With 24 tiles, four trays fit exactly and the remainder is zero. Test 23 and 24 together: a rule that always adds one tray is plausible on 23 and wrong on 24. Keep the divisor positive for this packing problem, since a tray with capacity zero makes 23 // 0 raise ZeroDivisionError.'
        ] }
    ]
  },
  {
    id: 'thresholds-and-branches', chapter: 'conditionals', blocks: ['conditionals-boundary', 'conditionals-branches'],
    title: 'Choose the branch that owns a boundary', terms: ['boundary', 'branch'],
    reading: [
      'Put a reading exactly on the threshold before choosing a comparison. At a sound check, a level above 68 triggers a warning. Exactly 68 belongs to the listening band. The first comparison therefore excludes equality.',
      'An if, elif, else chain tests its branches in order. As soon as one test succeeds, the rest of the chain is skipped. The listening test below describes every value at least 60. It can safely be broad because the warning test already handled readings above 68.'
    ],
    example: { code: `for level in [68, 69, 59]:
    if level > 68:
        print(level, "warn")
    elif level >= 60:
        print(level, "listen")
    else:
        print(level, "quiet")`, output: '68 listen\n69 warn\n59 quiet',
      trace: ['68 fails the strict warning test and qualifies for listen.', '69 passes the first test. The listening test is skipped.', '59 fails both tests and reaches else.'] },
    boundary: 'Put the broader listening test first and it will also catch 69. Use a chain when you want one outcome, and arrange overlapping tests so the more specific case can get its turn.',
    use: 'Write down the outcome at each boundary for pricing bands, alerts, and categories. Test values just to either side as well.',
    prediction: { question: 'What changes for level 68 if the first test becomes level >= 68?', answer: '68 now prints warn. That first branch accepts equality, so the listen branch never runs for that reading.' },
    takeaways: ['Decide which outcome includes equality.', 'Only the first successful branch in a chain runs.'],
    practice: ['conditionals-locker', 'conditionals-garden'], sources: ['python-if', 'openstax-booleans'], related: ['combine-conditions'],
    topics: [
      { id: 'choose-chain-or-separate-tests', title: 'Choose one category or allow two alerts', aliases: ['independent if statements', 'elif', 'exclusive branches'],
        paragraphs: [
          'A report labels each stock count as empty, low, or ready. Zero meets both the empty test and the low test. Trace the chain: the empty case succeeds, so Python skips the rest. Reordering the low case to come first would hide the more specific outcome.',
          'A reporting system might instead need to send both a restock alert and an empty-bin alert. With two separate if statements, both tests get a turn. Compare zero with the upper edge of the low category, 3. Use a chain when the output is one category and separate tests when the actions can coexist.'
        ],
        comparison: { code: `for count in [0, 3, 4]:
    if count == 0:
        category = "empty"
    elif count <= 3:
        category = "low"
    else:
        category = "ready"
    alerts = []
    if count == 0:
        alerts.append("empty-bin")
    if count <= 3:
        alerts.append("restock")
    print(count, category, alerts)`, output: "0 empty ['empty-bin', 'restock']\n3 low ['restock']\n4 ready []" }
      }
    ]
  },
  {
    id: 'combine-conditions', chapter: 'conditionals', blocks: ['conditionals-logic'],
    title: 'Combine decisions with and, or, and not', terms: ['boolean', 'branch'],
    reading: [
      'A backup may start if it is urgent or inside its normal window, provided the system is not paused. Separate the alternative permissions from the requirement that always applies. That makes it easier to write the same grouping in Python.',
      'For Boolean values, or accepts either or both conditions. and requires both sides. not reverses one condition. Group alternatives in parentheses so they are visibly part of the same decision. In the example an urgent request still waits while the system is paused.'
    ],
    example: { code: `urgent = True
in_window = False
for paused in [True, False]:
    allowed = (urgent or in_window) and not paused
    print("paused:", paused, "start:", allowed)`, output: 'paused: True start: False\npaused: False start: True',
      trace: ['The first group is true because the job is urgent.', 'On the paused visit, not paused is false and blocks the start.', 'On the next visit, both parts are true and allowed becomes true.'] },
    boundary: 'Without parentheses, urgent or in_window and not paused allows the urgent case to bypass the pause. Enumerating a few combinations can expose a misplaced group.',
    use: 'Split access rules and feature switches into named conditions. When changing a rule, compare inputs that differ in only one condition.',
    prediction: { question: 'Set urgent and in_window to False. What happens for paused = False?', answer: 'The start is still False. An unpaused system only satisfies the second requirement.' },
    takeaways: ['Use parentheses around alternatives that share a requirement.', 'Test a positive case with the always-required condition turned off.'],
    practice: ['conditionals-studio', 'conditionals-parcel'], sources: ['python-if', 'openstax-booleans'], related: ['thresholds-and-branches'],
    topics: [
      { id: 'isolate-each-requirement', title: 'Change one requirement at a time', aliases: ['truth table', 'Boolean logic'],
        paragraphs: [
          'For a workshop rule, a member or a guest with a voucher may enter, and everyone needs a booking. Start with a member who has a booking but no voucher. Remove the booking and the result should change. Then give the booking back and switch membership off. A voucher can now make the result change again.',
          'Two examples that flip several facts at once make it hard to tell which condition caused the change. Isolate each required condition with a pair of inputs. Include a person who meets both alternatives: or still approves the person when both routes qualify.'
        ] }
    ],
    depth: { title: 'Short-circuit evaluation protects a later check', text: 'Python evaluates the right side of and only if the left side is truthy. With readings and readings[0] > 0, an empty list stops the index lookup, but the whole expression then evaluates to the empty list rather than False. When a Boolean result matters, spell out a Boolean test such as len(readings) > 0 and readings[0] > 0.', sources: ['python-if'] }
  },
  {
    id: 'range-and-visits', chapter: 'loops', blocks: ['loops-range'],
    title: 'Predict loop visits and exclusive stops', terms: ['iteration', 'exclusive-stop'],
    reading: [
      'Read a loop in two parts. First list the items after in. Then read the indented body once for each item, replacing the loop variable with the next item. Here the items are ticket numbers. The print line runs three times because three numbers are visited.',
      'In range(start, stop, step), start is the first value and step is how far to move. With a positive step, stop is an exclusive boundary. A candidate equal to or greater than stop is outside the range. The body makes no visits when the very first candidate is already outside it.'
    ],
    example: { code: `for ticket in range(11, 17, 2):
    print("call", ticket)
print("queue closed")`, output: 'call 11\ncall 13\ncall 15\nqueue closed',
      trace: ['11 is the starting value. The loop prints call 11.', 'Add 2 to reach 13, then 15. Both are below 17.', '17 is outside the range. The unindented line runs once after the loop.'] },
    boundary: 'Changing the stop to 15 drops the visit to 15. A common error is to assume the stop itself appears on the final visit.',
    use: 'Use a range when you know the positions or round numbers in advance. When you already have the items in a list, loop over the list directly.',
    prediction: { question: 'If the stop changes from 17 to 16, which tickets are called?', answer: 'The same three tickets. The next candidate is 17, so both exclusive stops exclude it.' },
    takeaways: ['List the visits before tracing the body.', 'Indentation determines whether a line repeats or runs after the final visit.'],
    practice: ['loops-pages', 'loops-odd-seats'], sources: ['python-range', 'think-iteration'], related: ['running-state'],
    topics: [
      { id: 'check-first-candidate', title: 'Check the first candidate and the first excluded value', paragraphs: [
        'Write the start on paper, check it against the stop, then add the step. With range(2, 9, 3), read the candidates as sample times in seconds: 2, 5, 8, and 11. The last candidate fails the boundary test, so the body runs three times. The loop never needs to land exactly on the stop.',
        'With range(9, 9, 3), the first candidate already fails. Any line inside that loop runs zero times. If you need a completion message or a result even when there are no visits, put that step after the loop. Compare an empty range with a one-visit range to check its placement.'
      ] },
      { id: 'choose-items-or-positions', title: 'Choose items or positions', paragraphs: [
        'When every visit only reads an item, loop over the items themselves. When the position is part of the work, such as printing numbered labels, use a range if the numbers are the data you need. The sequence after in determines what the loop variable means.',
        'For a countdown the step must be negative. With range(6, 2, -2), the candidates 6 and 4 qualify, then 2 is excluded. Changing only the sign to positive means the first candidate is already outside the boundary.'
      ] }
    ]
  },
  {
    id: 'running-state', chapter: 'loops', blocks: ['loops-total', 'loops-filter'],
    title: 'Carry a running total across accepted and rejected items', terms: ['accumulator', 'invariant', 'iteration'],
    reading: [
      'A repair desk sums the minutes for short jobs. After the first visit the total is 7. The middle job is too long, so its visit leaves the total alone. After the final visit the total is 13. At every point, the total describes only the qualifying jobs already visited.',
      'An accumulator is a name that carries information forward, such as a running count or sum. Give it a starting value before the loop. Update it inside the loop only when a visit contributes. Read it after the loop, when every item has had a chance to contribute.'
    ],
    example: { code: `total = 0
for minutes in [7, 14, 6]:
    if minutes <= 10:
        total = total + minutes
    print(minutes, total)
print("short-job minutes:", total)`, output: '7 7\n14 7\n6 13\nshort-job minutes: 13',
      trace: ['Before the first visit, no qualifying jobs have appeared and total is 0.', 'The 7-minute job qualifies. The 14-minute job is rejected and leaves the 7 in place.', 'Add 6 to the existing 7. The final total is 13.'] },
    boundary: 'Resetting total to 0 inside the loop would erase earlier contributions. A list with two qualifying jobs separated by a rejected job makes that mistake easier to spot.',
    use: 'Use a running total for measurements such as minutes or cost. Add 1 instead of the measurement when the question asks how many items qualified.',
    prediction: { question: 'What is the final total if the list becomes [7, 14, 6, 10]?', answer: '23. Exactly 10 qualifies under <=, and the first three visits still leave 13.' },
    depth: { title: 'What stays true on each iteration?', text: 'The claim “total is the sum of qualifying jobs visited so far” is a loop invariant. It holds before the loop because an empty set of contributions sums to zero. A qualifying visit adds exactly what the claim needs, while a rejected visit changes nothing. When the loop finishes, “visited so far” means the entire list.' },
    takeaways: ['Initialize once, update when needed, and read the result after the loop.', 'A rejected item should leave the running state unchanged.'],
    practice: ['loops-boxes', 'loops-sensor'], sources: ['python-for', 'think-iteration'], related: ['range-and-visits'],
    topics: [
      { id: 'trace-a-rejected-item', title: 'Trace the first rejected item that erases a total',
        paragraphs: [
          'A shelf restock counts only packages weighing at most 8 kg. Predict the first visit where the two totals disagree. Both start at zero and add exactly the same packages. On rejection, the second total resets. The trace shows which earlier contribution disappears.',
          'After the 13 kg package, the accepted total still describes all qualifying packages seen so far. The resetting total describes only the run of qualifying packages since the last rejection. A test with only qualifying items would give both versions the same answer.'
        ],
        comparison: { code: `accepted = 0
resetting = 0
for weight in [4, 13, 8, 3]:
    if weight <= 8:
        accepted += weight
        resetting += weight
    else:
        resetting = 0
    print(weight, accepted, resetting)`, output: '4 4 4\n13 4 0\n8 12 8\n3 15 11' },
        trace: { caption: 'State after each package', columns: ['Package (kg)', 'Decision', 'Accepted total', 'Resetting total'], rows: [
          ['4', 'Keep', '4', '4'], ['13', 'Reject', '4', '0'], ['8', 'Keep at the limit', '12', '8'], ['3', 'Keep', '15', '11']
        ] }
      },
      { id: 'choose-empty-result', title: 'Choose a starting value that works with no visits', paragraphs: [
        'A sum starts at 0 because adding zero changes nothing. A count also starts at 0 but adds one when an item qualifies. For the same four packages, the count is 3 and the sum is 15. A variable name such as accepted_count makes the intended update easier to check.',
        'On an empty batch, no body line runs and both answers stay zero. An all-rejected batch also returns zero, but it exercises the rejection branch. Test both when it matters that rejection leaves an earlier decision intact.'
      ] }
    ]
  }
]

export const fundamentalsChapters = [
  { id: 'expressions', summary: 'Follow values through assignments, then use grouping and division to express what you want to calculate.',
    synthesis: 'Trace what each name holds at the moment it is read. Then check what your number means: a fractional share, a count of complete groups, or the amount left over.',
    transfer: { question: 'There are 17 paper samples and each envelope holds 4. How can the same calculation provide both the number of full envelopes and the number you need to mail all the samples?',
      answer: '17 // 4 gives 4 full envelopes. 17 % 4 is 1, so one more envelope is needed. Keep the original sample count available until you have calculated both results. Try 16 samples to verify that the extra envelope is conditional.' },
    related: ['thresholds-and-branches', 'test-for-a-bug']
  },
  { id: 'conditionals', summary: 'Place the boundary in the right category, then see how several tests work together.',
    synthesis: 'Write the rule for equality first. Decide whether the program chooses one outcome or performs several actions, then test the conditions separately.',
    transfer: { question: 'A studio gives a late-hours badge when it is after 18:00 and the person is staff or an invited guest. Which two examples would catch a rule that lets staff in at any hour?',
      answer: 'Use the same staff member without an invite at 18:00 and 19:00. The first result must be false and the second true. The pair changes only the time and also checks that “after” excludes 18:00 itself.' },
    related: ['arithmetic-and-division', 'running-state']
  },
  { id: 'loops', summary: 'Predict which items a loop visits, then track the state that carries between visits.',
    synthesis: 'First predict the visits. Then name what your total represents after each visit. Check the empty input, the boundary, and a rejected visit between two accepted ones.',
    transfer: { question: 'A scanner logs readings between 2 and 5 inclusive. For [2, 9, 5, 1, 4], what should a running count show after each visit? Which visit exposes a reset on rejection?',
      answer: 'The trace is 1, 1, 2, 2, 3. The 9 is the first rejection after a useful reading. If the count drops there, the rejected branch erased evidence instead of leaving the running state alone.' },
    related: ['thresholds-and-branches', 'trace-and-reproduce']
  }
]
