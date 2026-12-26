"""One-off patch: family profiles, baby & kid foods, vitamins & minerals, and adding recipes from pasted text."""
import pathlib, json, re
root = pathlib.Path(__file__).parent.parent
site = root.parent.parent  # the repo root, which is the website
src = root / "src"
s = (src / "base.html").read_text()
rd = lambda n: (src / n).read_text()

def rep(a, b, count=1):
    global s
    n = s.count(a)
    assert n == count, (n, a[:90])
    s = s.replace(a, b)

# ---- css + html ----
rep("</style>", rd("extra.css") + rd("redesign.css") + "</style>")
rep('<label class="fld">Cuisine<select id="fc">', '<label class="fld adonly">Cuisine<select id="fc">')
rep('<label class="fld">Protein<select id="fp">', '<label class="fld adonly">Protein<select id="fp">')
rep('<label class="fld">Style<select id="ff"><option value="">Any style</option></select></label>',
    '<label class="fld adonly">Style<select id="ff"><option value="">Any style</option></select></label>\n    <label class="fld kidonly">Leave out<select id="fal"><option value="">No allergen filter</option><option value="egg">Egg</option><option value="dairy">Dairy</option><option value="peanut">Peanut</option><option value="treenut">Tree nuts</option><option value="fish">Fish</option><option value="shellfish">Shellfish</option><option value="wheat">Wheat</option><option value="soy">Soy</option></select></label>')
rep('<div class="chips" id="types"></div>', '<div class="chips stages" id="stages" hidden aria-label="Age"></div>\n   <div class="chips" id="types"></div>\n   <div class="rtools"><button type="button" class="btn" id="addRec">＋ Add a recipe from a link or text</button></div>')
rep('<div class="dlg" id="keys"', '<div class="dlg" id="addr" hidden role="dialog" aria-modal="true" aria-labelledby="art"><div class="ardlg"><div class="arh"><h2 id="art">Add a recipe</h2><button type="button" class="ib" id="arx" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><div id="arbody"></div></div></div>\n<div class="dlg" id="keys"')

# ---- data ----
rep("oil:['olive oil',", rd("ing_extra.js") + "oil:['olive oil',")
rep("/* ---------- helpers ---------- */", rd("micro.js") + "/* ---------- helpers ---------- */")
rep("""function nutr(list,extra){const n={kcal:0,p:0,c:0,f:0,fib:0,sug:0,na:0};
 for(const [k,g] of list){const r=I[k],m=g/100;n.kcal+=r[1]*m;n.p+=r[2]*m;n.c+=r[3]*m;n.f+=r[4]*m;n.fib+=r[5]*m;n.sug+=r[6]*m;n.na+=r[7]*m}""",
"""function nutr(list,extra){const n={kcal:0,p:0,c:0,f:0,fib:0,sug:0,na:0},mm={};for(const q of MK)mm[q]=0;
 for(const [k,g] of list){const r=I[k],m=g/100;n.kcal+=r[1]*m;n.p+=r[2]*m;n.c+=r[3]*m;n.f+=r[4]*m;n.fib+=r[5]*m;n.sug+=r[6]*m;n.na+=r[7]*m;const v=M[k];if(v)MK.forEach((q,i)=>mm[q]+=v[i]*m)}""")
rep(" for(const k in n)n[k]=k==='kcal'||k==='na'?Math.round(n[k]):Math.round(n[k]*10)/10;return n}",
    " for(const k in n)n[k]=k==='kcal'||k==='na'?Math.round(n[k]):Math.round(n[k]*10)/10;for(const q of MK)n[q]=Math.round(mm[q]*100)/100;return n}")
rep("function freeze(r){const c=r.P?.c,m=r.side?.m;", "function freeze(r){if(r.fzK)return r.fzK;const c=r.P?.c,m=r.side?.m;")
rep("const R=[],CHK=new Set(['feta','parm','cotija','quesofresco','cheddar','goat','manchego','mozz','cottage','ricotta']);",
    "const R=[],CHK=new Set(['feta','parm','cotija','quesofresco','cheddar','goat','manchego','mozz','cottage','ricotta']);\n" + rd("kidcore.js"))
rep("r.sc=score(r.n);r.fz=freeze(r);\n", "r.sc=score(r.n);r.fz=freeze(r);if(r.kid||r.custom)return addX(r);\n")
rep("/* ---------- steps ---------- */", rd("kids.js") + "/* ---------- steps ---------- */")
rep("function steps(r){const st=steps0(r);", "function steps(r){if(Array.isArray(r.st))return r.st.slice();const st=steps0(r);")
rep("function plate(r){if(svgCache.has(r.id))return svgCache.get(r.id);", "function plate(r){if(svgCache.has(r.id))return svgCache.get(r.id);if(r.kid){const k=kidPlate(r);svgCache.set(r.id,k);return k}")

# ---- profiles, shared & added recipes ----
rep("const VIEWS=[['today','Today'],['recipes','Recipes'],['planner','Meal planner'],['grocery','Grocery list'],['favorites','Favorites']];",
"""const VIEWS=[['today','Today'],['recipes','Recipes'],['planner','Meal planner'],['grocery','Grocery list'],['favorites','Favorites']];
/* ---------- family profiles ---------- */
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const FAMILY=!!window.FAMILY;
/* household: each one has its own storage prefix, children and data file in the repo */
const HH=window.HH||{id:'sean-alexa',name:'Sean & Alexa',title:'Family meal library',ls:'glp1f-',kids:[{id:'am',name:'Amelia',own:true}]},LS=HH.ls;
/* the main app used to keep its plan under glp1-; carry it over once */
if(FAMILY&&LS==='glp1h-'&&lsGet('glp1h-sa-plan')==null)try{for(const k of ['plan','filters','recent']){const v=lsGet('glp1-'+k);if(v!=null)localStorage.setItem('glp1h-sa-'+k,v)}if(lsGet('glp1h-sa-plan'))localStorage.setItem('glp1h-sa-ts','1')}catch(e){}
/* children: any number (even none); extra children can share the first child's favorites, planner and list */
const KIDS=(()=>{let a=null;try{a=JSON.parse(lsGet(LS+'kids')||'null')}catch(e){}if(!Array.isArray(a))a=HH.kids||[];const seen=new Set();return a.filter(k=>k&&/^(am|k\\d{1,6})$/.test(k.id)&&!seen.has(k.id)&&seen.add(k.id)).map((k,i)=>({id:k.id,name:String(k.name||'').trim().slice(0,30)||'Child',own:!i||!!k.own}))})();
const PROF=FAMILY&&KIDS.some(k=>k.id===lsGet(LS+'profile'))?lsGet(LS+'profile'):'sa',KID=FAMILY&&PROF!=='sa',KIDO=KIDS.find(k=>k.id===PROF),KNAME=KIDO?.name||'';
const AGEK=`${LS}${PROF}-age`;let AGE=STN[lsGet(AGEK)]?lsGet(AGEK):'nb';
const KP=FAMILY?`${LS}${KID&&!KIDO.own?KIDS[0].id:PROF}-`:'glp1-',WHO=KID?KNAME:FAMILY?HH.name:'',REPO='alexf18-sys/glp1-meal';
if(KID)document.documentElement.classList.add('kid');
let UNI=null;const U=()=>UNI||(UNI=R.filter(r=>!r.gone&&(KID?!!r.kid:!r.kid)));
const grp=r=>r.kid?STN[r.kid][1]:r.custom?(r.custom.shared?'Shared recipe':'Your recipe'):G[r.g].n;""")
rep("const TYPES=['All','Main','Breakfast','Side','Salad','Soup','Snack','Dessert'];",
    "const TYPES=KID?['All','Feeding','Purée','Finger food','Breakfast','Main','Snack']:['All','Main','Breakfast','Side','Salad','Soup','Snack','Dessert'];\nconst TYPES_ALL=['Main','Breakfast','Side','Salad','Soup','Snack','Dessert','Feeding','Purée','Finger food'];")
