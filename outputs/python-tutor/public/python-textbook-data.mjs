import { fundamentals, fundamentalsChapters } from './python-textbook-fundamentals.mjs'
import { programs, programsChapters } from './python-textbook-programs.mjs'
import { records, recordsChapters } from './python-textbook-records.mjs'
import { csSections, csChapters } from './python-textbook-cs.mjs'
import { streamSections, streamChapters } from './python-textbook-streams.mjs'
import { deepening } from './python-textbook-deepening.mjs'

export const sections = [...fundamentals, ...programs, ...records, ...csSections, ...streamSections].map(section => ({
  ...section, topics: [...section.topics, ...deepening.filter(topic => topic.section === section.id)]
}))
export const chapters = [...fundamentalsChapters, ...programsChapters, ...recordsChapters, ...csChapters, ...streamChapters]

export const forwardReadings = {
  'loops-total': 'shrink-a-search-interval',
  'functions-guard': 'shrink-a-search-interval',
  'py-record-order': 'stable-order-or-tie-break',
  'text-dict': 'bfs-queue-and-layers'
}

export const terms = [
  { id: 'iterator', name: 'Iterator', meaning: 'An object that supplies successive items for one traversal and remembers its progress.', section: 'shared-iterator-progress' },
  { id: 'exhaustion', name: 'Exhaustion', meaning: 'The state reached when an iterator has no further item to give.', section: 'shared-iterator-progress' },
  { id: 'text-stream', name: 'Text stream', meaning: 'An interface that reads or writes strings, which may be decoded from or encoded to bytes underneath.', section: 'keep-physical-line-positions' },
  { id: 'adjacency-list', name: 'Adjacency list', meaning: 'A representation that lists each node’s outgoing neighbors.', section: 'bfs-queue-and-layers' },
  { id: 'binary-search', name: 'Binary search', meaning: 'Find a target in an ordered collection by testing a midpoint and discarding the impossible side.', section: 'shrink-a-search-interval' },
  { id: 'breadth-first-search', name: 'Breadth-first search', aliases: ['BFS', 'layered exploration'], meaning: 'Explore reachable nodes in increasing distance layers, processing the oldest waiting entry first.', section: 'bfs-queue-and-layers' },
  { id: 'candidate-interval', name: 'Candidate interval', meaning: 'The range of positions that could still contain the target.', section: 'shrink-a-search-interval' },
  { id: 'fifo', name: 'First-in-first-out (FIFO)', aliases: ['queue'], meaning: 'The earliest still-waiting arrival is the next item removed.', section: 'choose-removal-order' },
  { id: 'front-index', name: 'Front index', meaning: 'The position of the next waiting item in a list-backed queue.', section: 'track-the-queue-front' },
  { id: 'hop', name: 'Hop', meaning: 'One traversal of a connection from one node to another.', section: 'minimum-hop-contract' },
  { id: 'insertion-sort', name: 'Insertion sort', meaning: 'Order data by placing each next item into an already ordered prefix.', section: 'grow-a-sorted-prefix' },
  { id: 'lifo', name: 'Last-in-first-out (LIFO)', aliases: ['stack'], meaning: 'The most recently added item still present is the next removed.', section: 'choose-removal-order' },
  { id: 'linear-search', name: 'Linear search', aliases: ['scan'], meaning: 'Inspect items one at a time until the search finds its answer or exhausts the collection.', section: 'scan-or-use-order' },
  { id: 'precondition', name: 'Precondition', meaning: 'A requirement the caller must meet before an operation, such as supplying sorted input.', section: 'shrink-a-search-interval' },
  { id: 'probe', name: 'Probe', meaning: 'Inspection of a candidate position. One probe may perform more than one comparison.', section: 'scan-or-use-order', subsection: 'count-one-probe-per-item' },
  { id: 'sorted-prefix', name: 'Sorted prefix', meaning: 'A list’s beginning segment kept in order while later positions are still unprocessed.', section: 'grow-a-sorted-prefix' },
  { id: 'visited-set', name: 'Visited set', aliases: ['mark on enqueue'], meaning: 'A set of nodes already discovered so the search does not add them again.', section: 'bfs-queue-and-layers', subsection: 'follow-shared-child-and-back-edge' },
  { id: 'accumulator', name: 'Accumulator', meaning: 'A value updated across visits to keep a running result, such as a count or sum.', section: 'running-state' },
  { id: 'aggregation', name: 'Aggregation', meaning: 'Combining several observations into one summary, such as a total for each customer.', section: 'aggregate-before-combining' },
  { id: 'alias', name: 'Alias', aliases: ['shared reference'], meaning: 'Another name for the same object. Mutations through either name affect the shared object.', section: 'positions-and-aliases', subsection: 'rebind-mutate-or-copy' },
  { id: 'argument', name: 'Argument', meaning: 'A value supplied by a specific function call, such as 13 in net_weight(13, 4).', section: 'arguments-and-results' },
  { id: 'assignment', name: 'Assignment', meaning: 'Evaluating an expression and binding its result to a name, or storing it at a target such as a list position.', section: 'names-and-updates' },
  { id: 'boolean', name: 'Boolean', meaning: 'A value of True or False. Comparisons often produce one, and Boolean operators combine decisions.', section: 'combine-conditions' },
  { id: 'boundary', name: 'Boundary', meaning: 'A point where a result changes. The value at that point is often useful for testing a comparison.', section: 'thresholds-and-branches' },
  { id: 'branch', name: 'Branch', meaning: 'One possible path through a decision. An if/elif/else chain runs at most one of its branch bodies.', section: 'thresholds-and-branches' },
  { id: 'contract', name: 'Contract', meaning: 'What an operation expects as input and promises to return or change for the caller.', section: 'guards-and-contracts' },
  { id: 'exception', name: 'Exception', meaning: 'A signal that interrupts normal execution, such as an IndexError for an invalid list position.', section: 'read-the-first-error' },
  { id: 'exclusive-stop', name: 'Exclusive stop', meaning: 'A boundary that the loop itself does not visit. For a positive range step, candidates must stay below the stop.', section: 'range-and-visits' },
  { id: 'expression', name: 'Expression', meaning: 'A piece of code that evaluates to a value, such as stock - dispatch.', section: 'names-and-updates' },
  { id: 'filter', name: 'Filter', meaning: 'Keep only items that pass a condition while allowing other items to be skipped.', section: 'collect-and-stop' },
  { id: 'floor-division', name: 'Floor division', meaning: 'Division with //, which rounds the quotient down toward negative infinity.', section: 'arithmetic-and-division' },
  { id: 'function-composition', name: 'Function composition', meaning: 'Feeding one function’s result into another so their separate rules solve a larger problem.', section: 'compose-small-functions' },
  { id: 'guard', name: 'Guard', meaning: 'An early check that handles a special case before the ordinary computation.', section: 'guards-and-contracts' },
  { id: 'hash-table', name: 'Hash table', meaning: 'A structure that uses a calculation on each key to guide lookup. It also has to handle collisions, where two different keys map to the same slot.', section: 'dictionary-counts' },
  { id: 'index', name: 'Index', meaning: 'An item’s position in a sequence. Python list positions start at zero, and negative indexes count from the end.', section: 'positions-and-aliases' },
  { id: 'invariant', name: 'Invariant', aliases: ['loop invariant'], meaning: 'A claim about program state that remains true after each iteration. It can explain why a loop gives the right final result.', section: 'running-state', subsection: 'trace-a-rejected-item' },
  { id: 'iteration', name: 'Iteration', meaning: 'One visit to the body of a loop. State carried into a visit can change what the next visit does.', section: 'range-and-visits' },
  { id: 'key', name: 'Key', meaning: 'A label used to find a value in a dictionary or to match or group records.', section: 'dictionary-counts' },
  { id: 'lookup', name: 'Lookup', meaning: 'Retrieving a value by its key or position. For dictionaries, get can supply a default for an absent key.', section: 'dictionary-counts' },
  { id: 'multiplicity', name: 'Multiplicity', meaning: 'How many times an item occurs or a row appears in the result of matching records.', section: 'one-to-many-pairs', subsection: 'show-both-amounts-repeat' },
  { id: 'mutation', name: 'Mutation', meaning: 'A change to the same object, such as replacing a list item through an index.', section: 'positions-and-aliases' },
  { id: 'normalization', name: 'Normalization', meaning: 'Applying a consistent comparison rule, such as removing edge spaces and folding case from labels.', section: 'normalize-text' },
  { id: 'one-to-many', name: 'One-to-many relationship', meaning: 'One record can match several others, as when one pallet has multiple inspection records.', section: 'one-to-many-pairs' },
  { id: 'parameter', name: 'Parameter', meaning: 'A name declared in a function header that receives a value from a call.', section: 'arguments-and-results' },
  { id: 'precedence', name: 'Precedence', meaning: 'The priority that determines how an expression groups its operators without added parentheses.', section: 'arithmetic-and-division' },
  { id: 'projection', name: 'Projection', meaning: 'Keeping selected fields from each record, such as taking only the bench names from accepted log entries.', section: 'filter-project-group' },
  { id: 'record', name: 'Record', meaning: 'A group of values that describe one observation, represented here with a dictionary or tuple.', section: 'filter-project-group' },
  { id: 'return-value', name: 'Return value', meaning: 'The result passed back to the caller of a function. A function with no return value, such as one with no return statement or a bare return, gives None to its caller.', section: 'arguments-and-results' },
  { id: 'sentinel', name: 'Sentinel', meaning: 'A special value telling a scan what to do, such as None marking the end of valid input.', section: 'collect-and-stop' },
  { id: 'shallow-copy', name: 'Shallow copy', meaning: 'A separate outer container with the same contained objects. Nested mutable objects can still be shared.', section: 'positions-and-aliases' },
  { id: 'sort-key', name: 'Sort key', meaning: 'A value calculated for an item so the sort can compare it with other items.', section: 'sort-policies' },
  { id: 'stable-sort', name: 'Stable sort', meaning: 'A sort that preserves the original relative order of items whose keys compare equal.', section: 'sort-policies' },
  { id: 'test-case', name: 'Test case', meaning: 'A particular input with an expected behavior, chosen to check one part of a rule or expose a plausible mistake.', section: 'test-for-a-bug' },
  { id: 'trace', name: 'Trace', meaning: 'A written or printed record of which steps ran and what the important values were after each step.', section: 'trace-and-reproduce' },
  { id: 'union', name: 'Union', meaning: 'All keys appearing in either of two groups, with each distinct key included once.', section: 'aggregate-before-combining' }
]

