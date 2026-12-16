import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3, Raycaster, OrthographicCamera } from 'three'
import { buildModel } from '../src/render/models.js'
import { size, valid, lightClearance, regionError, roomCorners, roomResizeAnchor, touchRoomPlan, fitRotation, fitOpening, edgeAt, region, canWalk, snapMounted, supportedMount, removeUnsupportedMounts, counterConnections, snapCounter } from '../src/construction.js'
import { fresh, dig } from '../src/excavation.js'
import { frameBuilder } from '../src/camera.js'
import { pair, stickVector, twist } from '../src/touch.js'
import { equipment, fixtures, domestic } from '../src/systems.js'
const near = (x, y) => assert(Math.abs(x - y) < 1e-6, `${x} vs ${y}`)

for (const r of [0, 1]) {
  for (const wide of [false, true]) {
    test(`visible wall, door and window geometry matches the ${wide ? 2 : 1}m footprint on ${r ? 'Z' : 'X'}`, () => {
      for (const k of ['Wall', 'Door', 'Window']) {
        const o = { x: 0, z: 0, k, r, wide, frame: 'Wood' }
        const model = buildModel(o)
        const box = new Box3().setFromObject(model)
        const extents = box.getSize(new Vector3())
        near(box.min.y, 0)
        near(box.max.y, 2.8)
        near(r ? extents.z : extents.x, size(o)[r])
        assert.equal(model.userData.item, o)
        const dir = new Vector3(r ? -1 : 0, 0, r ? 0 : -1)
        const origin = new Vector3(r ? 1 : 0.26, 1.5, r ? 0.26 : 1)
        const ray = new Raycaster(origin, dir)
        const blocked = (g) => {
          g.updateMatrixWorld()
          return ray.intersectObject(g, true).filter((hit) => hit.object.material.visible).length > 0
        }
        assert(blocked(model))
        if (k === 'Door') assert(!blocked(buildModel({ ...o, on: true })))
        if (k === 'Window') {
          for (const laminated of [false, true]) {
            const glass = buildModel({ ...o, laminated }).children.filter((mesh) => mesh.material.transparent)
            assert.equal(glass.length, 1)
            near(glass[0].scale.x, (wide ? 2 : 1) - 0.13)
            near(glass[0].scale.z, laminated ? 0.086 : 0.04)
            near(glass[0].material.opacity, laminated ? 0.47 : 0.27)
          }
        }
      }
    })
  }
}

test('all fixture, equipment and domestic catalog entries generate finite meshes, including thumbnails', () => {
  for (const k of [
    ...equipment,
    ...fixtures,
    ...domestic,
    'Bed',
    'Sofa',
    'Table',
    'Chair',
    'Cabinet',
    'Stove',
    'Bench',
    'Plant',
    'Rug',
    'Bookshelf',
    'Planter',
    'Lamp',
    'Ceiling',
    'Strip',
    'Dig',
    'Room',
    'Floor',
    'Spawn',
    'Door',
    'Window',
    'Wall',
  ]) {
    for (const thumb of [true, false]) {
      const model = buildModel({ k, r: 1 }, thumb)
      const b = new Box3().setFromObject(model)
      assert(!b.isEmpty() && [...b.max, ...b.min].every(Number.isFinite), k)
      if (thumb) assert(!model.children.some((m) => m.isLight))
    }
  }
})