rep("const TL={All:'All',Main:'Mains',", "const TL={Feeding:'Milk feeds','Purée':'Purées','Finger food':'Finger foods',All:'All',Main:KID?'Meals':'Mains',")
rep("let type='All',shown=30,", "let kst=KID?AGE:'',type='All',shown=30,")
rep("const blank=()=>({people:1,tk:1400,tp:100,days:DAYS.map(()=>({B:[],L:[],D:[],S:[]})),chk:{},favs:[]});",
    "const blank=()=>({people:FAMILY&&!KID?2:1,tk:KID?kref(AGE).kcal:1400,tp:KID?kref(AGE).p:100,days:DAYS.map(()=>({B:[],L:[],D:[],S:[]})),chk:{},favs:[],custom:[],staples:0});")
rep("""try{const x=JSON.parse(localStorage.getItem('glp1-plan')||'null');if(x&&Array.isArray(x.days)&&x.days.length===7)plan=Object.assign(blank(),x)}catch(e){canSave=false}
try{const old=JSON.parse(localStorage.getItem('glp1-favs')||'[]');if(old.length&&!plan.favs.length)plan.favs=old}catch(e){}
const clean=()=>{for(const d of plan.days)for(const m in MEALS)d[m]=(d[m]||[]).filter(id=>R[id]);plan.favs=(plan.favs||[]).filter(id=>R[id])};clean();""",
"""/* added & shared recipes: saved by a stable uid, since their place in the list can change */
const UID=new Map();
function mkCustom(c){const r={type:TYPES_ALL.includes(c.type)?c.type:'Main',g:'am',fm:'custom',fmtN:({Main:'Main dish',Side:'Side dish',Feeding:'Milk feed'})[c.type]||(TYPES_ALL.includes(c.type)?c.type:'Main dish'),name:String(c.name||'Untitled recipe').slice(0,140),
 ing:(Array.isArray(c.ing)?c.ing:[]).filter(x=>Array.isArray(x)&&I[x[0]]&&+x[1]>0).map(x=>[x[0],+x[1]]),fx:[],v:[],diet:{},custom:c,uid:String(c.uid),
 st:(Array.isArray(c.st)?c.st:[]).map(String).filter(Boolean).slice(0,40),fzK:c.fz?[1,'Marked as freezer-friendly when it was added.']:[0,'Not marked as freezer-friendly.']};
 if(typeof c.img==='string'&&/^https:\\/\\/[^\\s"'<>]+$/.test(c.img))r.img=c.img;if(c.kid&&STN[c.kid])r.kid=c.kid;if(!r.st.length)r.st=['Follow the method from the original recipe.'];return r}
function addCustom(c){if(!c||typeof c!=='object'||!c.uid||UID.has(String(c.uid)))return;add(mkCustom(c));UID.set(String(c.uid),R.length-1);UNI=null}
function updCustom(c){const id=UID.get(c.uid);if(id==null)return addCustom(c);add(mkCustom(c));const f=R.pop();f.id=id;R[id]=f;svgCache.delete(id);UNI=null}
const SHARED=(()=>{let a=null;try{if(Array.isArray(window.SHARED_RECIPES))a=window.SHARED_RECIPES;else if(window.SHARED_URL){const x=new XMLHttpRequest();x.open('GET',window.SHARED_URL,false);x.send();
 if(x.status===200){a=JSON.parse(x.responseText);try{localStorage.setItem('glp1-shared',x.responseText)}catch(e){}}}}catch(e){}
 if(!Array.isArray(a))try{a=JSON.parse(lsGet('glp1-shared')||'[]')}catch(e){a=[]}return Array.isArray(a)?a:[]})();
for(const c of SHARED)if(c&&typeof c==='object'){c.shared=true;addCustom(c)}
const enc=id=>R[id]?.uid?'u:'+R[id].uid:id,dec=x=>typeof x==='string'&&x.startsWith('u:')?UID.get(x.slice(2)):x;
const ser=()=>{const o=JSON.parse(JSON.stringify(plan));o.days=o.days.map(d=>{for(const m in d)d[m]=d[m].map(enc);return d});o.favs=[...favs].map(enc);return o};
try{const x=JSON.parse(lsGet(KP+'plan')||'null');if(x&&Array.isArray(x.days)&&x.days.length===7)plan=Object.assign(blank(),x)}catch(e){canSave=false}
if(!FAMILY)try{const old=JSON.parse(lsGet('glp1-favs')||'[]');if(old.length&&!plan.favs.length)plan.favs=old}catch(e){}
if(!Array.isArray(plan.custom))plan.custom=[];for(const c of plan.custom)addCustom(c);
const clean=()=>{for(const d of plan.days)for(const m in MEALS)d[m]=(d[m]||[]).map(dec).filter(id=>R[id]&&!R[id].gone);plan.favs=(plan.favs||[]).map(dec).filter(id=>R[id]&&!R[id].gone)};clean();""")
rep("let recent=[];try{recent=JSON.parse(localStorage.getItem('glp1-recent')||'[]').filter(id=>R[id])}catch(e){}",
    "let recent=[];try{recent=JSON.parse(lsGet(KP+'recent')||'[]').map(dec).filter(id=>R[id])}catch(e){}")
rep("const sumN=ids=>{const s={kcal:0,p:0,c:0,f:0,fib:0};", "const sumN=ids=>{const s={kcal:0,p:0,c:0,f:0,fib:0,fe:0,ca:0};")
rep("const planData=()=>({people:plan.people,tk:plan.tk,tp:plan.tp,days:plan.days,chk:plan.chk,favs:[...favs]});",
    "const planData=()=>{const o=ser();return{people:plan.people,tk:plan.tk,tp:plan.tp,days:o.days,chk:plan.chk,favs:o.favs,custom:plan.custom||[],staples:plan.staples||0}};")
rep("function savePlan(){plan.favs=[...favs];try{localStorage.setItem('glp1-plan',JSON.stringify(plan))}catch(e){canSave=false}",
    "function savePlan(){plan.favs=[...favs];try{localStorage.setItem(KP+'plan',JSON.stringify(ser()));if(FAMILY)localStorage.setItem(KP+'ts',Date.now())}catch(e){canSave=false}if(FAMILY)try{ghSoon()}catch(e){}")
rep("const keepFav=!Array.isArray(x.favs);plan=Object.assign(blank(),JSON.parse(JSON.stringify(x)));",
    "const keepFav=!Array.isArray(x.favs);for(const c of x.custom||[])addCustom(c);plan=Object.assign(blank(),JSON.parse(JSON.stringify(x)));")
rep("$('pp').value=plan.people;$('pk').value=plan.tk;$('ppr').value=plan.tp;try{localStorage.setItem('glp1-plan',JSON.stringify(plan))}catch(e){}}}",
    "$('pp').value=plan.people;$('pk').value=plan.tk;$('ppr').value=plan.tp;try{localStorage.setItem(KP+'plan',JSON.stringify(ser()))}catch(e){}}}")
