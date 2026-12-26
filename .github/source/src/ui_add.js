/* ---------- add a recipe from pasted text or a link ---------- */
let arEdit=null,arSrc=null;
const AT=KID?['Purée','Finger food','Breakfast','Main','Snack']:['Main','Breakfast','Side','Salad','Soup','Snack','Dessert'];
const NF=[['kcal','Calories',''],['p','Protein','g'],['c','Carbs','g'],['f','Fat','g'],['fib','Fiber','g'],['sug','Sugar','g'],['na','Sodium','mg']];
function showAdd(c){arEdit=c||null;$('addr').hidden=false;if(c)return arForm({name:c.name,lines:c.lines||[],st:c.st||[],serv:c.serv||1,n:c.n,url:c.src||'',img:c.img||'',type:c.type,kid:c.kid,fz:c.fz},true);
 $('art').textContent='Add a recipe';
 $('arbody').innerHTML=`<p class="arp">Copy a recipe from a website, a note or an email and paste it below. The app reads the name, ingredients and steps and works out the nutrition. Websites don’t let other pages read them, so paste the recipe text (or the whole page) rather than only the link.</p>
 <label class="fld"><span>Link to the original <small>(optional)</small></span><input id="arurl" type="url" inputmode="url" placeholder="https://…" autocomplete="off"></label>
 <label class="fld">Recipe text<textarea id="artxt" rows="9" placeholder="Paste the recipe: its name, ingredients and steps. Tip: on the recipe page press ${MOD==='⌘'?'⌘A':'Ctrl+A'}, copy, then paste here."></textarea></label>
 <p class="arerr" id="arerr" role="alert"></p>
 <div class="row"><button type="button" class="btn pri" id="arread">Read recipe</button><button type="button" class="btn" id="arblank">Type it in myself</button></div>`;
 $('artxt').addEventListener('paste',e=>{const h=e.clipboardData?.getData('text/html');if(h&&/application\/ld\+json|<li/i.test(h)){e.preventDefault();arSrc=h;$('artxt').value=strip(h).replace(/\n{3,}/g,'\n\n').trim()}});
 $('artxt').addEventListener('input',()=>{arSrc=null});
 $('arread').addEventListener('click',()=>{let t=$('artxt').value.trim();const url=$('arurl').value.trim();
  if(/^https?:\/\/\S+$/i.test(t)){$('arurl').value=t;$('artxt').value='';t=''}
  if(!t){$('arerr').textContent='Paste the recipe text too. Open the link, select everything on the page, copy it, and paste it in the box above.';$('artxt').focus();return}
  const p=parseRecipe(arSrc||t);arSrc=null;if(!p.lines.length&&!p.st.length){$('arerr').textContent='Couldn’t find ingredients or steps in that text. Check it includes the ingredient list, or press “Type it in myself”.';return}
  arForm({...p,url:$('arurl').value.trim()||p.url,img:p.img||''})});
 $('arblank').addEventListener('click',()=>arForm({name:'',lines:[],st:[],serv:2,n:null,url:$('arurl').value.trim()}));
 setTimeout(()=>$('artxt').focus(),30)}
function arForm(p,editing){$('art').textContent=editing?'Edit recipe':'Check and save';
 const est=estimate(p.lines,p.serv||1),n=p.n&&Object.keys(p.n).length>=2?p.n:est.n,from=p.n&&Object.keys(p.n).length>=2;
 $('arbody').innerHTML=`<div class="argrid">
 <label class="fld wide">Name<input id="arname" value="${esc(p.name||'')}" placeholder="Recipe name" maxlength="140"></label>
 <label class="fld">Type<select id="artype">${AT.map(t=>`<option${t===(p.type||(KID?'Main':'Main'))?' selected':''}>${t}</option>`).join('')}</select></label>
 ${KID?`<label class="fld">Age<select id="arage">${ST.filter(s=>!['nb','yi'].includes(s[0])).map(s=>`<option value="${s[0]}"${s[0]===(p.kid||(['nb','yi'].includes(AGE)?'s1':AGE))?' selected':''}>${s[1]} · ${s[2]}</option>`).join('')}</select></label>`:''}
 <label class="fld">Servings<input id="arserv" type="number" min="1" max="40" inputmode="numeric" value="${Math.max(1,+p.serv||(editing?1:4))}"></label>
 <label class="fld wide"><span>Ingredients <small>(one per line, as written)</small></span><textarea id="aring" rows="7">${esc(p.lines.join('\n'))}</textarea></label>
 <div class="wide"><div class="arnh"><b>Nutrition per serving</b><button type="button" class="btn sm" id="arcalc">Recalculate from ingredients</button></div>
 <div class="arnut">${NF.map(([k,l,u])=>`<label class="fld"><span>${l}${u?` <small>${u}</small>`:''}</span><input id="arn-${k}" type="number" min="0" step="any" inputmode="decimal" value="${n[k]!=null?Math.round(n[k]*10)/10:''}"></label>`).join('')}</div>
 <p class="arhint" id="arhint">${editing?'Edit the numbers if you have better ones.':from?'Taken from the recipe’s own nutrition information.':hintFor(est)}</p></div>
 <label class="fld wide"><span>Steps <small>(one per line)</small></span><textarea id="arst" rows="6">${esc(p.st.join('\n'))}</textarea></label>
 <label class="fld wide">Link to the original<input id="arurl2" type="url" value="${esc(p.url||'')}" placeholder="https://…"></label>
 <div class="fld wide arph"><label for="arimg"><span>Photo <small>(link to the recipe’s picture, optional)</small></span></label><div class="arphr"><span class="arpv" id="arpv">${p.img?`<img src="${esc(p.img)}" alt="" referrerpolicy="no-referrer">`:''}</span><input id="arimg" type="url" inputmode="url" value="${esc(p.img||'')}" placeholder="https://…/photo.jpg" autocomplete="off"></div><p class="arhint">${p.img?'Taken from the recipe’s page.':'Recipe pages usually include one; paste the page’s code above to pick it up, or paste an image link here.'}</p></div>
 <label class="chk wide"><input type="checkbox" id="arfz"${p.fz?' checked':''}> Freezes well</label></div>
 <p class="arerr" id="arerr" role="alert"></p>
 <div class="row"><button type="button" class="btn pri" id="arsave">${editing?'Save changes':'Save recipe'}</button>${editing?'':'<button type="button" class="btn" id="arback">Back</button>'}</div>`;
 $('arcalc').addEventListener('click',()=>{const e=estimate(lines('aring'),$('arserv').value);for(const [k] of NF)$('arn-'+k).value=Math.round(e.n[k]*10)/10;$('arhint').textContent=hintFor(e)});
 $('arback')?.addEventListener('click',()=>showAdd());$('arsave').addEventListener('click',arSave);$('arname').focus()}