test('a blocked double opening leaves the corner, previous finishes and undo history intact', () => {
  const l = fresh()
  l.items = [
    { x: -0.5, z: 0, k: 'Wall', build: 'Concrete', r: 0 },
    { x: 0.5, z: 0, k: 'Wall', r: 0 },
    { x: 0, z: 0.5, k: 'Wall', r: 1 },
  ]
  const snapshot = structuredClone(l.items)
  let recordings = 0
  const apply = () =>
    fitOpening(l, l.items[0], 'Door', { wide: true, frame: 'Steel' }, { x: 0, z: 0 }, () => recordings++)
  assert.match(apply().error, /two adjoining/)
  assert.deepEqual(l.items, snapshot)
  assert.equal(recordings, 0)
  l.items.pop()
  const door = apply().item
  assert.equal(recordings, 1)
  assert.equal(door.build, 'Concrete')
  assert.equal(edgeAt(l, 0.5, 0, 0), door)
  assert.equal(edgeAt(l, -0.5, 0, 0), door)
})
test('a move may reuse its own footprint but cannot overlap a second object or soil', () => {
  const l = fresh()
  dig(l, -2, -2, 3, 2)
  const bed = { x: 0, z: 0, k: 'Bed', r: 0 }
  l.items.push(bed, { k: 'Chair', x: 1.5, z: 0, r: 0 })
  assert(valid(l, { ...bed, x: 0.25 }, bed))
  assert(!valid(l, { ...bed, x: 0.75 }, bed))
  assert(!valid(l, { ...bed, z: 1.25 }, bed))
  assert.equal(region(l, 'Room', { x: 0, z: 0 }, { x: 0.1, z: 0.1 }).arr.length, 14)
})
test('surface limits, entrance profile, wind turbine and solar array block first-person travel', () => {
  const l = fresh(),
    project = { entry: { style: 'Hillside' }, network: { wind: true, solar: true } }
  const walk = (x, z) => canWalk(l, x, z, { project, surface: true })
  assert(walk(0, 0))
  for (const [x, z] of [
    [0, -4],
    [4, -0.95],
    [-3, 1],
    [6, 0],
    [0, 5],
  ])
    assert(!walk(x, z))
  project.entry.style = 'Manhole'
  assert(walk(0, -4))
})
test('joystick dead zone, diagonal saturation, midpoint, minimum pinch distance and angle wrap', () => {
  assert.deepEqual(stickVector(2, 0, 40), { x: 0, y: 0 })
  assert.deepEqual(stickVector(0, -100, 40), { x: 0, y: -1 })
  const v = stickVector(120, 160, 40)
  near(v.x, 0.6)
  near(v.y, 0.8)
  const p = (x, y) => ({ clientX: x, clientY: y })
  assert.deepEqual(pair([p(30, 50), p(70, 50)]), { clientX: 50, clientY: 50, span: 40, angle: 0 })
  assert.equal(pair([p(4, 7), p(4, 7)]).span, 12)
  near(twist(Math.PI - 0.02, -Math.PI + 0.03), 0.05)
})
test('camera projection keeps the pan target centered horizontally and doubles magnification', () => {
  const l = fresh()
  for (const [innerWidth, innerHeight, compact] of [
    [1440, 900, false],
    [390, 844, true],
    [844, 390, true],
  ]) {
    const cam = new OrthographicCamera(-1, 1, 1, -1, 0.05, 120)
    const args = {
      innerWidth,
      innerHeight,
      compact,
      top: false,
      angle: 0.67,
      surface: false,
      pan: new Vector3(1, 0, 2),
      atTitle: false,
    }
    frameBuilder(cam, l, { ...args, zoom: 1 })
    near(args.pan.clone().project(cam).x, 0)
    const orig = cam.right - cam.left
    near(orig / (cam.top - cam.bottom), innerWidth / innerHeight)
    frameBuilder(cam, l, { ...args, zoom: 2, top: true })
    near(cam.right - cam.left, orig / 2)
    near(args.pan.clone().project(cam).x, 0)
    assert(cam.position.y > 200)
  }
})

test('entertainment furniture matches its collision footprint and rotates without clipping', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  for (const k of ['Gaming Rig', 'Curved Gaming Rig', '65-inch TV', 'Steel Bunks', 'Kitchen Cupboard', 'Corner Cupboard', 'Tall Cupboard', 'Bar Counter', 'Corner Bar', 'Bar Stool', 'Back Bar']) {
    for (const r of [0, 1]) {
      const o = { k, x: 0, z: 0, r }
      const box = new Box3().setFromObject(buildModel(o))
      const extents = box.getSize(new Vector3())
      const [w, d] = size(o)
      assert(extents.x <= w + 0.001 && extents.z <= d + 0.001, k)
      near(box.min.y, 0)
      assert(box.max.y < 2.8)
      assert(valid(l, o))
      l.items.push(o)
      assert(!valid(l, { ...o }))
      assert(!canWalk(l, 0, 0, { project: { levels: [l] } }))
      l.items.pop()
      assert(valid(l, { ...o, c: '#887766' }))
    }
    const item = { k }
    const lit = buildModel(item, false, { status: new Map([[item, 'Online']]) })
    const unlit = buildModel(item, false, { status: new Map([[item, 'Needs power']]) })
    if (['Gaming Rig', 'Curved Gaming Rig', '65-inch TV'].includes(k))
      assert(lit.children.length > unlit.children.length, k)
  }
})

