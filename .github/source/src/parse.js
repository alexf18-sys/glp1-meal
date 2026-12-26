/* ---------- reading pasted recipes ---------- */
const UF={'½':.5,'⅓':1/3,'⅔':2/3,'¼':.25,'¾':.75,'⅛':.125};
const qval=t=>{let s=0;for(const p of t.replace(/([½⅓⅔¼¾⅛])/g,' $1').trim().split(/\s+/)){if(UF[p])s+=UF[p];else if(p.includes('/')){const [a,b]=p.split('/');s+=b>0?a/b:0}else s+=parseFloat(p)||0}return s};
const QRE=/^((?:\d+\s+\d+\/\d+)|(?:\d+\/\d+)|(?:\d*\.?\d+\s*[½⅓⅔¼¾⅛]?)|[½⅓⅔¼¾⅛])(?:\s*(?:-|–|to)\s*(?:\d+\/\d+|\d*\.?\d+|[½⅓⅔¼¾⅛]))?\s*/;
const UNITS=[[/^(fl\.?\s*oz\.?|fluid ounces?)(?=\s|$|\.|,)/i,'floz'],[/^(cups?|c\.)(?=\s|$|,)/i,'cup'],[/^(tablespoons?|tbsps?\.?|tbs\.?|T)(?=\s|$|,)/,'tbsp'],[/^(teaspoons?|tsps?\.?|t)(?=\s|$|,)/,'tsp'],
 [/^(ounces?|oz\.?)(?=\s|$|,)/i,'oz'],[/^(pounds?|lbs?\.?)(?=\s|$|,)/i,'lb'],[/^(grams?|g)(?=\s|$|,)/i,'g'],[/^(kilograms?|kgs?)(?=\s|$|,)/i,'kg'],[/^(milliliters?|millilitres?|ml)(?=\s|$|,)/i,'ml'],
 [/^(liters?|litres?|l)(?=\s|$|,)/i,'l'],[/^(cans?|tins?|jars?)(?=\s|$|,)/i,'can'],[/^(slices?)(?=\s|$|,)/i,'slice'],[/^(cloves?)(?=\s|$|,)/i,'clove'],[/^(pinch(es)?|dash(es)?)(?=\s|$|,)/i,'pinch'],[/^(scoops?)(?=\s|$|,)/i,'scoop'],[/^(heads?|bunch(es)?)(?=\s|$|,)/i,'head']];
