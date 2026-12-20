import { extraDims } from './systems.js'
import { bounds, open, covered } from './excavation.js'
import { moveHall } from './access.js'
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  edge = (o) => ['Wall', 'Door', 'Window'].includes(o.k)
export const dims = {
  Bed: [1.6, 2.1],
  Sofa: [2, 0.87],
  Table: [1.6, 0.9],
  Chair: [0.52, 0.55],
  Cabinet: [1.2, 0.6],
  Stove: [0.8, 0.7],
  Bench: [1.8, 0.75],
  Plant: [0.6, 0.6],
  Bookshelf: [1.25, 0.4],
  Planter: [1.4, 0.5],
  Lamp: [0.44, 0.44],
  Wall: [1, 0.14],
  Door: [1, 0.14],
  Window: [1, 0.14],
}
Object.assign(dims, extraDims)
export function size(o) {
  let [a, b] = o.wide
    ? [2, 0.14]
    : dims[o.k] ||
      {
        Rug: [2.3, 1.6],
        Ceiling: [0.44, 0.34],
        Strip: [1.44, 0.34],
        Neon: [1.66, 0.38],
        Pendant: [0.62, 0.62],
      }[o.k] || [0.1, 0.1]
  return o.r % 2 ? [b, a] : [a, b]
}
export function overlap(a, b, pad = 0) {
  let [w, d] = size(a),
    [u, v] = size(b)
  return Math.abs(a.x - b.x) < (w + u) / 2 + pad - 0.001 && Math.abs(a.z - b.z) < (d + v) / 2 + pad - 0.001
}
// Counter joins are derived from positions, not saved flags. Rotating, moving or
// deleting either piece therefore cannot leave stale connection state.
function counterFamily(o) {
  if (['Kitchen Cupboard', 'Corner Cupboard', 'Kitchen Range', 'Microwave Counter', 'Dishwasher', 'Kitchen Island', 'Breakfast Counter'].includes(o.k)) return 'kitchen'
  if (['Bar Counter', 'Corner Bar'].includes(o.k)) return 'bar'
  if (['Sectional Seat', 'Sectional Corner', 'Sectional Chaise'].includes(o.k)) return 'sectional'
  return null
}
const joinEpsilon = 0.001
export function counterConnections(o, items, ignore = null) {
  const family = counterFamily(o)
  const joins = { left: false, right: false, front: false, back: false }
  if (!family) return joins
  const r = ((o.r || 0) % 4 + 4) % 4,
    [w, d] = dims[o.k],
    cos = [1, 0, -1, 0][r],
    sin = [0, 1, 0, -1][r]
  for (const b of items) {
    if (b === o || b === ignore || counterFamily(b) !== family) continue
    const dx = b.x - o.x, dz = b.z - o.z,
      x = dx * cos - dz * sin,
      z = dx * sin + dz * cos,
      [bw, bd] = size({ ...b, r: (b.r || 0) - r })
    const spanX = Math.min(w / 2, x + bw / 2) - Math.max(-w / 2, x - bw / 2),
      spanZ = Math.min(d / 2, z + bd / 2) - Math.max(-d / 2, z - bd / 2)
    if (spanZ > joinEpsilon) {
      if (Math.abs(x - (w + bw) / 2) < joinEpsilon) joins.right = true
      if (Math.abs(x + (w + bw) / 2) < joinEpsilon) joins.left = true
    }
    if (spanX > joinEpsilon) {
      if (Math.abs(z - (d + bd) / 2) < joinEpsilon) joins.front = true
      if (Math.abs(z + (d + bd) / 2) < joinEpsilon) joins.back = true
    }
  }
  return joins
}
export function snapCounter(L, o, p, moving = null) {
  const family = counterFamily(o)
  if (!family) return o
  const [w, d] = size(o)
  let best = o, distance = 0.36
  for (const b of L.items) {
    if (b === moving || b === o || counterFamily(b) !== family) continue
    const [bw, bd] = size(b)
    for (const side of [-1, 1]) {
      const candidates = []
      for (const align of [-1, 0, 1]) {
        candidates.push(
          { ...o, x: b.x + side * (w + bw) / 2, z: b.z + align * (bd - d) / 2 },
          { ...o, x: b.x + align * (bw - w) / 2, z: b.z + side * (d + bd) / 2 },
        )
      }
      for (const candidate of candidates) {
        const error = Math.hypot(candidate.x - p.x, candidate.z - p.z)
        if (error < distance && valid(L, candidate, moving)) {
          best = candidate
          distance = error
        }
      }
    }
  }
  return best
}
const homeMounts = new Set(['Wall Toilet', 'Wall Sink', 'Vanity Sink', 'Wall Mirror', 'Dart Board'])
export const wallMounted = (o) => homeMounts.has(o.k) || ['Wall 85-inch TV', 'Wall Cupboard', 'Range Hood'].includes(o.k)
const lowFurniture = (o) => ['Kitchen Cupboard', 'Corner Cupboard', 'Bar Stool', 'Kitchen Range', 'Dishwasher', 'Kitchen Island', 'Breakfast Counter'].includes(o.k)
function canStack(mounted, base) {
  if (mounted.k === 'Wall Mirror') return ['Wall Sink', 'Vanity Sink', 'Sink'].includes(base.k)
  if (homeMounts.has(mounted.k)) return false
  return wallMounted(mounted) && (lowFurniture(base) || (mounted.k !== 'Wall 85-inch TV' && base.k === 'Microwave Counter'))
}
const mountOffset = (o) => homeMounts.has(o.k) ? dims[o.k][1] / 2 + 0.07 : 0.25
function mountAxes(r) {
  return r % 2 ? ['z', 'x', r === 1 ? 1 : -1] : ['x', 'z', r === 0 ? 1 : -1]
}
export function supportedMount(L, o) {
  if (!wallMounted(o)) return true
  const [along, normal, sign] = mountAxes(o.r),
    wallLine = o[normal] - sign * mountOffset(o),
    width = dims[o.k][0],
    end = o[along] + width / 2
  let cursor = o[along] - width / 2
  const spans = L.items
    .filter((w) => w.k === 'Wall' && w.r % 2 === o.r % 2 && Math.abs(w[normal] - wallLine) < 0.001)
    .map((w) => [w[along] - (w.wide ? 1 : 0.5), w[along] + (w.wide ? 1 : 0.5)])
    .sort((a, b) => a[0] - b[0])
  for (const [lo, hi] of spans) {
    if (lo > cursor + 0.001) break
    cursor = Math.max(cursor, hi)
    if (cursor >= end - 0.001) return true
  }
  return false
}
export function snapMounted(L, o, p, hint = null, moving = null) {
  let best = null, score = Infinity
  for (const w of L.items) {
    if (w.k !== 'Wall' || (hint?.k === 'Wall' && w !== hint)) continue
    if (hint?.k !== 'Wall' && Math.hypot(w.x - p.x, w.z - p.z) > 1.6) continue
    for (const r of [w.r % 2, w.r % 2 + 2]) {
      const [along, normal, sign] = mountAxes(r)
      for (const delta of [-0.5, -0.25, 0, 0.25, 0.5]) {
        const candidate = { ...o, r, [along]: w[along] + delta, [normal]: w[normal] + sign * mountOffset(o) }
        if (!valid(L, candidate, moving)) continue
        const d = Math.hypot(candidate.x - p.x, candidate.z - p.z) + (r === o.r ? 0 : 0.01)
        if (d < score) {
          best = candidate
          score = d
        }
      }
    }
  }
  return best
}
export function removeUnsupportedMounts(L) {
  L.items = L.items.filter((o) => supportedMount(L, o))
}
const overheadLights = new Set(['Ceiling', 'Strip', 'Neon', 'Pendant'])
export function lightClearance(L, o, moving = null) {
  return !overheadLights.has(o.k) || !L.items.some(
    (other) => other !== moving && other !== o && overheadLights.has(other.k) &&
      Math.hypot(other.x - o.x, other.z - o.z) < 0.45,
  )
}
export function valid(L, o, moving = null) {
  let [w, d] = size(o),
    { half, end } = bounds(L)
  if (o.wide) return [-0.5, 0.5].every((d) => valid(L, { ...o, ...shifted(o, d), wide: false }, moving))
  let clear = edge(o)
    ? o.r % 2
      ? open(L, o.x - 0.5, o.z) || open(L, o.x + 0.5, o.z)
      : open(L, o.x, o.z - 0.5) || open(L, o.x, o.z + 0.5)
    : covered(L, o.x - w / 2, o.z - d / 2, o.x + w / 2, o.z + d / 2)
  return (
    clear &&
    supportedMount(L, o) &&
    lightClearance(L, o, moving) &&
    Math.abs(o.x) + w / 2 <= half + 0.1 &&
    o.z + d / 2 <= end + 0.1 &&
    o.z - d / 2 >= -5.1 &&
    (edge(o) || !(o.z <= -4.8 && Math.abs(o.x) < 1)) &&
    (!dims[o.k] ||
      !L.items.some((b) => b !== moving && b !== o && dims[b.k] && !(edge(b) && edge(o)) &&
        !canStack(b, o) && !canStack(o, b) && overlap(o, b)))
  )
}
// Rotation is an atomic edit, not a physics sweep. Prefer the original pivot;
// if blocked, search nearby contact positions without crossing structural walls.
const rotationReach = 1
const rotationTolerance = 0.000001
function crossesStructure(from, to, wall) {
  if (!edge(wall)) return false
  const normal = wall.r % 2 ? 'x' : 'z',
    along = normal === 'x' ? 'z' : 'x',
    a = from[normal] - wall[normal],
    b = to[normal] - wall[normal]
  if (a * b >= 0) return false
  const at = from[along] + (to[along] - from[along]) * a / (a - b)
  return Math.abs(at - wall[along]) <= (wall.wide ? 1 : 0.5) + rotationTolerance
}