test('mounted screens and cupboards snap to solid walls and do not survive missing support', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  const walls = [-0.5, 0.5].map((x) => ({ k: 'Wall', x, z: -2, r: 0 }))
  const tv = { k: 'Wall 85-inch TV', x: 0, z: -1.75, r: 0 }
  assert(!valid(l, tv))
  l.items.push(...walls)
  const snapped = snapMounted(l, tv, { x: 0, z: -1.7 })
  assert.deepEqual(snapped, tv)
  assert(valid(l, snapped))
  const model = new Box3().setFromObject(buildModel(snapped))
  near(model.min.z, -1.93)
  assert(model.min.y > 1 && model.max.y < 2.8)
  l.items.push(tv)
  assert(!valid(l, { ...tv }))
  l.items.splice(l.items.indexOf(walls[0]), 1)
  assert(!supportedMount(l, tv))
  removeUnsupportedMounts(l)
  assert(!l.items.includes(tv))
  const cupboard = snapMounted(l, { k: 'Wall Cupboard', r: 0 }, { x: 0.5, z: -1.7 })
  assert(cupboard)
  const base = { k: 'Kitchen Cupboard', x: 0.5, z: -1.5, r: 0 }
  assert(valid(l, base))
  l.items.push(base)
  assert(valid(l, cupboard))
  l.items.push(cupboard)
  assert(!valid(l, { ...cupboard }))
  l.items[0].k = 'Door'
  removeUnsupportedMounts(l)
  assert(!l.items.includes(cupboard))
  assert(l.items.includes(base))
})
test('modular cupboards and bar counters can meet edge-to-edge', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  for (const k of ['Kitchen Cupboard', 'Bar Counter']) {
    l.items = [{ k, x: 0, z: 0, r: 0 }]
    assert(valid(l, { k, x: 1, z: 0, r: 0 }))
    assert(!valid(l, { k, x: 0.75, z: 0, r: 0 }))
  }
})

test('counter snapping and joins follow rotation and disappear after deletion', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  const a = { k: 'Kitchen Cupboard', x: 0, z: 0, r: 0 }
  l.items.push(a)
  const b = snapCounter(l, { ...a, x: 1.25 }, { x: 1.24, z: 0.10 })
  near(b.x, 1)
  near(b.z, 0)
  assert(valid(l, b))
  l.items.push(b)
  assert.equal(counterConnections(a, l.items).right, true)
  assert.equal(counterConnections(b, l.items).left, true)
  const joined = buildModel(a, false, undefined, [], counterConnections(a, l.items))
  assert(joined.children.length > buildModel(a).children.length)
  const extents = new Box3().setFromObject(joined).getSize(new Vector3())
  near(extents.x, 1)
  assert(extents.z <= 0.751)
  l.items.pop()
  assert.equal(counterConnections(a, l.items).right, false)
  const rotated = { k: 'Bar Counter', x: 0, z: 0, r: 1 }
  const corner = { k: 'Corner Bar', x: 1, z: 0, r: 0 }
  l.items = [rotated, corner]
  assert.equal(counterConnections(rotated, l.items).front, true)
  assert.equal(counterConnections(corner, l.items).left, true)
  assert.equal(counterConnections(rotated, [rotated, { ...corner, k: 'Kitchen Cupboard' }]).front, false)
  assert.equal(counterConnections(rotated, l.items, corner).front, false)
  assert.deepEqual(counterConnections(rotated, JSON.parse(JSON.stringify([corner]))), counterConnections(rotated, l.items))
})

