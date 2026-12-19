import test from 'node:test'
import assert from 'node:assert/strict'
import { roadmapCourses } from '../public/roadmap-graph.mjs'
import { readCourseView } from '../public/roadmap.mjs'
import { courseStars } from '../public/roadmap-stars.mjs'
import { SKY, treeLayout, placeLabels, labelBox, courseSkyPage } from '../public/roadmap-course-sky.mjs'

const memory = () => {
  const map = new Map()
  return { map, getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, String(value)), removeItem: key => map.delete(key) }
}
const escape = text => String(text).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const courses = roadmapCourses()

for (const descriptor of courses) {
  test(descriptor.id + ': every lesson is one star inside the sky, apart from the others', () => {
    const view = readCourseView(descriptor, memory())
    const stars = courseStars(view.evidence)
    const layout = treeLayout(stars)
    assert.equal(layout.stars.length, view.evidence.reduce((sum, row) => sum + row.total, 0))
    assert.equal(new Set(layout.stars.map(star => star.id)).size, layout.stars.length)
    for (const star of layout.stars) {
      assert.ok(star.x > 8 && star.x < SKY.width - 8 && star.y > 8 && star.y < SKY.ground, star.id + ' at ' + star.x + ',' + star.y)
    }
    for (let i = 0; i < layout.stars.length; i++) for (let j = i + 1; j < layout.stars.length; j++) {
      const a = layout.stars[i], b = layout.stars[j]
      assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 9, a.id + ' and ' + b.id + ' overlap')
    }
    const placed = placeLabels(layout.labels)
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
      const [a, b] = [labelBox(placed[i]), labelBox(placed[j])]
      assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], placed[i].text + ' overlaps ' + placed[j].text)
    }
    for (const label of placed) {
      const [left, top, right] = labelBox(label)
      assert.ok(left >= 0 && right <= SKY.width + 1 && top >= 0, label.text + ' leaves the frame')
    }
  })
}

test('the picture is fixed by the curriculum, not by progress', () => {
  const descriptor = courses.find(course => course.id === 'python')
  const view = readCourseView(descriptor, memory())
  const fresh = treeLayout(courseStars(view.evidence)).stars.map(star => [star.id, star.x, star.y])
  const lit = view.evidence.map(row => ({ ...row, chapters: row.chapters.map(chapter => ({ ...chapter, blocks: chapter.blocks.map(block => ({ ...block, tried: true, correct: true })) })) }))
  assert.deepEqual(treeLayout(courseStars(lit)).stars.map(star => [star.id, star.x, star.y]), fresh)
})

test('the page offers one link per star in the picture and in the list, and reading it writes nothing', () => {
  const storage = memory()
  const descriptor = courses.find(course => course.id === 'python')
  const view = readCourseView(descriptor, storage)
  const stars = courseStars(view.evidence)
  const before = [...storage.map]
  const html = courseSkyPage({ view, stars, courses, practiceHref: () => '', escape })
  assert.deepEqual([...storage.map], before)
  assert.equal((html.match(/class="csky-star"/g) ?? []).length, stars.length)
  for (const star of stars) assert.ok(html.includes('href="#roadmap/sky/python/' + star.id + '"'), star.id)
  assert.match(html, new RegExp("<b>0</b> of " + stars.length + " stars lit"))
  assert.match(html, /href="#roadmap\/map\/python">Whole sky/)
})

test('rendered SVG and page emit zero inline style attributes under the CSP', () => {
  const descriptor = courses.find(course => course.id === 'python')
  const view = readCourseView(descriptor, memory())
  const stars = courseStars(view.evidence)
  const html = courseSkyPage({ view, stars, courses, practiceHref: () => '', escape })
  assert.doesNotMatch(html, /\sstyle\s*=/i)
})

test('all 8 courses place unit labels with branch counts clear of stars, moon, and each other', () => {
  for (const descriptor of courses) {
    const view = readCourseView(descriptor, memory())
    const stars = courseStars(view.evidence)
    const layout = treeLayout(stars)
    const obstacles = [...layout.stars.map(star => [star.x - 16, star.y - 16, star.x + 16, star.y + 16]), [36, 28, 114, 108]]
    const placed = placeLabels(layout.labels.map(label => ({ ...label, meta: '0 / 5' })), obstacles)
    for (let i = 0; i < placed.length; i++) for (let j = i + 1; j < placed.length; j++) {
      const [a, b] = [labelBox(placed[i]), labelBox(placed[j])]
      assert.ok(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1], descriptor.id + ': ' + placed[i].text + ' overlaps ' + placed[j].text)
    }
    for (const label of placed) {
      const [left, top, right, bottom] = labelBox(label)
      assert.ok(left >= 0 && right <= SKY.width + 1 && top >= 0 && bottom <= SKY.ground, descriptor.id + ': ' + label.text + ' leaves frame')
    }
  }
})

