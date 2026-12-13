// Landing geometry and first-person traversal use the same dimensions.
export const rise = 3,
  start = 2.4,
  end = 4.8,
  turn = 6.15,
  split = -6.6
export const side = (i) => (i % 2 ? -1 : 1)
export function moveHall(x, z, floor, flight, count) {
  const u = Math.abs(x),
    sign = Math.sign(x)
  if (z < -7.9 || u > turn - 0.24 || (z > -5.24 && u > 1.04)) return null
  if (u <= start) {
    if (flight != null) {
      if (sign !== side(flight)) return null
      floor = flight + (z < split ? 1 : 0)
    }
    return { floor, flight: null, y: -rise * floor }
  }
  if (flight == null) {
    flight = floor - (z < split ? 1 : 0)
    if (flight < 0 || flight >= count - 1 || side(flight) !== sign) return null
  }
  if (sign !== side(flight) || (u < end + 0.24 && Math.abs(z - split) < 0.24)) return null
  const t = Math.min(1, (u - start) / (end - start))
  return { floor, flight, y: -rise * (flight + (z < split ? 1 - t / 2 : t / 2)) }
}
export function defaults(p) {
  p.entry ??= { style: 'Bunker', door: 'Reinforced', paint: '#437565' }
  return p
}
