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
async function device(t, { at = '2026-10-14T15:00:00Z', tz = NY, plan, recent, ls = {}, gh, claude, net = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' }); t.ctx.push(ctx);
  await ctx.clock.install({ time: new Date(at) });
  await ctx.route(/fonts\.g|\.jpg/, r => r.abort());
  await ctx.route('https://api.github.com/**', gh ? r => net.off ? r.abort() : gh.route(r) : r => r.fulfill({ status: 404, body: '{}' }));
  if (claude) { // the claude.ai build: same page, without the website's flags
    await ctx.route(/\/(index\.html)?$/, async r => { const x = await r.fetch(); await r.fulfill({ response: x, body: (await x.text()).replace('window.STANDALONE=1;', '').replace('window.FAMILY=1;', '') }) });
    await ctx.exposeFunction('__set', async d => { if (net.off) return false; if (claude.onSet) await claude.onSet(claude); claude.doc = d; claude.writes++; for (const q of claude.pages) if (!q.isClosed() && !q.net.off) await q.evaluate(d => window.__cb?.(d), d); return true });
    await ctx.exposeFunction('__get', () => net.off ? 'offline' : claude.doc);
    await ctx.addInitScript(() => { const wait = () => new Promise(r => { const f = () => window.__connect ? r() : setTimeout(f, 20); f() }), snap = d => ({ exists: !!d, data: () => d, metadata: { fromCache: false, hasPendingWrites: false } }), read = async () => { const d = await window.__get(); if (d === 'offline') throw { code: 'unavailable' }; return snap(d) };
      const doc = { get: read, set: async d => { if (!await window.__set(d)) throw { code: 'unavailable' } }, onSnapshot: async (cb, bad) => { await wait(); try { cb(await read()); window.__cb = d => cb(snap(d)) } catch (e) { bad(e) } } };
      window.claude = { use: async n => n === 'user' ? { id: async () => 'u1' } : n === 'db' ? { doc: () => doc } : null } }) }
  const pre = claude ? 'glp1-' : KEY, seed = { 'glp1-layout': 'cards', ...(gh ? { 'glp1-ghtok': 'test' } : {}), ...(plan !== undefined ? { [pre + 'plan']: typeof plan === 'string' ? plan : JSON.stringify(plan) } : {}), ...(recent ? { [pre + 'recent']: JSON.stringify(recent) } : {}), ...ls };
  await ctx.addInitScript(s => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return /webgl/.test(k) ? null : g.call(this, k, ...a) };
    if (!localStorage.getItem('seeded')) { for (const k in s) localStorage.setItem(k, s[k]); localStorage.setItem('seeded', 1) } }, seed);
  const d = { ctx, tab: async (hash = 'today') => { const p = await ctx.newPage(); p.net = net; claude?.pages.push(p); p.setDefaultTimeout(8000); p.on('pageerror', e => t.errors.push(e.message)); p.cdp = await ctx.newCDPSession(p); await zone(p, d.tz); await p.goto(base + '#' + hash); return p }, tz };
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
test('first sync with no shared version yet: the newer plan wins and favorites are combined', async t => {
  const old = Date.parse('2026-10-06T12:00:00Z'), gh = github({ v: 1, kids: { ts: 0, list: [] }, plans: { sa: { ts: old + 8 * H.DAY, plan: withMeals([[0, 'D', 5]], { favs: [34], favT: { 34: old + 7 * H.DAY } }) } } });
  const p = await (await device(t, { gh, plan: withMeals([[4, 'L', 8]], { favs: [21], favT: { 21: old } }), ls: { [KEY + 'ts']: old } })).tab(); await settle(p); const s = await stored(p); assert.deepEqual(slot(s, 0, 'D'), [5]); assert.deepEqual([...s.favs].sort(), [21, 34]) });

