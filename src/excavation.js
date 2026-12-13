// Bit 16 is always x = 0. Expansion never changes the origin of a save.
export const MAX_LEVELS = 100,
  GOAL = 12,
  MAX_GROWTH = 5
export const fresh = () => ({ items: [], paint: {}, growth: 0, rows: [] })
export function bounds(l) {
  const extra = (l.growth || 0) * 4
  return { half: 6 + extra / 2, end: 5 + extra, width: 12 + extra, depth: 10 + extra }
}
export function open(l, x, z) {
  return (
    x >= -16 && x < 16 && z >= -5 && z < 25 && !!(l.rows[Math.floor(z) + 5] & (1 << (Math.floor(x) + 16)))
  )
}
export function dig(l, x, z, u, v) {
  const { half, end } = bounds(l)
  let added = 0
  for (let j = Math.max(-5, z); j < Math.min(end, v); j++)
    for (let i = Math.max(-half, x); i < Math.min(half, u); i++) {
      if (!open(l, i, j)) {
        l.rows[j + 5] = (l.rows[j + 5] | (1 << (i + 16))) >>> 0
        added++
      }
    }
  return added
}
export function count(l) {
  let n = 0
  for (let row of l.rows)
    while (row) {
      row &= row - 1
      n++
    }
  return n
}
export function covered(l, x, z, u, v) {
  for (let i = Math.floor(x + 0.0001); i < Math.ceil(u - 0.0001); i++)
    for (let j = Math.floor(z + 0.0001); j < Math.ceil(v - 0.0001); j++) if (!open(l, i, j)) return false
  return true
}
export function migrate(p) {
  const untouched =
    p.levels.length <= 2 && !p.spawn && !p.levels.some((l) => l.items.length || Object.keys(l.paint).length)
  if (!p.levels[0].rows && untouched) p.levels = [fresh()]
  for (let l of p.levels)
    if (!l.rows) {
      l.rows = []
      l.growth = 0
      dig(l, -6, -5, 6, 5)
    }
  return p
}
export function ready(p) {
  return p.levels.length < MAX_LEVELS && count(p.levels.at(-1)) >= GOAL
}
export function unlock(p) {
  if (!ready(p)) return false
  p.levels.push(fresh())
  return true
}
export function expand(l) {
  if (l.growth >= MAX_GROWTH) return false
  l.growth++
  return true
}