test('new kitchen models fit their footprints in every rotation and preserve counter joins', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  for (const k of ['Kitchen Range', 'Built-in Oven', 'Microwave Counter', 'Dishwasher', 'Range Hood', 'Kitchen Island', 'Breakfast Counter']) {
    for (const r of [0, 1, 2, 3]) {
      const o = { k, x: 0, z: 0, r, c: '#667788' }
      const model = buildModel(o, false, undefined, [], { left: true, right: true })
      const box = new Box3().setFromObject(model)
      const [w, d] = size(o), extent = box.getSize(new Vector3())
      assert(extent.x <= w + 0.001 && extent.z <= d + 0.001, k + ' footprint')
      assert(box.min.y >= -0.001 && box.max.y < 2.8, k + ' height')
      assert.equal(valid(l, o), k !== 'Range Hood')
      if (k !== 'Range Hood') {
        l.items.push(o)
        assert(!valid(l, { ...o }))
        l.items.pop()
      }
    }
  }
  const cupboard = { k: 'Kitchen Cupboard', x: 0, z: 0, r: 0 }
  l.items.push(cupboard)
  for (const k of ['Kitchen Range', 'Microwave Counter', 'Dishwasher', 'Kitchen Island', 'Breakfast Counter']) {
    const o = snapCounter(l, { k, x: 1.25, z: 0, r: 0 }, { x: 1.18, z: 0 })
    near(o.x, 1)
    near(o.z, 0)
    assert(counterConnections(o, l.items).left)
  }
})
test('extractor hood needs wall support and may sit above compatible worktops', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  const range = { k: 'Kitchen Range', x: 0.5, z: -1.5, r: 0 },
    wall = { k: 'Wall', x: 0.5, z: -2, r: 0 }
  l.items = [wall, range]
  const hood = snapMounted(l, { k: 'Range Hood', r: 0 }, { x: 0.5, z: -1.75 })
  assert(hood)
  assert(valid(l, hood))
  l.items.push(hood)
  assert(!valid(l, { ...hood }))
  assert(new Box3().setFromObject(buildModel(hood)).min.y > new Box3().setFromObject(buildModel(range)).max.y)
  l.items = [wall, { ...range, k: 'Built-in Oven' }]
  assert(!valid(l, hood))
  l.items = [hood, range]
  removeUnsupportedMounts(l)
  assert.deepEqual(l.items, [range])
})

test('rotation automatically adjusts a ventilator against the excavation boundary', () => {
  const l = fresh()
  dig(l, -6, -5, 6, 5)
  const vent = { k: 'Ventilator', x: 5.5, z: 0, r: 1, on: true, c: '#667788' }
  l.items.push(vent)
  assert(valid(l, vent))
  assert(!valid(l, { ...vent, r: 2 }, vent))
  const next = fitRotation(l, vent)
  assert(next)
  assert.equal(next.r, 2)
  near(next.x, 5.26)
  near(next.z, 0)
  assert(valid(l, next, vent))
  assert.equal(next.c, vent.c)
  assert.equal(next.on, vent.on)
  assert.equal(vent.r, 1)
})
test('rotation keeps its center in open space and uses nearest legal corner clearance', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  const sofa = { k: 'Sofa', x: 0, z: 0, r: 0 }
  l.items.push(sofa)
  assert.deepEqual(fitRotation(l, sofa), { ...sofa, r: 1 })
  const wall = { k: 'Wall', x: 0.5, z: 0.75, r: 0 }
  l.items.push(wall)
  assert(valid(l, sofa))
  assert(!valid(l, { ...sofa, r: 1 }, sofa))
  const next = fitRotation(l, sofa)
  assert(next)
  assert(valid(l, next, sofa))
  assert(next.z < wall.z)
  assert(Math.hypot(next.x - sofa.x, next.z - sofa.z) <= 1)
})
test('rotation cannot jump through a wall to another room or leave an unsupported mount', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  const cabinet = { k: 'Kitchen Cupboard', x: -0.5, z: 0, r: 1 }
  l.items.push(cabinet)
  for (const z of [-1.5, -0.5, 0.5, 1.5]) {
    l.items.push({ k: 'Wall', x: 0, z, r: 1 }, { k: 'Wall', x: -1, z, r: 1 })
  }
  assert(valid(l, cabinet))
  const before = structuredClone(l.items)
  assert.equal(fitRotation(l, cabinet), null)
  assert.deepEqual(l.items, before)
  l.items = [{ k: 'Wall', x: 0.5, z: -2, r: 0 }]
  const mount = { k: 'Wall Cupboard', x: 0.5, z: -1.75, r: 0 }
  l.items.push(mount)
  assert(valid(l, mount))
  assert.equal(fitRotation(l, mount), null)
})