/* ================= combining changes made apart ================= */
// two devices that agree on `start`, then both go offline; work() edits, meet() brings them back one after the other
async function apart(t, start, over = {}) {
  const gh = github(), T = Date.parse('2026-10-14T12:00:00Z'), nets = [{}, {}], [A, B] = await Promise.all(nets.map(async (net, i) => (await device(t, { gh, net, at: '2026-10-14T15:00:00Z', ...(i ? {} : { plan: start, ls: { [KEY + 'ts']: T } }), ...over })).tab())); await settle(A); await pull(B); await pull(A);
  assert.deepEqual((await stored(B)).days, (await stored(A)).days, 'both start the same'); nets.forEach(n => { n.off = 1 });
  return { A, B, gh, nets, meet: async (order = [0, 1, 0]) => { for (const i of order) { nets[i].off = 0; await pull([A, B][i]) } const a = await stored(A), b = await stored(B), pick = p => ({ days: p.days, chk: p.chk, people: p.people, tk: p.tk, tp: p.tp, custom: p.custom }); assert.deepEqual(pick(b), pick(a), 'both devices end the same');
    const n = gh.puts; await pull(A); await pull(B); assert.equal(gh.puts, n, 'keeps saving'); return a } } }
const tick = (p, k) => p.click(`#groc [data-g="${k}"]`), later = (p, m = 5) => p.clock.runFor(m * 60e3), swap = async (p, d, m, id) => { await go(p, 'planner'); await p.click(`[data-rm="${d}|${m}|0"]`); await addMeal(p, id, d, m) };
test('combine: meals added on two phones are both kept', async t => {
  const x = await apart(t, withMeals([[0, 'D', 5]])); await addMeal(x.A, 8, 1, 'D'); await later(x.B); await addMeal(x.B, 11, 3, 'L'); const s = await x.meet(); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D'), slot(s, 3, 'L')], [[5], [8], [11]]) });
test('combine: ticks in the shop survive someone editing the plan at home', async t => {
  const x = await apart(t, withMeals([[0, 'D', 5]])); await go(x.A, 'grocery'); await tick(x.A, 'chicken'); await tick(x.A, 'eggplant'); await later(x.B); await addMeal(x.B, 8, 1, 'D'); const s = await x.meet(); assert.deepEqual(Object.keys(s.chk).sort(), ['chicken', 'eggplant']); assert.deepEqual(slot(s, 1, 'D'), [8]) });
test('combine: ticks from two phones add up, and an untick stays unticked', async t => {
  const x = await apart(t, withMeals([[0, 'D', 5]], { chk: { oil: 1 } })); await go(x.A, 'grocery'); await tick(x.A, 'chicken'); await tick(x.A, 'oil'); await later(x.B); await go(x.B, 'grocery'); await tick(x.B, 'eggplant'); const s = await x.meet(); assert.deepEqual(Object.keys(s.chk).sort(), ['chicken', 'eggplant']) });
for (const order of [[0, 1, 0], [1, 0, 1]]) test(`combine: a removed meal does not come back (${order[0] ? 'older' : 'newer'} device last)`, async t => {
  const x = await apart(t, withMeals([[0, 'D', 5], [2, 'D', 21]])); await go(x.A, 'planner'); await x.A.click('[data-rm="0|D|0"]'); await later(x.B); await addMeal(x.B, 8, 1, 'D'); const s = await x.meet(order); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D'), slot(s, 2, 'D')], [[], [8], [21]]) });
test('combine: both add to the same meal: both dishes stay, the same dish once', async t => {
  const x = await apart(t, withMeals([[0, 'D', 5]])); await addMeal(x.A, 8, 0, 'D'); await addMeal(x.A, 11, 0, 'D'); await later(x.B); await addMeal(x.B, 11, 0, 'D'); await addMeal(x.B, 21, 0, 'D'); assert.deepEqual([...slot(await x.meet(), 0, 'D')].sort((a, b) => a - b), [5, 8, 11, 21]) });
for (const order of [[0, 1, 0], [1, 0, 1]]) test(`combine: both replace the same meal: the newer choice wins (sync order ${order.slice(0, 2)})`, async t => {
  const x = await apart(t, withMeals([[0, 'D', 5]])); await swap(x.A, 0, 'D', 8); await later(x.B); await swap(x.B, 0, 'D', 11); assert.deepEqual(slot(await x.meet(order), 0, 'D'), [11]) });
test('combine: two shuffles do not double the week', async t => {
  const x = await apart(t, planOf()); for (const p of [x.A, x.B]) { await go(p, 'planner'); await p.click('#auto'); await later(x.B) } const b = await stored(x.B), s = await x.meet(); assert.ok(s.days.every(d => d.B.length === 1 && d.L.length === 1 && d.D.length <= 2)); assert.equal(b.days.length, 7) });
test('combine: two people planning the same empty dinner both see both choices', async t => {
  const x = await apart(t, planOf()); await addMeal(x.A, 8, 0, 'D'); await later(x.B); await addMeal(x.B, 11, 0, 'D'); assert.deepEqual([...slot(await x.meet(), 0, 'D')].sort((a, b) => a - b), [8, 11]) });
test('combine: different targets changed on two phones are both kept', async t => {
  const x = await apart(t, planOf()); await go(x.A, 'planner'); await x.A.evaluate(() => { const e = document.querySelector('#pk'); e.value = 1650; e.dispatchEvent(new Event('input', { bubbles: true })) }); await later(x.B); await go(x.B, 'planner'); await x.B.evaluate(() => { const e = document.querySelector('#pp'); e.value = 4; e.dispatchEvent(new Event('input', { bubbles: true })) }); const s = await x.meet(); assert.deepEqual([s.tk, s.people, s.tp], [1650, 4, 100]) });
test('combine: recipes added on two phones are both kept, and a deleted one stays gone', async t => {
  const c = n => ({ ...H.CUSTOM, uid: 'fakerecipe0' + n, name: 'Fake ' + n }), x = await apart(t, planOf({ custom: [c(1), c(2)] })), edit = async (p, fn) => { await p.evaluate(([k, s]) => { const q = JSON.parse(localStorage.getItem(k + 'plan')); q.custom = new Function('c', 'return ' + s)(q.custom); localStorage.setItem(k + 'plan', JSON.stringify(q)); localStorage.setItem(k + 'ts', Date.now()) }, [KEY, fn]); };
  await edit(x.A, `[c[1], ${JSON.stringify(c(3))}]`); await later(x.B); await edit(x.B, `[...c, ${JSON.stringify(c(4))}]`); assert.deepEqual((await x.meet()).custom.map(r => r.uid).sort(), [2, 3, 4].map(n => 'fakerecipe0' + n)) });
test('combine: a phone offline for eight days keeps what it changed', async t => {
  const x = await apart(t, withMeals([[0, 'D', 5]])); await addMeal(x.A, 8, 1, 'D'); await x.B.clock.setSystemTime(new Date('2026-10-22T15:00:00Z')); await addMeal(x.B, 11, 3, 'L'); await x.A.clock.setSystemTime(new Date('2026-10-22T16:00:00Z')); const s = await x.meet([1, 0, 1]); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D'), slot(s, 3, 'L')], [[5], [8], [11]]) });
test('combine: a phone without a GitHub token keeps its own changes while taking in others', async t => {
  const T = Date.parse('2026-10-14T12:00:00Z'), gh = github({ v: 1, kids: null, plans: { sa: { ts: T, plan: withMeals([[0, 'D', 5]]) } } }), p = await (await device(t, { gh })).tab(); await settle(p); await p.evaluate(() => localStorage.removeItem('glp1-ghtok')); await addMeal(p, 8, 1, 'D');
  gh.doc.plans.sa = { ts: T + H.DAY, plan: withMeals([[0, 'D', 5], [3, 'L', 11]]) }; gh.sha++; await p.reload(); await p.clock.runFor(1000); await p.waitForTimeout(200); const s = await stored(p); assert.deepEqual([slot(s, 1, 'D'), slot(s, 3, 'L')], [[8], [11]]); assert.equal(gh.puts, 0) });
test('combine: an old answer from GitHub does not undo what was just saved', async t => {
  const T = Date.parse('2026-10-14T12:00:00Z'), gh = github({ v: 1, kids: null, plans: { sa: { ts: T, plan: withMeals([[0, 'D', 5]]) } } }), p = await (await device(t, { gh })).tab(); await settle(p); const old = structuredClone(gh.doc); await addMeal(p, 8, 1, 'D'); await settle(p); assert.equal(gh.puts, 1);
  const now = gh.doc; gh.doc = old; gh.onPut = g => { g.doc = now; g.sha++; g.onPut = null }; await pull(p); assert.deepEqual(slot(await stored(p), 1, 'D'), [8]); await pull(p); assert.deepEqual(slot(gh.doc.plans.sa.plan, 1, 'D'), [8]) });
test('combine: undo is withdrawn once another device has added something', async t => {
  const gh = github(), A = await (await device(t, { gh, plan: withMeals([[0, 'D', 5]]), ls: { [KEY + 'ts']: Date.parse('2026-10-14T12:00:00Z') } })).tab('planner'); await settle(A); gh.doc.plans.sa = { ts: Date.parse('2026-10-14T15:30:00Z'), plan: withMeals([[0, 'D', 5], [3, 'L', 11]]) }; gh.sha++;
  await A.click('[data-rm="0|D|0"]'); assert.equal(await A.locator('.toast button').count(), 1); await settle(A); assert.deepEqual([slot(await stored(A), 0, 'D'), slot(await stored(A), 3, 'L')], [[], [11]]); assert.equal(await A.locator('.toast button').count(), 0) });
test('combine: 3,000 random pairs of edits never lose or invent anything', async () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), a = html.indexOf('/* ---------- combining'), b = html.indexOf('/* ---------- end of combining'); assert.ok(a > 0 && b > a, 'combining code not found');
  const merge = new Function(`const DAYS=Array(7).fill(0),MEALS={B:1,L:1,D:1,S:1},blank=()=>({people:2,tk:1400,tp:100,days:[],chk:{},favs:[],favT:{},custom:[],staples:0});${/function fixPlan[\s\S]*?return p}/.exec(html)[0]};${/function favMerge[\s\S]*?\n return\{.*/.exec(html)[0]};${html.slice(a, b)};return merge3`)();
  let s = 1; const r = n => (s = s * 48271 % 2147483647) % n, slots = p => p.days.flatMap((d, i) => 'BLDS'.split('').map(m => [i, m, d[m]])), rnd = () => { const p = planOf(); for (let i = 0; i < 12; i++) p.days[r(7)]['BLDS'[r(4)]].push(r(9)); for (let i = 0; i < 6; i++) p.chk['k' + r(9)] = 1; return p };
  const edit = p => { p = structuredClone(p); for (let i = r(6); i >= 0; i--) { const l = p.days[r(7)]['BLDS'[r(4)]]; if (r(2)) l.push(r(9)); else l.splice(0, 1); const k = 'k' + r(9); if (r(2)) p.chk[k] = 1; else delete p.chk[k] } if (r(3) === 0) p.tk = 1200 + r(5) * 100; return p }, J = JSON.stringify;
  for (let i = 0; i < 3000; i++) { const base = rnd(), m = edit(base), th = edit(base), newer = !!r(2), o = merge(base, m, th, newer), back = merge(base, th, m, !newer);
    assert.deepEqual(merge(base, m, base, newer).days, m.days); assert.deepEqual(merge(base, base, th, newer).days, th.days); assert.deepEqual(merge(base, m, m, newer).days, m.days);
    for (const [d, k, got] of slots(o)) { const [x, y, z] = [base, m, th].map(p => p.days[d][k]); if (J(y) === J(z) || J(z) === J(x)) assert.deepEqual(got, y); else if (J(y) === J(x)) assert.deepEqual(got, z); assert.deepEqual([...got].sort(), [...back.days[d][k]].sort(), 'same answer on either device'); for (const id of got) assert.ok(y.includes(id) || z.includes(id)) }
    for (let n = 0; n < 9; n++) { const k = 'k' + n, [x, y, z] = [base, m, th].map(p => !!p.chk[k]); assert.equal(!!o.chk[k], y === x ? z : y) } assert.equal(o.tk, back.tk) } });

/* ================= damaged data ================= */
const good = withMeals([[0, 'D', 5]], { favs: [21], favT: { 21: 5 } });
const DAMAGE = { 'a missing day': p => { p.days[3] = null }, 'text where a meal list belongs': p => { p.days[3].L = 'soup' }, 'a missing meal list': p => { delete p.days[3].L }, 'no ticks': p => { p.chk = null }, 'favorites as an object': p => { p.favs = { a: 1 }; p.favT = { 21: 5 } }, 'no custom recipes': p => { p.custom = null }, 'custom recipes as an object': p => { p.custom = {} }, 'recipes that no longer exist': p => { p.days[3].L = [99999999, 'u:gone', null] }, 'no favorite times': p => { p.favT = null } };
for (const k in DAMAGE) { const bad = () => { const p = structuredClone(good); DAMAGE[k](p); return p };
  test(`saved plan with ${k} still opens`, async t => { const p = await (await device(t, { plan: bad() })).tab('planner'); assert.equal(await p.locator('[data-rm="0|D|0"]').count(), 1); await go(p, 'grocery'); assert.ok(await p.locator('#groc .gi').count()); await addMeal(p, 8, 3, 'L'); assert.deepEqual(slot(await stored(p), 3, 'L'), [8]) });
  test(`GitHub copy with ${k} still syncs`, async t => { const gh = github({ v: 1, kids: null, plans: { sa: { ts: Date.parse('2026-10-14T12:00:00Z'), plan: bad() } } }), p = await (await device(t, { gh })).tab('planner'); await settle(p); assert.equal(await p.locator('[data-rm="0|D|0"]').count(), 1); assert.doesNotMatch(await p.innerText('#sync'), /paused/) }) }

/* ================= claude.ai sync ================= */
const cloud = doc => ({ doc, writes: 0, pages: [] }), connect = async p => { await p.evaluate(() => { window.__connect = 1 }); await p.clock.runFor(200); await p.waitForTimeout(150); await p.clock.runFor(1500); await p.waitForTimeout(150) };
test('claude.ai: a meal added before sync connects is kept', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13 })), p = await (await device(t, { claude: c, plan: withMeals([[0, 'D', 5]]) })).tab(); await addMeal(p, 8, 1, 'D'); await connect(p);
  assert.deepEqual(slot(await stored(p, 'glp1-plan'), 1, 'D'), [8]); assert.deepEqual(slot(c.doc, 1, 'D'), [8]); assert.deepEqual(slot(c.doc, 0, 'D'), [5]) });
