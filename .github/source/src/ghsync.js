/* ---------- save each household to the repo (data/<household>.json) so every device sees the same plans ---------- */
const GHK='glp1-ghtok',GHAPI=`https://api.github.com/repos/${REPO}/contents/data/${HH.id}.json`,PIDRE=/^(sa|am|k\d{1,6})$/;
let gh={state:'idle',at:0,err:'',busy:null,pending:false},ghT=null;
const ghTok=()=>lsGet(GHK)||'',GHON=FAMILY&&!!window.STANDALONE;
const b64e=s=>btoa(unescape(encodeURIComponent(s))),b64d=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
const ghH=()=>{const h={Accept:'application/vnd.github+json'},t=ghTok();if(t)h.Authorization='Bearer '+t;return h};
const tsOf=k=>+lsGet(k)||0;
const localKids=()=>{let a=null;try{a=JSON.parse(lsGet(LS+'kids')||'null')}catch(e){}if(!Array.isArray(a))a=HH.kids||[];
 return a.filter(k=>k&&PIDRE.test(k.id)&&k.id!=='sa').map((k,i)=>({id:k.id,name:String(k.name||'').slice(0,30),own:!i||!!k.own,age:STN[lsGet(`${LS}${k.id}-age`)]?lsGet(`${LS}${k.id}-age`):'nb'}))};
/* plans saved before syncing existed count as the oldest possible edit, so data already in the repo wins over them */
if(GHON)try{for(const id of ['sa',...localKids().map(k=>k.id)])if(lsGet(`${LS}${id}-plan`)&&!lsGet(`${LS}${id}-ts`))localStorage.setItem(`${LS}${id}-ts`,'1')}catch(e){}
function ghSync(noReload){if(gh.busy)return gh.busy;gh.state='busy';ghShow();
 gh.busy=(async()=>{for(let attempt=0;attempt<2;attempt++){
  const r=await fetch(GHAPI+'?ref=main',{headers:ghH(),cache:'no-store'});let remote={},sha=null;
  if(r.status===200){const j=await r.json();sha=j.sha;try{remote=JSON.parse(b64d(j.content))||{}}catch(e){remote={}}}
  else if(r.status!==404)throw new Error(r.status===401?'bad-token':r.status===403?'rate':'http '+r.status);
  let push=false,kidsChanged=false,curChanged=false;const out={v:1,household:HH.name,kids:null,plans:{}};
  const rk=remote.kids,lk={ts:tsOf(LS+'kids-ts'),list:localKids()};
  if(rk&&Array.isArray(rk.list)&&(+rk.ts||0)>lk.ts){const list=rk.list.filter(k=>k&&PIDRE.test(k.id)&&k.id!=='sa').map((k,i)=>({id:k.id,name:String(k.name||'Child').slice(0,30),own:!i||!!k.own,age:STN[k.age]?k.age:'nb'}));
   localStorage.setItem(LS+'kids',JSON.stringify(list.map(({id,name,own})=>({id,name,own}))));for(const k of list)localStorage.setItem(`${LS}${k.id}-age`,k.age);localStorage.setItem(LS+'kids-ts',String(+rk.ts));
   kidsChanged=JSON.stringify(list.map(({id,name,own})=>({id,name,own})))!==JSON.stringify(KIDS)||(KID&&list.find(k=>k.id===PROF)?.age!==AGE);out.kids={ts:+rk.ts,list}}
  else{out.kids=lk;if(lk.ts>(+rk?.ts||0))push=true}
  const ids=new Set(['sa',...out.kids.list.map(k=>k.id),...Object.keys(remote.plans||{})]);
  for(const id of ids){if(!PIDRE.test(id))continue;const rp=remote.plans?.[id],rt=+rp?.ts||0,lt=tsOf(`${LS}${id}-ts`),valid=rp&&rp.plan&&Array.isArray(rp.plan.days)&&rp.plan.days.length===7;
   const key=`${LS}${id}-`,lp=lt?saved(key+'plan'):null,base=saved(key+'base'),put=(ts,plan)=>{out.plans[id]={ts,plan};localStorage.setItem(key+'ts',String(ts));localStorage.setItem(key+'base',JSON.stringify({ts:rt,plan:rp.plan}));
    if(!lp||!samePlan(plan,lp)){localStorage.setItem(key+'plan',JSON.stringify(plan));if(KP===key)curChanged=true}};
   if(valid&&!lp)put(rt||1,rp.plan);
   /* a copy older than the last shared one is a late answer: keep ours, and GitHub refuses the save if it was wrong */
   else if(valid&&rt>=(base?.ts||0)){const np=combine(base,lp,rp.plan,lt>rt);
    if(samePlan(np,rp.plan))put(rt,np);else{push=true;put(lt>rt&&samePlan(np,lp)?lt:stamp(Math.max(lt,rt)),np)}}
   else if(lp){out.plans[id]={ts:lt,plan:lp};if(lt>rt)push=true}}
  /* before uploading, so a tap during the upload builds on the merged plan */
  if(curChanged){usePlan(JSON.parse(lsGet(KP+'plan')));refresh();toast('Updated from another device')}
  gh.pending=push&&!ghTok();
  if(push&&ghTok()){const body={message:`Save ${HH.name}’s meals`,content:b64e(JSON.stringify(out,null,1)),branch:'main'};if(sha)body.sha=sha;
   const w=await fetch(GHAPI,{method:'PUT',headers:{...ghH(),'Content-Type':'application/json'},body:JSON.stringify(body)});
   if((w.status===409||w.status===422)&&attempt===0)continue;
   if(!w.ok)throw new Error(w.status===401?'bad-token':w.status===403||w.status===404?'no-write':'http '+w.status)
   for(const id in out.plans)localStorage.setItem(`${LS}${id}-base`,JSON.stringify(out.plans[id]))}
  gh.state='ok';gh.err='';gh.at=Date.now();
  if(kidsChanged&&!noReload){location.reload();return}
  return}})().catch(e=>{gh.state='err';gh.err=e.message;throw e}).finally(()=>{gh.busy=null;ghShow()});
 return gh.busy}