export function fitRotation(L, item) {
  if (!item || edge(item) || item.k === 'Spawn') return null
  const rotated = { ...item, r: ((item.r || 0) + 1) % 4 }
  if (valid(L, rotated, item)) return rotated
  const [w, d] = size(rotated),
    [oldW, oldD] = size(item)
  // Include exact contact positions, not just quarter-metre nudges: narrow
  // corners, excavation edges and mixed-width modular pieces need sub-grid fits.
  const xs = new Set([item.x]), zs = new Set([item.z])
  const add = (set, value, origin) => {
    if (Math.abs(value - origin) <= rotationReach + rotationTolerance)
      set.add(Math.round(value * 1000000) / 1000000)
  }
  for (let i = -8; i <= 8; i++) {
    add(xs, item.x + i / 8, item.x)
    add(zs, item.z + i / 8, item.z)
  }
  for (const [origin, span, set] of [[item.x, w, xs], [item.z, d, zs]]) {
    for (let line = Math.floor(origin - rotationReach - span / 2); line <= Math.ceil(origin + rotationReach + span / 2); line++) {
      add(set, line - span / 2, origin)
      add(set, line + span / 2, origin)
    }
  }
  const nearby = L.items.filter((o) => {
    if (o === item || !dims[o.k]) return false
    const [bw, bd] = size(o)
    return Math.abs(o.x - item.x) <= rotationReach + (Math.max(w, oldW) + bw) / 2 &&
      Math.abs(o.z - item.z) <= rotationReach + (Math.max(d, oldD) + bd) / 2
  })
  for (const o of nearby) {
    const [bw, bd] = size(o)
    add(xs, o.x - (w + bw) / 2, item.x)
    add(xs, o.x + (w + bw) / 2, item.x)
    add(zs, o.z - (d + bd) / 2, item.z)
    add(zs, o.z + (d + bd) / 2, item.z)
    if (wallMounted(item) && o.k === 'Wall') {
      const [, normal, sign] = mountAxes(rotated.r)
      add(normal === 'x' ? xs : zs, o[normal] + sign * mountOffset(item), item[normal])
    }
  }
  const candidates = []
  for (const x of xs) for (const z of zs) {
    const distance = Math.hypot(x - item.x, z - item.z)
    if (distance <= rotationReach + rotationTolerance)
      candidates.push({ x, z, distance })
  }
  candidates.sort((a, b) => a.distance - b.distance || a.x - b.x || a.z - b.z)
  for (const { x, z } of candidates) {
    const next = { ...rotated, x, z }
    if (!nearby.some((o) => crossesStructure(item, next, o)) && valid(L, next, item))
      return next
  }
  return null
}

