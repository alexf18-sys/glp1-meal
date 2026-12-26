/* ---------- 3D kitchen: places the scenes from 3d/kitchen.js into the app. If WebGL or a file is missing, the flat app stays. ---------- */
const root3=document.documentElement,hr3=new Date().getHours();
const SETOF=v=>v==='recipes'?'map':v==='planner'?'plan':v==='grocery'?'shop':v==='favorites'?'favs':KID?'morn':hr3<11?'morn':hr3<17?'noon':'night';
/* colours of the table, its gauges (calories, protein, saturated fat) and the light, per set */
const SET3={
 morn:{disc:'#d8371f',g:['#fff6e0','#ffc93c','#8fd1f0'],track:'#5c0f05',tc:'#fff6e0',sun:'#fff0cf',i:3,fill:.75,env:.5,at:[-6,7.5,2.5]},
 noon:{disc:'#7c1233',g:['#fff1ea','#ff8f52','#ffd34d'],track:'#2c0210',tc:'#fff1ea',sun:'#fff6e8',i:3.1,fill:.8,env:.55,at:[-3.5,9,3]},
 night:{disc:'#ffb23e',g:['#8a1538','#d8371f','#2c1147'],track:'#8a4a00',tc:'#4a0a1e',sun:'#ffdcb0',i:2.7,fill:.55,env:.42,at:[-6.5,6,3.5]},
 plan:{disc:'#2f7d3a',g:['#fff8d8'],track:'#0d3a16',sun:'#fff4d6',i:3,fill:.8,env:.5},
 shop:{sun:'#fff6e6',i:3,fill:.85,env:.55},
 kid:{disc:'#8a5cc8',g:['#ffffff','#ffd36e','#ffb4c6'],track:'#3f2270',tc:'#ffffff',sun:'#fff3e6',i:2.9,fill:.9,env:.55,at:[-5,8,3]}};
let K3=null,main3=null,dish3=null,map3=null,V3={};
const paint3=()=>{const s=SETOF(view);root3.dataset.set=s;root3.classList.toggle('mapview',view==='recipes'&&LV==='map')};
const feed3=id=>{const r=R[id];return{id,key:r.img?'':photoKey(r),fm:r.fm,svg:'data:image/svg+xml;utf8,'+encodeURIComponent(plateSvg(r).replace(/^<svg(?![^>]*xmlns)/,'<svg xmlns="http://www.w3.org/2000/svg"'))}};
const no3=e=>{if(e)console.warn('3D off:',e);if(!root3.classList.contains('k3'))return;root3.classList.remove('k3','mapview');K3=null;main3?.canvas.remove();if(LV==='map'){LV='cards';applyLV();run()}refresh()};
/* page pieces the scenes live in; built once, before the engine arrives, so nothing jumps */
function layout3(){const T=$('v-today'),hero=T.querySelector('.hero'),vh=T.querySelector('.vhead'),wkh=T.querySelector('.wkh'),set=document.createElement('div');set.className='tset';
 set.innerHTML='<div class="g3" id="ht"><div class="g3tag tcen" id="tcen"></div></div><div class="tcopy"><ul class="tkey" id="tkey" aria-label="Totals for the day"></ul><div class="tact"></div></div><div class="tweek"></div>';
 const row=vh.querySelector('.row');T.prepend(set);set.querySelector('.tcopy').prepend(vh);set.querySelector('.tact').append(...[...row.children].reverse());row.remove();
 set.querySelector('.tweek').append(wkh,$('twk'));$('ht').append($('tmeals'));hero.hidden=true;
 const more=document.createElement('div');more.className='tmore';for(const e of [...T.children])if(e!==set&&e!==hero)more.append(e);T.append(more);
 const rh=document.createElement('div');rh.className='rhead';const V=$('v-recipes');rh.append($('sform'),$('stages'),$('types'),V.querySelector('.rtools'),$('fpanel'));V.prepend(rh);
 V.insertAdjacentHTML('afterbegin','<div class="mapbox g3" id="hm"><div id="glab"></div><div id="nlab" aria-hidden="true"></div><div class="g3tip" id="mtip" role="status"></div></div>');
 V.insertAdjacentHTML('beforeend',`<div class="mapbar"><p id="mcount"></p><div class="seg" role="group" aria-label="Arrange the map by">${MW.map(([k,n])=>`<button type="button" data-mw="${k}" aria-pressed="${k===mw}">${n}</button>`).join('')}</div><div class="mrow"><button type="button" data-mz="1" aria-label="Zoom in">+</button><button type="button" data-mz="-1" aria-label="Zoom out">−</button><button type="button" data-mz="0" aria-label="See the whole map" title="See the whole map"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div>`);
 $('v-planner').insertAdjacentHTML('afterbegin',`<div class="pset g3" id="hp">${DAYS.map((d,i)=>`<button type="button" class="g3tag pday" data-pday="${i}"><b>${d.slice(0,3)}</b><span></span></button>`).join('')}</div>`);
 $('v-grocery').insertAdjacentHTML('afterbegin','<div class="gset g3" id="hg"><div class="g3tip" id="gtip" role="status"></div></div>')}
