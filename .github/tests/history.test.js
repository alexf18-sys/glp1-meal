// Regression tests for saved history: missed days, repeated sessions and logs, time zones, clock changes, sync.
// Run from the repo root:  node .github/tests/history.test.js [words from a test name]
// Needs Playwright with Chromium. Serves this checkout itself; GitHub and claude.ai are simulated, nothing leaves the machine.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const H = require('./fake-history'), ROOT = process.env.APP_ROOT || path.join(__dirname, '../..');
const NY = 'America/New_York', KEY = 'glp1h-sa-', FILE = 'plans', tests = [], test = (name, fn) => tests.push([name, fn]);
const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', jpg: 'image/jpeg', webp: 'image/webp', png: 'image/png' };
const server = http.createServer((q, s) => { let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, b) => { s.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[f.split('.').pop()] || 'text/plain' }); s.end(b) }) });
let browser, base;
const emptyDays = () => Array.from({ length: 7 }, () => ({ B: [], L: [], D: [], S: [] }));
const planOf = o => ({ people: 2, tk: 1400, tp: 100, days: emptyDays(), chk: {}, favs: [], favT: {}, custom: [], staples: 0, ...o });
const withMeals = (m, o) => { const p = planOf(o); for (const [d, k, id] of m) p.days[d][k].push(id); return p };

/* ---- a pretend GitHub that every device in a test shares ---- */
function github(first) {
  const g = { doc: first || null, sha: 1, puts: 0, onPut: null };
  g.route = async r => { const q = r.request(), json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
    if (q.method() === 'GET') return g.doc ? json(200, { sha: 's' + g.sha, content: Buffer.from(typeof g.doc === 'string' ? g.doc : JSON.stringify(g.doc)).toString('base64') }) : json(404, {});
    const b = JSON.parse(q.postData()); if (g.onPut) await g.onPut(g);
    if (g.doc && b.sha !== 's' + g.sha) return json(409, {});
    g.doc = JSON.parse(Buffer.from(b.content, 'base64')); g.sha++; g.puts++; return json(200, {}) };
  return g }

/* ---- one phone or computer ---- */
async function device(t, { at = '2026-10-14T15:00:00Z', tz = NY, plan, recent, ls = {}, gh, claude } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' }); t.ctx.push(ctx);
  await ctx.clock.install({ time: new Date(at) });
  await ctx.route(/fonts\.g|\.jpg/, r => r.abort());
  await ctx.route('https://api.github.com/**', gh ? gh.route : r => r.fulfill({ status: 404, body: '{}' }));
  if (claude) { // the claude.ai build: same page, without the website's flags
    await ctx.route(/\/(index\.html)?$/, async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace('window.STANDALONE=1;', '').replace('window.FAMILY=1;', '') }) });
    await ctx.exposeFunction('__set', d => { claude.doc = d; claude.writes++ }); await ctx.exposeFunction('__get', () => claude.offline ? 'offline' : claude.doc);
    await ctx.addInitScript(() => { const wait = () => new Promise(r => { const f = () => window.__connect ? r() : setTimeout(f, 20); f() });
      window.claude = { use: async n => n === 'user' ? { id: async () => 'u1' } : n === 'db' ? { doc: () => ({ set: d => window.__set(d), onSnapshot: async (cb, bad) => { await wait(); const d = await window.__get(); if (d === 'offline') return bad(); cb({ exists: !!d, data: () => d, metadata: {} }) } }) } : null } }) }
  const pre = claude ? 'glp1-' : KEY, seed = { 'glp1-layout': 'cards', ...(gh ? { 'glp1-ghtok': 'test' } : {}), ...(plan !== undefined ? { [pre + 'plan']: typeof plan === 'string' ? plan : JSON.stringify(plan) } : {}), ...(recent ? { [pre + 'recent']: JSON.stringify(recent) } : {}), ...ls };
  await ctx.addInitScript(s => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a) };
    if (!localStorage.getItem('seeded')) { for (const k in s) localStorage.setItem(k, s[k]); localStorage.setItem('seeded', 1) } }, seed);
  const d = { ctx, tab: async (hash = 'today') => { const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => t.errors.push(e.message)); p.cdp = await ctx.newCDPSession(p); await zone(p, d.tz); await p.goto(base + '#' + hash); return p }, tz };
  return d }
