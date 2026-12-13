export function readGame(storage) {
  const data = JSON.parse(storage.getItem('haven') || 'null') || {
    slot: 0,
    projects: [],
    speed: 3,
    sense: 2,
    vol: 30,
  }
  if (!Array.isArray(data.projects)) throw Error('Unreadable saves')
  data.saves ??= []
  if (data.version !== 2) {
    const active = data.projects[data.slot]
    data.projects.forEach((p, i) => {
      p.name = 'Plot ' + (i + 1)
    })
    data.projects = data.projects.filter(
      (p) =>
        p.spawn ||
        p.entry ||
        p.network ||
        p.levels.length > 1 ||
        p.levels.some((l) => l.items.length || l.rows?.length || l.growth || Object.keys(l.paint).length),
    )
    data.slot = Math.max(0, data.projects.indexOf(active))
    data.version = 2
  }
  return data
}
export function uniqueName(list, name) {
  let n = name,
    i = 2
  while (list.some((p) => p.name === n)) n = name + ' (' + i++ + ')'
  return n
}
export function checkpoint(p, name, now = Date.now()) {
  return { ...structuredClone(p), name, modified: now }
}
export function addGame(db, source, name) {
  const p = checkpoint(source, uniqueName(db.projects, name))
  db.slot = db.projects.push(p) - 1
  return p
}
export function removeSave(db, list, index) {
  list.splice(index, 1)
  if (list === db.projects) {
    if (index === db.slot)
      db.slot = list.reduce((n, p, i) => ((p.modified || 0) > (list[n].modified || 0) ? i : n), 0)
    else if (index < db.slot) db.slot--
  }
}
