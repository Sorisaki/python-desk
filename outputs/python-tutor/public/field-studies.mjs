import { cppProgram } from './cpp-bank.mjs'
import { tracks } from './tracks.mjs'
import { contentKey } from './course.mjs'
import { courseArt } from './course-art.mjs'

export const studies = [
  { id: 'pulls', title: 'Balance the pulls', cover: 'physics-forces-unit', subjects: 'Physics · Linear Algebra · Python',
    question: 'Can two pulls cancel even when each rope is taut?', range: [-5, 1], start: -1, options: [-2, 2],
    slider: 'Horizontal pull of rope B (N)', choice: 'Vertical pull of rope B', choices: ['Down · −2 N', 'Up · +2 N'],
    prompt: 'A puck rests on a frictionless table. Look straight down. Rope A pulls 3 N right and 2 N up the page. Adjust rope B. Predict which setting lets the puck stay at rest.',
    lessons: [
      ['Physics', '/physics', 'physics-forces', 'physics-components', 'Resolve forces on one object'],
      ['Linear Algebra', '/math', 'math-linear', 'math-vector-arithmetic', 'Add matching vector components'],
      ['Python', '/', 'lists', 'lists-index', 'Read the two positions in a pair']
    ] },
  { id: 'gates', title: 'Read a timing gate', cover: 'physics-motion-unit', subjects: 'Physics · Numerical Calculus · Python · C++',
    question: 'How can a cart finish at a positive position with a negative velocity?', range: [-4, 6], start: 1, options: [2, 4],
    slider: 'Finish position (m)', choice: 'Time between readings', choices: ['2 seconds', '4 seconds'],
    prompt: 'A cart starts at +2 m. Right is positive. Move the finish marker, then compare the two position readings. Predict the sign of the average velocity before opening the calculation.',
    lessons: [
      ['Physics', '/physics', 'physics-motion', 'physics-graphs', 'Read slope on a position graph'],
      ['Numerical Calculus', '/math', 'math-calculus', 'math-average-rate', 'Find change per second'],
      ['Python', '/', 'expressions', 'expressions-order', 'Group the subtraction before dividing'],
      ['C++', '/cpp', 'cpp-values', 'cpp-values-divide', 'Keep the fractional part of a velocity']
    ] }
]
export const lessonAddress = ([, path, chapter, block]) => path + '#learn/' + chapter + '@1/' + block
function unpack(value) {
  try { return decodeURIComponent(value ?? '') } catch { return '' }
}
export function originUnit(study, address) {
  for (const [,path,chapter] of study.lessons) {
    const { course } = tracks[path.slice(1) || 'python']
    const unit = course.unitFor(course.findChapter(chapter))
    if (address === path + '#learn/' + contentKey(unit)) return unit
  }
}
export function lessonOrigin(study, packed) {
  const address = unpack(packed)
  if (originUnit(study, address)) return address
  // Accept a known lesson only. Preserve any existing cross-course return token.
  return study.lessons.some(lesson => address === lessonAddress(lesson) ||
    (address.startsWith(lessonAddress(lesson) + '/') && !/[\s<>"\\]/.test(address))) ? address : ''
}
export function studyReturn(token, block) {
  if (!token?.startsWith('field~')) return ''
  const address = unpack(token.slice(6))
  const match = /^(\/|\/cpp|\/math|\/physics)#field-study\/([\w-]+)(?:\/([^/]+))?$/.exec(address)
  const study = studies.find(s => s.id === match?.[2] && s.lessons.some(lesson => lesson[3] === block))
  if (!study || (match[3] && !lessonOrigin(study, match[3]))) return ''
  return address
}
export const fieldStudyURL = (id, origin = '', path = '') =>
  path + '#field-study/' + id + (origin ? '/' + encodeURIComponent(origin) : '')

export function studyShelf(items, origin = '', path = '') {
  if (!items.length) return ''
  return '<section class="field-shelf" aria-label="Visual field studies"><h2>Visual field studies</h2><div>' +
    items.map(s => '<a href="' + fieldStudyURL(s.id, origin, path) + '">' +
      courseArt(s.cover) + '<span><strong>' + s.title + '</strong><small>' + s.subjects + '</small></span><b aria-hidden="true">→</b></a>').join('') + '</div></section>'
}
export function fieldModel(id, x, option) {
  if (id === 'pulls') {
    const hx = 3 + x, vy = 2 + option
    const direction = (n, positive, negative) => n === 0 ? '' : Math.abs(n) + ' N ' + (n > 0 ? positive : negative)
    const directions = [direction(hx,'right','left'),direction(vy,'up','down')].filter(Boolean)
    return { hx, vy, formula: '(3, 2) + (' + x + ', ' + option + ') = (' + hx + ', ' + vy + ') N',
      result: directions.length ? 'Net pull: ' + directions.join(' and ') + '.' : 'Balanced. The net pull is zero in both directions.',
      why: 'Forces add one axis at a time. A zero horizontal total still leaves a vertical acceleration if both ropes pull up the page.',
      python: 'a = [3, 2]\nb = [' + x + ', ' + option + ']\nnet = [a[0] + b[0], a[1] + b[1]]\nprint(net)' }
  }
  const distance = x - 2, velocity = distance / option
  return { distance, velocity, formula: '(' + x + ' − 2) m ÷ ' + option + ' s = ' + velocity + ' m/s',
    result: 'From +2 m to ' + x + ' m in ' + option + ' s. Average velocity: ' + velocity + ' m/s.',
    why: 'The two measurements determine average velocity. The dashed secant connects the readings. The cart’s speed between them is unknown.',
    python: 'start_m = 2\nfinish_m = ' + x + '\nseconds = ' + option + '\nprint((finish_m - start_m) / seconds)',
    cpp: cppProgram('int change_m = ' + x + ' - 2;\nint seconds = ' + option + ';\nstd::cout << change_m / seconds << "\\n";\nstd::cout << static_cast<double>(change_m) / seconds;'),
    comparison: 'The first line uses integer division (' + Math.trunc(velocity) + '). Converting before division gives ' + velocity + ' m/s.' }
}