rep("if(window.STANDALONE)sync='local';", "if(window.STANDALONE)sync='local';\n" + rd("ui_kid.js") + rd("ghsync.js") + rd("redesign.js"))
rep("const syncLine=()=>({", "const syncLine=()=>(FAMILY&&window.STANDALONE&&(()=>{try{return ghLine()}catch(e){return ''}})())||({")

# ---- library ----
rep("const cnt=t=>t==='All'?R.length:R.filter(r=>r.type===t).length;\n$('types').innerHTML=TYPES.map(t=>`<button type=\"button\" data-t=\"${t}\" aria-pressed=\"${t===type}\">${TL[t]}<small>${cnt(t).toLocaleString()}</small></button>`).join('');",
"""const inStage=r=>!KID||!kst||r.kid===kst;
const cnt=t=>U().filter(r=>(t==='All'||r.type===t)&&inStage(r)).length;
function drawTypes(){$('types').innerHTML=TYPES.filter(t=>t==='All'||cnt(t)).map(t=>`<button type="button" data-t="${t}" aria-pressed="${t===type}">${TL[t]}<small>${cnt(t).toLocaleString()}</small></button>`).join('');
 if(KID){$('stages').hidden=false;$('stages').innerHTML=[['','All ages','']].concat(ST).map(([k,n,a])=>`<button type="button" data-st="${k}" aria-pressed="${k===kst}">${k?`<i style="background:${SCOL[k]}"></i>`:''}${n}${a?` <small>${a}</small>`:''}</button>`).join('')}}""")
rep("const mains=R.filter(r=>r.type==='Main');", "const mains=R.filter(r=>r.type==='Main'&&!r.kid&&!r.custom);")
rep("$('figs').innerHTML=[[R.length.toLocaleString(),'recipes'],", "$('figs').innerHTML=KID?[[U().length.toLocaleString(),'foods for babies and kids'],[ST.length,'age stages, newborn to 12'],[U().filter(r=>r.tags.includes('iron-rich')).length.toLocaleString(),'iron-rich foods'],[U().filter(r=>r.type==='Purée').length,'purées for first foods']].map(([b,x])=>`<span><b>${b}</b>${x}</span>`).join(''):[[U().length.toLocaleString(),'recipes'],")
rep("const ctl=['q','fc','fp','ff','fd','fk','fpr','fs','fv'];\ntry{const s=JSON.parse(localStorage.getItem('glp1-filters')||'{}');for(const k of ctl)if(s[k]!=null){if(k==='fv')$(k).checked=s[k];else $(k).value=s[k]}if(s.type&&TYPES.includes(s.type))type=s.type}catch(e){}",
    "const ctl=['q','fc','fp','ff','fd','fal','fk','fpr','fs','fv'];\ntry{const s=JSON.parse(lsGet(KP+'filters')||'{}');for(const k of ctl)if(s[k]!=null){if(k==='fv')$(k).checked=s[k];else $(k).value=s[k]}if(s.type&&TYPES.includes(s.type))type=s.type;if(KID&&s.kst!=null&&(s.kst===''||STN[s.kst]))kst=s.kst}catch(e){}\nif(KID)$('fs').options[0].textContent='Best nutrition for age';drawTypes();")
rep(" const q=tokens($('q').value),c=$('fc').value,p=$('fp').value,f=$('ff').value,d=$('fd').value,",
    " const q=tokens($('q').value),c=KID?'':$('fc').value,p=KID?'':$('fp').value,f=KID?'':$('ff').value,al=KID?$('fal').value:'',d=$('fd').value,")
rep(" try{const s={type};for(const x of ctl)s[x]=x==='fv'?$(x).checked:$(x).value;localStorage.setItem('glp1-filters',JSON.stringify(s))}catch(e){}",
    " try{const s={type,kst};for(const x of ctl)s[x]=x==='fv'?$(x).checked:$(x).value;localStorage.setItem(KP+'filters',JSON.stringify(s))}catch(e){}")
rep(" $('fcount').textContent=[c,p,f,d,k,pr,fv].filter(Boolean).length||'';\n list=R.filter(r=>(type==='All'||r.type===type)&&",
    " $('fcount').textContent=[c,p,f,al,d,k,pr,fv].filter(Boolean).length||'';\n list=U().filter(r=>(type==='All'||r.type===type)&&inStage(r)&&(!al||!r.al.includes(al))&&")
rep("""<div class="meta">${esc(r.fmtN)} · ${esc(G[r.g].n)}${r.needCh?' · <span class="chz">With cheese</span>':''}</div>
 <div class="macros"><span class="k">${r.n.kcal} cal</span><span>${Math.round(r.n.p)} g protein</span><span>${Math.round(r.n.c)} g carbs</span>${role?'':`<span>${Math.round(r.n.fib)} g fiber</span><span>${Math.round(r.n.f)} g fat</span>`}</div>
 ${role?'':`<div class="fit">GLP-1 fit ${r.sc}<i style="--w:${r.sc}%"></i></div>`}</div></button>`;""",
"""<div class="meta">${esc(r.fmtN)} · ${esc(grp(r))}${r.needCh?' · <span class="chz">With cheese</span>':''}</div>
 <div class="macros"><span class="k">${r.n.kcal} cal</span><span>${Math.round(r.n.p)} g protein</span>${r.kid?`<span>${Math.round(r.n.fe*10)/10} mg iron</span>${role?'':`<span>${Math.round(r.n.ca)} mg calcium</span>`}`:`<span>${Math.round(r.n.c)} g carbs</span>${role?'':`<span>${Math.round(r.n.fib)} g fiber</span><span>${Math.round(r.n.f)} g fat</span>`}`}</div>
 ${role||r.type==='Feeding'?'':`<div class="fit">${r.kid?'Nutrition':'GLP-1 fit'} ${r.sc}<i style="--w:${r.sc}%"></i></div>`}</div></button>`;""")
rep("$('count').innerHTML=list.length?`<b>${list.length.toLocaleString()}</b> recipes", "$('count').innerHTML=list.length?`<b>${list.length.toLocaleString()}</b> ${KID?'foods':'recipes'}")

# ---- detail ----
rep(" if(u==='oz')return `${fq(Math.round(g/28.35*2)/2)} oz (${Math.round(g)} g)`;",
    " if(u==='floz')return `${fq(Math.round(g/29.6*2)/2)} fl oz (${Math.round(g)} ml)`;\n if(u==='oz')return `${fq(Math.round(g/28.35*2)/2)} oz (${Math.round(g)} g)`;")
rep("function ingHtml(r){const rows=[];", "function ingHtml(r){if(r.custom)return (r.custom.lines||[]).map(l=>`<li>${esc(l)}</li>`).join('')||'<li>No ingredients listed.</li>';const rows=[];")
rep(" rows.push(`<li><b>To taste</b> salt and black pepper</li>`);return rows.join('')}",
    " if(!r.kid)rows.push(`<li><b>To taste</b> salt and black pepper</li>`);else if(['s1','s2'].includes(r.kid)&&r.type!=='Feeding')rows.push(`<li><b>No</b> added salt, sugar or honey</li>`);return rows.join('')}")
rep(" <button type=\"button\" class=\"btn pri\" data-add=\"1\">${IC.plus}Add to plan</button>${r.type==='Main'?",
    " <button type=\"button\" class=\"btn pri\" data-add=\"1\">${IC.plus}Add to plan</button>${r.type==='Main'&&!r.kid&&!r.custom?")
