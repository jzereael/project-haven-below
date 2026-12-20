import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, dig } from '../src/excavation.js'
import { erasePlan, snapMounted } from '../src/construction.js'

test('area erase selects intersecting footprints, room edges, finishes and the active spawn without mutating the floor', () => {
  const l = fresh()
  dig(l, -6, -5, 6, 5)
  const inside = { k: 'Chair', x: 0.5, z: 0.5, r: 0 }
  const partial = { k: 'Sofa', x: 2.75, z: 0.5, r: 0 }
  const wide = { k: 'Door', x: 1, z: 2, r: 0, wide: true }
  const vertical = { k: 'Wall', x: -1, z: 0.5, r: 1 }
  const outside = { k: 'Chair', x: 3, z: 3, r: 0 }
  l.items.push(inside, partial, wide, vertical, outside)
  l.paint = { '0.5,0.5': 'Oak', '2.5,0.5': 'Slate' }
  const before = structuredClone(l)
  const spawn = { k: 'Spawn', x: 1.5, z: 1.5 }
  const p = erasePlan(l, { x: 1.5, z: 1.5 }, { x: -0.5, z: 0.5 }, spawn)
  assert.deepEqual([p.x, p.z, p.u, p.v], [-1, 0, 2, 2])
  assert.deepEqual(p.items, [inside, partial, wide, vertical])
  assert.deepEqual(p.paint, ['0.5,0.5'])
  assert.equal(p.spawn, true)
  assert.deepEqual(l, before)
})

test('area erase includes a mounted item outside the region if its supporting wall will disappear', () => {
  const l = fresh()
  dig(l, -6, -5, 6, 5)
  const wall = { k: 'Wall', x: 0.5, z: 0, r: 0 }
  l.items.push(wall)
  const mirror = snapMounted(l, { k: 'Wall Mirror', r: 0 }, { x: 0.5, z: 0.4 }, wall)
  assert.ok(mirror)
  l.items.push(mirror)
  // The wall on the boundary intersects the selected cell on its other side.
  const p = erasePlan(l, { x: 0.5, z: -0.5 }, { x: 0.5, z: -0.5 })
  assert.deepEqual(p.items, [wall, mirror])
  assert.equal(p.spawn, false)
})

test('area erase clamps to the floor and an empty or outside spawn selection is a no-op', () => {
  const l = fresh()
  const p = erasePlan(l, { x: -100, z: -100 }, { x: 100, z: 100 }, { x: 7, z: 3 })
  assert.deepEqual([p.x, p.z, p.u, p.v], [-6, -5, 6, 5])
  assert.deepEqual(p.items, [])
  assert.deepEqual(p.paint, [])
  assert.equal(p.spawn, false)
})
