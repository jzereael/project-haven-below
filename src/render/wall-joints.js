// A junction belongs to the through-running axis, or X when both axes
// have equal priority. Only the owner fills the corner square; the other
// axis stops at its face. This avoids overlapping coplanar surfaces.
const epsilon = 1e-6
const axisOf = (wall) => (wall.r || 0) % 2 ? 'z' : 'x'
const halfLength = (wall) => wall.wide ? 1 : 0.5
const close = (a, b) => Math.abs(a - b) < epsilon

export function wallSpan(wall, items, depth, accepts = (o) => o.k === 'Wall') {
  const axis = axisOf(wall)
  const half = halfLength(wall)
  const extension = (side) => {
    const joint = { x: wall.x, z: wall.z }
    joint[axis] += side * half
    let straight = false, across = 0
    for (const other of items) {
      if (other === wall || !accepts(other)) continue
      const a = axisOf(other), n = a === 'x' ? 'z' : 'x'
      if (!close(other[n], joint[n]) ||
          !close(Math.abs(other[a] - joint[a]), halfLength(other))) continue
      if (a === axis) straight = true
      else across++
    }
    if (!across) return 0
    const otherThrough = across > 1
    const owns = straight !== otherThrough ? straight : axis === 'x'
    return owns ? (straight ? 0 : depth / 2) : -depth / 2
  }
  const low = extension(-1), high = extension(1)
  // Three.js positive local X points toward negative world Z at r=1.
  const rotation = ((wall.r || 0) % 4 + 4) % 4
  const direction = rotation === 0 || rotation === 3 ? 1 : -1
  return { length: 2 * half + low + high, center: direction * (high - low) / 2 }
}