/* ---- recipe map ---- */
const MW=KID?[['fit','Best nutrition'],['type','Kind'],['age','Age']]:[['fit','Best fit'],['g','Cuisine'],['pk','Protein'],['plot','Nutrition']];
let mw=(()=>{const v=lsGet('glp1-map');return MW.some(x=>x[0]===v)?v:'fit'})();
function groups3(k){const by=new Map();for(const r of list){let n=k==='type'?(TL[r.type]||r.type):k==='age'?(STN[r.kid]||[])[1]||'Other':k==='g'?(G[r.g]?.n||(r.custom?'Added by you':'Sides, snacks & more')):(P.find(p=>p.k===r.pk)?.s||'No main protein');n=n[0].toUpperCase()+n.slice(1);if(!by.has(n))by.set(n,[]);by.get(n).push(r.id)}return[...by].map(([name,ids])=>({name,ids}))}
function map3draw(){if(!K3||LV!=='map')return;$('mcount').innerHTML=list.length?`<b>${list.length.toLocaleString()}</b> ${KID?'foods':'recipes'}`:'No recipes match. Clear a filter or try fewer words.';if(!map3?.ready)return;
 const sig=mw+'|'+list.length+'|'+list.slice(0,40).map(r=>r.id)+'|'+list.slice(-5).map(r=>r.id);if(sig===map3.sig)return;map3.sig=sig;map3.back=null;const ids=list.map(r=>r.id).filter(i=>i<map3.n);
 if(mw==='plot')map3.arrange(ids,'plot',{val:i=>[R[i].n.p,R[i].n.kcal,+R[i].n.sf||0],max:[60,650,12],line:'#cdb3e2',names:['More protein','More calories','Less saturated fat']});
 else if(mw!=='fit')map3.arrange(ids,'group',{groups:groups3(mw)});else map3.arrange(ids,'fit');
 $('glab').innerHTML=map3.groups.map(g=>`<div class="g3tag gl3">${esc(g.name)}${g.n?`<small>${g.n.toLocaleString()}</small>`:''}</div>`).join('');map3.labels=[...$('glab').children]}
async function map3on(){if(!map3){map3=new K3.MapView();V3.map=map3;const o=K3.env.order,ix=new Map(o.map((k,i)=>[k,i]));map3.nameOf=i=>R[i].name;
  $('nlab').innerHTML='<div class="g3tag nl3"></div>'.repeat(26);map3.names=[...$('nlab').children];await map3.load(R.map(r=>({cell:r.img||!r.fm?-1:ix.get(photoKey(r))??-1})),getComputedStyle(root3).getPropertyValue('--bg').trim()&&getComputedStyle(document.body).backgroundColor)}
 if(view!=='recipes'||LV!=='map')return;main3.mount($('hm'),map3);map3draw()}
