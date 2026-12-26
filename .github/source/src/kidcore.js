/* ---------- shared helpers for kid foods and added recipes ---------- */
const ALG={egg:['egg','whites'],dairy:['yogurt','wholeyog','wholemilk','cottage','ricotta','mozz','cheddar','feta','parm','cotija','quesofresco','goat','manchego','whey','butter','cream'],peanut:['pb','pb2'],treenut:['almonds','walnuts'],fish:['salmon','cod','tilapia','halibut','mahi','tuna','smoked'],shellfish:['shrimp','scallops'],wheat:['wwpasta','wwbread','farro','barley','flour','pasta','soysauce'],soy:['tofu','tempeh','edamame','soysauce']};
const ALN={egg:'egg',dairy:'dairy',peanut:'peanut',treenut:'tree nuts',fish:'fish',shellfish:'shellfish',wheat:'wheat',soy:'soy'};
function kidScore(n,st){const r=kref(st),w={p:20,fe:20,zn:12,ca:12,vd:6,vc:8,va:8,fol:6,cho:8};let s=0,t=0;
 for(const k in w){t+=w[k];if(r[k])s+=w[k]*Math.min(1,(n[k]||0)/(r[k]*.25))}
 let v=s/t*100;if(n.na>r.na*.35)v-=15;if(n.sug>8)v-=10;return Math.max(5,Math.min(100,Math.round(v)))}
function addX(r){const c=r.custom;if(c&&c.n)for(const k of ['kcal','p','c','f','fib','sug','na'])if(c.n[k]!=null&&c.n[k]!=='')r.n[k]=+c.n[k]||0;
 const ks=r.ing.map(x=>x[0]);r.al=Object.keys(ALG).filter(a=>ALG[a].some(k=>ks.includes(k)));const tags=[];
 if(r.kid){r.sc=r.type==='Feeding'?95:kidScore(r.n,r.kid);if(r.tx)tags.push(r.tx);if(r.n.fe>=1&&r.n.fe>=kref(r.kid).fe*.15)tags.push('iron-rich');if(r.al.length)tags.push('contains '+r.al.map(a=>ALN[a]).join(', '))}
 else r.sc=score(r.n);
 if(c)tags.push('added recipe');
 r.hasCh=ks.some(k=>CHK.has(k));r.needCh=r.hasCh&&!r.chd;if(r.needCh)tags.push('with cheese');
 r.fzs=r.fz[0]?'freezes well freezer-friendly make-ahead':'do not freeze';r.tags=tags;
 r.s=lc([r.name,r.fmtN,r.type,r.kid?STN[r.kid][1]+' '+STN[r.kid][2]:'',tags.join(' '),r.fzs,r.ing.map(x=>I[x[0]]?I[x[0]][0]:'').join(' '),c?(c.lines||[]).join(' '):''].join(' '));R.push(r)}
