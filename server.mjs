import { createServer } from 'node:http'
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'

const root = import.meta.dirname
const pub = join(root, 'public')
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg' }

const dataFile = (entity) => join(root, 'data', entity + '.json')
const load = (entity) =>
  existsSync(dataFile(entity)) ? JSON.parse(readFileSync(dataFile(entity), 'utf8')) : { records: [], rev: 0, seeded: false }
function save(entity, store) {
  writeFileSync(dataFile(entity) + '.tmp', JSON.stringify(store, null, 2))
  renameSync(dataFile(entity) + '.tmp', dataFile(entity))
}
const send = (res, status, body) =>
  res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body))

async function api(req, res, entity, action) {
  const store = load(entity)
  if (req.method === 'GET' && !action) return send(res, 200, store)
  if (req.method !== 'POST' || !action) return send(res, 404, { message: 'Not found' })

  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 5e6) return send(res, 413, { message: 'Too large' })
  }
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return send(res, 400, { message: 'Invalid JSON' })
  }

  if (action === 'seed') {
    if (store.seeded) return send(res, 200, { seeded: false })
    save(entity, { records: body.records ?? [], rev: store.rev + 1, seeded: true })
    return send(res, 200, { seeded: true })
  }
  const id = body.op === 'delete' ? body.id : body.record?.id
  if (!['upsert', 'delete'].includes(body.op) || !id) return send(res, 400, { message: 'Invalid operation' })
  const index = store.records.findIndex((r) => r.id === id)
  if (body.op === 'delete') {
    if (index >= 0) store.records.splice(index, 1)
  } else if (index >= 0) store.records[index] = body.record
  else store.records.push(body.record)
  save(entity, { ...store, rev: store.rev + 1, seeded: true })
  send(res, 200, { ok: true })
}

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    const match = path.match(/^\/public\/data\/\d+\/([A-Za-z]\w{0,63})(?:\/(seed|ops))?$/)
    if (match) return await api(req, res, match[1], match[2])

    const file = resolve(pub, '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(pub + sep) || !types[extname(file)] || !existsSync(file)) return send(res, 404, { message: 'Not found' })
    res.writeHead(200, { 'Content-Type': types[extname(file)] }).end(readFileSync(file))
  } catch (error) {
    console.error(error)
    if (!res.headersSent) send(res, 500, { message: 'Server error' })
  }
}).listen(process.env.PORT ?? 4600, process.env.HOST ?? '127.0.0.1', function () {
  console.log(`http://localhost:${this.address().port}`)
})