test('claude.ai: meals added offline are kept the next time it is online', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13 })), net = {}, d = await device(t, { net, claude: c, plan: withMeals([[0, 'D', 5]]) }), p = await d.tab(); await connect(p); net.off = 1; await p.reload(); await connect(p); await addMeal(p, 8, 1, 'D');
  net.off = 0; await p.clock.setSystemTime(new Date('2026-10-17T15:00:00Z')); await p.reload(); await connect(p); assert.deepEqual(slot(await stored(p, 'glp1-plan'), 1, 'D'), [8]); assert.deepEqual(slot(c.doc, 1, 'D'), [8]) });
test('claude.ai: a newer plan from another device replaces an old one', async t => {
  const c = cloud(null), A = await (await device(t, { claude: c, plan: planOf() })).tab(); await connect(A); await addMeal(A, 5, 0, 'D'); await connect(A);
  const B = await (await device(t, { claude: c, at: '2026-10-15T15:00:00Z', plan: planOf() })).tab(); await connect(B); await addMeal(B, 8, 1, 'D'); await connect(B); await A.reload(); await connect(A);
  const s = await stored(A, 'glp1-plan'); assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D')], [[5], [8]]) });
test('claude.ai: plans saved before edit times existed still come from the cloud, not a stale device', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13 })), p = await (await device(t, { claude: c, plan: withMeals([[0, 'D', 8]]), ls: { 'glp1-ts': Date.parse('2026-10-13T12:00:00Z') } })).tab(); await connect(p);
  assert.deepEqual(slot(await stored(p, 'glp1-plan'), 0, 'D'), [5]); assert.equal(c.writes, 0, 'nothing uploaded'); await addMeal(p, 11, 2, 'L'); await connect(p); assert.deepEqual([slot(c.doc, 0, 'D'), slot(c.doc, 2, 'L')], [[5], [11]]) });
