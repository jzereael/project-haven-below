import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { wallSpan } from '../src/render/wall-joints.js'
import { buildModel } from '../src/render/models.js'

const wall = (x, z, r = 0, build = 'Plaster') => ({ k: 'Wall', x, z, r, build })
const near = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} != ${b}`)
const left = wall(-0.5, 0), right = wall(0.5, 0),
  north = wall(0, -0.5, 1), south = wall(0, 0.5, 1)

function boxes(items, child) {
  return items.map((o) => {
    const group = buildModel(o, false, undefined, [], {}, items)
    group.updateMatrixWorld(true)
    return new Box3().setFromObject(group.children[child])
  })
}
function noOverlap(bounds) {
  for (let i = 0; i < bounds.length; i++) for (let j = i + 1; j < bounds.length; j++) {
    const size = bounds[i].clone().intersect(bounds[j]).getSize(new Vector3())
    assert(Math.min(size.x, size.y, size.z) < 1e-6)
  }
}

test('all four L corners fill the junction once, with continuous base and crown trim', () => {
  for (const a of [left, right]) for (const b of [north, south]) {
    const items = [a, b]
    for (const [child, depth] of [[0, 0.14], [1, 0.17], [2, 0.17]]) {
      const bounds = boxes(items, child)
      noOverlap(bounds)
      const half = depth / 2
      near(bounds[0].min.x, a.x < 0 ? -1 : -half)
      near(bounds[0].max.x, a.x < 0 ? half : 1)
      near(b.z < 0 ? bounds[1].max.z : bounds[1].min.z, b.z < 0 ? -half : half)
    }
  }
})

test('straight runs, T-junctions and crosses have deterministic non-overlapping spans', () => {
  for (const items of [[left, right], [north, south, left], [left, right, north], [left, right, north, south]]) {
    for (const child of [0, 1, 2]) noOverlap(boxes(items, child))
    for (const o of items) assert.deepEqual(wallSpan(o, items, 0.14), wallSpan(o, [...items].reverse(), 0.14))
  }
  near(wallSpan(left, [left, right], 0.14).length, 1)
  near(wallSpan(left, [left, north, south], 0.14).length, 0.93)
  near(wallSpan(north, [left, right, north], 0.14).length, 0.93)
})

test('free ends and neighboring doors retain their original opening span', () => {
  const door = { ...right, k: 'Door' }
  assert.deepEqual(wallSpan(left, [left, door], 0.14), { length: 1, center: 0 })
  assert.deepEqual(wallSpan(left, [left], 0.14), { length: 1, center: 0 })
  const joined = wallSpan(left, [left, north], 0.14)
  near(joined.length, 1.07)
  near(joined.center, 0.035)
  const reversed = { ...north, r: 3 }
  near(wallSpan(reversed, [left, reversed], 0.14).center, -0.035)
})

test('plaster to concrete joints respect unequal trim and core thickness', () => {
  for (const items of [[left, { ...north, build: 'Concrete' }], [{ ...left, build: 'Concrete' }, north]]) {
    for (const child of [0, 1, 2]) {
      const bounds = boxes(items, child)
      noOverlap(bounds)
      near(bounds[0].max.x, bounds[1].max.x)
      near(bounds[0].min.z, bounds[1].max.z)
    }
  }
})

test('mixed through-wall faces fill each half of T and cross trim without overlap', () => {
  for (const transpose of [false, true]) for (const swap of [false, true])
    for (const reverse of [false, true]) for (const cross of [false, true]) {
      // X owns a cross; transpose only T junctions to exercise the Z owner.
      if (transpose && cross) continue
      const transform = (o) => ({
        ...o,
        x: transpose ? o.z : o.x,
        z: transpose ? o.x : o.z,
        r: (o.r + (transpose ? 1 : 0) + (reverse ? 2 : 0)) % 4,
      })
      const items = [
        { ...left, build: swap ? 'Plaster' : 'Concrete' },
        { ...right, build: swap ? 'Concrete' : 'Plaster' },
        north, ...(cross ? [south] : []),
      ].map(transform)
      for (const y of [0.07, 2.73]) {
        const bounds = items.flatMap(o => {
          const group = buildModel(o, false, undefined, [], {}, items)
          group.updateMatrixWorld(true)
          return group.children.filter(c => Math.abs(c.position.y - y) < 1e-6)
            .map(c => new Box3().setFromObject(c))
        })
        noOverlap(bounds)
        const thinSide = swap ? 1 : -1
        for (const stemSide of cross ? [-1, 1] : [-1]) {
          const x = thinSide * 0.04, z = stemSide * 0.0775
          const point = new Vector3(transpose ? z : x, y, transpose ? x : z)
          assert(bounds.some(b => b.containsPoint(point)), 'uncovered mixed-material trim')
        }
      }
    }
})