export function canWalk(L, x, z, { project, level = 0, flight = null, surface = false }) {
  if (surface) {
    if (Math.abs(x) > 5.74 || Math.abs(z) > 4.72) return false
    let e = project.entry
    if (project.network?.solar && x > -5.8 && x < -1.73 && z > -1.34 && z < 2.25) return false
    if (project.network?.wind && Math.hypot(x - 4, z + 0.95) < 0.66) return false
    return e.style === 'Manhole' || z > -2.98 || Math.abs(x) > (e.style === 'Hillside' ? 5 : 2.12)
  }
  if (z < -4.72) {
    if (z > -5.24 && z < -4.765 && Math.abs(x) > 0.765) return false
    if (z <= -5.24 && !moveHall(x, z, level, flight, project.levels.length)) return false
    if (z <= -5.31) return true
  } else if (Math.abs(x) > bounds(L).half - 0.26 || z > bounds(L).end - 0.28) return false
  if (z > -5.235 && !covered(L, x - 0.235, Math.max(-5, z - 0.235), x + 0.235, z + 0.235)) return false
  return !L.items.some((o) => {
    if (!dims[o.k] || (o.k == 'Door' && o.on)) return false
    let [w, d] = size(o)
    return Math.abs(x - o.x) < w / 2 + 0.235 && Math.abs(z - o.z) < d / 2 + 0.235
  })
}
function gridRectangle(L, a, b) {
  const { half, end } = bounds(L)
  const x = clamp(Math.floor(Math.min(a.x, b.x)), -half, half - 1),
    z = clamp(Math.floor(Math.min(a.z, b.z)), -5, end - 1),
    u = clamp(Math.ceil(Math.max(a.x, b.x)), x + 1, half),
    v = clamp(Math.ceil(Math.max(a.z, b.z)), z + 1, end)
  return { x, z, u, v }
}