async function cloudPair(t, start) { const c = cloud(start), nets = [{}, {}], [A, B] = await Promise.all(nets.map(async net => (await device(t, { net, claude: c, plan: planOf() })).tab())); await connect(A); await connect(B); return { c, nets, A, B, both: async () => [await stored(A, 'glp1-plan'), await stored(B, 'glp1-plan'), c.doc] } }
const wake = async p => { await p.reload(); await connect(p); await connect(p) };
test('claude.ai combine: changes made apart on two devices are all kept', async t => {
  const x = await cloudPair(t, withMeals([[0, 'D', 5], [2, 'D', 21]], { sfl: 13 })); x.nets.forEach(n => { n.off = 1 }); await addMeal(x.A, 8, 1, 'D'); await go(x.A, 'planner'); await x.A.click('[data-rm="2|D|0"]'); await later(x.B); await addMeal(x.B, 11, 3, 'L'); await go(x.B, 'grocery'); await tick(x.B, 'chicken');
  x.nets.forEach(n => { n.off = 0 }); await wake(x.A); await wake(x.B); await wake(x.A); for (const s of await x.both()) { assert.deepEqual([slot(s, 0, 'D'), slot(s, 1, 'D'), slot(s, 2, 'D'), slot(s, 3, 'L')], [[5], [8], [], [11]]); assert.deepEqual(Object.keys(s.chk), ['chicken']) }
  const n = x.c.writes; await wake(x.A); await wake(x.B); assert.equal(x.c.writes, n, 'keeps saving') });