const pythonDocs = 'https://docs.python.org/3.14/'
const official = (id, section, path, title = 'Python Tutorial') => ({
  id, author: 'Python Software Foundation', title, edition: 'Python 3.14', section, url: pythonDocs + path
})
const external = (id, author, title, edition, section, url) => ({ id, author, title, edition, section, url, external: true })

export const sources = [
  external('cs2023-areas', 'ACM, IEEE-CS, and AAAI', 'Computer Science Curricula 2023', 'CS2023',
    'Algorithmic Foundations and Software Development Fundamentals', 'https://csed.acm.org/knowledge-areas/'),
  external('primm', 'Sue Sentance, Jane Waite, and Maria Kallia', 'Teaching computer programming with PRIMM: a sociocultural perspective',
    '2019 article', 'Abstract and PRIMM teaching progression', 'https://primmportal.com/wp-content/uploads/2020/10/teaching-computer-programming-with-primm-a-sociocultural-perspective.pdf'),
  external('runestone-bfs', 'Brad Miller and David Ranum', 'Problem Solving with Algorithms and Data Structures Using Python', 'Third edition',
    '7.9 Implementing Breadth-First Search', 'https://runestone.academy/ns/books/published/pythonds3/Graphs/ImplementingBreadthFirstSearch.html'),
  external('cs50-search', 'David J. Malan and the CS50 team', 'CS50’s Introduction to Computer Science', 'CS50x 2026',
    'Lecture 3, searches and running time', 'https://cs50.harvard.edu/x/notes/3/#linear-search'),
  official('python-numbers', 'Numbers', 'tutorial/introduction.html#numbers'),
  official('python-truth', 'Truth value testing and Boolean operations', 'library/stdtypes.html#truth-value-testing', 'Built-in Types'),
  official('python-sequence-types', 'Common sequence operations', 'library/stdtypes.html#common-sequence-operations', 'Built-in Types'),
  official('python-dict-type', 'Dictionary iteration and insertion order', 'library/stdtypes.html#mapping-types-dict', 'Built-in Types'),
  official('python-int', 'int', 'library/functions.html#int', 'Built-in Functions'),
  official('python-bisect', 'bisect_left and insertion points', 'library/bisect.html#bisect.bisect_left', 'bisect'),
  official('python-if', 'if statements', 'tutorial/controlflow.html#if-statements'),
  official('python-for', 'for statements', 'tutorial/controlflow.html#for-statements'),
  official('python-range', 'The range function', 'tutorial/controlflow.html#the-range-function'),
  official('python-functions', 'Defining functions', 'tutorial/controlflow.html#defining-functions'),
  official('python-lists', 'More on lists', 'tutorial/datastructures.html#more-on-lists'),
  official('python-dict', 'Dictionaries', 'tutorial/datastructures.html#dictionaries'),
  official('python-errors', 'Errors and exceptions', 'tutorial/errors.html'),
  official('python-iterator-types', 'Iterator Types', 'library/stdtypes.html#iterator-types', 'Built-in Types'),
  official('python-reading-files', 'Reading and writing files', 'tutorial/inputoutput.html#reading-and-writing-files'),
  official('python-text-io', 'Text I/O', 'library/io.html#text-i-o', 'io — Core tools for working with streams'),
  official('python-sort', 'Key functions', 'howto/sorting.html#key-functions', 'Sorting Techniques'),
  official('python-strings', 'str.casefold', 'library/stdtypes.html#str.casefold', 'Built-in Types'),
  { id: 'python-division', author: 'Moshe Zadka and Guido van Rossum', title: 'PEP 238 – Changing the Division Operator',
    edition: 'Final standards proposal', section: 'Motivation and floor division', url: 'https://peps.python.org/pep-0238/#motivation' },
  { id: 'python-order', author: 'Python Software Foundation', title: 'What’s New In Python 3.7',
    edition: 'Python 3.7 release notes', section: 'Summary – Release Highlights', url: 'https://docs.python.org/3/whatsnew/3.7.html#summary-release-highlights' },
  external('think-functions', 'Allen B. Downey', 'Think Python', 'Third edition', '4.3 Encapsulation and generalization',
    'https://allendowney.github.io/ThinkPython/chap04.html#encapsulation-and-generalization'),
  external('think-iteration', 'Allen B. Downey', 'Think Python', 'Third edition', '7.3 Updating variables',
    'https://allendowney.github.io/ThinkPython/chap07.html#updating-variables'),
  external('helsinki-references', 'University of Helsinki Agile Education Research group', 'Python Programming MOOC',
    '2026', 'Part 5, References', 'https://programming-26.mooc.fi/part-5/2-references/'),
  external('helsinki-dictionary', 'University of Helsinki Agile Education Research group', 'Python Programming MOOC',
    '2026', 'Part 5, Dictionary', 'https://programming-26.mooc.fi/part-5/3-dictionary/'),
  external('helsinki-credits', 'University of Helsinki Agile Education Research group', 'Python Programming MOOC',
    '2026', 'Credits and course material', 'https://programming-26.mooc.fi/credits/'),
  external('ods-arrays', 'Pat Morin', 'Open Data Structures', 'Pseudocode edition, 0.1G beta',
    'Chapter 2, Array-Based Lists', 'https://opendatastructures.org/ods-python/2_Array_Based_Lists.html'),
  external('ods-hash', 'Pat Morin', 'Open Data Structures', 'Pseudocode edition, 0.1G beta',
    'Chapter 5, Hash Tables', 'https://opendatastructures.org/ods-python/5_Hash_Tables.html'),
  external('openstax-booleans', 'OpenStax', 'Introduction to Python Programming', 'OpenStax online edition',
    '4.1 Boolean values', 'https://openstax.org/books/introduction-python-programming/pages/4-1-boolean-values')
]

