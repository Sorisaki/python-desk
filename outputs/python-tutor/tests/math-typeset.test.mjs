// Prose equations: plain Unicode typed by an author becomes MathML with real fractions, scripts and matrices,
// and every $…$ span in the Physics stages is closed and renders.
import assert from 'node:assert/strict'
import test from 'node:test'
import { equationLine, inlineMath, proseWithMath, studyText } from '../public/math-typeset.mjs'
import { physicsStages } from '../public/physics-stages.mjs'
import { physicsBook } from '../public/physics-course.mjs'

test('fractions take the runs touching the slash, and a bracketed side loses its brackets', () => {
  assert.match(inlineMath('∂y/∂t'), /<mfrac><mrow><mo[^>]*>∂<\/mo><mi>y<\/mi><\/mrow><mrow><mo[^>]*>∂<\/mo><mi>t<\/mi><\/mrow><\/mfrac>/)
  assert.match(inlineMath('nv/(2L)'), /<mfrac><mrow><mi>n<\/mi><mi>v<\/mi><\/mrow><mrow><mn>2<\/mn><mi>L<\/mi><\/mrow><\/mfrac>/)
  assert.match(inlineMath('1/v ∂y/∂t'), /<mfrac><mn>1<\/mn><mi>v<\/mi><\/mfrac>/, 'a space ends a run')
  assert.match(inlineMath('sin(nπx/L)'), /<mo lspace="0.1em" rspace="0.1em">\/<\/mo>/, 'inside a function argument the slash stays inline')
})

test('scripts, radicals, matrices and words', () => {
  assert.match(inlineMath('v²'), /<msup><mi>v<\/mi><mrow><mn>2<\/mn><\/mrow><\/msup>/)
  assert.match(inlineMath('ω₀'), /<msub><mi>ω<\/mi><mrow><mn>0<\/mn><\/mrow><\/msub>/)
  assert.match(inlineMath('e^(iωt)'), /<msup><mi>e<\/mi><mrow><mrow><mi>i<\/mi><mi>ω<\/mi><mi>t<\/mi><\/mrow><\/mrow><\/msup>/)
  assert.match(inlineMath('∫₀ᴸ'), /<msubsup><mo largeop="false">∫<\/mo><mrow><mn>0<\/mn><\/mrow><mrow><mi>L<\/mi><\/mrow><\/msubsup>/)
  assert.match(inlineMath('√(k/m)'), /<msqrt><mfrac>/)
  assert.match(inlineMath('A = [[0, 1], [−k/m, 0]]'), /<mrow class="stage-mat"><mtable><mtr><mtd><mn>0<\/mn><\/mtd><mtd><mn>1<\/mn><\/mtd><\/mtr><mtr>/)
  assert.match(inlineMath('W_net'), /<msub><mi>W<\/mi><mrow><mi mathvariant="normal">net<\/mi><\/mrow><\/msub>/, 'word subscripts are upright')
  assert.match(inlineMath('μ_sN'), /<msub><mi>μ<\/mi><mrow><mi>s<\/mi><\/mrow><\/msub><mi>N<\/mi>/, 'a lower-case subscript stops at a capital')
  assert.match(inlineMath('δ_mn'), /<mrow><mi>m<\/mi><mi>n<\/mi><\/mrow>/, 'index pairs stay italic letters')
  assert.match(inlineMath('√m₁ v₁'), /<msqrt><mrow><msub><mi>m<\/mi><mn>1<\/mn><\/msub><\/mrow><\/msqrt>|<msqrt><msub><mi>m<\/mi>(<mrow>)?<mn>1<\/mn>/, 'an indexed mass sits inside its radical')
  assert.match(inlineMath('Fd cos θ'), /<mi mathvariant="normal">cos<\/mi>/)
  assert.match(inlineMath('W = Fd for a constant F'), /<mtext>\sa\s<\/mtext>/, 'the article “a” is a word')
  assert.match(equationLine('W = Fd cos θ for a constant force'), /<\/math><span class="prose-equation-note"> for a constant force<\/span><\/p>$/, 'a prose tail is text beside the maths')
  assert.match(equationLine('With no energy loss: ½kx² + ½mv² stays constant'), /^<p class="prose-equation"><span class="prose-equation-label">With no energy loss:<\/span> <math/, 'a prose label is text')
  assert.match(equationLine('T = elapsed time ÷ number of full cycles'), /<mtext>\snumber\s<\/mtext>/, 'a word after an operator stays in the maths')
  assert.match(equationLine('Apply each equation once per component if a is constant.'), /^<p>Apply/, 'a sentence with no maths stays a sentence')
  assert.match(proseWithMath('If $x < 2$ & y', s => s.replace('&', '&amp;')), /^If <math class="prose-math" aria-label="x &lt; 2">.*&lt;.*<\/math> &amp; y$/)
  assert.match(inlineMath('  a = "x" & y  '), /aria-label="a = &quot;x&quot; &amp; y"/)
})

test('every $…$ span in the Physics stages is closed and renders, and every lesson equation line renders', () => {
  for (const def of Object.values(physicsStages)) {
    const texts = [...def.steps.map(step => step.text), def.predict?.prompt, def.explain?.prompt, def.explain?.expert, ...(def.explain?.ideas ?? []).map(idea => idea.text)].filter(Boolean)
    for (const text of texts) {
      assert.equal((text.match(/\$/g) ?? []).length % 2, 0, `${def.id}: unbalanced $ in “${text.slice(0, 60)}”`)
      const html = proseWithMath(text)
      assert.doesNotMatch(html, /\$|undefined|NaN/, `${def.id}: ${text.slice(0, 60)}`)
    }
  }
  for (const chapter of physicsBook.chapters) for (const part of chapter.parts) for (const line of part.math ?? []) assert.doesNotMatch(equationLine(line), /undefined|NaN|<mrow\/><mrow\/>/, line)
})

test('a unit after a number or "in" stays upright text, and a quotient of variables is still a fraction', () => {
  for (const text of ['It falls at 4 cm/s.', 'Find the impulse in N·s.', 'a density of 2 kg/m³', '18 kg·m²/s', 'a rate of 6 s⁻¹'])
    assert.doesNotMatch(studyText(text), /<math/, text)
  assert.match(studyText('The gap is V/R at first.'), /<mfrac>/)
  assert.match(studyText('The error grows like N².'), /<msup>/)
  assert.match(studyText('The speed is Δx/Δt.'), /<mfrac>/)
})