test('claude.ai combine: edits at the same moment on two open devices are both kept', async t => {
  const x = await cloudPair(t, withMeals([[0, 'D', 5]], { sfl: 13 })); await Promise.all([addMeal(x.A, 8, 1, 'D'), addMeal(x.B, 11, 3, 'L')]); for (let i = 0; i < 3; i++) { await connect(x.A); await connect(x.B) } for (const s of await x.both()) assert.deepEqual([slot(s, 1, 'D'), slot(s, 3, 'L')], [[8], [11]]) });
test('claude.ai combine: a change landing in the middle of a save is folded in', async t => {
  const x = await cloudPair(t, withMeals([[0, 'D', 5]], { sfl: 13 })); x.nets[1].off = 1; x.c.onSet = async c => { c.onSet = null; const d = structuredClone(c.doc); d.days[3].L.push(11); d.at = Date.parse('2026-10-14T15:00:30Z'); c.doc = d; await x.A.evaluate(d => window.__cb(d), d) };
  await addMeal(x.A, 8, 1, 'D'); for (let i = 0; i < 3; i++) await connect(x.A); const [a, , c] = await x.both(); for (const s of [a, c]) assert.deepEqual([slot(s, 1, 'D'), slot(s, 3, 'L')], [[8], [11]]) });
test('claude.ai: edits still save when the browser blocks storage', async t => {
  const c = cloud(withMeals([[0, 'D', 5]], { sfl: 13, at: Date.parse('2026-10-14T12:00:00Z') })), d = await device(t, { claude: c }); await d.ctx.addInitScript(() => { Storage.prototype.setItem = Storage.prototype.getItem = () => { throw new Error('blocked') } }); const p = await d.tab(); await connect(p); await addMeal(p, 8, 1, 'D'); await connect(p); await connect(p); assert.deepEqual([slot(c.doc, 0, 'D'), slot(c.doc, 1, 'D')], [[5], [8]]) });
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
