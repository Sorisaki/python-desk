// The names students see for the works a lesson note cites. Notes cite library catalog ids (library/catalog.mjs),
// which are for authors. The app ships without the library, so the names it shows are kept here.
export const sourceNames = {
  'active-calculus-single': 'Boelkins, Austin and Schlicker, Active Calculus',
  'beej-c': 'Hall, Beej’s Guide to C Programming',
  'book-of-proof': 'Hammack, Book of Proof',
  'boyd-vandenberghe-vmls': 'Boyd and Vandenberghe, Introduction to Applied Linear Algebra',
  'carpentries-python-gapminder': 'The Carpentries, Programming with Python',
  'cpp-core-guidelines': 'C++ Core Guidelines',
  'crafting-interpreters': 'Nystrom, Crafting Interpreters',
  'crisman-ntic': 'Crisman, Number Theory: In Context and Interactive',
  cs50p: 'Malan, CS50’s Introduction to Programming with Python',
  'driscoll-braun-fnc': 'Driscoll and Braun, Fundamentals of Numerical Computation',
  'erickson-algorithms': 'Erickson, Algorithms',
  'fcla-beezer': 'Beezer, A First Course in Linear Algebra',
  'fncbook-py': 'Driscoll and Braun, Fundamentals of Numerical Computation (Python code)',
  'hoffstein-pipher-silverman-1e': 'Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography',
  'htdp-part-one': 'Felleisen and others, How to Design Programs',
  'interactive-linear-algebra': 'Margalit and Rabinoff, Interactive Linear Algebra',
  'levin-discrete-math': 'Levin, Discrete Mathematics: An Open Introduction',
  'mit-18.03sc': 'MIT 18.03SC Differential Equations',
  'mit-18.781': 'Kumar, MIT 18.781 Theory of Numbers',
  'mit-6.004': 'Terman, MIT 6.004 Computation Structures',
  'mit-6.042j': 'Lehman, Leighton and Meyer, Mathematics for Computer Science',
  'mit-6.100l': 'Bell, Grimson and Guttag, MIT 6.100L Introduction to CS and Programming Using Python',
  'mit-8.01sc': 'Dourmashkin, MIT 8.01SC Classical Mechanics',
  'mit-8.02': 'MIT 8.02 Electricity and Magnetism',
  'mit-8.02t': 'Belcher, Dourmashkin and Liao, MIT 8.02T Electricity and Magnetism',
  'mit-8.03sc': 'Lee and Lewin, MIT 8.03SC Vibrations and Waves',
  'modern-c': 'Gustedt, Modern C',
  'open-data-structures': 'Morin, Open Data Structures',
  opendsa: 'OpenDSA',
  'openintro-ims': 'Çetinkaya-Rundel and Hardin, Introduction to Modern Statistics',
  'openstax-calculus': 'Strang and Herman, OpenStax Calculus',
  'openstax-college-physics-2e': 'Urone and Hinrichs, OpenStax College Physics 2e',
  'openstax-python': 'OpenStax Introduction to Python Programming',
  'openstax-statistics-2e': 'Illowsky and Dean, OpenStax Introductory Statistics 2e',
  'openstax-university-physics': 'Ling, Sanny and Moebs, OpenStax University Physics',
  'openstax-university-physics-1': 'Ling, Sanny and Moebs, OpenStax University Physics, Volume 1',
  'python-3.14-docs': 'Python 3.14 documentation',
  pythonds3: 'Miller, Ranum and Yasinovskyy, Problem Solving with Algorithms and Data Structures Using Python',
  'scientific-python-lectures': 'Scientific Python Lectures',
  'shoup-ntb-2e': 'Shoup, A Computational Introduction to Number Theory and Algebra',
  'sicp-2e': 'Abelson and Sussman, Structure and Interpretation of Computer Programs',
  'stein-ent': 'Stein, Elementary Number Theory: Primes, Congruences, and Secrets',
  'strang-linear-algebra-6e': 'Strang, Introduction to Linear Algebra, 6th edition',
  'strauss-pde': 'Strauss, Partial Differential Equations',
  'taylor-classical-mechanics': 'Taylor, Classical Mechanics',
  'think-python-3e': 'Downey, Think Python',
  'think-stats-3e': 'Downey, Think Stats'
}

// Research on teaching. It shaped how a lesson is taught and is not something for its student to read next.
export const teachingResearch = new Set([
  'ainsworth-2006-deft', 'berry-kolling-2013-notional-machine', 'bijlsma-2021-student-testing', 'carlson-2002-covariation',
  'crouch-2004-demonstrations', 'fincher-2020-notional-machines', 'gick-holyoak-1983-analogical-transfer',
  'hake-1998-interactive-engagement', 'hestenes-1992-fci', 'inquisitive-editor-2021', 'izu-schulte-2019-comprehension',
  'lister-2004-reading-tracing', 'margulieux-2020-subgoals', 'tall-vinner-1981-concept-image', 'wittmann-1999-mechanical-waves',
  'xie-2019-theory-of-instruction', 'zazkis-campbell-1996-divisibility', 'zazkis-liljedahl-2004-primes'
])

// An author's reminder that a work has not been opened yet. The lesson does not rest on it, so it is not a source.
const unread = /wishlist|not yet inspected|not in the local library|to check/i

// One cited work as a student should read it, or '' when it is only for authors.
export function sourceLabel(source) {
  if (unread.test(source)) return ''
  const cited = source.match(/^`([^`]+)`(.*)$/s)
  if (!cited) return source
  const [, id, place] = cited
  return teachingResearch.has(id) ? '' : (sourceNames[id] ?? id) + place
}