rep("recent=[id,...recent.filter(x=>x!==id)].slice(0,8);try{localStorage.setItem('glp1-recent',JSON.stringify(recent))}catch(e){}}",
    "recent=[id,...recent.filter(x=>x!==id)].slice(0,8);try{localStorage.setItem(KP+'recent',JSON.stringify(recent.map(enc)))}catch(e){}}")
rep(" const pairs=r.type==='Main'?pair(r):[];", " const pairs=r.type==='Main'&&!r.kid&&!r.custom?pair(r):[];")
rep("<div class=\"meta\">${esc(r.fmtN)} · ${esc(G[r.g].n)}${r.tags.length?", "<div class=\"meta\">${esc(r.fmtN)} · ${esc(r.kid?STN[r.kid][1]+', '+STN[r.kid][2]:grp(r))}${r.tags.length?")
rep(" <div class=\"sb\">${addBlock(r)}<h3>Per serving · GLP-1 fit ${r.sc}/100</h3>",
    " <div class=\"sb\">${addBlock(r)}<h3>${r.type==='Feeding'?'Per feed':'Per serving'}${r.kid?(r.type==='Feeding'?'':` · nutrition score ${r.sc}/100`):` · GLP-1 fit ${r.sc}/100`}</h3>")
rep(" <ul class=\"notes\">${notes(r).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>",
    " <ul class=\"notes\">${(r.kid?kidNotes(r):notes(r)).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${advHtml(r)}")
rep(" <h3>Ingredients</h3><div class=\"srv\"><button type=\"button\" data-s=\"-1\" aria-label=\"Fewer servings\">−</button><span><b>${serv}</b> serving${serv>1?'s':''}</span><button type=\"button\" data-s=\"1\" aria-label=\"More servings\">+</button></div>",
    " <h3>Ingredients</h3>${r.custom?`<p class=\"fine\">As written for ${r.custom.serv||1} serving${(r.custom.serv||1)>1?'s':''}. Nutrition above is per serving.</p>`:`<div class=\"srv\"><button type=\"button\" data-s=\"-1\" aria-label=\"Fewer servings\">−</button><span><b>${serv}</b> ${r.type==='Feeding'?'feed':'serving'}${serv>1?'s':''}</span><button type=\"button\" data-s=\"1\" aria-label=\"More servings\">+</button></div>`}")
rep(" <h3>Steps</h3><ol class=\"steps\">${steps(r).map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`}",
    " <h3>${r.type==='Feeding'?'How to':'Steps'}</h3><ol class=\"steps\">${steps(r).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>${r.custom?custBar(r):''}</div>`}\n"
    "function custBar(r){const c=r.custom,src=/^https?:\\/\\//i.test(c.src||'')?c.src:'';let host='';try{host=src?new URL(src).hostname.replace(/^www\\./,''):''}catch(e){}\n"
    " return `${src?`<p class=\"src\">Original recipe: <a href=\"${esc(src)}\" target=\"_blank\" rel=\"noopener noreferrer\">${esc(host||src)}</a></p>`:''}${c.by?`<p class=\"fine\">${c.kid?'Added for':'Added by'} ${esc(c.by)}${c.added?' on '+esc(c.added):''}.</p>`:''}\n"
    " <div class=\"cact\">${c.shared?'<p class=\"fine\">In the shared recipe book.</p>':`<button type=\"button\" class=\"btn\" data-ce=\"1\">Edit</button><button type=\"button\" class=\"btn\" data-cs=\"1\">Share to the family recipe book</button><button type=\"button\" class=\"btn\" data-cd=\"1\">Delete</button>`}</div>`}")

# ---- today, planner ----
rep(" $('greet').textContent=h<12?'Good morning':h<18?'Good afternoon':'Good evening';",
    " $('greet').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(KID?', '+KNAME:FAMILY?', '+HH.name:'');")
rep("+`<div class=\"ring\"><div><b>${Math.round(s.fib)} g</b><span>fiber · ${Math.round(s.f)} g fat</span></div></div>`;",
    "+(KID?`<div class=\"ring\">${ring(s.fe,kref(AGE).fe,'#ffb4c6')}<div><b>${Math.round(s.fe*10)/10} mg</b><span>iron of ${kref(AGE).fe} mg</span></div></div>`:`<div class=\"ring\"><div><b>${Math.round(s.fib)} g</b><span>fiber · ${Math.round(s.f)} g fat</span></div></div>`);")
rep(" const day=Math.floor(Date.now()/864e5),pool=mains.filter(r=>r.sc>=90&&r.n.f<=14&&dietOk(r,$('fd').value));",
    " const day=Math.floor(Date.now()/864e5),pool=KID?U().filter(r=>r.kid===AGE&&(r.type!=='Feeding'||['nb','yi'].includes(AGE))).sort((a,b)=>b.sc-a.sc).slice(0,120):mains.filter(r=>r.sc>=90&&r.n.f<=14&&dietOk(r,$('fd').value));")
rep("if(picks.some(x=>x.pk===r.pk||x.g===r.g))continue;picks.push(r)}", "if(!KID&&picks.some(x=>x.pk===r.pk||x.g===r.g))continue;picks.push(r)}")
rep(" $('pnote').textContent=(sync==='synced'", " $('pnote').textContent=(FAMILY?((()=>{try{return ghNote()}catch(e){return ''}})()||`${WHO}’s plan, grocery list and favorites are saved on this device. `):'')+(FAMILY?'':sync==='synced'")
rep("'Targets are examples: use your care team’s numbers.';", "(KID?'Targets are typical needs for their age; their pediatrician’s advice comes first.':'Targets are examples: use your care team’s numbers.');")

# ---- grocery ----
rep(" ['Pantry',new Set(['chia','hemp','almonds','walnuts','pepitas','pb2','cocoa','whey','oil'])],['Sauces, spices & fresh herbs',null]];",
    " ['Pantry',new Set(['chia','hemp','almonds','walnuts','pepitas','pb2','cocoa','whey','oil','pb','flour','sugar','honey','soysauce'])],['Sauces, spices & fresh herbs',null],\n ['Baby & toddler',new Set(['formula','oatcereal','applesauce','prunes'])],['From your added recipes',null]];\nfor(const k of ['wholemilk','wholeyog','butter','cream'])CAT[2][1].add(k);for(const k of ['wwpasta','wwbread','whiterice','pasta'])CAT[3][1].add(k);")
rep("function gAmt(k,g,produce){const r=I[k],u=r[8];", "function gAmt(k,g,produce){const r=I[k],u=r[8];if(u==='floz')return `${Math.round(g/29.6)} fl oz, prepared`;")
rep("function grocery(){const n=Math.max(1,+plan.people||1),G1={},F1={},S1=new Set();\n for(const d of plan.days)for(const id of dayIds(d)){const r=R[id];\n  for(const [k,g] of r.ing)if(I[k])G1[k]=(G1[k]||0)+g*n;",
    "function grocery(){const n=Math.max(1,+plan.people||1),G1={},F1={},S1=new Set(),C1={};\n for(const d of plan.days)for(const id of dayIds(d)){const r=R[id];\n  if(r.custom){for(const l of r.custom.lines||[])C1[l]=(C1[l]||0)+1;continue}\n  for(const [k,g] of r.ing)if(I[k]&&k!=='breastmilk')G1[k]=(G1[k]||0)+g*n;")