test('smart rotation shares ceiling light clearance with placement and moving', () => {
  const l = fresh()
  dig(l, -6, -5, 6, 5)
  const strip = { k: 'Strip', x: 0, z: 4.75, r: 0 }
  const ceiling = { k: 'Ceiling', x: 0, z: 4.25, r: 0 }
  l.items.push(strip, ceiling)
  assert(valid(l, strip))
  assert(valid(l, ceiling))
  const blocked = { ...strip, r: 1, z: 4.28 }
  assert(!lightClearance(l, blocked, strip))
  assert(!valid(l, blocked, strip))
  assert(!valid(l, { k: 'Pendant', x: 0, z: 4.28, r: 0 }))
  const next = fitRotation(l, strip)
  assert(next)
  assert.equal(next.r, 1)
  assert(Math.hypot(next.x - ceiling.x, next.z - ceiling.z) >= 0.45)
  assert(valid(l, next, strip))
  assert(Math.hypot(next.x - strip.x, next.z - strip.z) <= 1)
  assert.equal(strip.r, 0)
  assert.equal(strip.z, 4.75)
  l.items = [strip]
  assert(valid(l, blocked, strip))
  assert.deepEqual(fitRotation(l, strip), blocked)
})

test('home furniture stays within its registered footprint in all orientations', () => {
  const names = ['Wall Toilet', 'Wall Sink', 'Vanity Sink', 'Wall Mirror', 'Dart Board', 'Billiards Table', 'Single Bed', 'Bedside Table', 'Dresser', 'Dining Chair']
  for (const k of names) for (const r of [0, 1, 2, 3]) {
    const o = { k, x: 0, z: 0, r, c: '#65847d' }
    const box = new Box3().setFromObject(buildModel(o))
    const extent = box.getSize(new Vector3()), [w, d] = size(o)
    assert(extent.x <= w + 0.001 && extent.z <= d + 0.001, k)
    assert(box.min.y >= -0.001 && box.max.y <= 2.8, k)
  }
})
test('bathroom and recreation mounts require wall support and allow mirrors over sinks', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  for (const r of [0, 1, 2, 3]) {
    const odd = r % 2, sign = r < 2 ? 1 : -1
    const wall = { k: 'Wall', x: 0, z: 0, r: odd }
    const p = { x: odd ? sign * 0.5 : 0, z: odd ? 0 : sign * 0.5 }
    for (const k of ['Wall Toilet', 'Wall Sink', 'Vanity Sink', 'Wall Mirror', 'Dart Board']) {
      l.items = [wall]
      const mount = snapMounted(l, { k, r }, p)
      assert(mount, k)
      assert.equal(mount.r, r)
      const [w, d] = size(mount)
      near(Math.abs(odd ? mount.x : mount.z), (odd ? w : d) / 2 + 0.07)
      assert(valid(l, mount))
      l.items.push(mount)
      assert(!valid(l, { ...mount }))
      l.items.shift()
      assert(!supportedMount(l, mount))
      removeUnsupportedMounts(l)
      assert.equal(l.items.length, 0)
    }
  }
  const wall = { k: 'Wall', x: 0.5, z: -2, r: 0 }
  l.items = [wall]
  const basin = snapMounted(l, { k: 'Vanity Sink', r: 0 }, { x: 0.5, z: -1.6 })
  assert(basin)
  l.items.push(basin)
  const mirror = snapMounted(l, { k: 'Wall Mirror', r: 0 }, { x: 0.5, z: -1.8 })
  assert(mirror)
  assert(valid(l, mirror))
  assert(new Box3().setFromObject(buildModel(mirror)).min.y > new Box3().setFromObject(buildModel(basin)).max.y)
  l.items.push(mirror)
  assert(!valid(l, { ...mirror }))
  assert(!valid(l, { ...basin, k: 'Wall Toilet', z: -2 + 0.46 }))
})
test('a basic furnished bedroom fits without overlapping furniture', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  for (const o of [
    { k: 'Single Bed', x: -2.5, z: -1.5, r: 0 },
    { k: 'Bedside Table', x: -1.5, z: -2.25, r: 0 },
    { k: 'Dresser', x: 1.5, z: -2.5, r: 0 },
    { k: 'Desk', x: 1.5, z: 0.25, r: 0 },
    { k: 'Dining Chair', x: 1.5, z: 1.1, r: 2 },
    { k: 'Wardrobe', x: -2.5, z: 2.5, r: 0 },
  ]) {
    assert(valid(l, o), o.k)
    l.items.push(o)
  }
  assert.deepEqual(JSON.parse(JSON.stringify(l)).items, l.items)
})

