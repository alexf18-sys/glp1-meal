/* ---------- redesign: week strip, phone day view, collapsible targets, list view, phone top bar ---------- */
var TD,PD; /* the day shown on Today and the day shown in the phone planner (var: drawToday/drawPlan can run before this line) */
function dayTabs(sel,key){const ti=todayIdx(),now=Date.now();
 return plan.days.map((dd,i)=>{const s=sumN(dayIds(dd)),kp=plan.tk?s.kcal/plan.tk:0,pp=plan.tp?s.p/plan.tp:0,dt=new Date(now+(i-ti)*864e5).getDate();
  return `<button type="button" role="tab" aria-selected="${i===sel}" data-${key}="${i}" class="${i===ti?'is-today':''}" aria-label="${DAYS[i]}${i===ti?' (today)':''}: ${s.kcal?`${Math.round(s.kcal)} calories, ${Math.round(s.p)} g protein`:'nothing planned'}">
   <span class="dh"><b>${DAYS[i].slice(0,3)}</b><small>${i===ti?'Today':dt}</small></span>
   <span class="m${kp>1.05?' over':''}"><i style="--w:${Math.min(100,kp*100)}%"></i></span><span class="m p"><i style="--w:${Math.min(100,pp*100)}%"></i></span>
   <em>${s.kcal?`${Math.round(s.kcal)} cal`:'Empty'}</em></button>`}).join('')}
const targetsLine=()=>`${plan.people} ${plan.people>1?'people':'person'} · ${plan.tk?plan.tk.toLocaleString()+' cal':'no calorie target'} · ${plan.tp?plan.tp+' g protein':'no protein target'} a day`;
$('twk').addEventListener('click',e=>{const b=e.target.closest('[data-td]');if(!b)return;TD=+b.dataset.td;drawToday();$('twk').querySelector('[aria-selected=true]')?.focus()});
const phone=()=>matchMedia('(max-width:700px)').matches;
function setPD(i){PD=(i+7)%7;drawPlan();const b=$('dtabs').querySelector('[aria-selected=true]');b?.focus({preventScroll:true});b?.scrollIntoView({block:'nearest',inline:'nearest'})}
$('dtabs').addEventListener('click',e=>{const b=e.target.closest('[data-pd]');if(b)setPD(+b.dataset.pd)});
for(const id of ['twk','dtabs'])$(id).addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();
 if(id==='dtabs')setPD(PD+d);else{TD=((TD??todayIdx())+d+7)%7;drawToday();$('twk').querySelector('[aria-selected=true]').focus()}});
/* swipe left/right on the phone planner to change day */
{let x0=null,y0=0;const w=$('week');
 w.addEventListener('touchstart',e=>{if(!phone()||e.touches.length!==1)return x0=null;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 w.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dy)<40)setPD(PD+(dx<0?1:-1))},{passive:true})}
/* the targets summary stays in step with the inputs */
for(const id of ['pp','pk','ppr'])$(id).addEventListener('input',()=>{$('tsum').textContent=targetsLine()});
/* cards or list for Recipes and Favorites; phones default to the list */
const LVK='glp1-layout';let LV=(()=>{const v=lsGet(LVK);return v==='list'||v==='cards'?v:matchMedia('(max-width:640px)').matches?'list':'cards'})();
const LVI={cards:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
 list:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="5" height="5" rx="1"/><rect x="3" y="15" width="5" height="5" rx="1"/><path d="M12 6.5h9M12 17.5h9"/></svg>'};
const segHtml=()=>`<div class="seg" role="group" aria-label="Layout">${['cards','list'].map(v=>`<button type="button" data-lv="${v}" aria-pressed="${LV===v}">${LVI[v]}<span>${v==='cards'?'Cards':'List'}</span></button>`).join('')}</div>`;
document.querySelector('#v-recipes .rtools').insertAdjacentHTML('afterbegin',segHtml());document.querySelector('#v-favorites .lvslot').innerHTML=segHtml();
function applyLV(){for(const g of ['grid','favgrid','tpicks'])$(g).classList.toggle('lv',LV==='list');for(const b of document.querySelectorAll('[data-lv]'))b.setAttribute('aria-pressed',b.dataset.lv===LV)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b)return;LV=b.dataset.lv;try{localStorage.setItem(LVK,LV)}catch(x){}applyLV()});applyLV();
/* phone top bar: search and (in the household apps) GitHub sync stay one tap away */
if(GHON){const b=document.createElement('button');b.type='button';b.id='msync';b.className='msync';b.setAttribute('aria-label','Save to GitHub');
 b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19a4.5 4.5 0 1 0-1.3-8.8A6 6 0 0 0 4.5 12.5 3.5 3.5 0 0 0 6 19z"/></svg><i></i>';
 $('openPal').after(b);b.addEventListener('click',showGh);ghShow()}
/* the phone day tabs stick just under the top bar, whatever its height */
{const bar=document.querySelector('.bar');if(bar&&window.ResizeObserver)new ResizeObserver(()=>document.documentElement.style.setProperty('--barH',bar.offsetHeight+'px')).observe(bar)}
/* shorter label for the add-recipe button on phones */
{const b=$('addRec');if(b&&/from a link or text/.test(b.textContent))b.innerHTML='<span>＋ Add a recipe<span class="wide"> from a link or text</span></span>'}
/* Escape closes the GitHub and Children dialogs too */
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;for(const id of ['ghdlg','kidsdlg']){const d=$(id);if(d&&!d.hidden){d.hidden=true;e.stopPropagation()}}},true);
/* a recipe photo that fails to load (moved, blocked) is dropped, so the illustration underneath shows */
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.parentNode?.classList?.contains('ph'))t.remove()},true);
{const i=$('addr');if(i)i.addEventListener('input',e=>{if(e.target.id!=='arimg')return;const v=e.target.value.trim(),pv=$('arpv');pv.innerHTML=/^https:\/\/\S+$/.test(v)?`<img src="${esc(v)}" alt="" referrerpolicy="no-referrer">`:''})}