const ALIAS={chicken:['chicken breast','chicken breasts','chicken','chicken tenders','rotisserie chicken'],thigh:['chicken thigh','chicken thighs'],gturkey:['ground turkey'],gbeef:['ground beef','beef mince','ground chuck','lean ground beef'],
 sirloin:['steak','sirloin','flank steak','skirt steak','beef'],pork:['pork','pork loin','pork chop','pork chops','pork tenderloin'],turkey:['turkey breast','turkey'],salmon:['salmon'],cod:['cod','white fish','haddock','pollock'],tilapia:['tilapia'],
 shrimp:['shrimp','prawns'],tofu:['tofu'],egg:['egg','eggs'],whites:['egg whites','egg white'],yogurt:['greek yogurt','yogurt'],wholeyog:['whole milk yogurt','whole-milk yogurt'],wholemilk:['milk','whole milk','2% milk','skim milk','1% milk'],
 amilk:['almond milk','oat milk'],oats:['oats','oatmeal','rolled oats','old-fashioned oats','quick oats'],brownrice:['brown rice'],whiterice:['rice','white rice','jasmine rice','basmati rice'],pasta:['pasta','spaghetti','penne','noodles','macaroni','linguine','fettuccine','rotini','egg noodles','orzo'],
 wwpasta:['whole wheat pasta','whole-wheat pasta','whole wheat spaghetti'],wwbread:['bread','toast','bun','buns','whole wheat bread','sandwich bread'],tortilla:['tortilla','tortillas','corn tortillas'],
 oil:['olive oil','oil','vegetable oil','avocado oil','canola oil','sesame oil','cooking spray'],butter:['butter'],cream:['heavy cream','whipping cream','cream','half and half','sour cream'],
 cheddar:['cheddar','cheese','shredded cheese','monterey jack','colby','mexican blend cheese'],mozz:['mozzarella','string cheese'],parm:['parmesan','parmigiano','pecorino'],feta:['feta'],goat:['goat cheese','chevre'],cottage:['cottage cheese'],ricotta:['ricotta'],
 crushed:['crushed tomatoes','tomato sauce','marinara','diced tomatoes','canned tomatoes','tomato puree','pasta sauce','salsa'],tomatoes:['tomato','tomatoes','cherry tomatoes','grape tomatoes'],onion:['onion','onions','yellow onion','white onion','shallot','shallots','scallions','green onions'],
 redonion:['red onion'],bellpep:['bell pepper','bell peppers','red pepper','green pepper','peppers'],broth:['broth','stock','chicken broth','vegetable broth','beef broth','chicken stock','vegetable stock','water'],
 bblack:['black beans','beans','kidney beans','pinto beans','cannellini beans'],chickpeas:['chickpeas','garbanzo beans'],lentils:['lentils'],peas:['peas','frozen peas'],corn:['corn'],carrots:['carrot','carrots'],potato:['potato','potatoes'],
 sweetpot:['sweet potato','sweet potatoes','yam'],spinach:['spinach','baby spinach'],kale:['kale'],broccoli:['broccoli'],cauli:['cauliflower'],caulirice:['riced cauliflower','cauliflower rice'],zucchini:['zucchini','courgette'],
 mushrooms:['mushroom','mushrooms'],banana:['banana','bananas'],apple:['apple','apples'],avocado:['avocado','avocados'],pb:['peanut butter'],pb2:['powdered peanut butter','pb2'],almonds:['almonds','almond'],walnuts:['walnuts','pecans'],
 flour:['flour','all-purpose flour','whole wheat flour','almond flour'],sugar:['sugar','brown sugar','granulated sugar'],honey:['honey','maple syrup','agave'],soysauce:['soy sauce','tamari','coconut aminos'],whey:['protein powder','whey'],
 quinoa:['quinoa'],blueberries:['blueberries'],strawberries:['strawberries'],raspberries:['raspberries'],cucumber:['cucumber'],celery:['celery'],cabbage:['cabbage','coleslaw mix'],greenbeans:['green beans'],asparagus:['asparagus'],
 lettuce:['lettuce'],romaine:['romaine'],hummus:['hummus'],edamame:['edamame'],chia:['chia seeds','chia'],applesauce:['applesauce'],cocoa:['cocoa powder','cocoa'],tuna:['tuna'],mango:['mango'],peach:['peach','peaches'],pear:['pear','pears'],lemon:[]};