rep(" if(Object.keys(G1).length)out[5].items.push({key:'salt',t:'Salt and black pepper'});",
    " for(const l in C1)out[7].items.push({key:'c:'+l,t:l+(C1[l]>1?` (×${C1[l]})`:'')});\n if(Object.keys(G1).length&&!KID)out[5].items.push({key:'salt',t:'Salt and black pepper'});")
rep(" for(const o of out)o.items.sort((a,b)=>a.t.localeCompare(b.t));return out.filter(o=>o.items.length)}",
    " for(const o of out)if(o!==out[7])o.items.sort((a,b)=>a.t.localeCompare(b.t));return out.filter(o=>o.items.length)}")

rep(" for(const o of out)if(o!==out[7])o.items.sort((a,b)=>a.t.localeCompare(b.t));return out.filter(o=>o.items.length)}",
    " for(const o of out)if(o!==out[7])o.items.sort((a,b)=>a.t.localeCompare(b.t));const hid=[];if(plan.staples)for(const o of out)o.items=o.items.filter(it=>isStaple(it)?(hid.push(it.t.split(':')[0]),false):true);const res=out.filter(o=>o.items.length);res.hid=hid;return res}")
rep("<div class=\"row\"><button type=\"button\" class=\"btn pri\" id=\"gcopy\">",
    "<div class=\"row\"><label class=\"chk gstap\"><input type=\"checkbox\" id=\"gstap\"${plan.staples?' checked':''}> We have kitchen staples</label><button type=\"button\" class=\"btn pri\" id=\"gcopy\">")
rep(" ${all?`<div class=\"gprog\">", " ${plan.staples&&gl.hid.length?`<p class=\"fine\">Not listed, since you have them: ${esc([...new Set(gl.hid)].join(', '))}. Untick “We have kitchen staples” to include them.</p>`:''}\n ${all?`<div class=\"gprog\">")
rep("$('v-grocery').addEventListener('change',e=>{const g=e.target.dataset?.g;", "$('v-grocery').addEventListener('change',e=>{if(e.target.id==='gstap'){plan.staples=e.target.checked?1:0;savePlan();drawGroc();badges();return}const g=e.target.dataset?.g;")
# ---- auto-fill & swap ----
rep("function pools(){const c=$('fc').value,", "function pools(){if(KID){const al=$('fal').value,ok=r=>dietOk(r,$('fd').value)&&(!al||!r.al.includes(al)),base=U().filter(r=>r.kid===AGE&&ok(r)).sort((a,b)=>b.sc-a.sc),t=ts=>base.filter(r=>ts.includes(r.type));\n  return{ms:t(['Main','Purée','Finger food']),bf:t(['Breakfast','Purée']).length?t(['Breakfast','Purée']):t(['Main']),sn:t(['Snack','Finger food','Purée']),feed:t(['Feeding']),ok}}\n const c=$('fc').value,")
rep(" return{ms:by('Main',r=>(!p||r.pk===p)&&(!k||r.n.kcal<=k)&&(!pr||r.n.p>=pr)),",
    " return{feed:[],ms:by('Main',r=>(!p||r.pk===p)&&(!k||r.n.kcal<=k)&&(!pr||r.n.p>=pr)),")
rep("const ok=r=>(!c||r.g===c)&&dietOk(r,d);const by=(t,extra)=>R.filter(r=>r.type===t&&ok(r)&&(!extra||extra(r))).sort((a,b)=>b.sc-a.sc);",
    "const ok=r=>(!c||r.g===c)&&dietOk(r,d);const by=(t,extra)=>U().filter(r=>r.type===t&&ok(r)&&(!extra||extra(r))).sort((a,b)=>b.sc-a.sc);")
rep("sn:R.filter(r=>(r.type==='Snack'||r.type==='Dessert')&&ok(r)).sort((a,b)=>b.sc-a.sc),ok}}",
    "sn:U().filter(r=>(r.type==='Snack'||r.type==='Dessert')&&ok(r)).sort((a,b)=>b.sc-a.sc),ok}}")
rep("function autoFill(all){const {ms,bf,sn}=pools();\n if(!ms.length){",
    "function autoFill(all){const {ms,bf,sn,feed}=pools();\n if(KID&&!ms.length&&feed.length){const before=snap();plan.days=blank().days;plan.days.forEach((dd,i)=>dd.B.push(feed[i%feed.length].id));savePlan();refresh();toast('Under 6 months it’s milk only: added a daily feeding guide',undoTo(before));return}\n if(!ms.length){")
rep("const dn=take(ms.filter(r=>!['salad','wrap'].includes(r.fm)),'D');if(dn){const v=pair(dn)[0];",
    "const dn=take(ms.filter(r=>!['salad','wrap'].includes(r.fm)),'D');if(dn&&!dn.kid&&!dn.custom){const v=pair(dn)[0];")
rep(" let pool=old.role?SIDES.filter(r=>r.role===old.role&&ok(r)).sort((a,b)=>b.sc-a.sc):old.type==='Main'?ms:",
    " let pool=old.role?SIDES.filter(r=>r.role===old.role&&ok(r)).sort((a,b)=>b.sc-a.sc):KID?U().filter(r=>r.kid===old.kid&&r.type===old.type&&ok(r)).sort((a,b)=>b.sc-a.sc):old.type==='Main'?ms:")
rep(":R.filter(r=>r.type===old.type&&ok(r)).sort((a,b)=>b.sc-a.sc);", ":U().filter(r=>r.type===old.type&&ok(r)).sort((a,b)=>b.sc-a.sc);")

rep("take(bf,'B');take(ms.filter(r=>['bowl','salad','wrap','soup','zood','taco'].includes(r.fm)),'L')||take(ms,'L');","take(bf,'B');take(KID?[]:ms.filter(r=>['bowl','salad','wrap','soup','zood','taco'].includes(r.fm)),'L')||take(ms,'L');")
rep("const defMeal=r=>r.type==='Breakfast'?'B':","const defMeal=r=>r.type==='Breakfast'||r.type==='Feeding'?'B':")
# ---- palette ----
rep(" {t:'Auto-fill empty meals this week',", " {t:'Add a recipe from a link or pasted text',k:'new import paste',ic:IC.plus,run:()=>showAdd()},{t:'Auto-fill empty meals this week',")
rep(" const pref=palMode?{B:['Breakfast'],L:['Main','Salad','Soup'],D:['Main','Side','Salad','Soup'],S:['Snack','Dessert']}[palMode.m]:null;",
    " const pref=palMode?(KID?{B:['Breakfast','Purée','Feeding'],L:['Main','Purée','Finger food'],D:['Main','Purée','Finger food'],S:['Snack','Finger food','Feeding']}:{B:['Breakfast'],L:['Main','Salad','Soup'],D:['Main','Side','Salad','Soup'],S:['Snack','Dessert']})[palMode.m]:null;")
rep("rs=palMode?R.filter(r=>pref.includes(r.type)).sort(", "rs=palMode?U().filter(r=>pref.includes(r.type)&&(!KID||r.kid===AGE)).sort(")
rep(" else{rs=[];for(const r of R){if(q.every(t=>r.s.includes(t)))rs.push(r)}", " else{rs=[];for(const r of U()){if(q.every(t=>r.s.includes(t)))rs.push(r)}")
rep("${Math.round(x.r.n.p)} g protein · ${esc(G[x.r.g].n)}</small>", "${Math.round(x.r.n.p)} g protein · ${esc(grp(x.r))}</small>")

