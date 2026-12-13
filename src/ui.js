import { createElement } from 'lucide'
export const $ = (q) => document.querySelector(q),
  icon = (i) => createElement(i).outerHTML
export function makeButtonFactory(tone) {
  return function button(parent, name, i, fn, label = '', active = false, id = '') {
    let b = document.createElement('button')
    b.title = name
    b.setAttribute('aria-label', name)
    b.innerHTML = (i ? icon(i) : '') + label
    b.className = active ? 'active' : ''
    if (id) b.id = id
    b.onclick = () => {
      tone()
      fn()
      b.blur()
    }
    parent.append(b)
    return b
  }
}
export function clear(q) {
  let e = $(q)
  e.replaceChildren()
  return e
}
export function escapeText(str) {
  let node = document.createElement('span')
  node.textContent = str
  return node.innerHTML
}
