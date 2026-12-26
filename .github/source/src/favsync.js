if(!plan.favT||typeof plan.favT!=='object')plan.favT={};
/* each favorite remembers when it was last added (+time) or removed (-time); devices merge favorites one by one, newest change wins */
function favMerge(a,b){const T={},put=(k,t)=>{const o=T[k]||0;if(Math.abs(t)>Math.abs(o)||t===-o&&t>0)T[k]=t};
 for(const p of [a,b]){if(!p)continue;const ft=p.favT&&typeof p.favT==='object'?p.favT:{};
  for(const k in ft)if(+ft[k])put(k,+ft[k]);for(const k of Array.isArray(p.favs)?p.favs:[])if(!(String(k) in ft))put(String(k),1)}
 return{favT:T,favs:Object.keys(T).filter(k=>T[k]>0).map(k=>k.startsWith('u:')?k:+k)}}
function favSame(a,b){const c=p=>{const t=p&&p.favT||{};return JSON.stringify(Object.keys(t).sort().map(k=>[k,+t[k]]))};return c(a)===c(b)}
