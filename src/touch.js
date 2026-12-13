// Screen coordinates stay in CSS pixels, independent of render resolution.
export function stickVector(x, y, radius) {
  const distance = Math.hypot(x, y)
  const amount = Math.max(0, Math.min(1, (distance / radius - 0.1) / 0.9))
  return distance ? { x: (x / distance) * amount, y: (y / distance) * amount } : { x: 0, y: 0 }
}
export function pair([a, b]) {
  const dx = b.clientX - a.clientX,
    dy = b.clientY - a.clientY
  return {
    clientX: a.clientX + dx / 2,
    clientY: a.clientY + dy / 2,
    span: Math.max(12, Math.hypot(dx, dy)),
    angle: Math.atan2(dy, dx),
  }
}
export function twist(start, end) {
  const delta = end - start
  return Math.atan2(Math.sin(delta), Math.cos(delta))
}
