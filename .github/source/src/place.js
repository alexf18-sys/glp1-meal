/* ---------- Recipes: recently viewed row, and remembering your place ---------- */
function drawRecent(){const el=$('recentv');if(!el)return;const ids=recent.filter(id=>R[id]&&!R[id].gone);
 el.hidden=!ids.length;el.innerHTML=ids.length?`<h2 class="rvh">Recently viewed</h2><div class="rrow">${ids.map(id=>{const r=R[id];return `<button type="button" class="rc" data-open="${id}"><span class="t">${plate(r)}</span><span class="n">${esc(r.name)}</span></button>`}).join('')}</div>`:''}
/* your search and filters are already saved; this keeps how far you scrolled and how many results were showing */
const PLK=KP+'place';let plT=0;
addEventListener('scroll',()=>{if(view!=='recipes'||cur)return;clearTimeout(plT);plT=setTimeout(()=>{try{localStorage.setItem(PLK,JSON.stringify({y:Math.round(scrollY),shown,f:lsGet(KP+'filters'),t:Date.now()}))}catch(e){}},250)},{passive:true});
function restorePlace(){let p=null;try{p=JSON.parse(lsGet(PLK)||'null')}catch(e){}
 if(!p||Date.now()-p.t>864e5||p.f!==lsGet(KP+'filters'))return;if(p.shown>shown){shown=p.shown;draw()}requestAnimationFrame(()=>scrollTo(0,p.y))}
