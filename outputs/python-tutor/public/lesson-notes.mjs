// Study notes that sit beside each lesson block: a stated key idea, the words to
// know, extra explanation and the mistake learners most often make. They are an
// editorial layer keyed by block ID, so adding or rewording a note never changes
// a block, checkpoint or quiz identity (no saved evidence moves).
//
// Note fields (all optional except `key` once a block has a note):
//   key      one or two sentences: the idea to remember from this block
//   more     extra paragraphs that deepen the explanation after the block prose
//   terms    [[term, definition], ...] new vocabulary introduced by the block
//   pitfall  the usual wrong move, and how to avoid it
//   contrast { bad, fixed, why } side-by-side buggy vs fixed snippets and why
//   sources  [sourceId, ...] repo-safe bibliographic source IDs or citations
// Text may use `code` and **bold**; everything else is escaped.
import { pythonNotes } from './lesson-notes-python.mjs'
import { cppNotes } from './lesson-notes-cpp.mjs'
import { mathNotes } from './lesson-notes-math.mjs'
import { physicsNotes } from './lesson-notes-physics.mjs'
import { cNotes } from './lesson-notes-c.mjs'

export const noteSets = { python: pythonNotes, cpp: cppNotes, c: cNotes, math: mathNotes, physics: physicsNotes }
export const lessonNotes = Object.assign({}, ...Object.values(noteSets))

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character])

// Escapes first, then turns `code` and **bold** into elements, so no markup in
// the note text can reach the page.
// Bold markers inside a code span stay literal, so `**` can be shown as code.
export function inline(text) {
  return String(text ?? '').split('`').map((part, i) => i % 2 ? '<code>' + escapeHTML(part) + '</code>' :
    escapeHTML(part).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')).join('')
}

// Block prose. A paragraph that opens with "Predict before reading on." becomes a
// visible prompt, and the paragraphs after it fold behind "Check your prediction",
// so the worked answer is not on screen while the learner is still predicting.
const predictCue = 'Predict before reading on.'
export function lessonProse(paragraphs = [], illustration) {
  const at = paragraphs.findIndex(text => text.startsWith(predictCue))
  const plain = list => list.map(text => '<p>' + escapeHTML(text) + '</p>').join('')
  if (at < 0 || at === paragraphs.length - 1) return plain(paragraphs)
  const prompt = plain(paragraphs.slice(0, at)) +
    `<p class="study-prediction predict-prompt"><strong>${predictCue}</strong> ${escapeHTML(paragraphs[at].slice(predictCue.length).trim())}</p>`
  const solution = paragraphs.slice(at + 1)
  // Only the trusted subject renderer supplies diagrams. Authored text stays escaped.
  if (illustration) return prompt + illustration(solution)
  return prompt + `<details class="study-disclosure predict-answer"><summary>Check your prediction</summary>${plain(solution)}</details>`
}

// Extra explanation, the key idea, the vocabulary and optional grounding sources, shown after the block prose.
export function noteBody(id) {
  const note = lessonNotes[id]
  if (!note) return ''
  return (note.more ?? []).map(text => '<p>' + inline(text) + '</p>').join('') +
    `<aside class="lesson-note key-idea" aria-label="Key idea"><p class="note-label">Key idea</p><p>${inline(note.key)}</p>` +
    (note.terms?.length ? '<dl class="note-terms">' + note.terms.map(([term, meaning]) =>
      '<div><dt>' + inline(term) + '</dt><dd>' + inline(meaning) + '</dd></div>').join('') + '</dl>' : '') +
    (note.sources?.length ? '<p class="lesson-sources">Sources: ' + note.sources.map(inline).join(' · ') + '</p>' : '') +
    '</aside>'
}

// Shown below the checkpoint. Until the learner has checked or skipped it, the
// mistake stays folded, so it cannot give away an answer they are still forming.
export function notePitfall(id, attempted = true) {
  const note = lessonNotes[id]
  const pitfall = note?.pitfall
  const contrast = note?.contrast
  if (!pitfall && !contrast) return ''
  const contrastHTML = contrast ? `<div class="note-contrast" aria-label="Compare buggy and fixed code">` +
    `<div class="note-contrast-pair">` +
    `<figure class="note-contrast-bad"><figcaption class="note-contrast-label">Avoid</figcaption><pre class="code"><code>${escapeHTML(contrast.bad)}</code></pre></figure>` +
    `<figure class="note-contrast-fixed"><figcaption class="note-contrast-label">Fixed</figcaption><pre class="code"><code>${escapeHTML(contrast.fixed)}</code></pre></figure>` +
    `</div>` +
    (contrast.why ? `<p class="note-contrast-why">${inline(contrast.why)}</p>` : '') +
    `</div>` : ''
  const body = (pitfall ? `<p>${inline(pitfall)}</p>` : '') + contrastHTML
  return attempted ? `<aside class="lesson-note pitfall" aria-label="Common mistake"><p class="note-label">Common mistake</p>${body}</aside>` :
    `<details class="lesson-note pitfall"><summary class="note-label">Common mistake · open after you try the checkpoint</summary>${body}</details>`
}

// On a chapter's last main block: every block's key idea in order, as a recap.
export function chapterSummary(chapter, link) {
  const rows = chapter.blocks.filter(block => lessonNotes[block.id])
  if (rows.length < 2 || rows.length !== chapter.blocks.length) return ''
  return `<section class="lesson-note chapter-summary" aria-labelledby="chapter-summary-title">
    <h3 id="chapter-summary-title" class="note-label">Chapter summary</h3><ol>${rows.map(block =>
      `<li><a href="${escapeHTML(link(block))}">${escapeHTML(block.objective)}</a><p>${inline(lessonNotes[block.id].key)}</p></li>`).join('')}</ol></section>`
}
