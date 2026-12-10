// credshed-gui browser smoke test against the mock API (tests/mock-api/server.mjs).
// Usage: node tests/e2e/smoke.mjs <base url> <out dir>
// Needs Google Chrome and playwright-core (npm i --no-save playwright-core@1.65.2); start the app with
// npm run build && node tests/mock-api/server.mjs 8787 dist, then run against http://127.0.0.1:8787.
import { chromium } from 'playwright-core'
import fs from 'node:fs'
const [base, out] = [process.argv[2], process.argv[3]]
fs.mkdirSync(out, { recursive: true })
const results = []; const ok = (name, pass, detail = '') => { results.push({ name, pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'} ${name} ${detail}`) }
const browser = await chromium.launch({ channel: 'chrome', headless: true })
const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1400, height: 1000 } })
const external = []
await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname !== '127.0.0.1') { if (!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) external.push(u.href); return r.abort() } return r.continue() })
const page = await ctx.newPage()
const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
const shot = n => page.screenshot({ path: `${out}/${n}.png`, fullPage: true })
const nonBlank = sel => page.$$eval(sel, cs => cs.map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n }))
const HIBP = JSON.stringify([{ Name: 'ExampleLeak', Domain: 'example.com', Title: 'example.com 2019 leak' }])

// 1 login page renders; bad password fails; good password logs in
await page.goto(`${base}/login`); await page.waitForSelector('#login-button'); await shot('01-login')
await page.fill('#login-username', 'demo'); await page.fill('#login-password', 'wrong'); await page.click('#login-button')
ok('login: bad password shows failure', await page.waitForSelector('#login_failed', { timeout: 5000 }).then(() => true, () => false))
await page.fill('#login-password', 'demo'); await page.click('#login-button'); await page.waitForURL(`${base}/`, { timeout: 5000 }).catch(() => {})
ok('login: good password stores token and lands on /', (await page.evaluate(() => localStorage.getItem('access_token'))) === 'mock-token' && new URL(page.url()).pathname === '/')
await page.evaluate(h => localStorage.setItem('hibp', h), HIBP)

// 2 search
await page.fill('#search-input', 'example.com'); await page.click('#credshed-search')
await page.waitForSelector('#results-accounts tr:nth-child(2)', { timeout: 5000 }).catch(() => {})
const rows = await page.$$eval('#results-accounts tr', t => t.length); ok('search: 3 result rows + header', rows === 4, `rows=${rows}`)
const statsText = await page.textContent('.stats-container').catch(() => ''); ok('search: stats line', /4 results \(3 unique\)/.test(statsText || ''), (statsText || '').trim().split('\n')[0])
await shot('02-search')

// 3 source modal
await page.click('#results-accounts tr:nth-child(2) td'); await page.waitForSelector('#modal .account-stats a', { timeout: 5000 }).catch(() => {})
const srcLinks = await page.$$eval('#modal .account-stats a', a => a.map(x => x.textContent.trim())); ok('modal: lists the account sources', srcLinks.length === 2, JSON.stringify(srcLinks))
await shot('03-modal'); await page.click('#modal button.close').catch(() => {})

// 4 CSV download
const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }).catch(() => null), page.click('.search-buttons button:first-child')])
const csv = dl ? fs.readFileSync(await dl.path(), 'utf8') : ''; ok('download: CSV with 3 accounts', csv.split('\n').filter(Boolean).length === 4, dl ? dl.suggestedFilename() : 'no download')

// 5 source page: 3 bar charts (2 with data drawn), hibp match
await page.goto(`${base}/source/1`); await page.waitForTimeout(1500)
const bars = await nonBlank('canvas.credshed-barchart'); ok('source: bar charts drawn', bars.filter(n => n > 0).length >= 2, JSON.stringify(bars))
ok('source: name shown', (await page.textContent('#source-barcharts h3')) === 'example.com 2019 leak')
await page.click('.hibp-toggle'); ok('source: hibp best match', /ExampleLeak/.test(await page.textContent('.hibp').catch(() => '')))
await shot('04-source')

// 6 query stats pie chart
await page.goto(`${base}/query/example.com`); await page.waitForTimeout(1500)
const pies = await nonBlank('canvas.credshed-piechart'); ok('query: pie chart drawn', pies.length === 1 && pies[0] > 0, JSON.stringify(pies))
await shot('05-query')

const errors16 = errors.filter(e => !/Failed to load resource/.test(e))
// 7 expired token -> login redirect
await page.evaluate(() => localStorage.setItem('access_token', 'expired')); await page.goto(`${base}/source/1`)
await page.waitForURL(/\/login\?url=/, { timeout: 5000 }).catch(() => {}); ok('401: redirects to /login?url=', /\/login\?url=/.test(page.url()))

// 8 post-login redirect target (security: javascript: URL must not run)
await page.goto(`${base}/login?url=${encodeURIComponent('javascript:window.__xss=1;void 0')}`)
await page.fill('#login-username', 'demo'); await page.fill('#login-password', 'demo'); await page.click('#login-button'); await page.waitForTimeout(1500)
const xss = await page.evaluate(() => window.__xss === 1).catch(() => false); ok('security: ?url=javascript: does not execute after login', !xss, xss ? 'EXECUTED' : 'not executed')

// 9 post-login redirect target (security: a same-origin path resolving to // must not leave the site)
await page.evaluate(() => localStorage.removeItem('access_token'))
await page.goto(`${base}/login?url=${encodeURIComponent('/.//evil.example/x')}`)
await page.fill('#login-username', 'demo'); await page.fill('#login-password', 'demo'); await page.click('#login-button'); await page.waitForTimeout(1500)
const host = new URL(page.url()).hostname; ok('security: ?url=/.//host stays on the site after login', host === '127.0.0.1', page.url())

ok('no external requests except theme fonts (hibp seeded)', external.length === 0, JSON.stringify(external))
ok('no page errors in steps 1-6', errors16.length === 0, JSON.stringify(errors16).slice(0, 300))
fs.writeFileSync(`${out}/results.json`, JSON.stringify({ base, results, errors, external }, null, 2))
await browser.close()
const failed = results.filter(r => !r.pass).length; console.log(`${results.length - failed}/${results.length} PASS`); process.exit(failed ? 1 : 0)
