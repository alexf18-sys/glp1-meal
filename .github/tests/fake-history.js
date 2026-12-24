// Made-up usage history for the regression tests. Nobody's real data; the same seed always gives the same history.
// Four weeks in autumn 2026 with missed days, sessions and logs recorded twice, logs that arrive late, two flights
// (New York > Los Angeles > Tokyo) and the end of US daylight saving time on November 1.
const HOUR = 36e5, DAY = 24 * HOUR;
const START = Date.UTC(2026, 9, 12, 12);                       // Monday, October 12, 8 am in New York
const TRIPS = [[0, 'America/New_York'], [12, 'America/Los_Angeles'], [22, 'Asia/Tokyo']];
const MISSED = new Set([3, 6, 9, 13, 14, 15, 16, 17, 18, 24]); // days since START, with one six-day gap
const RECIPES = [3, 5, 8, 11, 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597];
const MEALS = ['B', 'L', 'D', 'S'];
const CUSTOM = { uid: 'fakerecipe01', name: 'Fake history chili', type: 'Main', serv: 2, lines: ['1 can test beans', '2 test tomatoes'],
  ing: [['bblack', 180]], n: { kcal: 400, p: 30, c: 40, f: 9, fib: 12, na: 300 }, st: ['Cook it.'], fz: 1 };

function rng(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

function makeHistory(seed = 7) {
  const r = rng(seed), pick = a => a[Math.floor(r() * a.length)], sessions = [];
  for (let d = 0; d < 28; d++) {
    if (MISSED.has(d)) continue;
    const tz = TRIPS.filter(([from]) => from <= d).pop()[1];
    for (let n = 0, k = 1 + Math.floor(r() * 2); n < k; n++) {
      const start = START + d * DAY + n * 9 * HOUR, logs = [];
      for (let i = 0; i < 6; i++) {
        const t = start + i * 60e3, type = pick(['open', 'open', 'fav', 'unfav', 'add', 'tick']);
        logs.push({ id: `${d}-${n}-${i}`, t, type, recipe: pick(RECIPES), day: Math.floor(r() * 7), meal: pick(MEALS) });
      }
      sessions.push({ id: `s${d}-${n}`, tz, day: d, start, logs });
    }
  }
  const unique = sessions.flatMap(s => s.logs);
  // what a flaky phone would hand over: every 4th session twice, every 5th log twice, every 7th log three weeks late
  const messy = sessions.flatMap((s, i) => i % 4 ? [s] : [s, s]).flatMap(s => s.logs).flatMap((l, i) => i % 5 ? [l] : [l, l]);
  const late = messy.filter((_, i) => i % 7 === 0), logs = [...messy.filter((_, i) => i % 7), ...late];
  return { sessions, unique, logs, end: Math.max(...unique.map(l => l.t)) };
}

// the answer to compare with: the last fav/unfav of each recipe decides
function finalFavs(logs) {
  const last = {};
  for (const l of logs) if (/fav/.test(l.type) && !(last[l.recipe]?.t > l.t)) last[l.recipe] = l;
  return Object.values(last).filter(l => l.type === 'fav').map(l => l.recipe).sort((a, b) => a - b);
}

// the same history in the shape the app stores, repeats included
function toStored(logs) {
  const plan = { people: 2, tk: 1400, tp: 100, days: Array.from({ length: 7 }, () => ({ B: [], L: [], D: [], S: [] })), chk: {}, favs: [], favT: {}, custom: [CUSTOM], staples: 0 }, recent = [];
  plan.days[2].D.push('u:' + CUSTOM.uid);
  for (const l of logs) {
    if (l.type === 'open') recent.unshift(l.recipe);
    if (l.type === 'add' && plan.days[l.day][l.meal].length < 3) plan.days[l.day][l.meal].push(l.recipe);
    if (/fav/.test(l.type) && l.t > Math.abs(plan.favT[l.recipe] || 0)) plan.favT[l.recipe] = l.type === 'fav' ? l.t : -l.t;
  }
  for (const l of logs) if (l.type === 'fav' && plan.favT[l.recipe] > 0) plan.favs.push(l.recipe); // listed once per log
  return { plan, recent: recent.slice(0, 12) };
}
module.exports = { makeHistory, finalFavs, toStored, CUSTOM, MISSED, TRIPS, DAY, HOUR };
