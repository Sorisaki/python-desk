import { artImage } from './course-art.mjs'

// Decorative line drawings. Every destination has a visible text label.
const marks = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7 3v4m10-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15"/><path d="M5 8q2-.2 4 .7M5 12q2-.2 4 .7M15 9q2-1 4-1m-4 5q2-1 4-1"/>',
  code: '<rect x="2" y="3" width="20" height="18" rx="2.5"/><path d="M2 8h20M5.5 5.5h.1m3 0h.1M9 12l-3 2.5L9 17m6-5 3 2.5-3 2.5m-2-6-2 7"/>',
  review: '<path d="M3 4v5h5M3 9a9.25 9.25 0 1 1 .2 6M12 6v6l4 2.5"/>',
  chart: '<path d="M2 21h20M4 18v-6h3v6m3.5 0V8h3v10m3.5 0V3h3v15"/>',
  exam: '<path d="M8 5H5v16h14V5h-3M9 3h6v4H9zM8.5 13l2.5 2.5 5-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
  maths: '<path d="M3 7h7M6.5 3.5v7M14 7h7M4 15l5 5m0-5-5 5m10-4h7m-7 4h7"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
}

const icon = name => `<svg class="desk-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor"
  stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</svg>`

const shortcut = (href, mark, name, detail) => `<a class="shortcut" href="${href}">
  <span class="shortcut-icon">${icon(mark)}</span>${icon('arrow')}
  <strong>${name}</strong><span>${detail}</span>
</a>`

const count = (n, label) => n + ' ' + label + (n === 1 ? '' : 's')
const compactDate = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const calendar = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export function dashboard({
  current, subject, now, escape, artId, title, description, url, label, returnLinks, startingCheck, due,
  position, activity, spacedDue, upcoming, dateTime, units, chapters
}) {
  const python = subject === 'python'
  const maths = subject === 'math'
  const schedule = upcoming ? `<p class="dashboard-schedule">Next practice review · ${escape(upcoming.skill.title)} ·
    <time datetime="${new Date(upcoming.review.due).toISOString()}">${escape(dateTime.format(upcoming.review.due))}</time></p>` : ''
  const saved = returnLinks.length ? `<section class="saved-work" aria-labelledby="return-title">
    <h2 id="return-title">Pick up where you left off</h2><div>${returnLinks.join('')}</div>
  </section>` : ''
  return `<header class="page-head dashboard-head">
    <h1 tabindex="-1">Dashboard</h1>
    <span>${icon('calendar')}<span class="long-date">${escape(calendar.format(now))}</span><span class="short-date">${escape(compactDate.format(now))}</span></span>
  </header>
  <section class="next-activity" aria-labelledby="next-activity">
    ${artImage(artId, 'activity-art')}
    <div class="activity-copy">
      <p class="activity-meta"><span>${escape(current.title)} · ${position ? escape(position) : 'Next ' + escape(activity)}</span></p>
      <h2 id="next-activity">${escape(title)}</h2>
      <p>${escape(description)}${due ? ' ' + count(due, 'practice check') + ' due.' : ''}</p>
      <a class="button primary" href="${escape(url)}">${escape(label)}${icon('arrow')}</a>
    </div>
  </section>
  ${saved}
  <section class="quick-access" aria-labelledby="quick-title">
    <h2 id="quick-title">Quick access</h2>
    <div class="shortcuts">
      ${shortcut('#learn', 'book', python ? 'Course book' : 'Learn', count(units, 'unit') + ' · ' + count(chapters, 'chapter'))}
      ${shortcut('#practice', 'code', 'Practice', maths ? 'Explore guided labs' : subject === 'physics' ? 'Solve physics problems' : 'Coding exercises')}
      ${shortcut('#review', 'review', 'Review', spacedDue ? count(spacedDue, 'lesson') + ' due for review' : 'No lessons due')}
      ${shortcut('#progress', 'chart', 'Progress', current.tried + '/' + current.total + ' checkpoints tried')}
    </div>
    ${schedule}
  </section>
  <div class="desk-tools">
    ${python ? `<a href="#textbook">${icon('search')}Search the book</a>` : ''}
    ${maths || python ? `<a href="#applications">${icon('maths')}Math applications</a>` : ''}
    <a href="#exam">${icon('exam')}Exam mode</a>
    ${startingCheck ? `<details class="starting-check"><summary>${icon('check')}<span><span class="optional">Optional </span>starting check</span></summary>
      <div><p>Try a short, unscored prediction.</p>
      <div class="actions spaced"><button data-action="starting">Try starting check</button><button class="quiet" data-action="skip-starting">Skip</button></div></div>
    </details>` : ''}
  </div>`
}