const ALIASES=[];for(const k in ALIAS)if(I[k])for(const a of ALIAS[k])ALIASES.push([a,k]);
for(const k in I){if(ALIAS[k])continue;const a=lc(I[k][0]).replace(/\(.*?\)/g,'').replace(/\b(boneless|skinless|cooked|shredded|sliced|diced|chopped|crumbled|grated|plain|nonfat|low-sodium|reduced-fat|sharp|part-skim|low-fat|extra-firm|liquid|unsweetened|canned|drained|in water|peeled|deveined|pitted|large|baby|fresh|frozen|soft|trimmed|top|lean|whole-milk|smooth|iron-fortified|prepared|pearl|rolled|sea|shelled|mixed)\b/g,'').replace(/[^a-z\s-]/g,' ').replace(/\s+/g,' ').trim();if(a.length>2)ALIASES.push([a,k])}
ALIASES.sort((a,b)=>b[0].length-a[0].length);
const EACH={chicken:170,thigh:110,salmon:170,cod:170,tilapia:150,banana:118,apple:182,avocado:150,onion:110,redonion:110,bellpep:120,sweetpot:130,potato:170,zucchini:200,carrots:61,tomatoes:120,cucumber:300,broccoli:300,cauli:600,pear:178,peach:150,mushrooms:18,celery:40,shrimp:15,egg:50,whites:33,lettuce:300,romaine:300,mango:200,pork:150};
const CUPG={spinach:30,kale:67,greens:30,romaine:47,arugula:20,lettuce:55,blueberries:148,strawberries:152,raspberries:123,cheddar:113,mozz:113,parm:100,feta:150,chicken:140,thigh:140,turkey:140,broth:240,crushed:245,oil:216,honey:340};
const COOKX={whiterice:3,brownrice:3,pasta:2.2,wwpasta:2.2,quinoa:2.8,lentils:2.5,bblack:2.5,chickpeas:2.4,farro:2.5,barley:3.3,wildrice:3};
const DRAIN=new Set(['bblack','chickpeas','lentils','tuna','artichoke','corn']);
function findFood(s){const t=' '+lc(s).replace(/\(.*?\)/g,' ').replace(/[^a-z\s-]/g,' ').replace(/\s+/g,' ')+' ';for(const [a,k] of ALIASES)if(t.includes(' '+a+' '))return k;return null}
function parseIng(line){let s=line.replace(/^[\s•\-*▢☐◦·▪–]+/,'').trim(),q=null,u='';const raw=s;const m=QRE.exec(s);if(m&&m[0].trim()){q=qval(m[1]);s=s.slice(m[0].length)}
 const pw=/\(\s*(\d+(?:\.\d+)?)[\s-]*(oz|ounces?|ounce|g|grams?)\b[^)]*\)/i.exec(s);if(pw)s=s.replace(pw[0],' ').trim();
 for(const [re,k] of UNITS){const mm=re.exec(s);if(mm){u=k;s=s.slice(mm[0].length).replace(/^\.?\s*/,'');break}}
 s=s.replace(/^(of|large|medium|small|heaping|level|packed)\s+/i,'');const k=findFood(s);if(!k)return{raw,k:null,g:0};
 const r=I[k],qq=q??1,pwg=pw?(+pw[1])*(/^g/i.test(pw[2])?1:28.35):0;let g=null;
 const cupg=r[8]==='cup'&&r[9]?r[9]:r[8]==='tbsp'?r[9]*16:r[8]==='tsp'?216:CUPG[k]||150;
 if(u==='g')g=qq;else if(u==='kg')g=qq*1000;else if(u==='oz')g=qq*28.35;else if(u==='lb')g=qq*453.6;else if(u==='ml')g=qq;else if(u==='l')g=qq*1000;else if(u==='floz')g=qq*29.6;
 else if(u==='can')g=qq*(pwg||425)*(DRAIN.has(k)?.6:1);else if(u==='cup')g=qq*cupg;else if(u==='tbsp')g=qq*cupg/16;else if(u==='tsp')g=qq*cupg/48;
 else if(u==='slice')g=qq*(r[8]==='ea'&&r[9]?r[9]:28);else if(u==='scoop')g=qq*(r[8]==='scoop'?r[9]:30);else if(u==='head')g=qq*(EACH[k]||300);else if(u==='clove'||u==='pinch')g=0;
 else if(pwg)g=qq*pwg;else if(q!=null)g=qq*(r[8]==='ea'&&r[9]?r[9]:EACH[k]||100);else g=0;
 if(g&&/\b(uncooked|dry|dried|raw)\b/i.test(raw)&&COOKX[k])g*=COOKX[k];if(k==='broth'&&/\bwater\b/i.test(raw))g=0;
 return{raw,k,g:Math.round(g)}}
function estimate(lines,serv){const sv=Math.max(1,+serv||1),tot={},hit=[],miss=[];
 for(const l of lines){const p=parseIng(l);if(p.k&&p.g>0){tot[p.k]=(tot[p.k]||0)+p.g;hit.push(I[p.k][0])}else if(!/^(salt|pepper|salt and pepper|water)\b/i.test(l.replace(/^[\d\s\/.½¼¾⅓⅔]+/,'')))miss.push(l)}
 const ing=Object.entries(tot).map(([k,g])=>[k,Math.round(g/sv)]);return{ing,n:nutr(ing),hit,miss}}