# ---- events ----
rep(" if(e.key==='Escape'){if(!$('pal').hidden)return closePal();", " if(e.key==='Escape'){if(!$('addr').hidden)return $('addr').hidden=true;if(!$('pal').hidden)return closePal();")
rep(" if(typing(e)||e.metaKey||e.ctrlKey||e.altKey||!$('pal').hidden)return;", " if(typing(e)||e.metaKey||e.ctrlKey||e.altKey||!$('pal').hidden||!$('addr').hidden)return;")
rep(" const a=e.target.closest('[data-add]');if(a){const ids=[cur.id];if(a.dataset.add==='2')",
    " if(e.target.closest('[data-ce]'))return showAdd(cur.custom);if(e.target.closest('[data-cs]'))return shareCustom(cur);if(e.target.closest('[data-cd]'))return delCustom(cur);\n const a=e.target.closest('[data-add]');if(a){const ids=[cur.id];if(a.dataset.add==='2')")
rep("for(const id of ['fc','fp','ff','fd','fs','fv'])$(id).addEventListener('change',run);",
    "for(const id of ['fc','fp','ff','fd','fal','fs','fv'])$(id).addEventListener('change',run);\n" + rd("parse.js") + rd("ui_add.js") +
    """$('addRec').addEventListener('click',()=>showAdd());
$('stages').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;kst=b.dataset.st;type='All';drawTypes();run()});
if(KID){const sel=id=>`<label class="agesel">${esc(KNAME)} is<select id="${id}">${ST.map(([k,n,a])=>`<option value="${k}"${k===AGE?' selected':''}>${n} · ${a}</option>`).join('')}</select></label>`;
 document.querySelector('#v-today .vhead .row').insertAdjacentHTML('afterbegin',sel('tage'));document.querySelector('#v-planner .pctl').insertAdjacentHTML('afterbegin',sel('page'));
 document.querySelector('#v-today .vhead[style] p').textContent=`Foods for ${KNAME}’s stage, refreshed each day.`;
 for(const id of ['tage','page'])$(id).addEventListener('change',()=>{AGE=$(id).value;for(const x of ['tage','page'])$(x).value=AGE;try{localStorage.setItem(AGEK,AGE);localStorage.setItem(LS+'kids-ts',Date.now())}catch(e){}
  const rf=kref(AGE);plan.tk=rf.kcal;plan.tp=rf.p;$('pk').value=plan.tk;$('ppr').value=plan.tp;savePlan();kst=AGE;type='All';drawTypes();run();refresh();toast(`Showing foods for ${STN[AGE][1].toLowerCase()} (${STN[AGE][2]})`)})}
""")
rep("$('reset').addEventListener('click',()=>{for(const k of ctl){if(k==='fv')$(k).checked=false;else if(k==='fs')$(k).value='score';else $(k).value=''}type='All';",
    "$('reset').addEventListener('click',()=>{for(const k of ctl){if(k==='fv')$(k).checked=false;else if(k==='fs')$(k).value='score';else $(k).value=''}type='All';if(KID){kst=AGE;drawTypes()}")

# ---- redesign: week strip, day picker, collapsible targets, list view ----
rep('<div class="panel"><h3>Today’s meals</h3>','<div class="panel"><h3 id="tmh">Today’s meals</h3>')
rep('<div class="panel"><h3>Today’s totals</h3><div class="rings" id="trings"></div><h3 style="margin-top:20px">This week</h3><div class="wk" id="twk"></div></div>',
    '<div class="panel"><h3 id="ttot">Today’s totals</h3><div class="rings" id="trings"></div></div>')
rep('   <div class="hero">\n','   <div class="wkh"><h3>This week</h3><span class="lg"><span><i class="k"></i>Calories</span><span><i class="p"></i>Protein</span></span></div>\n   <div class="wkstrip" id="twk" role="tablist" aria-label="Days this week"></div>\n   <div class="hero">\n')
rep('   <div class="pctl">\n','   <details class="targets" id="targets"><summary><span id="tsum">Daily targets</span><span class="ed">Edit</span></summary>\n   <div class="pctl">\n')
rep('   <p class="pnote" id="pnote"></p>\n','   <p class="pnote" id="pnote"></p>\n   </details>\n   <div class="wkstrip dtabs" id="dtabs" role="tablist" aria-label="Day"></div>\n')
rep('<div class="vhead"><div><h2>Favorites</h2><p>Recipes you’ve saved. Tap the heart on any recipe to add it here.</p></div></div>',
    '<div class="vhead"><div><h2>Favorites</h2><p>Recipes you’ve saved. Tap the heart on any recipe to add it here.</p></div><div class="lvslot"></div></div>')
rep("function drawToday(){const h=new Date().getHours(),ti=todayIdx(),d=plan.days[ti],s=sumN(dayIds(d));",
    "function drawToday(){const h=new Date().getHours(),ti=todayIdx(),sd=TD??ti,d=plan.days[sd],s=sumN(dayIds(d));\n $('tmh').textContent=sd===ti?'Today’s meals':DAYS[sd]+'’s meals';$('ttot').textContent=sd===ti?'Today’s totals':DAYS[sd]+'’s totals';")
rep("class=\"mslot add\" data-pick=\"${ti}|${m}\"","class=\"mslot add\" data-pick=\"${sd}|${m}\"")
rep("[[s.kcal,plan.tk,'var(--band)','cal',","[[s.kcal,plan.tk,'var(--ok)','cal',")
rep(""" const tot=plan.days.map(dd=>sumN(dayIds(dd)).kcal),mx=Math.max(plan.tk||0,...tot,1);
 $('twk').innerHTML=plan.days.map((dd,i)=>`<a href="#planner" class="${i===ti?'on ':''}${tot[i]?'has':''}" title="${DAYS[i]}: ${Math.round(tot[i])} cal"><i style="height:${Math.max(4,tot[i]/mx*80)}px"></i>${DAYS[i].slice(0,3)}</a>`).join('');""",
    " $('twk').innerHTML=dayTabs(sd,'td');")
rep("`<div class=\"day${di===ti?' today':''}\">","`<div class=\"day${di===ti?' today':''}${di===PD?' sel':''}\" data-di=\"${di}\" id=\"day${di}\">")
rep("function drawPlan(){const tk=plan.tk||0,tp=plan.tp||0,ti=todayIdx();","function drawPlan(){const tk=plan.tk||0,tp=plan.tp||0,ti=todayIdx();if(PD==null)PD=ti;\n $('dtabs').innerHTML=dayTabs(PD,'pd');$('tsum').textContent=targetsLine();")