// Include partially intersecting items, including walls along the selection
// boundary. Check mount support against the remaining walls without mutation.
export function erasePlan(L, a, b, spawn = null) {
  const { x, z, u, v } = gridRectangle(L, a, b)
  const selected = new Set(L.items.filter(o => {
    const [w, d] = size(o)
    return o.x + w / 2 > x && o.x - w / 2 < u &&
      o.z + d / 2 > z && o.z - d / 2 < v
  }))
  if ([...selected].some(edge)) {
    const remaining = { ...L, items: L.items.filter(o => !selected.has(o)) }
    for (const o of remaining.items)
      if (!supportedMount(remaining, o)) selected.add(o)
  }
  const paint = []
  for (let i = x; i < u; i++)
    for (let j = z; j < v; j++) {
      const key = [i + 0.5, j + 0.5].join(',')
      if (Object.hasOwn(L.paint, key)) paint.push(key)
    }
  return {
    x, z, u, v, items: L.items.filter(o => selected.has(o)), paint,
    spawn: !!spawn && spawn.x >= x && spawn.x < u && spawn.z >= z && spawn.z < v,
  }
}

export function region(L, tool, a, b) {
  const { half, end } = bounds(L)
  let { x, z, u, v } = gridRectangle(L, a, b)
  if (tool == 'Room' && u - x == 1 && v - z == 1) {
    x = clamp(x - 1, -half, half - 4)
    z = clamp(z - 1, -5, end - 3)
    u = x + 4
    v = z + 3
  }
  let entry = clamp(-1, x, u - 1)
  let arr = [],
    across = Math.abs(a.x - b.x) >= Math.abs(a.z - b.z)
  if (tool === 'Wall') {
    if (Math.hypot(a.x - b.x, a.z - b.z) < 0.1)
      across = Math.abs(a.z - Math.round(a.z)) <= Math.abs(a.x - Math.round(a.x))
    if (across) z = Math.round(a.z)
    else x = Math.round(a.x)
  }
  if (z === -5) entry = x <= 0 && u > 0 ? 0 : x <= -1 && u > -1 ? -1 : null
  for (let i = x; i < u; i++)
    if (tool != 'Wall' || across) {
      arr.push({ x: i + 0.5, z, r: 0, k: tool == 'Room' && i === entry ? 'Door' : 'Wall' })
      if (tool == 'Room')
        arr.push({
          x: i + 0.5,
          z: v,
          r: 0,
          k: z === -5 && entry === null && i === Math.floor((x + u) / 2) ? 'Door' : 'Wall',
        })
    }
  for (let i = z; i < v; i++)
    if (tool != 'Wall' || !across) {
      arr.push({ x, z: i + 0.5, r: 1, k: 'Wall' })
      if (tool == 'Room') arr.push({ x: u, z: i + 0.5, r: 1, k: 'Wall' })
    }
  return { x, z, u, v, arr }
}
// The preview and committed construction share these checks.
export function regionError(L, tool, { x, z, u, v, arr }) {
  if (tool !== 'Wall' && !covered(L, x, z, u, v)) return 'Dig the entire area first'
  if (tool === 'Room' && (u - x < 2 || v - z < 2)) return 'Drag at least two squares in each direction'
  if (tool !== 'Floor' && arr.some(a => L.items.some(o =>
    o.wide && o.r % 2 !== a.r % 2 && Math.abs(o.x - a.x) + Math.abs(o.z - a.z) === 0.5
  ))) return 'Leave the double opening clear'
  if (tool !== 'Floor' && arr.some(a => !valid(L, a))) return 'Build on dug ground clear of furniture'
  return null
}
// Corner handles sit in the centers of the outermost cells. Dragging any handle
// keeps its opposite corner fixed; taps elsewhere adjust the nearest corner.
export function roomCorners({ x, z, u, v }) {
  return [
    { x: x + 0.5, z: z + 0.5 }, { x: u - 0.5, z: z + 0.5 },
    { x: u - 0.5, z: v - 0.5 }, { x: x + 0.5, z: v - 0.5 },
  ]
}
export function roomResizeAnchor(plan, p) {
  const corners = roomCorners(plan)
  let nearest = 0
  for (let i = 1; i < corners.length; i++)
    if (Math.hypot(corners[i].x - p.x, corners[i].z - p.z) <
        Math.hypot(corners[nearest].x - p.x, corners[nearest].z - p.z)) nearest = i
  return corners[(nearest + 2) % 4]
}
export function touchRoomPlan(L, anchor, end, resizing = false) {
  const { half, end: back } = bounds(L)
  const cell = p => ({
    x: clamp(Math.floor(p.x), -half, half - 1) + 0.5,
    z: clamp(Math.floor(p.z), -5, back - 1) + 0.5,
  })
  const a = cell(anchor), b = cell(end)
  // During resizing, prevent collapsing either dimension into one tile.
  if (resizing) {
    if (a.x === b.x) b.x += a.x + 1 < half ? 1 : -1
    if (a.z === b.z) b.z += a.z + 1 < back ? 1 : -1
  }
  return region(L, 'Room', a, b)
}
export function edgeAt(L, x, z, r) {
  return L.items.find(
    (o) =>
      edge(o) &&
      o.r % 2 === r % 2 &&
      (r % 2
        ? o.x === x && Math.abs(o.z - z) < (o.wide ? 1 : 0.5)
        : o.z === z && Math.abs(o.x - x) < (o.wide ? 1 : 0.5)),
  )
}
function shifted(o, d) {
  return { x: o.x + (o.r % 2 ? 0 : d), z: o.z + (o.r % 2 ? d : 0), r: o.r }
}
function extension(L, o, point) {
  const axis = o.r % 2 ? 'z' : 'x'
  const first = point[axis] < o[axis] ? -1 : 1
  for (const d of [first, -first]) {
    const p = shifted(o, d),
      neighbor = edgeAt(L, p.x, p.z, o.r)
    if (neighbor?.k !== 'Wall') continue
    const mid = shifted(o, d / 2)
    if (
      L.items.some(
        (b) => edge(b) && b.r % 2 !== o.r % 2 && Math.abs(b.x - mid.x) + Math.abs(b.z - mid.z) === 0.5,
      )
    )
      continue
    return { mid, neighbor }
  }
}
export function openingStyle(o) {
  return {
    wide: !!o.wide,
    frame: o.frame || (o.build === 'Concrete' || o.build === 'Reinforced' ? 'Steel' : 'Wood'),
    laminated: !!o.laminated,
  }
}
export function fitOpening(L, o, k, config, p, beforeEdit = () => {}) {
  if (!o || !edge(o)) return rejected('Tap a wall section first')
  if (config.wide && o.k !== 'Wall' && o.k !== k && !o.wide)
    return rejected('Choose a pair of wall sections clear of other openings')
  const next = { ...o, k, ...config }
  if (k !== 'Window') delete next.laminated
  let extra, restore
  if (config.wide && !o.wide) {
    const join = extension(L, o, p)
    if (!join) return rejected('Needs two adjoining wall sections · Keep corners and openings clear')
    extra = join.neighbor
    Object.assign(next, join.mid)
  } else if (!config.wide && o.wide) {
    const axis = o.r % 2 ? 'z' : 'x',
      offset = p[axis] < o[axis] ? -0.5 : 0.5
    Object.assign(next, shifted(o, offset))
    restore = { ...shifted(o, -offset), k: 'Wall', build: o.build }
  }
  if (k !== o.k || config.wide !== !!o.wide) delete next.on
  if (config.frame !== openingStyle(o).frame || o.k !== k) delete next.c
  beforeEdit()
  if (extra) L.items.splice(L.items.indexOf(extra), 1)
  if (restore) L.items.push(restore)
  L.items[L.items.indexOf(o)] = next
  return { item: next }
}
function rejected(error) {
  return { error }
}
export function entrancePlan(L) {
  const cells = [-0.5, 0.5].map((x) => edgeAt(L, x, -5, 0))
  const hasDoor = cells.some((o) => o?.k === 'Door')
  const doorIndex = cells[1] ? 0 : 1
  return cells.flatMap((o, i) =>
    o ? [] : [{ x: i - 0.5, z: -5, r: 0, k: !hasDoor && i === doorIndex ? 'Door' : 'Wall' }],
  )
}
