import assert from 'node:assert/strict'
import { test } from 'node:test'
import { beats, duration, reflection } from '../story.mjs'
import { beatAt, phase, poses, route, slide, smooth, span, timecode } from '../sequence.mjs'

test('each beat owns its opening instant and its still pose, including the final hold', () => {
  assert.equal(poses.length, beats.length)
  for (const [i, beat] of beats.entries()) {
    const end = beats[i + 1]?.start ?? duration
    assert.equal(beatAt(beat.start), i, beat.id)
    assert.equal(beatAt(end - 0.001), i, beat.id)
    assert.ok(poses[i] > beat.start && poses[i] < end, beat.id)
    assert.equal(beatAt(poses[i]), i, beat.id)
  }
  assert.equal(beatAt(-1), 0)
  assert.equal(beatAt(duration), beats.length - 1)
  assert.equal(beatAt(duration + 1), beats.length - 1)
})

test('slide cuts land at 21s and 60s and cover all eight stills', () => {
  assert.deepEqual([0, 20.999, 21, 59.999, 60, duration].map(slide), [0, 0, 1, 1, 2, 2])
  assert.deepEqual(poses.map(slide), [0, 0, 1, 1, 1, 1, 2, 2])
})

test('elapsed time floors partial seconds, rolls over at a minute and stays in bounds', () => {
  assert.deepEqual(
    [-0.1, 0, 9.99, 59.999, 60, 74.999, 75, 120].map(timecode),
    ['0:00', '0:00', '0:09', '0:59', '1:00', '1:14', '1:15', '1:15']
  )
})

test('easing is clamped and the vision, shadow and home transitions hit their cues', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7].map(t => smooth(2, 6, t)), [0, 0, 5/32, 0.5, 27/32, 1, 1])
  assert.deepEqual(phase(0), { vision: 0, shadow: 0, home: 0 })
  assert.deepEqual(phase(21), { vision: 0.5, shadow: 0, home: 0 })
  assert.deepEqual(phase(44), { vision: 1, shadow: 0.5, home: 0 })
  assert.deepEqual(phase(51), { vision: 1, shadow: 1, home: 0 })
  assert.equal(phase(56).shadow, 0.5)
  assert.equal(phase(59.5).home, 0.5)
  assert.deepEqual(phase(duration), { vision: 0, shadow: 0, home: 1 })
})

test('phases stay bounded and continuous across the timeline, including overlapping fades', () => {
  // The shortest smoothstep spans 8s, so no channel can change faster than 1.5 / 8 per second.
  const fps = 60
  let previous = phase(0)
  for (let frame = 1; frame <= duration * fps; frame++) {
    const t = frame / fps
    const current = phase(t)
    for (const [channel, value] of Object.entries(current)) {
      assert.ok(value >= 0 && value <= 1, channel + ' out of bounds at ' + t)
      assert.ok(Math.abs(value - previous[channel]) <= 1.5 / (8 * fps), channel + ' jumped at ' + t)
    }
    if (t >= 27) assert.equal(current.vision + current.home, 1, 'crossfade at ' + t)
    previous = current
  }
})

test('both views resolve every beat in either language and fall back to the opening beat', () => {
  for (const view of ['darshan', 'journey']) {
    for(const lang of ['ta','en'])assert.deepEqual(route('#'+view+'/'+lang),{view,index:0,lang})
    assert.deepEqual(route('#' + view), { view, index: 0, lang: undefined })
    assert.deepEqual(route('#' + view + '/missing-beat/ta'), { view, index: 0, lang: 'ta' })
    for (const [index, { id }] of beats.entries()) {
      const link = '#' + view + '/' + id
      assert.deepEqual(route(link), { view, index, lang: undefined })
      for (const lang of ['en', 'ta']) assert.deepEqual(route(link + '/' + lang), { view, index, lang })
    }
  }
})

test('legacy verses and malformed hashes do not resolve as story routes', () => {
  for (const hash of ['', '#11.8', '#darshana', '#journey//ta', '#darshan/time/fr', '#journey/time/ta/more']) {
    assert.equal(route(hash), null, hash)
  }
})

test('reference labels preserve single verses and compact each contiguous passage', () => {
  assert.deepEqual([...beats, reflection].map(record => span(record.refs)), [
    '11.3–4', '11.8', '11.9–12', '11.13–14', '11.32', '11.45–46', '11.49–50', '11.51', '11.54–55'
  ])
})