test('living-room furniture stays inside rotated footprints and sectional joins update', () => {
  const l = fresh()
  dig(l, -4, -4, 4, 4)
  for (const k of ['Sectional Seat', 'Sectional Corner', 'Sectional Chaise', 'Coffee Table', 'Side Table', 'Gaming Chair', 'Office Chair', 'Home Theatre Tower', 'Console Cabinet']) {
    for (const r of [0, 1, 2, 3]) {
      const o = { k, x: 0, z: 0, r, c: '#667788' }
      const box = new Box3().setFromObject(buildModel(o, false, undefined, [], { left: true, right: true }))
      const extent = box.getSize(new Vector3()), [w, d] = size(o)
      assert(extent.x <= w + 0.001 && extent.z <= d + 0.001, k)
      near(box.min.y, 0)
      assert(box.max.y < 2.8)
      assert(valid(l, o))
      l.items.push(o)
      assert(!valid(l, { ...o }))
      l.items.pop()
    }
  }
  const a = { k: 'Sectional Seat', x: 0, z: 0, r: 0 }
  l.items.push(a)
  const b = snapCounter(l, { k: 'Sectional Corner', x: 1.25, z: 0, r: 0 }, { x: 1.2, z: 0 })
  near(b.x, 1)
  assert(valid(l, b))
  l.items.push(b)
  assert(counterConnections(a, l.items).right)
  assert(counterConnections(b, l.items).left)
  const chaise = snapCounter(l, { k: 'Sectional Chaise', x: -1.25, z: 0, r: 0 }, { x: -1.2, z: 0 })
  near(chaise.x, -1)
  assert(valid(l, chaise))
  assert(counterConnections(chaise, l.items).right)
  assert(!counterConnections(a, [{ ...b, k: 'Kitchen Cupboard' }]).right)
  l.items.pop()
  assert(!counterConnections(a, l.items).right)
})

test('touch room plans retain exact cell bounds, resize from opposite corners, and share validation', () => {
  const l = fresh()
  const a = { x: -2.5, z: -1.5 }, b = { x: 1.5, z: 1.5 }
  const tap = touchRoomPlan(l, a, a)
  assert.equal(tap.u - tap.x, 4)
  assert.equal(tap.v - tap.z, 3)
  const plan = touchRoomPlan(l, a, b)
  assert.deepEqual([plan.x, plan.z, plan.u, plan.v], [-3, -2, 2, 2])
  assert.equal(regionError(l, 'Room', plan), 'Dig the entire area first')
  dig(l, -6, -5, 6, 5)
  assert.equal(regionError(l, 'Room', plan), null)
  assert.deepEqual(roomResizeAnchor(plan, b), a)
  const resized = touchRoomPlan(l, roomResizeAnchor(plan, b), { x: 2.5, z: 2.5 }, true)
  assert.deepEqual([resized.x, resized.z, resized.u, resized.v], [-3, -2, 3, 3])
  for (const corner of roomCorners(plan)) {
    const anchor = roomResizeAnchor(plan, corner)
    const same = touchRoomPlan(l, anchor, corner, true)
    assert.deepEqual(same, plan)
    const tiny = touchRoomPlan(l, anchor, anchor, true)
    assert.equal(tiny.u - tiny.x, 2)
    assert.equal(tiny.v - tiny.z, 2)
  }
  const edgePlan = touchRoomPlan(l, a, { x: 100, z: 100 }, true)
  assert.equal(edgePlan.u, 6)
  assert.equal(edgePlan.v, 5)
  l.items.push({ k: 'Sofa', x: -3, z: 0.5, r: 1 })
  assert.equal(regionError(l, 'Room', plan), 'Build on dug ground clear of furniture')
  assert.equal(l.items.length, 1)
})