/* ---- today ---- */
function today3(){if(!K3)return;const ti=todayIdx(),sd=TD??ti,d=plan.days[sd],s=sumN(dayIds(d)),t=V3.today??=new K3.TableView(),c=KID?SET3.kid:SET3[SETOF('today')];t.colors({at:[-5,8,3],...c});root3.style.setProperty('--tc',c.tc);
 $('tcen').innerHTML=s.kcal?`<b>${Math.round(s.kcal).toLocaleString()}</b><span>calories</span>`:'';
 const third=KID?[s.fe,kref(AGE).fe,'iron',x=>Math.round(x*10)/10+' mg']:[s.sf,SFL(),'sat fat',x=>sfx(x)+' g'];
 const g=[[s.kcal,+plan.tk,'calories',x=>Math.round(x).toLocaleString()],[s.p,+plan.tp,'protein',x=>Math.round(x)+' g'],third];
 $('tkey').innerHTML=g.map(([v,m,n,f],i)=>`<li><i style="background:${c.g[i]}"></i><b>${f(v)}</b><span>${m?`${n}, ${Math.round(v/m*100)}% of ${f(n==='sat fat'?Math.round(m):m)}`:n}</span></li>`).join('');
 t.labels=[...$('tmeals').children];t.center=$('tcen');if(view==='today'&&!cur)main3.mount($('ht'),t);
 t.set({key:sd,dir:sd-(t.day??sd),slots:Object.keys(MEALS).map(m=>d[m].map(feed3)),gauges:g.map(([v,m])=>m?v/m:0)}).catch(e=>console.warn(e))}
/* ---- planner ---- */
function plan3(){if(!K3)return;const w=V3.week??=new K3.WeekView();w.colors(KID?SET3.kid:SET3.plan);w.labels=[...document.querySelectorAll('.pday')];const tk=+plan.tk||0;
 const ds=plan.days.map((d,i)=>{const s=sumN(dayIds(d));w.labels[i].querySelector('span').textContent=s.kcal?`${Math.round(s.kcal).toLocaleString()} cal`:'Empty';w.labels[i].setAttribute('aria-pressed',i===PD);w.labels[i].setAttribute('aria-label',`${DAYS[i]}, ${Math.round(s.kcal)} calories planned`);return{p:tk?s.kcal/tk:0,slots:Object.keys(MEALS).map(m=>d[m].map(feed3))}});
 if(view==='planner'&&!cur)main3.mount($('hp'),w);w.set(ds,PD).catch(e=>console.warn(e))}
