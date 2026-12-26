/* ---------- saved data over time: damaged saves, clocks, new days, several tabs ---------- */
/* time of an edit; always later than the edit it replaces, even if another device's clock is ahead of this one */
const stamp=old=>Math.max(Date.now(),Math.abs(+old||0)+1);
/* fills in anything missing or of the wrong kind, so one bad value can't stop the app from opening */
function fixPlan(x){const p=Object.assign(blank(),x),ob=o=>o&&typeof o==='object'&&!Array.isArray(o)?o:{},ar=a=>Array.isArray(a)?a:[];
 p.days=DAYS.map((_,i)=>{const d=ob(ar(p.days)[i]);return Object.fromEntries(Object.keys(MEALS).map(m=>[m,ar(d[m])]))});
 p.chk=ob(p.chk);p.favT=ob(p.favT);p.favs=ar(p.favs);p.custom=ar(p.custom);return p}
/* switches to a plan that came from another tab or device; an undo from before would take the other's changes out again */
function usePlan(x){for(const b of document.querySelectorAll('.toast button'))b.parentNode.remove();plan=fixPlan(x);for(const c of plan.custom)addCustom(c);clean();favs=new Set(plan.favs);dropTicks();
 $('pp').value=plan.people;$('pk').value=plan.tk;$('ppr').value=plan.tp;$('psf').value=plan.sfl===20?'20':'13';sfOpts()}
/* forgets ticks for items that have left the list, or they would still count as bought when they come back */
function dropTicks(){const s=plan.staples;plan.staples=0;const on=new Set(grocery().flatMap(o=>o.items.map(it=>it.key)));plan.staples=s;for(const k in plan.chk)if(!on.has(k))delete plan.chk[k]}
/* the calendar date n days from today; counting in 24-hour steps goes wrong when the clocks change */
const dateIn=n=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12)};
let dayNow=new Date().toDateString();
function newDay(){const k=new Date().toDateString();if(k===dayNow)return;dayNow=k;TD=PD=null;if(!cur)tgt=null;dropTicks();refresh()}
setInterval(newDay,60000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;newDay();if(view==='today')drawToday()});
addEventListener('storage',e=>{if(e.key!==KP+'plan'||!e.newValue)return;try{usePlan(JSON.parse(e.newValue));refresh()}catch(x){}});