function ghSoon(){if(!GHON)return;if(!ghTok()){gh.pending=true;ghShow();return}clearTimeout(ghT);ghT=setTimeout(()=>{ghT=null;Promise.resolve(gh.busy).catch(()=>{}).then(()=>ghSync()).catch(()=>{})},3000)}
function ghLine(){if(!ghTok())return gh.pending?'Changes saved on this device only · Connect GitHub':gh.state==='ok'?'Showing what’s saved on GitHub · Connect to save':'Saved on this device · Connect GitHub';
 return gh.state==='busy'||ghT?'Saving to GitHub…':gh.state==='err'?(gh.err==='bad-token'||gh.err==='no-write'?'GitHub can’t save: check the token':'GitHub sync paused · Retry'):gh.state==='ok'?'Saved to GitHub':'Connecting to GitHub…'}
function ghNote(){return ghTok()?`${WHO}’s plan, grocery list and favorites save to GitHub, so every device sees them. `:`${WHO}’s plan, grocery list and favorites are saved on this device. Connect GitHub (bottom of the sidebar) to share them across devices. `}
function ghShow(){const st=ghTok()&&gh.state==='ok'?' on':gh.state==='err'?' bad':'',s=$('sync'),m=$('msync');if(m){m.className='msync'+st;m.title=ghLine();m.setAttribute('aria-label',ghLine())}if(!s)return;s.className='sync'+st;s.querySelector('span').textContent=ghLine()}
function showGh(){let d=$('ghdlg');if(!d){d=document.createElement('div');d.className='dlg';d.id='ghdlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-labelledby','ght');document.body.append(d)}
 const on=!!ghTok(),errMsg={'bad-token':'GitHub didn’t accept the token. It may have expired: make a new one.','no-write':'The token can’t write to the repo. Give it Contents: Read and write on alexf18-sys/glp1-meal.','rate':'GitHub is limiting requests from this network. Connecting a token fixes this.'}[gh.err]||(gh.err?'Couldn’t reach GitHub. Check the connection and try again.':'');
 d.innerHTML=`<div class="ardlg"><div class="arh"><h2 id="ght">Save to GitHub</h2><button type="button" class="ib" data-gx aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
 <p class="arp">${esc(HH.name)}’s household saves to <b>data/${esc(HH.id)}.json</b> in the GitHub repo, so every phone and computer opens the same plans, favorites, grocery lists and children. ${on?'This device is connected.':'This device can read what’s saved there. To save changes from it, connect it once with a GitHub token.'}</p>
 <p class="fine ghwarn">The repo is public: anyone can read the saved plans, favorites, and children’s names and ages. The token stays in this browser only.</p>
 ${on?'':`<ol class="ghsteps"><li>On GitHub, open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Settings → Fine-grained tokens → Generate new token</a>.</li><li>Repository access: <b>Only select repositories</b> → <b>alexf18-sys/glp1-meal</b>.</li><li>Permissions → Repository permissions → <b>Contents: Read and write</b>.</li><li>Generate, copy the token and paste it here.</li></ol>
 <label class="fld"><span>GitHub token</span><input id="ghtok" type="password" autocomplete="off" spellcheck="false" placeholder="github_pat_…"></label>`}
 <p class="arerr" id="gherr" role="alert">${esc(errMsg)}</p>
 <div class="row">${on?'<button type="button" class="btn pri" data-gs>Sync now</button><button type="button" class="btn" data-gd>Disconnect this device</button>':'<button type="button" class="btn pri" data-gc>Connect</button>'}</div>
 ${gh.at?`<p class="fine">Last synced ${new Date(gh.at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}.</p>`:''}</div>`;
 d.onclick=async e=>{if(e.target===d||e.target.closest('[data-gx]')){d.hidden=true;return}
  if(e.target.closest('[data-gd]')){try{localStorage.removeItem(GHK)}catch(x){}gh.state='idle';gh.err='';showGh();ghShow();toast('This device is no longer connected to GitHub');return}
  if(e.target.closest('[data-gs]')){try{await ghSync();toast('Synced with GitHub')}catch(x){}showGh();return}
  if(e.target.closest('[data-gc]')){const t=$('ghtok').value.trim(),er=$('gherr');if(!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(t)){er.textContent='Paste the whole token: it starts with github_pat_.';return}
   er.textContent='Checking…';try{const r=await fetch(`https://api.github.com/repos/${REPO}`,{headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+t},cache:'no-store'});
    if(!r.ok){er.textContent=r.status===401?'GitHub didn’t accept that token.':'That token can’t open alexf18-sys/glp1-meal. Check its repository access.';return}
    localStorage.setItem(GHK,t);gh.err='';await ghSync();d.hidden=true;toast('Connected: this device now saves to GitHub')}catch(x){showGh()}}};
 d.hidden=false;($('ghtok')||d.querySelector('[data-gs]')).focus()}
if(GHON){const s=$('sync');s.setAttribute('role','button');s.tabIndex=0;s.title='Save to GitHub';s.addEventListener('click',showGh);s.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showGh()}});
 setTimeout(()=>ghSync().catch(()=>{}),300);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ghT){clearTimeout(ghT);ghT=null;ghSync().catch(()=>{})}}else if(Date.now()-gh.at>20000)ghSync().catch(()=>{})});
 setInterval(()=>{if(ghTok()&&!document.hidden&&!ghT)ghSync().catch(()=>{})},60000)}
