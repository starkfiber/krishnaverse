import { test } from 'node:test'
import assert from 'node:assert/strict'
import { events, galacticOrbit, orbitAt, planets, planetSources } from '../astro.mjs'

const tau = 2 * Math.PI
const near = (a,b,tol=1e-10) => assert.ok(Math.abs(a-b) <= tol, `${a} differs from ${b}`)
const byId = id => events.find(event => event.id === id)

test('calendar preserves its signed Myr scale and evidence intervals', () => {
  assert.deepEqual(new Set(events.map(e => e.track)), new Set(['universe','galaxy','sun','earth','life','future']))
  assert.equal(new Set(events.map(e => e.id)).size,events.length)
  for (const [i,e] of events.entries()) {
    assert.equal(e.unit,'Myr')
    assert.ok(Number.isFinite(e.t) && (!i || events[i-1].t < e.t))
    if (e.range) assert.ok(e.range[0] <= e.t && e.t <= e.range[1])
    if (e.precision === 'range') assert.ok(e.range)
    if (e.t > 0) {
      assert.equal(e.track,'future')
      assert.equal(e.sourceKind,'scientific-model')
    }
  }
  assert.equal(events[0].t,-13_800)
  near((byId('afterglow').t - events[0].t)*1e6,380_000,1e-5)
  assert.equal(byId('early-merger').t,-11_800)
  assert.equal(byId('solar-nebula').t,-4_600)
  assert.equal(byId('earth-forms').t,-4_540)
  assert.deepEqual(byId('early-life').range,[-3_800,-3_500])
  assert.equal(byId('humans').t*1e6,-300_000)
  assert.equal(byId('today').t,0)
  assert.equal(byId('red-giant').t,5_000)
  assert.ok(byId('white-dwarf').t > byId('red-giant').t)
})

test('the approximate galactic orbit is distinct from the duration comparison', () => {
  assert.equal(-byId('galactic-year').t*1e6,galacticOrbit.years)
  assert.equal(galacticOrbit.kmPerHour,828_000)
  const cycle = 4_320_000
  assert.equal((cycle/galacticOrbit.years*100).toFixed(3),'1.878')
  assert.equal((galacticOrbit.years/cycle).toFixed(2),'53.24')
})

test('every planet and milestone has both languages and direct provenance', () => {
  for (const record of [...events,...planets]) {
    const fields = 'track' in record ? ['title','date','detail','certainty'] : ['name','note']
    for (const field of fields) {
      const pair = record[field]
      assert.equal(pair.length,2)
      assert.match(pair[0],/[a-z]/i)
      assert.match(pair[1],/\p{Script=Tamil}/u)
    }
  }
  for (const ref of [...events,...planets,...events.flatMap(e=>e.related ?? []),...Object.values(planetSources)]) {
    assert.ok(ref.source.trim())
    const url = new URL(ref.url)
    assert.equal(url.protocol,'https:')
    assert.ok(url.pathname.length > 1)
  }
})

test('mean sizes, obliquities and sidereal periods retain JPL units and signs', () => {
  assert.deepEqual(planets.map(p=>p.id),['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'])
  assert.deepEqual(planets.map(p=>p.diameter),[4879,12104,12742,6779,139822,116464,50724,49244])
  assert.deepEqual(planets.map(p=>p.tilt),[0.034,177.4,23.4,25.2,3.1,26.7,97.8,28.3])
  assert.deepEqual(planets.map(p=>+p.orbit.toFixed(2)),[87.97,224.70,365.26,686.98,4332.82,10755.70,30687.15,60190.03])
  assert.deepEqual(planets.map(p=>+p.spin.toFixed(2)),[1407.51,-5832.43,23.93,24.62,9.92,10.66,-17.24,16.11])
  for (const [i,p] of planets.entries()) {
    assert.ok(p.au > (planets[i-1]?.au ?? 0) && p.e > 0 && p.e < 1)
    const direction = p.tilt > 90 ? -1 : 1
    const quarterDay = Math.abs(p.spin) / 24 / 4
    near(orbitAt(i, quarterDay).spin,direction*tau/4)
    near(orbitAt(i,-quarterDay).spin,-direction*tau/4)
  }
})

test('ellipses close at one period and speed up near perihelion', () => {
  for (const [i,p] of planets.entries()) {
    const closest = -p.meanAnomaly/tau*p.orbit
    const farthest = closest + p.orbit/2
    const a = orbitAt(i,closest), b = orbitAt(i,farthest)
    near(a.x,p.au*(1-p.e))
    near(b.x,-p.au*(1+p.e))
    near(a.y,0)
    near(b.y,0)
    near(orbitAt(i,closest+p.orbit).x,a.x)
    const step = p.orbit / 1e5
    assert.ok(orbitAt(i,closest+step).y > -orbitAt(i,farthest+step).y)
  }
})

test('Kepler equation holds for all eight planets, including reverse and deep-time playback', () => {
  for (const [i,p] of planets.entries()) {
    for (const d of [-13_800e6*365.25, -1_400, -0.125, 0, 31, 365.25, 10_000e6*365.25]) {
      const state = orbitAt(i,d)
      const {x,y,angle,spin} = state
      near(Math.atan2(y,x),angle)
      near(Math.hypot(x,y),p.au*(1-p.e**2)/(1+p.e*Math.cos(angle)))
      const E = Math.atan2(y/Math.sqrt(1-p.e**2), x+p.e*p.au)
      const M = p.meanAnomaly + (d%p.orbit)/p.orbit*tau
      near(Math.sin((E - p.e*Math.sin(E) - M)/2),0)
      assert.ok(Number.isFinite(spin) && Math.abs(spin) <= tau)
      assert.deepEqual(orbitAt(i,d),state)
    }
  }
})

test('invalid input cannot leak NaN into the scene', () => {
  for (const index of [8,-1,1.2,'2']) assert.throws(()=>orbitAt(index,0),RangeError)
  for (const days of [NaN,Infinity,-Infinity,undefined]) assert.throws(()=>orbitAt(2,days),RangeError)
})