function pday3(i,go){if(PD!==i){PD=i;drawPlan()}if(go){const el=$('day'+i);if(el&&!matchMedia('(max-width:700px)').matches){el.scrollIntoView({block:'center',behavior:K3?.env.calm||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1100)}}}
/* ---- grocery ---- */
const KIND={};for(const [k,v] of Object.entries({berry:'blueberries strawberries raspberries blackberries cherries grapes snappeas peas corn mushrooms brussels okra edamame',long:'zucchini cucumber eggplant banana asparagus greenbeans celery squash poblano',carrot:'carrots parsnip',leaf:'spinach kale romaine arugula greens lettuce cabbage redcabbage bokchoy fennel artichoke',tree:'broccoli cauli caulirice',can:'lentils chickpeas bblack crushed tuna applesauce prunes',jar:'pb pb2 honey hummus cocoa oil soysauce chia hemp',box:'oats quinoa brownrice farro barley wildrice tortilla wwpasta wwbread whiterice pasta flour sugar whey formula oatcereal almonds walnuts pepitas',tub:'yogurt wholeyog feta parm cotija quesofresco cheddar goat manchego mozz cottage ricotta butter',milk:'amilk wholemilk cream broth',egg:'egg whites',meat:'chicken thigh turkey gturkey gbeef sirloin pork salmon cod tilapia halibut mahi shrimp scallops smoked deli tofu tempeh'}))for(const x of v.split(' '))KIND[x]=k;
const MEATC={salmon:'#f58a5e',smoked:'#f58a5e',gbeef:'#a8322a',sirloin:'#a02c2a',pork:'#eda99a',shrimp:'#ff9c7a',tofu:'#f6ecd2',tempeh:'#c99b62',chicken:'#f5c4ac',thigh:'#eeb298',turkey:'#efbda6',gturkey:'#e8a894',deli:'#f0b7a8'},PACK=['#e5352b','#ffc02e','#2f8f5b','#3c9ad6','#8a5cc8','#ff8f52'];
const XK=[['spice',/dried|ground|powder|flakes|seeds?\b/i],['herb',/cilantro|parsley|basil|mint|dill|rosemary|thyme|chives|scallion|sage|tarragon|oregano|lemongrass/i,'#3f8f3a'],['bulb',/garlic|shallot/i,'#f4ead9'],['bulb',/ginger|turmeric root|galangal/i,'#d9ab6b'],['ball',/\blemon/i,'#ffd21f'],['ball',/\blime/i,'#7fbf2e'],['ball',/orange (juice|zest)/i,'#ff9a2e'],['bottle',/sauce|vinegar|oil|juice|wine|mirin|syrup/i],['jar',/paste|mustard|harissa|pesto|salsa|olives|capers|gochujang|miso|tahini|chipotle|sun-dried/i]];
const hash3=s=>{let h=7;for(const c of s)h=h*31+c.charCodeAt(0)|0;return Math.abs(h)};
function groc3(){if(!K3)return;const b=V3.basket??=new K3.BasketView();b.colors(SET3.shop);if(view==='grocery'&&!cur)main3.mount($('hg'),b);
 b.set(gl.flatMap(o=>o.items).slice(0,90).map(it=>{const k=it.key,x=XK.find(q=>q[1].test(it.t));if(!KIND[k]&&x&&!VC[k])return{key:k,name:it.t,done:!!plan.chk[k],kind:x[0],color:x[2]||PACK[hash3(k)%6]};const kind=KIND[k]||(VC[k]?'ball':'spice');return{key:k,name:it.t,done:!!plan.chk[k],kind,color:kind==='meat'?MEATC[k]||'#f3ddcf':VC[k]&&!['can','box','jar','tub'].includes(kind)?VC[k]:kind==='egg'?'#f3dfc4':PACK[hash3(k)%6]}}))}
/* ---- recipe page ---- */
let dhost=null;
function dish3on(r){if(!K3)return;const D=K3.env.dishes[r.img?'':photoKey(r)],h=D?D[7]:40;
 /* the set behind a dish is the colour opposite its food, so the food stands out */
 const o=(h+(h<75?160:h<170?195:180))%360,dk=matchMedia('(prefers-color-scheme:dark)').matches&&root3.dataset.theme!=='light'||root3.dataset.theme==='dark';const sh=$('sheet');sh.style.setProperty('--dbg',dk?`oklch(.33 .09 ${o})`:`oklch(.82 .1 ${o})`);sh.style.setProperty('--dink',dk?`oklch(.95 .03 ${o})`:`oklch(.24 .07 ${o})`);
 if(!dhost){dhost=document.createElement('div');dhost.className='g3 dhost';dhost.setAttribute('role','img');grab3(dhost)}
 dhost.setAttribute('aria-label',r.name+' in 3D. Drag to turn it.');sh.querySelector('.sh').prepend(dhost);
 dish3??=new K3.Stage(2);const v=V3.dish??=new K3.DishView();dish3.mount(dhost,v);if(v.id!==r.id){v.id=r.id;v.set(feed3(r.id),[r.n.p*4,r.n.c*4,r.n.f*9],['#e5352b','#ffc02e','#3c9ad6'])}}
function grab3(el){let x=0,y=0,on=0;el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;on=1;x=e.clientX;y=e.clientY;V3.dish.held=true;el.setPointerCapture(e.pointerId)});
 el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();V3.dish?.point((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1);if(!on)return;V3.dish.turn(e.clientX-x,e.pointerType==='mouse'?e.clientY-y:0);x=e.clientX;y=e.clientY});for(const n of ['pointerup','pointercancel'])el.addEventListener(n,()=>{on=0;V3.dish.held=false})}