export function textbookURL(id, fromBlock, subsection) {
  return '#textbook/' + id + (subsection ? '/' + (fromBlock || '~') + '/' + subsection : fromBlock ? '/' + fromBlock : '')
}
export const sectionForBlock = (chapterId, blockId) => sections.find(section => section.chapter === chapterId && section.blocks.includes(blockId))
export const deepReadingForBlock = blockId => deepening.find(topic => topic.lesson === blockId)

export function bookOutline(course) {
  return course.units.map(unit => ({ ...unit, chapters: unit.members.map(id => ({
    ...chapters.find(chapter => chapter.id === id),
    id, title: course.findChapter(id).title, sections: sections.filter(section => section.chapter === id)
  })) }))
}

export const sectionHeadings = section => [
  { id: 'worked-example', title: 'Worked example' },
  ...(section.topics ?? []).map(({ id, title, aliases }) => ({ id, title, aliases })),
  { id: 'key-takeaways', title: 'Key takeaways' }
]

export const bookExamples = section => [
  { id: 'worked-example', ...section.example },
  ...(section.topics ?? []).flatMap(topic => topic.comparison ? [{ id: topic.id, ...topic.comparison }] : [])
]

const normalized = value => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replaceAll('//', ' floor division ').replaceAll('%', ' remainder ').replace(/[^a-z0-9]+/g, ' ').trim()

export function searchBook(query, course) {
  const words = normalized(query).split(' ').filter(Boolean)
  return bookOutline(course).flatMap(unit => unit.chapters.flatMap(chapter => chapter.sections.flatMap(section => {
    const glossary = terms.filter(term => section.terms.includes(term.id))
    const searchTerms = glossary.flatMap(term => [term.name, ...(term.aliases ?? [])])
    const headings = section.topics.map(heading => ({
      id: heading.id, title: heading.title, searchable: normalized([heading.title, ...(heading.aliases ?? []),
        ...glossary.filter(term => term.section === section.id && term.subsection === heading.id)
          .flatMap(term => [term.name, ...(term.aliases ?? [])])].join(' '))
    }))
    const text = normalized([section.title, chapter.title, ...searchTerms,
      ...headings.map(heading => heading.searchable), section.depth?.title].join(' '))
    if (!words.every(word => text.includes(word))) return []
    const topic = words.length ? headings.find(heading => words.every(word => heading.searchable.includes(word))) : undefined
    return [{ section, chapter, unit, topic }]
  })))
}

export const searchSections = (query, course) => searchBook(query, course).map(result => result.section)
