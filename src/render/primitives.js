import * as T from 'three'
const cube = new T.BoxGeometry(),
  stone = new T.DodecahedronGeometry(),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 12),
  pine = new T.ConeGeometry(0.5, 1, 8),
  mats = {}
function mesh(g, c, x, y, z, w, h, d, geo = cube) {
  let m = new T.Mesh(
    geo,
    c.isMaterial ? c : (mats[c] ??= new T.MeshStandardMaterial({ color: c, flatShading: true })),
  )
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  m.castShadow = m.receiveShadow = true
  g.add(m)
  return m
}
const dark = '#344342',
  wood = '#aa7049',
  oak = '#d5a46d',
  ivory = '#f6ebce',
  gold = '#eca746',
  glow = new T.MeshBasicMaterial({ color: 0xffea9a })
const concrete = '#94a097',
  steel = '#344744',
  trim = '#f7b64e',
  tread = '#be8c58'
export {
  cube,
  stone,
  cyl,
  pine,
  mats,
  mesh,
  dark,
  wood,
  oak,
  ivory,
  gold,
  glow,
  concrete,
  steel,
  trim,
  tread,
}