const zone = (p, tz) => p.cdp.send('Emulation.setTimezoneOverride', { timezoneId: tz });
const go = async (p, v) => { await p.evaluate(v => { location.hash = v }, v); await p.waitForTimeout(60) };
const stored = (p, k = KEY + 'plan') => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const today = p => p.evaluate(() => ({ date: document.querySelector('#tdate').textContent, tab: document.querySelector('#twk .is-today b')?.textContent, shown: document.querySelector('#twk [aria-selected=true] b')?.textContent, greet: document.querySelector('#greet').textContent }));
const picks = p => p.$$eval('#tpicks .card h3', x => x.map(e => e.textContent));
const setHidden = (p, h) => p.evaluate(h => { Object.defineProperty(document, 'hidden', { value: h, configurable: true }); Object.defineProperty(document, 'visibilityState', { value: h ? 'hidden' : 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')) }, h);
async function addMeal(p, id, day, meal) { await go(p, 'r-' + id); await p.selectOption('#pd', String(day)); await p.selectOption('#pm', meal); await p.click('#sheet [data-add="1"]'); await p.keyboard.press('Escape') }
async function heart(p, id) { await go(p, 'r-' + id); await p.click('#sheet .fav'); await p.keyboard.press('Escape') }
const unticked = p => p.$$eval('#groc [data-g]:not(:checked)', x => x.map(e => e.dataset.g));
const settle = async p => { await p.clock.runFor(3500); await p.waitForFunction(() => !/Saving|Connecting/.test(document.querySelector('#sync').innerText), null, { polling: 50 }); await p.waitForTimeout(50) };
const pull = async p => { await p.reload(); await settle(p) };
const slot = (plan, d, m) => plan.days[d][m];

/* ================= the fake history itself ================= */
const hist = H.makeHistory(), messy = H.toStored(hist.logs), favsWanted = H.finalFavs(hist.unique);
test('fake history really has missed days, repeats, late logs and three time zones', async () => {
  assert.ok(H.MISSED.size >= 10); assert.ok(hist.logs.length > hist.unique.length * 1.2);
  assert.equal(new Set(hist.sessions.map(s => s.tz)).size, 3); assert.ok(hist.logs.some((l, i) => i && l.t < hist.logs[i - 1].t - 7 * H.DAY));
  assert.ok(messy.recent.length > new Set(messy.recent).size, 'recent list has repeats'); assert.ok(messy.plan.favs.length > new Set(messy.plan.favs).size, 'favorites have repeats') });
test('messy history opens on every screen, for every trip', async t => {
  for (const [, tz] of H.TRIPS) { const d = await device(t, { at: hist.end + 2 * H.DAY, tz, ...messy }), p = await d.tab();
    for (const [v, sel] of [['planner', '#week .day'], ['grocery', '#groc .gi'], ['favorites', '#favgrid .card'], ['recipes', '.card'], ['today', '#tmeals .mslot']]) { await go(p, v); assert.ok(await p.locator(sel).count() > 0, `${v} is empty in ${tz}`) } } });
test('a recipe opened many times is listed once under recently opened', async t => {
  const p = await (await device(t, { at: hist.end, ...messy })).tab('recipes'); const n = await p.$$eval('#recentv [data-open],#recentv a,#recentv button', x => x.map(e => e.dataset.open || e.getAttribute('href') || e.textContent));
  assert.ok(n.length > 0); assert.deepEqual(n, [...new Set(n)]) });
test('repeated favorite logs leave each favorite once, as the last log says', async t => {
  const p = await (await device(t, { at: hist.end, ...messy })).tab('favorites'); assert.equal(await p.locator('#favgrid .card').count(), favsWanted.length);
  await heart(p, 700); assert.deepEqual((await stored(p)).favs.filter(x => x !== 700).sort((a, b) => a - b), favsWanted) });
test('a dish logged twice in one meal can be removed once', async t => {
  const p = await (await device(t, { plan: withMeals([[1, 'D', 5], [1, 'D', 5]]) })).tab('planner'); await p.click('[data-rm="1|D|0"]'); assert.deepEqual(slot(await stored(p), 1, 'D'), [5]) });

test('messy history opens for Sean & Alexa and for Amelia too', async t => {
  for (const [who, stage] of [['sa', ''], ['am', 'tod']]) { const pre = `glp1f-${who}-`, d = await device(t, { at: hist.end, tz: 'Asia/Tokyo', ls: { 'glp1f-profile': who, 'glp1f-am-age': stage, [pre + 'plan']: JSON.stringify(messy.plan), [pre + 'recent']: JSON.stringify(messy.recent) } }), p = await d.ctx.newPage();
    p.on('pageerror', e => t.errors.push(e.message)); await p.goto(base + 'sean%26alexa/#today'); assert.equal(await p.locator('#twk [data-td]').count(), 7);
    for (const v of ['planner', 'grocery', 'favorites', 'recipes']) await go(p, v); await addMeal(p, 8, 1, 'L'); assert.equal((await stored(p, pre + 'plan')).days[1].L.at(-1), 8) } });

/* ================= days, midnight and time zones ================= */
test('week strip shows the right dates around clock changes', async t => {
  const zones = [[NY, ['2026-03-08', '2026-11-01']], ['Europe/London', ['2026-03-29', '2026-10-25']], ['Australia/Sydney', ['2026-04-05', '2026-10-04']], ['Asia/Tokyo', ['2026-11-01']]];
  for (const [tz, changes] of zones) { const p = await (await device(t, { tz })).tab(), bad = [];
    for (const c of changes) for (let h = -72; h <= 72; h += 1) { const at = Date.parse(c + 'T12:15:00Z') + h * H.HOUR; if (h % 3 && ![0, 23].includes(+new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(at))) continue;
      await p.clock.setSystemTime(at); const got = await p.evaluate(() => { document.querySelector('#twk [data-td]').click(); return [...document.querySelectorAll('#twk [data-td] small')].map(e => e.textContent) });
      const [y, m, dd] = new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(at).split('-').map(Number), noon = Date.UTC(y, m - 1, dd, 12), ti = (new Date(noon).getUTCDay() + 6) % 7;
      const want = got.map((_, i) => i === ti ? 'Today' : String(new Date(noon + (i - ti) * H.DAY).getUTCDate())); if (got.join() !== want.join()) bad.push(`${new Date(at).toISOString()} ${got} should be ${want}`) }
    assert.deepEqual(bad.slice(0, 2), [], `${bad.length} wrong in ${tz}`) } });
test('suggestions stay the same all day and change the next day', async t => {
  for (const tz of [NY, 'Asia/Tokyo']) { const p = await (await device(t, { tz })).tab(), at = async iso => { await p.clock.setSystemTime(new Date(iso)); await p.evaluate(() => document.querySelector('#twk [data-td]').click()); return picks(p) };
    const off = tz === NY ? '-04:00' : '+09:00', a = await at('2026-10-14T07:00:00' + off), b = await at('2026-10-14T12:00:00' + off), c = await at('2026-10-14T23:00:00' + off), n = await at('2026-10-15T07:00:00' + off);
    assert.equal(a.length, 6); assert.deepEqual(b, a, tz + ' noon'); assert.deepEqual(c, a, tz + ' late evening'); assert.notDeepEqual(n, a, tz + ' next day') } });
test('app left open overnight moves on to the new day by itself', async t => {
  const p = await (await device(t, { at: '2026-10-15T03:50:00Z' })).tab(); assert.match((await today(p)).date, /October 14/);
  await p.clock.runFor(20 * 60e3); const n = await today(p); assert.match(n.date, /October 15/); assert.equal(n.tab, 'Thu'); assert.equal(n.shown, 'Thu') });
test('app reopened after missed days shows today, not the day it was left on', async t => {
  const p = await (await device(t, { at: '2026-10-14T15:00:00Z' })).tab(); await go(p, 'planner'); await go(p, 'today'); await p.click('#twk [data-td="0"]'); await setHidden(p, true);
  await p.clock.setSystemTime(new Date('2026-10-23T22:30:00Z')); await setHidden(p, false); const n = await today(p); assert.match(n.date, /October 23/); assert.equal(n.shown, 'Fri'); assert.match(n.greet, /evening/);
  await go(p, 'planner'); assert.equal(await p.$eval('#week .day.sel', e => e.dataset.di), '4') });
test('switching apps for a moment keeps the day being looked at', async t => {
  const p = await (await device(t)).tab(); await p.click('#twk [data-td="0"]'); await setHidden(p, true); await p.clock.runFor(120e3); await setHidden(p, false); assert.equal((await today(p)).shown, 'Mon') });
test('landing in another time zone shows the local day, and nothing saved changes', async t => {
  const d = await device(t, { at: '2026-10-24T03:00:00Z', tz: 'America/Los_Angeles', ...messy }), p = await d.tab(), before = await stored(p); assert.equal((await today(p)).shown, 'Fri');
  await setHidden(p, true); await zone(p, 'Asia/Tokyo'); await setHidden(p, false); const n = await today(p); assert.match(n.date, /October 24/); assert.equal(n.shown, 'Sat'); assert.deepEqual(await stored(p), before) });
test('an edit after flying west still counts as the newest', async t => {
  const gh = github(), a = await device(t, { gh, at: '2026-10-24T01:00:00Z', tz: 'Asia/Tokyo', plan: planOf() }), pa = await a.tab(); await addMeal(pa, 5, 0, 'D'); await settle(pa);
  await zone(pa, 'America/Los_Angeles'); await pa.clock.runFor(60e3); await addMeal(pa, 8, 1, 'D'); await settle(pa);
  const pb = await (await device(t, { gh, at: '2026-10-24T01:05:00Z' })).tab(); await settle(pb); const s = await stored(pb); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D')], [[5], [8]]) });

/* ================= grocery ticks ================= */
test('shuffling the whole week starts a fresh grocery list, and undo brings the ticks back', async t => {
  const p = await (await device(t, { plan: messy.plan })).tab('grocery'); for (let n = await p.locator('#groc [data-g]:not(:checked)').count(); n > 0; n--) await p.locator('#groc [data-g]:not(:checked)').first().click();
  const ticks = (await stored(p)).chk; assert.ok(Object.keys(ticks).length > 5); await go(p, 'planner'); await p.click('#shuf'); assert.deepEqual((await stored(p)).chk, {});
  await p.locator('.toast button').last().click(); assert.deepEqual((await stored(p)).chk, ticks) });
test('an ingredient bought weeks ago is back on the list when its meal returns', async t => {
  const d = await device(t, { at: '2026-10-14T15:00:00Z', plan: withMeals([[0, 'D', 5]]) }), p = await d.tab('grocery'), keys = await unticked(p); assert.ok(keys.length > 2);
  for (let n = keys.length; n > 0; n--) await p.locator('#groc [data-g]:not(:checked)').first().click(); await go(p, 'planner'); await p.click('[data-rm="0|D|0"]');
  await p.clock.setSystemTime(new Date('2026-11-04T15:00:00Z')); await p.reload(); await addMeal(p, 5, 2, 'D'); await go(p, 'grocery'); assert.deepEqual((await unticked(p)).sort(), keys.sort()) });
test('ticks survive missed days while the plan stays the same', async t => {
  const p = await (await device(t, { plan: withMeals([[0, 'D', 5]]) })).tab('grocery'); await p.locator('#groc [data-g]').first().check(); const c = (await stored(p)).chk;
  await p.clock.setSystemTime(new Date('2026-10-16T15:00:00Z')); await p.reload(); await p.waitForSelector('#groc [data-g]'); assert.equal(await p.locator('#groc [data-g]:checked').count(), 1); assert.deepEqual((await stored(p)).chk, c) });

/* ================= the app open twice ================= */
test('two open tabs do not wipe each other', async t => {
  const d = await device(t, { plan: withMeals([[0, 'D', 5]]) }), a = await d.tab(), b = await d.tab('grocery'); await addMeal(a, 8, 3, 'L'); await b.waitForTimeout(150); await b.locator('#groc [data-g]').first().check();
  await a.waitForTimeout(150); await heart(a, 21); const s = await stored(a); assert.deepEqual(slot(s, 3, 'L'), [8]); assert.equal(Object.keys(s.chk).length, 1); assert.deepEqual(s.favs, [21]) });

/* ================= several devices ================= */
test('the same logs sent twice sync to the same favorites, without endless saving', async t => {
  const gh = github(), once = H.toStored(hist.unique), A = await (await device(t, { gh, at: hist.end + H.DAY, plan: once.plan, ls: { [KEY + 'ts']: hist.end } })).tab(); await settle(A);
  const B = await (await device(t, { gh, at: hist.end + H.DAY, plan: messy.plan, ls: { [KEY + 'ts']: hist.end } })).tab(); await settle(B); await pull(A);
  const favs = async p => { await go(p, 'favorites'); return p.locator('#favgrid .card').count() }; assert.equal(await favs(A), favsWanted.length); assert.equal(await favs(B), favsWanted.length);
  await pull(A); await pull(B); const n = gh.puts; for (let i = 0; i < 2; i++) { await pull(A); await pull(B) } assert.equal(gh.puts, n) });
test('a device whose clock is a day ahead does not block later edits', async t => {
  const gh = github(), A = await (await device(t, { gh, at: '2026-10-15T15:00:00Z' })).tab(); await addMeal(A, 5, 0, 'D'); await settle(A);
  const B = await (await device(t, { gh, at: '2026-10-14T15:10:00Z' })).tab(); await settle(B); await addMeal(B, 8, 1, 'D'); await settle(B); await pull(B); await pull(A);
  for (const [n, p] of [['A', A], ['B', B]]) { const s = await stored(p); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D')], [[5], [8]], 'device ' + n) } });
test('unfavoriting sticks even if the favorite came from a clock that is ahead', async t => {
  const gh = github(), A = await (await device(t, { gh, at: '2026-10-15T15:00:00Z' })).tab(); await heart(A, 21); await settle(A);
  const B = await (await device(t, { gh, at: '2026-10-14T15:10:00Z' })).tab(); await settle(B); assert.deepEqual((await stored(B)).favs, [21]); await heart(B, 21); await settle(B); await pull(B); await pull(A);
  assert.deepEqual((await stored(B)).favs, [], 'device B'); assert.deepEqual((await stored(A)).favs, [], 'device A') });
test('add and remove at the same instant on two devices settle on one answer', async t => {
  const T = Date.parse('2026-10-14T12:00:00Z'), gh = github(), A = await (await device(t, { gh, plan: planOf({ favs: [21], favT: { 21: T } }), ls: { [KEY + 'ts']: T } })).tab(); await settle(A);
  const B = await (await device(t, { gh, plan: planOf({ favT: { 21: -T } }), ls: { [KEY + 'ts']: T } })).tab(); await settle(B); await pull(A); await pull(B); await pull(A); const n = gh.puts; await pull(B); await pull(A);
  assert.deepEqual((await stored(A)).favs, (await stored(B)).favs); assert.equal(gh.puts, n, 'keeps saving') });
test('when two devices save at once, the open page shows the merged plan', async t => {
  const T = Date.parse('2026-10-14T12:00:00Z'), remote = withMeals([[0, 'D', 5]]), gh = github({ v: 1, kids: { ts: 0, list: [] }, plans: { sa: { ts: T + 5, plan: remote } } });
  gh.onPut = g => { g.onPut = null; g.sha++ }; const p = await (await device(t, { gh, plan: planOf({ favs: [21], favT: { 21: T } }), ls: { [KEY + 'ts']: T } })).tab(); await settle(p); assert.equal(gh.puts, 1);
  await go(p, 'planner'); assert.equal(await p.locator('[data-rm="0|D|0"]').count(), 1, 'meal is on screen'); await addMeal(p, 8, 1, 'D'); assert.deepEqual(slot(await stored(p), 0, 'D'), [5]) });
test('a tap while a save is uploading does not undo the other device', async t => {
  const T = Date.parse('2026-10-14T12:00:00Z'), gh = github({ v: 1, kids: { ts: 0, list: [] }, plans: { sa: { ts: T + 5, plan: withMeals([[0, 'D', 5]]) } } }); let free, started; const begun = new Promise(r => started = r);
  gh.onPut = g => { g.onPut = null; started(); return new Promise(r => free = r) }; const p = await (await device(t, { gh, plan: planOf({ favs: [21], favT: { 21: T } }), ls: { [KEY + 'ts']: T } })).tab(); await begun;
  await addMeal(p, 8, 1, 'D'); free(); await settle(p); await settle(p); const s = await stored(p); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D')], [[5], [8]]); assert.deepEqual(gh.doc.plans.sa.plan.days, s.days, 'saved to GitHub too') });
test('a phone offline for eight days takes the newer plan and keeps its own favorites', async t => {
  const old = Date.parse('2026-10-06T12:00:00Z'), gh = github({ v: 1, kids: { ts: 0, list: [] }, plans: { sa: { ts: old + 8 * H.DAY, plan: withMeals([[0, 'D', 5]], { favs: [34], favT: { 34: old + 7 * H.DAY } }) } } });
  const p = await (await device(t, { gh, plan: withMeals([[4, 'L', 8]], { favs: [21], favT: { 21: old } }), ls: { [KEY + 'ts']: old } })).tab(); await settle(p); const s = await stored(p); assert.deepEqual(slot(s, 0, 'D'), [5]); assert.deepEqual([...s.favs].sort(), [21, 34]) });

/* ================= damaged data ================= */
const good = withMeals([[0, 'D', 5]], { favs: [21], favT: { 21: 5 } });
const DAMAGE = { 'a missing day': p => { p.days[3] = null }, 'text where a meal list belongs': p => { p.days[3].L = 'soup' }, 'a missing meal list': p => { delete p.days[3].L }, 'no ticks': p => { p.chk = null }, 'favorites as an object': p => { p.favs = { a: 1 }; p.favT = { 21: 5 } }, 'no custom recipes': p => { p.custom = null }, 'custom recipes as an object': p => { p.custom = {} }, 'recipes that no longer exist': p => { p.days[3].L = [99999999, 'u:gone', null] }, 'no favorite times': p => { p.favT = null } };
for (const k in DAMAGE) { const bad = () => { const p = structuredClone(good); DAMAGE[k](p); return p };
  test(`saved plan with ${k} still opens`, async t => { const p = await (await device(t, { plan: bad() })).tab('planner'); assert.equal(await p.locator('[data-rm="0|D|0"]').count(), 1); await go(p, 'grocery'); assert.ok(await p.locator('#groc .gi').count()); await addMeal(p, 8, 3, 'L'); assert.deepEqual(slot(await stored(p), 3, 'L'), [8]) });
  test(`GitHub copy with ${k} still syncs`, async t => { const gh = github({ v: 1, kids: null, plans: { sa: { ts: Date.parse('2026-10-14T12:00:00Z'), plan: bad() } } }), p = await (await device(t, { gh })).tab('planner'); await settle(p); assert.equal(await p.locator('[data-rm="0|D|0"]').count(), 1); assert.doesNotMatch(await p.innerText('#sync'), /paused/) }) }

/* ================= claude.ai sync ================= */
const cloud = doc => ({ doc, writes: 0 }), connect = async p => { await p.evaluate(() => { window.__connect = 1 }); await p.clock.runFor(200); await p.waitForTimeout(150); await p.clock.runFor(1500); await p.waitForTimeout(150) };
test('claude.ai: a meal added before sync connects is kept', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13 })), p = await (await device(t, { claude: c, plan: withMeals([[0, 'D', 5]]) })).tab(); await addMeal(p, 8, 1, 'D'); await connect(p);
  assert.deepEqual(slot(await stored(p, 'glp1-plan'), 1, 'D'), [8]); assert.deepEqual(slot(c.doc, 1, 'D'), [8]); assert.deepEqual(slot(c.doc, 0, 'D'), [5]) });
test('claude.ai: meals added offline are kept the next time it is online', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13 })), d = await device(t, { claude: c, plan: withMeals([[0, 'D', 5]]) }), p = await d.tab(); await connect(p); c.offline = 1; await p.reload(); await connect(p); await addMeal(p, 8, 1, 'D');
  c.offline = 0; await p.clock.setSystemTime(new Date('2026-10-17T15:00:00Z')); await p.reload(); await connect(p); assert.deepEqual(slot(await stored(p, 'glp1-plan'), 1, 'D'), [8]); assert.deepEqual(slot(c.doc, 1, 'D'), [8]) });
test('claude.ai: a newer plan from another device replaces an old one', async t => {
  const c = cloud(null), A = await (await device(t, { claude: c, plan: planOf() })).tab(); await connect(A); await addMeal(A, 5, 0, 'D'); await connect(A);
  const B = await (await device(t, { claude: c, at: '2026-10-15T15:00:00Z', plan: planOf() })).tab(); await connect(B); await addMeal(B, 8, 1, 'D'); await connect(B); await A.reload(); await connect(A);
  const s = await stored(A, 'glp1-plan'); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D')], [[5], [8]]) });
test('claude.ai: plans saved before edit times existed still come from the cloud, not a stale device', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13 })), p = await (await device(t, { claude: c, plan: withMeals([[0, 'D', 8]]), ls: { 'glp1-ts': Date.parse('2026-10-13T12:00:00Z') } })).tab(); await connect(p);
  assert.deepEqual(slot(await stored(p, 'glp1-plan'), 0, 'D'), [5]); assert.equal(c.writes, 0, 'nothing uploaded'); await addMeal(p, 11, 2, 'L'); await connect(p); assert.deepEqual([slot(c.doc, 0, 'D'), slot(c.doc, 2, 'L')], [[5], [11]]) });
test('claude.ai: damaged cloud data still opens', async t => {
  for (const k in DAMAGE) { const x = structuredClone(good); DAMAGE[k](x); const p = await (await device(t, { claude: cloud(x), plan: planOf() })).tab('planner'); await connect(p); assert.equal(await p.locator('[data-rm="0|D|0"]').count(), 1, k) } });

/* ================= runner ================= */
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}/`; browser = await chromium.launch();
  const want = process.argv.slice(2).join(' '), todo = tests.filter(([n]) => n.includes(want)), results = new Map(); const queue = [...todo];
  await Promise.all(Array.from({ length: +process.env.WORKERS || 4 }, async () => { for (let x; x = queue.shift();) { const [name, fn] = x, t = { ctx: [], errors: [] }; let err = null;
    try { await fn(t); if (t.errors.length) err = 'page error: ' + t.errors[0] } catch (e) { err = (t.errors.length ? 'page error: ' + t.errors[0] + ' / ' : '') + e.message.split('\n').filter(l => l.trim()).slice(0, 14).join('\n      ') }
    for (const c of t.ctx) await c.close(); results.set(name, err) } }));
  let bad = 0; for (const [n] of todo) { const e = results.get(n); if (e) bad++; console.log((e ? 'FAIL  ' : 'ok    ') + n + (e ? '\n      ' + e : '')) }
  console.log(`\n${todo.length - bad} passed, ${bad} failed`); await browser.close(); server.close(); process.exit(bad ? 1 : 0) })();