/* ---- pointer on the scenes ---- */
const at3=(el,e)=>{const b=el.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top,b.width,b.height]};
const tip3=(el,x,y,w,html)=>{if(!html){el.style.opacity=0;return}el.innerHTML=html;el.style.opacity=1;const tw=el.offsetWidth;el.style.transform=`translate(${Math.min(w-tw-8,Math.max(8,x+16)).toFixed(0)}px,${Math.max(8,y-el.offsetHeight-12).toFixed(0)}px)`};
function point3(){const t=$('ht'),m=$('hm'),p=$('hp'),g=$('hg');
 for(const [el,k] of [[t,'today'],[m,'map'],[p,'week'],[g,'basket']])el.addEventListener('pointermove',e=>{const [x,y,w,h]=at3(el,e);V3[k]?.point(x/w*2-1,y/h*2-1);if(e.pointerType!=='mouse')return;
  if(k==='today')t.style.cursor=e.target===main3?.canvas&&V3.today.hit(x,y)?'pointer':'';
  if(k==='basket'){const o=V3.basket.hit(x,y);tip3($('gtip'),x,y,w,o&&`<b>${esc(o.name)}</b><span>${o.in?'In the cart. Click to take it out.':'Click to put it in the cart.'}</span>`)}
  if(k==='map'&&map3?.ready&&!e.buttons){const i=map3.pick(x,y);if(i!==map3.hover||i>=0){map3.hover=i;m.classList.toggle('hot',i>=0);const r=R[i];tip3($('mtip'),x,y,w,r&&`<b>${esc(r.name)}</b><span>${r.n.kcal} cal, ${Math.round(r.n.p)} g protein${r.kid?'':`, ${sfx(r.n.sf)} g sat fat`}</span>`)}}});
 for(const [el,k] of [[m,'map'],[g,'basket']])el.addEventListener('pointerleave',()=>{if(map3)map3.hover=-1;tip3($(k==='map'?'mtip':'gtip'))});
 t.addEventListener('click',e=>{if(e.target!==main3?.canvas)return;const [x,y]=at3(t,e),h=V3.today.hit(x,y);if(!h)return;const sd=TD??todayIdx(),m=Object.keys(MEALS)[h.slot],ids=plan.days[sd][m];if(ids[h.dish]!=null)location.hash='r-'+ids[h.dish];else openPal({d:sd,m})});
 /* a tap on the map opens a dish; a drag moves the map */
 let dn=null;m.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY,Date.now()];m.classList.add('drag');tip3($('mtip'))},true);addEventListener('pointerup',()=>m.classList.remove('drag'));
 m.addEventListener('click',e=>{if(!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6||!map3?.ready)return;const [x,y]=at3(m,e),i=map3.pick(x,y);if(i>=0){tip3($('mtip'));map3.hover=-1;map3.open(i,()=>{location.hash='r-'+i})}});
 $('v-recipes').addEventListener('click',e=>{const a=e.target.closest('[data-mw]'),z=e.target.closest('[data-mz]');if(a){mw=a.dataset.mw;try{localStorage.setItem('glp1-map',mw)}catch(e){}for(const b of document.querySelectorAll('[data-mw]'))b.setAttribute('aria-pressed',b===a);map3draw()}
  if(z&&map3?.ready){const k=+z.dataset.mz;if(!k)return map3.again();const c=map3.cam.position,q=map3.ctl.target,f=k>0?.55:1.7;map3.idle=false;map3.move([q.x+(c.x-q.x)*f,q.y+(c.y-q.y)*f,q.z+(c.z-q.z)*f],[q.x,q.y,q.z],.5)}});
 let sx=null;p.addEventListener('pointerdown',e=>{sx=e.clientX});p.addEventListener('pointerup',e=>{const dx=sx==null?0:e.clientX-sx;sx=null;if(Math.abs(dx)>40)pday3((PD+(dx<0?1:6))%7);else{const b=e.target.closest('[data-pday]'),[x,y]=at3(p,e),i=b?+b.dataset.pday:V3.week?.hit(x,y)??-1;if(i>=0)pday3(i,true)}});
 p.addEventListener('keydown',e=>{const b=e.target.closest('[data-pday]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pday3(+b.dataset.pday,true)}});
 g.addEventListener('click',e=>{const [x,y]=at3(g,e),o=V3.basket?.hit(x,y);if(!o)return;const c=[...document.querySelectorAll('#groc [data-g]')].find(c=>c.dataset.g===o.key);if(c)c.click()})}
document.querySelector('#v-favorites [data-lv=map]')?.remove();
/* ---- tie the scenes to the app's own draw functions ---- */
{const a=drawToday,b=drawPlan,c=drawGroc,d=draw,e=render,f=close,g=setView,h=applyLV;
 drawToday=()=>{a();today3()};drawPlan=()=>{b();plan3()};drawGroc=()=>{c();groc3()};draw=()=>{d();map3draw()};
 render=()=>{e();dish3on(cur)};
 close=()=>{f();if(main3)main3.paused=false;if(view==='recipes')map3?.ret();remount3()};
 setView=v=>{g(v);paint3();remount3()};
 applyLV=()=>{h();if(LV==='map'){const l=matchMedia('(max-width:640px)').matches;for(const g of ['favgrid','tpicks'])$(g).classList.toggle('lv',l);document.querySelector(`#v-favorites [data-lv=${l?'list':'cards'}]`)?.setAttribute('aria-pressed',true)}const m=LV==='map'&&root3.classList.contains('k3');$('v-recipes').classList.toggle('mapon',m);paint3();remount3()}}
function remount3(){if(!K3)return;main3.paused=!!cur;if(cur)return;dish3?.unmount();if(view==='recipes'){if(LV==='map')map3on().catch(no3);else main3.unmount()}else if(view==='favorites')main3.unmount();else{const [h,v]={today:['ht','today'],planner:['hp','week'],grocery:['hg','basket']}[view];if(V3[v])main3.mount($(h),V3[v])}}
{const ok=(()=>{try{const c=document.createElement('canvas');return !!(window.WebGL2RenderingContext&&c.getContext('webgl2'))}catch(e){return false}})();
 if(!ok){if(LV==='map')LV='cards';document.querySelectorAll('[data-lv=map]').forEach(b=>b.remove())}
 else{root3.classList.add('k3');layout3();point3();if(KID)for(const e of [$('ht')])e.classList.add('kd');
  const base=(window.PHOTO_BASE||'photos/').replace(/photos\/$/,''),s=document.createElement('script');s.src=base+'3d/kitchen.js';s.onerror=()=>no3('engine did not load');
  s.onload=async()=>{try{const k=window.Kitchen3D,r=await fetch(base+'3d/dishes.json');if(!r.ok)throw r.status;k.env.base=base;k.env.dishes=await r.json();k.env.order=Object.keys(k.env.dishes);k.env.onLost=()=>no3('graphics context lost');
    k.env.photo=key=>{if(window.PHOTO_ATLAS){const n=PHOTO_ATLAS[key],c=n&15;return{url:`ph/${n>>4}.jpg`,crop:[c%4*600,(c>>2)*400,600,400]}}return{url:(window.PHOTO_BASE||'photos/')+key+'.jpg'}};
    K3=k;main3=new k.Stage();if(cur){main3.paused=true;dish3on(cur)}refresh();remount3()}catch(e){no3(e)}};
  document.head.append(s)}
 applyLV()}
