import { bounds } from './excavation.js'
// Keep the original framing and world coordinates in one place for picking and rendering.
export function frameBuilder(
  cam,
  L,
  { surface, zoom, atTitle, compact, pan, angle, top, innerWidth, innerHeight },
) {
  let { width, depth, end } = bounds(L)
  let factor = surface ? 1 : Math.max(width / 12, depth / 10)
  let scale = (Math.max(24 / innerWidth, 16.6 / Math.max(260, innerHeight - 195)) * factor) / zoom
  let w = (innerWidth * scale) / 2,
    h = (innerHeight * scale) / 2,
    offset = (innerWidth < 700 ? 23 : 43) * scale
  if (!atTitle && compact) {
    const short = innerHeight <= 610
    scale = (Math.max(20 / innerWidth, 14 / Math.max(185, innerHeight - (short ? 146 : 330))) * factor) / zoom
    w = (innerWidth * scale) / 2
    h = (innerHeight * scale) / 2
    offset = (short ? 19 : 16) * scale
  }
  if (atTitle) {
    const mobile = innerWidth < 760 && innerHeight > 610
    const unit = mobile
      ? Math.max(23 / innerWidth, 21 / innerHeight)
      : Math.max(31 / innerWidth, 18 / innerHeight)
    w = (innerWidth * unit) / 2
    h = (innerHeight * unit) / 2
    offset = mobile ? h * 0.48 : 0
  }
  Object.assign(cam, {
    left: -w,
    right: w,
    top: h - offset + (surface ? 0 : 1.1),
    bottom: -h - offset + (surface ? 0 : 1.1),
  })
  if (atTitle && (innerWidth >= 760 || innerHeight <= 610)) {
    cam.left -= 0.32 * w
    cam.right -= 0.32 * w
  }
  let center = pan.clone()
  if (!surface) center.z += (end - 5) / 2
  cam.position
    .set(Math.sin(angle) * 28, top ? 220 : 22, Math.cos(angle) * 28)
    .multiplyScalar(factor)
    .add(center)
  cam.far = 950
  cam.lookAt(center)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
}
