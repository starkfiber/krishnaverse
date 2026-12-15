import assert from 'node:assert/strict'
import { test } from 'node:test'
import { lenses } from '../lenses.mjs'

const length = (s, lang) => [...new Intl.Segmenter(lang, { granularity: 'grapheme' }).segment(s)].length

test('every image leads to a distinct, compact practice in both languages', () => {
  assert.equal(lenses.length, 10)
  const seen = new Set()
  for (const { id, line, practice, insight, reflection } of lenses) {
    assert.equal(practice.length, 2, id)
    for (const [i, lang] of ['en', 'ta'].entries()) {
      const s = practice[i]
      assert.equal(s, s.trim(), id)
      assert.match(s, /^[^.!?<>]+\.$/u, id)
      assert.ok(length(s, lang) <= (i ? 38 : 60), id)
      assert.ok(!seen.has(s), id)
      seen.add(s)
      for (const body of [line, insight, reflection]) assert.notEqual(s, body[i], id)
      for (const body of [practice, insight, reflection]) {
        assert.match(body[i], i ? /\p{Script=Tamil}/u : /[a-z]/i, id)
        assert.doesNotMatch(body[i], i ? /[A-Za-z]/ : /\p{Script=Tamil}/u, id)
      }
      assert.match(reflection[i], /^[^?]+\?$/u, id)
    }
  }
})

test('the mango reading connects 2.47 to both continued care and restraint', () => {
  const action = lenses.find(l => l.id === 'action')
  assert.equal(action.ref, '2.47')
  assert.match(action.line[0], /mango sapling/)
  assert.match(action.line[1], /மாங்கன்ற/)
  assert.match(action.practice[0], /soil/)
  assert.match(action.practice[1], /மண்ண/)
  assert.match(action.insight[0], /dry.*damp.*Krishna/)
  assert.match(action.insight[1], /காய்ந்த.*ஈரம்.*கண்ணன/)
})
