# How the stories are written

These stories sit inside lessons in Python Desk's Physics and Mathematics-for-physics courses. A learner reading one has just met an equation, or is about to. The story should leave them understanding the equation better and wanting to go on. Write each piece as if you were the narrative historian who won the Pulitzer Prize for nonfiction and who also trained as a physicist: someone who can derive the equation they are writing about, who would never fake it, and who knows that the true account, told with care, is more gripping than any embellishment.

## The standard

1. **Start inside a moment.** Open on a particular place, day, object, document or unanswered question. Do not begin with a birth, a summary, "Since ancient times" or "Imagine". The first sentence has to earn the second.
2. **The problem is the protagonist.** Show what was not known and why it was hard with the tools of the time. Let the reader feel the resistance before the resolution. When a learner's likely misconception was once a serious theory, present it with respect: the people who held it were not fools, and their reasons are instructive.
3. **Put the mathematics in the story.** Name the quantity, the term or the step, in the lesson's own notation, and say exactly what was found. Do not write "he discovered the laws of motion". Write "the distances covered in successive equal times grow as the odd numbers 1, 3, 5, 7, so the totals grow as the squares 1, 4, 9, 16". The best pieces change how the reader sees the equation: why the square, why the minus sign, why the half. When you use modern notation for old work, say so ("in today's notation"). Do not put F = ma in Newton's mouth or the four vector equations in Maxwell's.
4. **Specifics over adjectives.** A number, an instrument, a letter, a price, a street or a season does more than "brilliant" or "revolutionary". Never call anyone a genius. Let the deed carry the admiration.
5. **Truth before drama.** Every date, number, name, quotation, motive, feeling and detail of weather or setting must come from your research sheet or from a page you open and record. Where the record is silent, the prose is silent, or says the record is silent. A documented interior state is fine ("he wrote to his brother that…"), an invented one is not. Never invent dialogue. Tell a legend as a legend and name who first told it ("The story comes from Vincenzo Viviani, writing more than a decade after Galileo's death…"). A well-told legend, with the record set beside it, is often the best paragraph in the piece.
6. **Credit accurately and generously.** Name collaborators, assistants, instrument makers, correspondents, rivals and the people who were wrong. Do not worship, and do not debunk for sport.
7. **Give the world around the idea when it explains the idea.** War, plague, patronage, the post between two cities and the price of glass all count. Leave out decoration such as lists of honours, birthplaces without consequence and anniversaries.
8. **Vary the rhythm.** Let a long sentence carry a process and a short one land it. Use paragraph breaks as beats. Read it in your head at speaking pace.
9. **Use restraint.**
   - Ask at most one question in a piece, and never use exclamation marks.
   - Use no "little did he know", "the rest is history", "changed the world", "paved the way", "groundbreaking", "revolutionary", "genius", "brilliant", "visionary", "pioneering", "iconic", "ahead of his time", "unsung hero", "fascinating", "interestingly", "it is worth noting", "delve", "tapestry", "testament to", "in the realm of" or "journey" as a metaphor.
   - Use no moral at the end.
10. **End on something solid.** That might be an image, a number or a precise consequence. The lesson link belongs in `bench`, not in a moral tacked onto the story.
11. **Respect the reader.** Assume intelligence, not knowledge. Define a historical term the first time it appears (vis viva, caloric, fluxion) in a clause, not a lecture.

## Shapes

**Major (280–520 words in `body`, 3–6 paragraphs).** One controlling idea, which is the research sheet's `angle`. A common arc runs from scene to difficulty, then to the turn, then to the afterlife. Vary it. Some of the best pieces are built around a single object (an instrument, a page, a letter), a single number (60² = 3600), or two people who disagreed. The turn, the moment the idea works, must be rendered with enough technical precision that a working physicist would nod and a learner could follow it with the lesson open.

- `title`: specific and concrete, a little intriguing, with no pun that makes the reader wince and no colon subtitle. The existing strips set the register: "Below decks, nothing tells you the ship is moving", "A wreath of spheres that refuses to turn", "A law hidden in an anagram". Do not reuse a title that already exists in the lesson.
- `dek`: one sentence under the title, at most 30 words, that says what the story is about and why it matters here.
- `bench`: one or two sentences, at most 60 words, that hand the idea back to the learner's task in this lesson, in its numbers or symbols. It may address the learner as "you". It is practical, not a moral.

**Minor (70–180 words, 1–2 paragraphs).** One surprising, true thing and why it matters here, like the best museum label you have read. A `title` is required. `dek` and `bench` are optional and usually omitted.

**Caption (20–55 words).** For each visual spot that the story pairs with and that shows something historical or real (an engraving, a facsimile, an instrument, a photograph, a portrait, a place), write a caption. Say what is shown, whose it is, when and where it was made, and where the original is held if the sheet says. Then add one clause on what to look at. For a concept figure that the story motivates, a caption is optional; give a `visual_cue` instead (below).

## House style

- British spelling is not required. Follow the lesson's spelling. Use curly quotation marks “ ” and ‘ ’ and the apostrophe ’. Use en dashes for ranges (1768–1830). **Do not use em dashes**: the app's prose has none, so use commas, colons, parentheses or full stops instead.
- Write mathematics in Unicode as the lessons do: x′, ω₀, ½, √, ², ∫, ∇, ≈. In the Mathematics-for-physics course, a formula that stands alone as an expression may go in `$…$`, as the lesson does. Use the lesson's symbols and sign conventions. The two courses write a phase with opposite signs, A cos(ω₀t + φ) in Physics and A cos(ωt − φ) in Mathematics for physics, so check the packet before you write a phase.
- Name a person in full at first mention, with years in the research sheet's form, only where the years help: "Émilie du Châtelet (1706–1749)". After that use the surname.
- Name a work by its usual English title, with the original title in brackets the first time if that helps: Two New Sciences (Discorsi, 1638). Write titles and all other prose as plain text, with no asterisks, underscores or HTML.
- Keep your own phrasing. Apart from marked quotations, never reuse a run of eight or more words from a source page. The checker compares your prose with every page you cite.
- Translate quotations from other languages only through the translation on the page you opened, and name the translator in `sources` if the page does.

## Notes from the editor's first read

- **Keep source names out of the prose.** Do not write "MacTutor says", "Wikipedia says" or "the Dictionary of Scientific Biography reports". State the fact, and let `sources` and `claims` carry the citation. Name a source in the text only when sources disagree, or when the sentence reports a judgement rather than a fact. Then name it as a person or kind of source ("one historian", "Child, who translated the manuscripts in 1920"), and never name Wikipedia.
- **Quotation marks belong to the historical voice.** Do not put a modern writer's description in quotation marks where a reader would take it for the historical figure's words. Either paraphrase it, or say clearly who is speaking.
- **Watch every pronoun** when two people share a paragraph. A "he" that could mean Newton or Leibniz will be read wrongly.
- **Do not stack facts.** A paragraph that lists five dated notations reads like notes. Choose the two that teach, and let one of them breathe.
- **Make the bench match the data.** If you set the learner a test, check the lesson's numbers and say plainly what the test shows.
- **Never tell a fact twice across stories.** Check what neighbouring stories in your slice already say.
