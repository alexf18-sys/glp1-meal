/* ---------- combining two devices' changes ----------
   Each device keeps the last version it shared with the others (the base). Whatever differs from it was changed since,
   so both sides' changes can be kept, and a removed meal stays removed. */
const canon=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v),alike=(a,b)=>canon(a)===canon(b);
const without=(a,b)=>{const c=[...b];return a.filter(x=>{const i=c.indexOf(x);if(i>=0)c.splice(i,1);return i<0})};
function merge3(base,mine,theirs,mineNewer){const b=fixPlan(base),m=fixPlan(mine),t=fixPlan(theirs),o={...(mineNewer?m:t)};
 const pick=(b,m,t)=>alike(m,t)||alike(t,b)?m:alike(m,b)?t:mineNewer?m:t;
 /* both changed one meal: if they only added dishes keep them all, if either swapped or removed one the newer choice wins.
    With more than a week's worth of such meals both sides planned the whole week, and adding up would double it */
 const clash=(b,m,t)=>!alike(m,t)&&!alike(m,b)&&!alike(t,b),whole=b.days.flatMap((d,i)=>Object.keys(MEALS).filter(k=>clash(d[k],m.days[i][k],t.days[i][k]))).length>7;
 const meal=(b,m,t)=>!whole&&clash(b,m,t)&&!without(b,m).length&&!without(b,t).length?[...m,...without(t,m)]:pick(b,m,t);
 const byUid=l=>Object.fromEntries(l.filter(c=>c&&c.uid).map(c=>[c.uid,c])),keys=(...l)=>[...new Set(l.flatMap(Object.keys))];
 for(const k of ['people','tk','tp','staples','sfl'])o[k]=pick(b[k],m[k],t[k]);
 o.days=b.days.map((d,i)=>Object.fromEntries(Object.keys(MEALS).map(k=>[k,meal(d[k],m.days[i][k],t.days[i][k])])));
 o.chk={};for(const k of keys(m.chk,t.chk))if(pick(!!b.chk[k],!!m.chk[k],!!t.chk[k]))o.chk[k]=1;
 const [cb,cm,ct]=[b,m,t].map(p=>byUid(p.custom));o.custom=keys(ct,cm).map(k=>pick(cb[k],cm[k],ct[k])).filter(Boolean);
 return Object.assign(o,favMerge(m,t))}
function samePlan(a,b){const c=x=>{const p=fixPlan(x);return canon([+p.people,+p.tk,+p.tp,+p.staples||0,p.sfl===20?20:13,p.days,Object.keys(p.chk).sort(),p.custom])};return c(a)===c(b)&&favSame(a,b)}
/* without a base (the first time two devices meet) the newer plan wins and only favorites are combined */
const combine=(base,mine,theirs,mineNewer)=>base?merge3(base.plan,mine,theirs,mineNewer):{...(mineNewer?mine:theirs),...favMerge(mine,theirs)};
/* ---------- end of combining ---------- */
/* saved values, also remembered in memory for browsers that block storage */
const kept={},keep=(k,v)=>{kept[k]=String(v);localStorage.setItem(k,v)},saved=k=>{try{return JSON.parse(lsGet(k)??kept[k]??'null')}catch(e){return null}};
/* claude.ai: takes the cloud copy into this device's plan; true if this device has something the cloud doesn't */
function fold(x){x=JSON.parse(JSON.stringify(x));const now=planData(),me={...now,...saved(KP+'plan'),at:now.at},base=saved(KP+'base'),rt=+x.at||0;if(rt<(base?.ts||0))return false;
 const np=combine(base,me,x,me.at>rt),mine=!samePlan(np,x),theirs=!samePlan(np,me);if(theirs)usePlan(np);
 try{keep(KP+'at',!mine?rt:theirs||me.at<=rt?stamp(Math.max(me.at,rt)):me.at)}catch(e){}try{keep(KP+'base',JSON.stringify({ts:rt,plan:x}))}catch(e){}
 if(theirs){try{keep(KP+'plan',JSON.stringify(ser()))}catch(e){}refresh()}return mine}