const lines=id=>$(id).value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
function hintFor(e){return e.hit.length?`Estimated from ${e.hit.length} matched ingredient${e.hit.length>1?'s':''}.${e.miss.length?` Not counted: ${e.miss.slice(0,6).map(s=>s.length>40?s.slice(0,38)+'…':s).join('; ')}${e.miss.length>6?' and more':''}.`:''} If the original lists nutrition, type those numbers in instead.`:'No ingredients matched the nutrition table, so type in the numbers from the original if it has them.'}
function arSave(){const name=$('arname').value.trim();if(!name){$('arerr').textContent='Give the recipe a name.';$('arname').focus();return}
 const L=lines('aring'),serv=Math.max(1,+$('arserv').value||1),e=estimate(L,serv),n={};for(const [k] of NF){const v=$('arn-'+k).value;n[k]=v===''?Math.round(e.n[k]*10)/10:+v}
 const url=$('arurl2').value.trim(),c={uid:arEdit?.uid||(Date.now().toString(36)+Math.random().toString(36).slice(2,7)),name,type:$('artype').value,serv,lines:L.slice(0,80),ing:e.ing,n,st:lines('arst').slice(0,40),src:/^https?:\/\//i.test(url)?url:'',img:(v=>/^https:\/\/[^\s"'<>]+$/.test(v)?v:'')($('arimg').value.trim()),fz:$('arfz').checked?1:0,by:WHO||'',added:arEdit?.added||new Date().toISOString().slice(0,10)};
 if(KID)c.kid=$('arage').value;
 plan.custom=plan.custom||[];const i=plan.custom.findIndex(x=>x.uid===c.uid);if(i>=0)plan.custom[i]=c;else plan.custom.push(c);
 if(arEdit)updCustom(c);else addCustom(c);savePlan();drawTypes();$('addr').hidden=true;run();refresh();
 const id=UID.get(c.uid);toast(arEdit?'Recipe updated':'Recipe added to your library');location.hash='r-'+id;if(cur&&cur.id===id){cur=R[id];render()}}
function delCustom(r){const c=r.custom,before=JSON.parse(JSON.stringify(plan));plan.custom=(plan.custom||[]).filter(x=>x.uid!==c.uid);r.gone=true;UNI=null;
 for(const d of plan.days)for(const m in MEALS)d[m]=d[m].filter(id=>id!==r.id);favs.delete(r.id);savePlan();close();drawTypes();run();refresh();
 toast('Recipe deleted',()=>{plan=before;favs=new Set(plan.favs);r.gone=false;UNI=null;savePlan();run();refresh()})}
function shareCustom(r){const c={...r.custom};delete c.shared;const json=JSON.stringify(c);
 const body=`Please add this recipe to the shared recipe book.\n\nLeave the block below exactly as it is.\n\n\`\`\`json\n${json}\n\`\`\`\n`;
 let u=`https://github.com/${REPO}/issues/new?title=${encodeURIComponent('Recipe: '+c.name)}&labels=recipe&body=${encodeURIComponent(body)}`;
 if(u.length>7800){navigator.clipboard?.writeText(body).catch(()=>{});u=`https://github.com/${REPO}/issues/new?title=${encodeURIComponent('Recipe: '+c.name)}&labels=recipe`;toast('Recipe copied: paste it into the GitHub page that opens')}
 window.open(u,'_blank','noopener')}
$('arx').addEventListener('click',()=>$('addr').hidden=true);$('addr').addEventListener('click',e=>{if(e.target.id==='addr')$('addr').hidden=true});
