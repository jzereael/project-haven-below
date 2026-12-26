import { names, colors, modes, jobs, routes, rooms, forecast, orders, order, resolveDay } from './campaign.js'

function node(parent, tag, cls = '', html = '') {
  const e = document.createElement(tag)
  e.className = cls
  e.innerHTML = html
  parent.append(e)
  return e
}
export function modeSelector(dlg, button) {
  const box = node(dlg, 'div', 'departure')
  dlg.querySelector('input').after(box)
  const choice = { mode: 'Sandbox', layout: 'Dormitory' }
  function draw() {
    box.replaceChildren()
    const row = node(box, 'div', 'opsRow')
    for (const mode of Object.keys(modes))
      button(
        row,
        mode,
        null,
        () => {
          choice.mode = mode
          draw()
        },
        mode,
        choice.mode === mode,
      )
    node(box, 'p', '', modes[choice.mode])
    if (choice.mode !== 'Sandbox') {
      node(box, 'strong', '', 'Starting layout')
      const layouts = node(box, 'div', 'opsRow')
      for (const layout of ['Dormitory', 'Lounge'])
        button(
          layouts,
          layout,
          null,
          () => {
            choice.layout = layout
            draw()
          },
          layout + (layout === 'Lounge' ? ' · pool table' : ' · 3 beds'),
          layout === choice.layout,
        )
    }
  }
  draw()
  return choice
}
export function browse(dlg, button, groups, thumbs, choose) {
  dlg.classList.add('ops')
  const q = node(dlg, 'input')
  q.type = 'search'
  q.placeholder = 'Search all items'
  q.setAttribute('aria-label', 'Search furniture')
  const filters = node(dlg, 'div', 'filters'),
    results = node(dlg, 'div', 'results')
  const list = ['Furnish', 'Decor', 'Lights', 'Systems'].flatMap((c) => groups[c].map((k) => [c, k]))
  function show(room) {
    results.replaceChildren()
    for (const b of filters.children) b.classList.toggle('active', b.title === room)
    for (const [c, k] of list) {
      if (room !== 'All' && !(rooms[room]?.test(k) || room === c)) continue
      if (!k.toLowerCase().includes(q.value.trim().toLowerCase())) continue
      button(
        results,
        'Place ' + k,
        null,
        () => {
          dlg.close()
          choose(c, k)
        },
        '<img alt="" src="' + thumbs[k] + '">' + k,
      )
    }
    if (!results.childElementCount) node(results, 'p', '', 'No matching items')
  }
  for (const room of [...Object.keys(rooms), 'Decor', 'Lights', 'Systems', 'All'])
    button(
      filters,
      room,
      null,
      () => {
        q.value = ''
        show(room)
      },
      room,
    )
  q.oninput = () => show('All')
  show('Bedroom')
}
export function operations({ dlg, button, p, online, save, refresh, restart }) {
  dlg.classList.add('ops')
  const r = p.run
  const body = node(dlg, 'div')
  function draw() {
    const top = dlg.scrollTop
    body.replaceChildren()
    const f = forecast(p, online)
    const hero = node(
      body,
      'div',
      'dispatch',
      '<small>' +
        r.mode.toUpperCase() +
        ' &nbsp; / &nbsp; DAY ' +
        r.day +
        ' OF ' +
        f.limit +
        '</small><h2>' +
        (r.result || (f.attack ? 'Incoming ' + (r.day % 2 ? 'raiders' : 'swarm') : 'Quiet night')) +
        '</h2>' +
        r.log,
    )
    const metrics = node(hero, 'div', 'metrics')
    for (const [key, val] of Object.entries({ Food: r.food, Scrap: r.scrap, Morale: r.morale, Gate: r.gate }))
      node(metrics, 'div', '', key + '<strong>' + val + '</strong>')
    if (r.result) {
      button(body, 'New campaign', null, restart, 'New game', 'active')
      return
    }
    function update(fn) {
      fn()
      save()
      draw()
    }
    const crew = node(body, 'div', 'assignment')
    names.forEach((name, i) => {
      const row = node(crew, 'div', 'opsRow')
      node(row, 'b', '', '<i style="background:' + colors[i] + '"></i>' + name)
      for (const job of jobs)
        button(row, name + ' ' + job, null, () => update(() => (r.jobs[i] = job)), job, r.jobs[i] === job)
    })
    node(body, 'h4', '', 'Expedition route')
    const map = node(body, 'div', 'opsRow route')
    routes.forEach((route, i) =>
      button(
        map,
        route,
        null,
        () => update(() => (r.route = i)),
        route + '<small>' + ['+1 per forager', '+2 per salvager', '+2 defense'][i] + '</small>',
        r.route === i,
      ),
    )
    const preview = node(body, 'div', 'forecast')
    node(
      preview,
      'strong',
      '',
      'Threat ' +
        f.attack +
        ' / Defense ' +
        f.defense +
        ' · ' +
        (f.damage ? '−' + f.damage + ' gate' : 'Safe tonight'),
    )
    node(
      preview,
      'div',
      'track',
      '<div style="width:' + Math.min(100, (100 * f.defense) / Math.max(1, f.attack)) + '%"></div>',
    )
    node(
      preview,
      'div',
      '',
      'Food +' +
        f.food +
        ' / −' +
        f.need +
        ' · Scrap +' +
        f.scrap +
        ' · Morale → ' +
        f.morale +
        (f.shortage ? ' · Missing ' + f.shortage + ' meals' : ''),
    )
    button(
      body,
      'End day',
      null,
      () => {
        resolveDay(p, online)
        refresh()
        draw()
        dlg.scrollTop = 0
      },
      'End day ' + r.day + ' →',
    ).className = 'primary'
    node(body, 'h4', '', 'Gate works · Armor ' + r.armor + '/3' + (r.trap ? ' · Trap armed' : ''))
    let row = node(body, 'div', 'opsRow')
    for (const [key, [cost, allowed, desc]] of Object.entries(orders(r))) {
      if (key === 'Orchard co-op') {
        node(body, 'h4', '', r.trade ? 'Trade complete' : 'Barter · One trade per day')
        row = node(body, 'div', 'opsRow')
      }
      button(
        row,
        key,
        null,
        () => update(() => order(r, key)),
        key + (cost ? ' · ' + cost : '') + '<small>' + desc + '</small>',
      ).disabled = !allowed || r.scrap < cost
    }
    node(
      body,
      'p',
      'fieldNotes',
      'Beds ' +
        f.beds +
        '/3 · Recreation ' +
        (f.rec ? 'ready' : 'missing') +
        ' · Entry ' +
        (f.door ? 'secured' : 'exposed') +
        '<br>Keep gate and morale above zero. Each guard adds 3 defense. Each unblocked threat costs 10 gate. Rest restores 12 morale. Missing beds cost 8 each, missed meals cost 12. A piano, darts or pool table adds 4 morale. Online stoves and hydroponics supply food, a working wall toilet improves morale and a powered security console adds 2 defense. Use a pool table or darts in Explore for up to 6 extra morale once a day. Gate upgrades cost scrap. Building is free. Ending the day clears builder undo history.',
    )
    dlg.scrollTop = top
  }
  draw()
}
