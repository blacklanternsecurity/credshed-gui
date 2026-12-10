// Mock credshed-api for local smoke tests. Synthetic data only.
// Shapes follow credshed-api lib/app.py and what the GUI reads.
// Usage: node tests/mock-api/server.mjs [port] [static dist dir]
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const port = Number(process.argv[2] || 8787)
const dist = process.argv[3] ? path.resolve(process.argv[3]) : null
const TOKEN = 'mock-token'

const accounts = [
  { id: 'a1', e: 'alice@example.com', u: '', p: 'Winter2020!', h: [], m: '', s: [1, 2] },
  { id: 'a2', e: 'bob@example.com', u: 'bob', p: '', h: ['5f4dcc3b5aa765d61d8327deb882cf99'], m: 'note', s: [2] },
  { id: 'a3', e: 'carol@example.com', u: '', p: 'hunter2', h: [], m: '', s: [1] },
]
const sources = {
  1: { source_id: 1, _id: 'src1', name: 'example.com 2019 leak', top_domains: { 'example.com': 120, 'example.org': 40, 'example.net': 12 },
       top_password_basewords: { winter: 30, summer: 22, password: 18 }, top_misc_basewords: { note: 5 }, total_accounts: 172, unique_accounts: 160 },
  2: { source_id: 2, _id: 'src2', name: 'pastebin 2020', top_domains: { 'example.com': 9, 'example.org': 4 },
       top_password_basewords: { hunter: 3 }, top_misc_basewords: {}, total_accounts: 13, unique_accounts: 13 },
}

function json(res, code, body) {
  res.writeHead(code, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}
function authed(req) { return req.headers.authorization === `Bearer ${TOKEN}` }
function readBody(req) {
  return new Promise(r => { let b = ''; req.on('data', c => (b += c)); req.on('end', () => { try { r(JSON.parse(b || '{}')) } catch { r({}) } }) })
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ico': 'image/x-icon', '.svg': 'image/svg+xml',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.eot': 'application/vnd.ms-fontobject', '.map': 'application/json' }

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const p = url.pathname
  if (p.startsWith('/api/')) {
    const r = p.slice(4)
    if (r === '/auth' && req.method === 'POST') {
      const b = await readBody(req)
      return b.username === 'demo' && b.password === 'demo'
        ? json(res, 200, { login: true, access_token: TOKEN }) : json(res, 401, { login: false })
    }
    if (!authed(req)) return json(res, 401, { msg: 'Missing Authorization Header' })
    if (r === '/search' && req.method === 'POST') {
      const b = await readBody(req)
      const hits = accounts.filter(a => JSON.stringify(a).includes(String(b.query || '').trim()))
      return json(res, 200, { accounts: hits, stats: { total_count: hits.reduce((n, a) => n + a.s.length, 0), unique_count: hits.length,
        sources_searched: 2, accounts_searched: 185, elapsed: '0.01' } })
    }
    let m
    if (/^\/search_stats\/.+$/.test(r) && req.method === 'GET')
      return json(res, 200, { report: { 'example.com 2019 leak': 2, 'pastebin 2020': 1 }, elapsed: '0.01' })
    if ((m = r.match(/^\/source\/(\d+)$/)) && req.method === 'GET')
      return sources[m[1]] ? json(res, 200, { report: sources[m[1]], elapsed: '0.01' }) : json(res, 400, { error: 'no such source' })
    if (/^\/export_csv\/.+$/.test(r) && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename=credshed_mock.csv' })
      return res.end('email,username,password\n' + accounts.map(a => `${a.e},${a.u},${a.p}`).join('\n') + '\n')
    }
    return json(res, 404, { error: 'not found' })
  }
  if (!dist) { res.writeHead(404); return res.end() }
  let f = path.join(dist, decodeURIComponent(p))
  if (!f.startsWith(dist) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(dist, 'index.html') // SPA history fallback
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' })
  fs.createReadStream(f).pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`mock credshed-api on http://127.0.0.1:${port}${dist ? ' serving ' + dist : ''}`))
