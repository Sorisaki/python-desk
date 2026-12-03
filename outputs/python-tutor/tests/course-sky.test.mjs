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