test('progress awakens aurora, golden sap-veins, layered foliage, and motes while keeping star positions fixed', () => {
  const descriptor = courses.find(course => course.id === 'python')
  const view = readCourseView(descriptor, memory())
  const freshStars = courseStars(view.evidence)
  const freshHtml = courseSkyPage({ view, stars: freshStars, courses, practiceHref: () => '', escape })
  const freshAura = Number(freshHtml.match(/class="csky-aurora" opacity="([^"]+)"/)?.[1])
  assert.equal(freshAura, 0.1)
  assert.doesNotMatch(freshHtml, /class="csky-vein-core"/)
  assert.doesNotMatch(freshHtml, /class="csky-mote"/)

  const midStars = freshStars.map((star, idx) =>
    idx < 8 ? { ...star, level: 'recalled', glow: 1, resting: false } :
    idx < 14 ? { ...star, level: 'practised', glow: .72, resting: true } :
    idx < 22 ? { ...star, level: 'verified', glow: 1, resting: false } :
    idx < 26 ? { ...star, level: 'tried', glow: 1, resting: false } : star
  )
  const midHtml = courseSkyPage({ view, stars: midStars, courses, selectedId: midStars[0].id, practiceHref: () => '#practice/x@1@original', escape })
  const midAura = Number(midHtml.match(/class="csky-aurora" opacity="([^"]+)"/)?.[1])
  assert.ok(midAura > freshAura, `expected ${midAura} > ${freshAura}`)
  assert.match(midHtml, /class="csky-vein-core"/)
  assert.match(midHtml, /class="csky-leaf csky-leaf-back"/)
  assert.match(midHtml, /class="csky-mote"/)
  assert.match(midHtml, /class="csky-blossom"/)
  assert.match(midHtml, /class="csky-stages"/)
  assert.match(midHtml, /class="csky-branch-meter"/)
  assert.match(midHtml, /data-tone="amber"/)

  // Coordinates must never change with progress
  assert.deepEqual(
    treeLayout(midStars).stars.map(s => [s.id, s.x, s.y]),
    treeLayout(freshStars).stars.map(s => [s.id, s.x, s.y])
  )
})

test('inspector renders accurate stage markers and branch meter across all star states including resting', () => {
  const descriptor = courses.find(course => course.id === 'python')
  const view = readCourseView(descriptor, memory())
  const baseStars = courseStars(view.evidence)
  const cases = [
    { level: 'open', resting: false, text: 'Answer the checkpoint' },
    { level: 'tried', resting: false, text: 'Verify the checkpoint' },
    { level: 'verified', resting: false, text: 'independent Practice' },
    { level: 'practised', resting: false, text: 'Recall on a later day' },
    { level: 'recalled', resting: false, text: 'Full star bloom' },
    { level: 'practised', resting: true, text: 'One review refreshes this star' }
  ]
  for (const c of cases) {
    const stars = baseStars.map((s, idx) => idx === 0 ? { ...s, level: c.level, resting: c.resting, glow: c.resting ? .65 : 1, last: Date.now() - 25 * 864e5 } : s)
    const html = courseSkyPage({ view, stars, courses, selectedId: stars[0].id, practiceHref: () => '#practice/demo@1@original', escape })
    assert.ok(html.includes('data-step="' + c.level + '" data-step-state="current"'), c.level)
    if (c.resting) assert.match(html, /class="atlas-status" data-level="practised" data-rest/)
    assert.ok(html.includes(c.text), c.text)
  }
})

test('single-unit course branch meter follows the selected tree segment rather than the whole unit', () => {
  const cCourse = courses.find(course => course.id === 'c')
  const view = readCourseView(cCourse, memory())
  const baseStars = courseStars(view.evidence)
  const ch1 = baseStars.filter(s => s.chapter.id === 'c-values-arrays')
  const ch2 = baseStars.filter(s => s.chapter.id === 'c-pointers-memory')
  assert.equal(ch1.length, 4)
  assert.equal(ch2.length, 4)
  const stars = baseStars.map(s => s.chapter.id === 'c-values-arrays' ? { ...s, level: 'verified', glow: 1 } : s)

  const ch1Html = courseSkyPage({ view, stars, courses, selectedId: ch1[0].id, practiceHref: () => '', escape })
  const ch1Meter = ch1Html.match(/<div class="csky-branch-meter">[\s\S]*?<\/svg><\/div>/)?.[0] ?? ''
  assert.match(ch1Meter, /Values, sizes and arrays/)
  assert.match(ch1Meter, /Branch in full bloom/)
  assert.doesNotMatch(ch1Meter, /4 of 12 lit/)

  const ch2Html = courseSkyPage({ view, stars, courses, selectedId: ch2[0].id, practiceHref: () => '', escape })
  const ch2Meter = ch2Html.match(/<div class="csky-branch-meter">[\s\S]*?<\/svg><\/div>/)?.[0] ?? ''
  assert.match(ch2Meter, /Pointers, addresses and lifetime/)
  assert.match(ch2Meter, /0 of 4 lit/)
})

