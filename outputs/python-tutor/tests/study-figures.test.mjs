import test from 'node:test'
import assert from 'node:assert/strict'
import { crateTrace, orderTrace, cartTrace } from '../public/study-figures.mjs'

test('loop figures distinguish carried and discarded contributions on the second visit', () => {
  assert.deepEqual(crateTrace(0,false), [])
  assert.deepEqual(crateTrace(3,false).map(s=>s.total), [3,9,18])
  assert.deepEqual(crateTrace(3,true).map(s=>[s.previous,s.start,s.total]), [[0,0,3],[3,0,6],[6,0,9]])
})

test('matrix figure endpoints agree with both matrix products throughout the slider range', () => {
  for (let y=-3; y<=3; y++) {
    assert.deepEqual(orderTrace(y,false), [[2,y],[4,y],[4+y,y]])
    assert.deepEqual(orderTrace(y,true), [[2,y],[2+y,y],[4+2*y,y]])
  }
})

test('partial signed areas agree with independent integrated position models at every selectable time', () => {
  for (let time=0; time<=5; time+=0.5) {
    const expectedLinear = time<=2 ? -2*time + time*time/2 : -2 + 2*(time-2)**2/3
    for (const linear of [true,false]) {
      const {position,pieces} = cartTrace(time,linear)
      assert.ok(Math.abs(position-(linear ? expectedLinear : -2*Math.min(time,2))) < 1e-12)
      assert.equal(pieces.reduce((sum,p)=>sum+p.b-p.a,0), time)
    }
  }
})