const NRE={kcal:/calories\s*:?\s*(\d+)/i,p:/protein(?:content)?\s*:?\s*(\d+(?:\.\d+)?)\s*g/i,c:/(?:total\s+)?carb(?:ohydrate)?s?(?:content)?\s*:?\s*(\d+(?:\.\d+)?)\s*g/i,f:/(?:total\s+)?fat(?:content)?\s*:?\s*(\d+(?:\.\d+)?)\s*g/i,fib:/(?:dietary\s+)?fib(?:er|re)(?:content)?\s*:?\s*(\d+(?:\.\d+)?)\s*g/i,sug:/sugars?(?:content)?\s*:?\s*(\d+(?:\.\d+)?)\s*g/i,na:/sodium(?:content)?\s*:?\s*(\d+(?:\.\d+)?)\s*mg/i};
function nutFrom(t){const o={};let n=0;for(const k in NRE){const m=NRE[k].exec(t);if(m){o[k]=+m[1];n++}}return n>=2?o:null}
const strip=h=>{const d=new DOMParser().parseFromString(h.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi,'').replace(/<(br|\/p|\/li|\/h\d|\/div|\/tr|\/section|\/ul|\/ol)\b[^>]*>/gi,'\n'),'text/html');return d.body?d.body.textContent:''};
/* a recipe photo: https only; JSON-LD gives a string, a list, or {url}/{contentUrl} */
const imgOf=v=>{for(const x of [].concat(v||[])){const u=typeof x==='string'?x:x&&(x.url||x.contentUrl);if(typeof u==='string'&&/^https:\/\/[^\s"'<>]+$/.test(u.trim()))return u.trim()}return ''};
const ogImg=h=>{const m=/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]*>/i.exec(h);const c=m&&/content=["']([^"']+)["']/i.exec(m[0]);return imgOf(c?c[1].replace(/&amp;/g,'&'):'')};
function fromLD(h){const out=[];for(const m of h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)){try{const walk=x=>{if(!x||typeof x!=='object')return;if(Array.isArray(x))return x.forEach(walk);
 const t=[].concat(x['@type']||[]);if(t.includes('Recipe'))out.push(x);if(x['@graph'])walk(x['@graph'])};walk(JSON.parse(m[1]))}catch(e){}}
 const x=out[0];if(!x)return null;const txt=v=>strip(String(v||'')).replace(/\s+/g,' ').trim();
 const st=[];const ws=v=>{if(!v)return;if(typeof v==='string')return v.split(/\n+/).forEach(s=>s.trim()&&st.push(txt(s)));if(Array.isArray(v))return v.forEach(ws);if(v.itemListElement)return ws(v.itemListElement);if(v.text)st.push(txt(v.text))};ws(x.recipeInstructions);
 const nu=x.nutrition||{},num=v=>v==null?null:parseFloat(String(v).replace(',',''));let n={kcal:num(nu.calories),p:num(nu.proteinContent),c:num(nu.carbohydrateContent),f:num(nu.fatContent),fib:num(nu.fiberContent),sug:num(nu.sugarContent),na:num(nu.sodiumContent)};
 if(Object.values(n).filter(v=>v!=null&&!isNaN(v)).length<2)n=null;else for(const k in n)if(n[k]==null||isNaN(n[k]))delete n[k];
 const y=[].concat(x.recipeYield||[]).map(String).join(' ');return{name:txt(x.name),lines:[].concat(x.recipeIngredient||[]).map(txt).filter(Boolean),st:st.filter(Boolean),serv:parseInt(y)||0,n,url:x.url||'',img:imgOf(x.image)||ogImg(h)}}
const looksIng=l=>(QRE.test(l)&&/^[\d½⅓⅔¼¾⅛]/.test(l)&&l.length<120)||(/^[•\-*▢☐◦·▪]/.test(l)&&l.length<90);
function parseRecipe(t){t=String(t||'');let og='';if(/<[a-z][\s\S]*>/i.test(t)){const ld=fromLD(t);if(ld&&ld.lines.length)return ld;og=ogImg(t);t=strip(t)}
 const L=t.split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);let name='',mode='',serv=0;const ing=[],st=[];
 const HI=/^(ingredients?|for the [\w\s]+|you('|’)ll need|what you('|’)ll need|what you need)\s*:?$/i,HS=/^(instructions?|directions?|method|steps?|preparation|how to make( it)?|to make)\s*:?$/i,HO=/^(nutrition( facts| information| per serving)?|notes?|tips?|equipment|storage|video)\b/i;
 for(const l of L){const sv=/\b(serves|servings?|yield|makes)\b\s*:?\s*(\d+)/i.exec(l);if(sv&&!serv){serv=+sv[2];if(l.length<40)continue}
  if(HI.test(l)){mode='i';continue}if(HS.test(l)){mode='s';continue}if(HO.test(l)&&l.length<50){mode='o';continue}
  if(!name&&!mode&&l.length<100&&!looksIng(l)&&!/^https?:/i.test(l)){name=l.replace(/\s*[|–-]\s*[^|–-]*$/,'').trim()||l;continue}
  if(mode==='i'){if(/:$/.test(l)&&l.length<40)continue;ing.push(l.replace(/^[•\-*▢☐◦·▪]\s*/,''))}
  else if(mode==='s'){const x=l.replace(/^(step\s*)?\d+\s*[.):]?\s+/i,'');if(x.length>3&&!/^step\s*\d+$/i.test(l))st.push(x)}
  else if(!mode){if(looksIng(l))ing.push(l.replace(/^[•\-*▢☐◦·▪]\s*/,''));else if(l.length>45)st.push(l.replace(/^\d+[.)]\s*/,''))}}
 return{name,lines:ing,st,serv,n:nutFrom(t),url:'',img:og}}