rep("--c:${s.kcal>tk*1.05&&tk?'var(--tom)':'var(--band)'}","--c:${s.kcal>tk*1.05&&tk?'var(--tom)':'var(--ok)'}")
# each household profile syncs to its own Claude-account document
rep("sdoc=db.doc('data/users/'+id+'/plan');","sdoc=db.doc('data/users/'+id+'/'+(FAMILY?KP.replace(/-$/,''):'plan'));")
# real photos for added recipes: the photo covers the illustration, which shows again if the photo fails to load
rep("function plate(r){if(svgCache.has(r.id))","function plate(r){return r.img?`<span class=\"ph\"><img src=\"${esc(r.img)}\" alt=\"\" loading=\"lazy\" decoding=\"async\" referrerpolicy=\"no-referrer\">${plateSvg(r)}</span>`:plateSvg(r)}\nfunction plateSvg(r){if(svgCache.has(r.id))")
rep("if(r.kid){const k=kidPlate(r);svgCache.set(r.id,k);return k}","if(r.kid){const k=kidPlate(r);svgCache.set(r.id,k);return k}try{const p=photoSvg(r);svgCache.set(r.id,p);return p}catch(e){console.warn('photo',r.id,e)}")
rep("function plate(r){return r.img", rd("photo.js")+rd("photos.js").replace("__PHOTO_LIST__", json.dumps(sorted(f.stem for f in (site/"photos").glob("*.jpg"))))+"\nfunction plate(r){return r.img")
rep("function plate(r){return r.img?`<span class=\"ph\"><img src=\"${esc(r.img)}\"","function plate(r){const ps=r.img||photoSrc(r);return ps?`<span class=\"ph\">${ps.startsWith('atlas:')?atlasImg(ps.slice(6)):`<img src=\"${esc(ps)}\"")
rep("referrerpolicy=\"no-referrer\">${plateSvg(r)}</span>`:plateSvg(r)}","referrerpolicy=\"no-referrer\">`}${plateSvg(r)}</span>`:plateSvg(r)}")

# favorites merge across devices (per-favorite add/remove times)
rep("chk:{},favs:[],custom:[],staples:0});","chk:{},favs:[],favT:{},custom:[],staples:0});")
rep("let favs=new Set(plan.favs);","let favs=new Set(plan.favs);\n"+rd("favsync.js"))
rep("function savePlan(){plan.favs=[...favs];","function savePlan(){{const o=new Set(plan.favs),n=Date.now();if(!plan.favT||typeof plan.favT!=='object')plan.favT={};for(const x of favs)if(!o.has(x))plan.favT[enc(x)]=n;for(const x of o)if(!favs.has(x))plan.favT[enc(x)]=-n}plan.favs=[...favs];")
rep("favs:o.favs,custom:plan.custom||[]","favs:o.favs,favT:o.favT||{},custom:plan.custom||[]")
rep("const keepFav=!Array.isArray(x.favs);for(const c of x.custom||[])addCustom(c);plan=Object.assign(blank(),JSON.parse(JSON.stringify(x)));if(keepFav)plan.favs=[...favs];clean();favs=new Set(plan.favs);",
    "const mf=favMerge(planData(),x);for(const c of x.custom||[])addCustom(c);plan=Object.assign(blank(),JSON.parse(JSON.stringify(x)));plan.favs=mf.favs;plan.favT=mf.favT;clean();favs=new Set(plan.favs);if(!favSame(mf,x)){dirty=true;clearTimeout(wTimer);wTimer=setTimeout(push,700)}")


# recipes: recently viewed row + remember place; nutrients that are limits drawn like the rest
rep('<p class="count" id="count">','<section class="recentv" id="recentv" hidden aria-label="Recently viewed"></section>\n   <p class="count" id="count">')
rep("recent=[id,...recent.filter(x=>x!==id)].slice(0,8);","recent=[id,...recent.filter(x=>x!==id)].slice(0,12);")
rep("function close(){document.documentElement.classList.remove('open');cur=null;","function close(){document.documentElement.classList.remove('open');cur=null;drawRecent();")
rep("$('more').style.display=list.length>shown?'flex':'none'}","$('more').style.display=list.length>shown?'flex':'none';drawRecent()}\n"+rd("place.js"))
rep("if(v!==view)window.scrollTo(0,0);","if(v!==view){window.scrollTo(0,0);if(v==='recipes')setTimeout(restorePlace)}")
rep(".mr.lim i::after{background:var(--tom)}","")


# saturated fat at a glance: cards, detail, Today totals, planner average
rep("const sumN=ids=>{const s={kcal:0,p:0,c:0,f:0,fib:0,fe:0,ca:0};for(const id of ids)for(const k in s)s[k]+=R[id].n[k];return s};",
    "const sumN=ids=>{const s={kcal:0,p:0,c:0,f:0,fib:0,fe:0,ca:0,sf:0};for(const id of ids)for(const k in s)s[k]+=+R[id].n[k]||0;return s};\nconst sfx=v=>{v=+v||0;return v<10?Math.round(v*10)/10:Math.round(v)};\nconst SFL=()=>{const t=plan&&+plan.tk||0,hi=plan&&plan.sfl===20;return t?t*(hi?.10:.06)/9:(hi?20:13)};\nconst SFLg=()=>Math.round(SFL());\nconst sfp=sf=>Math.round((+sf||0)*100/SFL());")
rep("<span>${Math.round(r.n.p)} g protein</span>${r.kid?","<span>${Math.round(r.n.p)} g protein</span>${r.kid?'':`<span class='sf'>${sfx(r.n.sf)} g sat fat · ${sfp(r.n.sf)}% DV</span>`}${r.kid?")
rep("[Math.round(n.p)+' g','protein'],","[Math.round(n.p)+' g','protein'],[sfx(n.sf)+' g · '+sfp(n.sf)+'%',`sat fat · % of ${SFLg()} g/day`],")
rep("<span>fiber · ${Math.round(s.f)} g fat</span></div></div>`","<span>fiber · ${Math.round(s.f)} g fat</span></div></div><div class=\"ring\"><div><b>${sfx(s.sf)} g</b><span>sat fat · ${sfp(s.sf)}% of ${SFLg()} g limit</span></div></div>`")
rep("g fiber, ${Math.round(all.reduce((a,s)=>a+s.f,0)/all.length)} g fat across","g fiber, ${Math.round(all.reduce((a,s)=>a+s.f,0)/all.length)} g fat (${sfx(all.reduce((a,s)=>a+s.sf,0)/all.length)} g saturated, ${sfp(all.reduce((a,s)=>a+s.sf,0)/all.length)}% of the ${SFLg()} g daily limit) across")

# ---- saturated fat limit: low-cholesterol 13 g (AHA 6% of 2,000 cal) by default, or 20 g label DV ----
rep('<label class="fld">Daily protein (g)<input id="ppr" type="number" inputmode="numeric" min="0" step="5" value="100"></label>\n',
    '<label class="fld">Daily protein (g)<input id="ppr" type="number" inputmode="numeric" min="0" step="5" value="100"></label>\n    <label class="fld" style="width:auto">Saturated fat limit<select id="psf"><option value="13">Lower cholesterol · 6% of calories</option><option value="20">Standard · 10% of calories</option></select></label>\n')
rep("custom:plan.custom||[],staples:plan.staples||0}};","custom:plan.custom||[],staples:plan.staples||0,sfl:plan.sfl||13}};")
rep("$('ppr').value=plan.tp;","$('ppr').value=plan.tp;$('psf').value=plan.sfl===20?'20':'13';sfOpts();",count=3)
rep("$('v-planner').addEventListener('click',e=>{const rr=","function sfOpts(){const t=+plan.tk||0,o=$('psf').options,g=f=>t?Math.round(t*f/9)+' g':'';o[0].textContent='Lower cholesterol · 6% of calories'+(t?' ('+g(.06)+')':' (13 g)');o[1].textContent='Standard · 10% of calories'+(t?' ('+g(.10)+')':' (20 g)')}\n$('pk').addEventListener('input',()=>{sfOpts();draw()});\n$('psf').addEventListener('change',()=>{plan.sfl=+$('psf').value===20?20:13;savePlan();$('tsum').textContent=targetsLine();draw();refresh()});\n$('v-planner').addEventListener('click',e=>{const rr=")
rep("${plan.tp?plan.tp+' g protein':'no protein target'} a day`","${plan.tp?plan.tp+' g protein':'no protein target'} · ${SFLg()} g sat fat limit a day`")


