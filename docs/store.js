// Serves the demo's data API in the browser: seed data from data/*.json, edits kept in localStorage.
const realFetch = window.fetch.bind(window)
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status })

window.fetch = async (input, init) => {
  const match = String(input).match(/^\/public\/data\/\d+\/(\w+)(?:\/(seed|ops))?$/)
  if (!match) return realFetch(input, init)
  const [, entity, action] = match
  const key = 'akooon-demo:' + entity
  const saved = localStorage.getItem(key)
  let store = saved && JSON.parse(saved)
  if (!store) {
    const file = await realFetch(`data/${entity}.json`)
    store = file.ok ? await file.json() : { records: [], rev: 0, seeded: false }
  }
  if (!action) return reply(store)

  const body = JSON.parse(init.body)
  if (action === 'seed') {
    if (store.seeded) return reply({ seeded: false })
    store.records = body.records ?? []
  } else {
    const id = body.op === 'delete' ? body.id : body.record.id
    const index = store.records.findIndex((record) => record.id === id)
    if (body.op === 'delete') {
      if (index >= 0) store.records.splice(index, 1)
    } else if (index >= 0) store.records[index] = body.record
    else store.records.push(body.record)
  }
  store.seeded = true
  store.rev += 1
  try {
    localStorage.setItem(key, JSON.stringify(store))
  } catch {
    return reply({ message: 'Browser storage is full' }, 507)
  }
  return reply(action === 'seed' ? { seeded: true } : { ok: true })
}