# ---- 3D kitchen: colour-block sets, new type, scenes (3d/kitchen.js is bundled from src/3d) ----
rep('family=Familjen+Grotesk:wght@600;700&family=Instrument+Sans:wght@400;500;600&display=swap','family=Caprasimo&family=Instrument+Sans:wght@400..700&display=swap')
s=re.sub(r'font:700 ([^;"]*)"Familjen Grotesk"',r'font:400 \1"Caprasimo"',s).replace('"Familjen Grotesk"','"Caprasimo"')
i=s.rindex("</style>");s=s[:i]+rd("stage.css")+s[i:]
rep("['cards','list'].map(v=>`<button","['map','cards','list'].map(v=>`<button")
rep("${v==='cards'?'Cards':'List'}","${v==='map'?'Map':v==='cards'?'Cards':'List'}")
rep("const LVI={cards:","const LVI={map:'<svg width=\"16\" height=\"16\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><circle cx=\"5\" cy=\"6\" r=\"2\"/><circle cx=\"19\" cy=\"6\" r=\"2\"/><circle cx=\"5\" cy=\"18\" r=\"2\"/><circle cx=\"19\" cy=\"18\" r=\"2\"/></svg>',cards:")
rep("return v==='list'||v==='cards'?v:matchMedia('(max-width:640px)').matches?'list':'cards'","return v==='list'||v==='cards'||v==='map'?v:'map'")
rep("run();setView(view);route();\n}",rd("stage.js")+"\nrun();setView(view);route();\n}")
rep("in a deep green desktop-style layout","with dishes shown in 3D: a turning table for today, a map of every recipe, a weekly wheel and a grocery crate that fills as you shop")
rep('style="width:${pk/t*100}%;background:var(--band)"','style="width:${pk/t*100}%;background:var(--mp)"');rep('style="width:${ck/t*100}%;background:var(--lime)"','style="width:${ck/t*100}%;background:var(--mc)"');rep('style="width:${fk/t*100}%;background:var(--tom)"','style="width:${fk/t*100}%;background:var(--mf)"')
rep('<i style="background:var(--band)"></i>Protein','<i style="background:var(--mp)"></i>Protein');rep('<i style="background:var(--lime)"></i>Carbs','<i style="background:var(--mc)"></i>Carbs');rep('<i style="background:var(--tom)"></i>Fat','<i style="background:var(--mf)"></i>Fat')

# ---- grocery list to Apple Reminders ----
rep("function copyList(){",rd("reminders.js")+"function copyList(){")
rep('<button type="button" class="btn pri" id="gcopy">${IC.copy}Copy list</button>','<button type="button" class="btn pri" id="grem">Send to grocery list</button><button type="button" class="btn" id="gcopy">${IC.copy}Copy list</button>')
rep("if(e.target.closest('#gcopy'))copyList()","if(e.target.closest('#gcopy'))copyList();if(e.target.closest('#grem'))showRem()")
rep("{t:'Copy grocery list',","{t:'Send to grocery list',k:'iphone apple reminders shortcut export',ic:IC.copy,run:()=>showRem()},{t:'Copy grocery list',")

# ---- saved data over time (tests: .github/tests in the website repo) ----
rep("const planData=()=>",rd("history.js")+rd("merge.js")+"const planData=()=>")
rep("x.days.length===7)plan=Object.assign(blank(),x)}catch(e){canSave=false}","x.days.length===7)plan=fixPlan(x)}catch(e){canSave=false}")
rep("recent=JSON.parse(lsGet(KP+'recent')||'[]').map(dec).filter(id=>R[id])","recent=[...new Set(JSON.parse(lsGet(KP+'recent')||'[]').map(dec))].filter(id=>R[id])")
rep("const o=new Set(plan.favs),n=Date.now();","const o=new Set(plan.favs);")
rep("plan.favT[enc(x)]=n;","plan.favT[enc(x)]=stamp(plan.favT[enc(x)]);")
rep("plan.favT[enc(x)]=-n}","plan.favT[enc(x)]=-stamp(plan.favT[enc(x)])}")
rep("if(FAMILY)localStorage.setItem(KP+'ts',Date.now())}","if(FAMILY)localStorage.setItem(KP+'ts',stamp(lsGet(KP+'ts')))}")
s=s.replace("localStorage.setItem(LS+'kids-ts',Date.now())","localStorage.setItem(LS+'kids-ts',stamp(lsGet(LS+'kids-ts')))")
# claude.ai: the plan carries the time of its last edit, so edits made before it connects or offline aren't dropped
rep("sfl:plan.sfl||13}};","sfl:plan.sfl||13,at:+saved(KP+'at')||0}};")
rep("plan.favs=[...favs];try{localStorage.setItem(KP+'plan',JSON.stringify(ser()));","plan.favs=[...favs];try{keep(KP+'at',stamp(saved(KP+'at')))}catch(e){}try{keep(KP+'plan',JSON.stringify(ser()));")
a=s.index("  sdoc.onSnapshot(snap=>{");b=s.index("    sync='synced';refresh()}",a)
s=s[:a]+"""  sdoc.onSnapshot(snap=>{if(snap.metadata?.fromCache||snap.metadata?.hasPendingWrites)return;clearTimeout(fail);
   if(snap.exists){if(writing)held.push(snap.data());else if(fold(snap.data())){dirty=true;clearTimeout(wTimer);wTimer=setTimeout(push,700)}
"""+s[b:]
# there is no "save only if unchanged", so read again right before saving and fold in what arrives meanwhile
rep("let sync='connecting',","let held=[],sync='connecting',")
rep("writing=true;dirty=false;\n try{await sdoc.set(JSON.parse(JSON.stringify(planData())))}catch","writing=true;dirty=false;held=[];\n try{const c=await sdoc.get();if(c.exists&&!c.metadata?.fromCache)fold(c.data());const d=JSON.parse(JSON.stringify(planData()));await sdoc.set(d);for(const h of held)if(!samePlan(h,d))fold(h);try{keep(KP+'base',JSON.stringify({ts:d.at,plan:d}))}catch(e){}if(!samePlan(planData(),d))dirty=true}catch")
# days
rep("const ti=todayIdx(),now=Date.now();","const ti=todayIdx();");rep("dt=new Date(now+(i-ti)*864e5).getDate()","dt=dateIn(i-ti).getDate()")
rep("const day=Math.floor(Date.now()/864e5),pool","const td=dateIn(0),day=Math.floor(Date.UTC(td.getFullYear(),td.getMonth(),td.getDate())/864e5),pool")
# a new week starts a new grocery list
rep("const before=snap();if(all===true||!plan.days.some(dd=>Object.keys(MEALS).some(m=>!dd[m].length))){all=true;plan.days=blank().days}","const before=snap(),chk=plan.chk;if(all===true||!plan.days.some(dd=>Object.keys(MEALS).some(m=>!dd[m].length))){all=true;plan.days=blank().days;plan.chk={}}")
rep("`Filled ${added} empty meal${added>1?'s':''}`,undoTo(before))}","`Filled ${added} empty meal${added>1?'s':''}`,()=>{if(all)plan.chk=chk;undoTo(before)()})}")
rep("\nrun();setView(view);route();\n}","\ndropTicks();run();setView(view);route();\n}")

(root / "build").mkdir(exist_ok=True); (root / "build/index.html").write_text(s)
print("patched", len(s))

