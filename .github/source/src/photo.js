/* ---------- "Table Light": overhead food-photo illustrations (see design/table-light.md) ---------- */
const hx=h=>{h=String(h).replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const mixc=(a,b,t)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(B[i]-v)*t))).toString(16).padStart(2,'0')).join('')};
const dkc=(c,t)=>mixc(c,'#1c120c',t),ltc=(c,t)=>mixc(c,'#ffffff',t);
const SURF={wood:['#9a6a45','#7a4d30'],walnut:['#5e3d28','#442b1c'],slate:['#43494e','#2f3438'],linen:['#ece6da','#dcd3c4'],marble:['#f2f0ec','#e0dcd5'],terra:['#c98a63','#ad6c49'],sage:['#a7b59e','#8e9e86']};
const SURFG={ita:['marble','wood','linen'],med:['linen','marble','terra'],me:['terra','linen','walnut'],ea:['slate','walnut','sage'],sea:['slate','wood','sage'],lat:['terra','wood','walnut'],car:['wood','terra','sage'],sa:['walnut','terra','slate'],am:['wood','linen','slate'],fr:['marble','linen','wood'],spa:['terra','wood','marble']};
const DISH=[['#fbfaf6','#e6e2da',0],['#f4eee3','#ddd3c2',1],['#33363a','#222427',0],['#f3f5ef','#9db39a',0],['#f8f6f0','#4a6fa5',0],['#ece4d6','#b9a78c',1]];
const PROT_FISH={salmon:1,smoked:1,cod:2,tilapia:2,halibut:2,mahi:2};
function photoSvg(r){
 const rnd=rng((+r.id||String(r.id).length*7919)*2654435761+13),q='q'+String(r.id).replace(/\W/g,'')+'_',W=240,H=160,defs=[],o=[],gc=new Map();let gi=0;
 const Z=1.35,R=()=>rnd(),rr=(a,b)=>a+R()*(b-a),f=n=>(+n).toFixed(1),pick=a=>a[Math.floor(R()*a.length)];
 const sh=c=>{if(gc.has(c))return gc.get(c);const id=q+(gi++);defs.push(`<radialGradient id="${id}" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="${ltc(c,.22)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${dkc(c,.3)}"/></radialGradient>`);const u=`url(#${id})`;gc.set(c,u);return u};
 const T=(x,y,a=0,s=1)=>`transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})${s!==1?` scale(${f(s)})`:''}"`;
 const keys=r.ing.map(x=>x[0]).filter(k=>I[k]&&!['oil','broth','water'].includes(k));
 const col=k=>VC[k]||PC[k]||'#8fbf5a';
 /* ---- table surface ---- */
 const sk=pick(SURFG[r.g]||['wood','linen','slate']),[s0,s1]=SURF[sk];
 defs.push(`<linearGradient id="${q}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset="1" stop-color="${s1}"/></linearGradient>`);
 o.push(`<rect width="${W}" height="${H}" fill="url(#${q}s)"/>`);
 if(sk==='wood'||sk==='walnut'||sk==='sage'){const pw=rr(52,70),x0=-R()*pw;for(let x=x0;x<W;x+=pw)o.push(`<path d="M${f(x)} 0V${H}" stroke="${dkc(s1,.35)}" stroke-width="1.2" opacity=".5"/>`);
  for(let i=0;i<26;i++){const x=R()*W,w=rr(4,14);o.push(`<path d="M${f(x)} -5C${f(x+w)} ${f(H*.3)} ${f(x-w)} ${f(H*.65)} ${f(x+w*.5)} ${H+5}" fill="none" stroke="${i%3?dkc(s0,.25):ltc(s0,.15)}" stroke-width="${f(rr(.4,1.3))}" opacity="${f(rr(.18,.4))}"/>`)}}
 else if(sk==='slate'){for(let i=0;i<7;i++)o.push(`<ellipse cx="${f(R()*W)}" cy="${f(R()*H)}" rx="${f(rr(20,60))}" ry="${f(rr(12,40))}" fill="${i%2?ltc(s0,.08):dkc(s0,.15)}" opacity=".5"/>`);
  for(let i=0;i<140;i++)o.push(`<circle cx="${f(R()*W)}" cy="${f(R()*H)}" r="${f(rr(.3,.9))}" fill="${R()<.5?'#fff':'#000'}" opacity="${f(rr(.06,.18))}"/>`)}
 else if(sk==='linen'){defs.push(`<pattern id="${q}w" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5H3M.5 0V3" stroke="${dkc(s1,.2)}" stroke-width=".45" opacity=".5"/></pattern>`);o.push(`<rect width="${W}" height="${H}" fill="url(#${q}w)"/>`);
  for(let i=0;i<3;i++){const y=R()*H;o.push(`<path d="M-5 ${f(y)}C80 ${f(y+rr(-14,14))} 160 ${f(y+rr(-14,14))} 245 ${f(y+rr(-10,10))}" stroke="${dkc(s1,.15)}" stroke-width="${f(rr(3,7))}" fill="none" opacity=".14"/>`)}}
 else if(sk==='marble'){for(let i=0;i<5;i++){let x=R()*W,y=-5,d=`M${f(x)} ${y}`;while(y<H+5){x+=rr(-22,22);y+=rr(14,30);d+=`L${f(x)} ${f(y)}`}o.push(`<path d="${d}" fill="none" stroke="#9c958c" stroke-width="${f(rr(.4,1.6))}" opacity="${f(rr(.18,.4))}" stroke-linejoin="round"/>`)}}
 else if(sk==='terra'){const t=rr(44,58);for(let x=-R()*t;x<W;x+=t)for(let y=-R()*t;y<H;y+=t)o.push(`<rect x="${f(x+1)}" y="${f(y+1)}" width="${f(t-2)}" height="${f(t-2)}" fill="${R()<.5?ltc(s0,.06):dkc(s0,.06)}"/>`);}
 /* ---- vessel ---- */
 const nm=r.name,fm=r.fm;
 const kind=fm==='smoothie'?'glass':['soup','slow','cupsoup','bowl','oats','parfait'].includes(fm)||(fm==='dessert'&&/pudding|mousse|cups?\b/i.test(nm))?'bowl':fm==='stir'||(fm==='breakfast'&&/scramble|hash|frittata|skillet|shakshuka/i.test(nm))?'skillet':fm==='sheet'?'sheet':['wrap','taco','skew'].includes(fm)?'board':'plate';
 const cx=120+rr(-8,8),cy=80+rr(-4,4);let fr=58;
 defs.push(`<filter id="${q}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`);
 const shadow=(d)=>o.push(`<g opacity=".38" filter="url(#${q}b)" transform="translate(6 8)">${d}</g>`);
 if(kind==='plate'||kind==='bowl'){const [dc,rim,spk]=pick(DISH),RR=kind==='bowl'?68:72;shadow(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${RR}" fill="#120a05"/>`);
  defs.push(`<radialGradient id="${q}d" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${ltc(dc,.15)}"/><stop offset=".8" stop-color="${dc}"/><stop offset="1" stop-color="${dkc(dc,.12)}"/></radialGradient>`);
  o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${RR}" fill="url(#${q}d)"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${RR-1}" fill="none" stroke="${rim}" stroke-width="${rim===dc?1:2.2}" opacity=".9"/>`);
  if(spk)for(let i=0;i<40;i++){const a=R()*6.283,d=Math.sqrt(R())*(RR-3);o.push(`<circle cx="${f(cx+Math.cos(a)*d)}" cy="${f(cy+Math.sin(a)*d)}" r=".5" fill="#6b5a45" opacity=".35"/>`)}
  if(kind==='bowl'){defs.push(`<radialGradient id="${q}i" cx=".45" cy=".42" r=".6"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>`);fr=RR*.8;o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(RR*.86)}" fill="${dkc(dc,.06)}"/>`)}
  else{fr=RR*.74;o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(RR*.8)}" fill="none" stroke="${dkc(dc,.08)}" stroke-width="1.2" opacity=".7"/>`)}}
 else if(kind==='skillet'){const a=rr(-30,30);shadow(`<circle cx="${f(cx)}" cy="${f(cy)}" r="68" fill="#000"/>`);
  o.push(`<rect x="62" y="-9" width="70" height="18" rx="7" fill="#26272a" ${T(cx,cy,a)}/><circle cx="${f(cx)}" cy="${f(cy)}" r="68" fill="#2b2c2f"/><circle cx="${f(cx)}" cy="${f(cy)}" r="61" fill="#1d1e20"/><path d="M${f(cx-52)} ${f(cy-30)}A60 60 0 0 1 ${f(cx-10)} ${f(cy-58)}" stroke="#fff" stroke-width="2" opacity=".12" fill="none"/>`);fr=55}
 else if(kind==='sheet'){const a=rr(-6,6);shadow(`<rect x="-104" y="-66" width="208" height="132" rx="10" fill="#000" ${T(cx,cy,a)}/>`);
  o.push(`<g ${T(cx,cy,a)}><rect x="-104" y="-66" width="208" height="132" rx="10" fill="#9da1a5"/><rect x="-98" y="-60" width="196" height="120" rx="6" fill="#868b90"/><rect x="-92" y="-55" width="184" height="110" rx="3" fill="#efe5d1" transform="rotate(${f(rr(-2,2))})"/>${[0,1,2,3].map(()=>`<path d="M${f(rr(-90,90))} -55l${f(rr(-20,20))} 110" stroke="#d8ccb3" stroke-width=".8" opacity=".7"/>`).join('')}</g>`);fr=60}
 else if(kind==='board'){const a=rr(-8,8);shadow(`<rect x="-100" y="-62" width="200" height="124" rx="16" fill="#000" ${T(cx,cy,a)}/>`);
  o.push(`<g ${T(cx,cy,a)}><rect x="-100" y="-62" width="200" height="124" rx="16" fill="${sh('#c99a68')}"/>${Array.from({length:9},()=>`<path d="M-96 ${f(rr(-58,58))}C-30 ${f(rr(-60,60))} 30 ${f(rr(-60,60))} 96 ${f(rr(-58,58))}" stroke="#9c6f45" stroke-width=".7" fill="none" opacity=".35"/>`).join('')}<circle cx="86" cy="-48" r="5" fill="${s1}"/></g>`);fr=60}
 else{/* glass */shadow(`<circle cx="${f(cx)}" cy="${f(cy)}" r="54" fill="#000"/>`);fr=44}
 /* ---- painters ---- */
 const P={
  leaf(x,y,l,w,a,c){o.push(`<g ${T(x,y,a)}><path d="M${-l} 0Q${f(-l*.2)} ${-w} ${l} 0Q${f(-l*.2)} ${w} ${-l} 0Z" fill="${sh(c)}"/><path d="M${f(-l*.85)} 0Q0 ${f(w*.1)} ${f(l*.9)} 0" stroke="${ltc(c,.35)}" stroke-width=".8" fill="none" opacity=".8"/>${[-.4,0,.4].map(t=>`<path d="M${f(l*t)} 0l${f(l*.22)} ${f(-w*.55)}M${f(l*t)} 0l${f(l*.22)} ${f(w*.55)}" stroke="${ltc(c,.3)}" stroke-width=".5" opacity=".55"/>`).join('')}</g>`)},
  floret(x,y,s,c){o.push(`<g ${T(x,y,R()*360,s)}><rect x="-2" y="0" width="4" height="10" rx="2" fill="${ltc(c,.45)}"/>${[[0,-3,5],[-5,-1,4],[5,-1,4],[-3,-7,4],[3,-7,4],[0,1,3.5]].map(([dx,dy,rd])=>`<circle cx="${dx}" cy="${dy}" r="${rd}" fill="${sh(c)}"/>`).join('')}${Array.from({length:7},()=>`<circle cx="${f(rr(-6,6))}" cy="${f(rr(-9,1))}" r=".7" fill="${ltc(c,.4)}" opacity=".7"/>`).join('')}</g>`)},
  half(x,y,s,c){o.push(`<g ${T(x,y,R()*360,s)}><circle r="7" fill="${sh(c)}"/><circle r="5.2" fill="${ltc(c,.35)}"/>${[0,60,120,180,240,300].map(a=>`<path d="M0 0L${f(4.8*Math.cos(a/57.3))} ${f(4.8*Math.sin(a/57.3))}" stroke="${ltc(c,.6)}" stroke-width=".7"/>`).join('')}<circle r="1.4" fill="${ltc(c,.55)}"/></g>`)},
  spear(x,y,l,w,a,c,tip){o.push(`<g ${T(x,y,a)}><rect x="${-l/2}" y="${-w/2}" width="${l}" height="${w}" rx="${w/2}" fill="${sh(c)}"/><path d="M${-l/2+2} ${f(-w*.15)}H${l/2-2}" stroke="${ltc(c,.35)}" stroke-width=".7" opacity=".7"/>${tip?`<path d="M${l/2-7} ${-w/2}l3 ${w/2}l-3 ${w/2}M${l/2-12} ${-w/2}l3 ${w/2}l-3 ${w/2}" stroke="${dkc(c,.3)}" stroke-width=".6" fill="none"/>`:''}</g>`)},
  coin(x,y,rd,c,seeds){o.push(`<g ${T(x,y,R()*360)}><circle r="${rd}" fill="${dkc(c,.15)}"/><circle r="${f(rd*.82)}" fill="${sh(ltc(c,seeds?.55:.2))}"/>${seeds?Array.from({length:6},(_,i)=>`<ellipse cx="${f(Math.cos(i)*rd*.35)}" cy="${f(Math.sin(i)*rd*.35)}" rx="${f(rd*.12)}" ry="${f(rd*.07)}" fill="${dkc(c,.1)}" opacity=".6"/>`).join(''):`<circle r="${f(rd*.35)}" fill="${ltc(c,.35)}" opacity=".5"/>`}</g>`)},
  cube(x,y,s,c){o.push(`<g ${T(x,y,rr(0,90),s)}><rect x="-5" y="-5" width="10" height="10" rx="2.2" fill="${sh(dkc(c,.12))}"/><rect x="-3.6" y="-3.8" width="6.8" height="6.4" rx="1.6" fill="${ltc(c,.12)}"/><path d="M-3 -3.2h4" stroke="#fff" stroke-width=".8" opacity=".45"/></g>`)},
  strip(x,y,l,a,c,w=3.2){o.push(`<path d="M${f(-l/2)} 0Q0 ${f(-l*.28)} ${f(l/2)} 0" ${T(x,y,a)} stroke="${dkc(c,.12)}" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="M${f(-l/2+1)} ${-.6}Q0 ${f(-l*.28-.6)} ${f(l/2-1)} ${-.6}" ${T(x,y,a)} stroke="${ltc(c,.3)}" stroke-width="${f(w*.35)}" stroke-linecap="round" fill="none" opacity=".7"/>`)},
  dot(x,y,rd,c){o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(rd)}" fill="${sh(c)}"/><circle cx="${f(x-rd*.3)}" cy="${f(y-rd*.35)}" r="${f(rd*.3)}" fill="#fff" opacity=".35"/>`)},
  mush(x,y,s){const c='#b8977a';o.push(`<g ${T(x,y,R()*360,s)}><path d="M-8 0C-8 -8 8 -8 8 0C8 2 5 2 3 2L2.5 7H-2.5L-3 2C-5 2 -8 2 -8 0Z" fill="${sh('#e7d8c3')}" stroke="${c}" stroke-width="1.3"/><path d="M-6 -1.5C-4 -5 4 -5 6 -1.5" stroke="${c}" stroke-width=".6" fill="none" opacity=".7"/></g>`)},
  brussel(x,y,s){const c='#6aa84f';o.push(`<g ${T(x,y,R()*360,s)}><circle r="7" fill="${sh(c)}"/><path d="M0 -6.5C-4 -3 -4 3 0 6.5M0 -6.5C4 -3 4 3 0 6.5M0 -4C-2 -1 -2 1 0 4" stroke="${ltc(c,.55)}" stroke-width=".9" fill="none"/><path d="M-6.5 0H6.5" stroke="${dkc(c,.3)}" stroke-width=".4" opacity=".5"/></g>`)},
  tomato(x,y,s){if(R()<.5)P.half(x,y,s*1.05,'#d8392a');else o.push(`<g ${T(x,y,R()*360,s)}><circle r="6.5" fill="${sh('#d63a2a')}"/><circle cx="-2" cy="-2.4" r="1.8" fill="#fff" opacity=".55"/><path d="M0 -1.5l1 -2.2M0 -1.5l2 .8M0 -1.5l-2 .6M0 -1.5l-.8 -2.3" stroke="#3f7a2a" stroke-width="1" stroke-linecap="round"/></g>`)},
  berry(x,y,s,c,k){if(k==='strawberries')o.push(`<g ${T(x,y,R()*360,s)}><path d="M0 7C-7 2 -7 -5 -3 -6C-1 -6.5 1 -6.5 3 -6C7 -5 7 2 0 7Z" fill="${sh(c)}"/><path d="M0 5C-4 1 -4 -3 -2 -4C0 -4.3 0 -4.3 2 -4C4 -3 4 1 0 5Z" fill="${ltc(c,.45)}"/>${[[-2,-1],[2,-1],[0,1.5],[-1,-3],[1.5,-3]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r=".45" fill="#fbe7a0"/>`).join('')}</g>`);
   else if(k==='raspberries'||k==='blackberries'){o.push(`<g ${T(x,y,0,s)}>${[[0,0],[-2.6,-1.5],[2.6,-1.5],[-2.6,1.5],[2.6,1.5],[0,-3],[0,3]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.1" fill="${sh(c)}"/>`).join('')}</g>`)}
   else{P.dot(x,y,3.6*s,c);o.push(`<path d="M${f(x-.8)} ${f(y-.8)}l1.6 1.6M${f(x+.8)} ${f(y-.8)}l-1.6 1.6" stroke="${dkc(c,.4)}" stroke-width=".5"/>`)}},
  grain(x,y,rx,ry,c,n){o.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${dkc(c,.08)}"/>`);for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R()),gx=x+Math.cos(a)*d*rx*.95,gy=y+Math.sin(a)*d*ry*.95;o.push(`<ellipse cx="${f(gx)}" cy="${f(gy)}" rx="${f(rr(1.3,2.1))}" ry="${f(rr(.75,1.15))}" transform="rotate(${(R()*180)|0} ${f(gx)} ${f(gy)})" fill="${R()<.3?ltc(c,.3):R()<.5?dkc(c,.15):c}"/>`)}},
  crumbs(x,y,sp,n,c){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d,s=rr(2.6,4.6);o.push(`<path d="M${f(px-s)} ${f(py)}L${f(px-s*.3)} ${f(py-s)}L${f(px+s)} ${f(py-s*.4)}L${f(px+s*.6)} ${f(py+s*.8)}L${f(px-s*.5)} ${f(py+s)}Z" fill="${R()<.5?sh(c):dkc(c,.18)}"/>`)}},
  beans(x,y,sp,n,c,s=2.6){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;o.push(`<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(s)}" ry="${f(s*.75)}" transform="rotate(${(R()*180)|0} ${f(px)} ${f(py)})" fill="${sh(c)}"/><circle cx="${f(px-s*.3)}" cy="${f(py-s*.3)}" r="${f(s*.28)}" fill="#fff" opacity=".3"/>`)}},
  fillet(x,y,s,a,c,fish){const sear=['plate','sheet','air','skew','bowl','salad'].includes(fm);o.push(`<g ${T(x,y,a,s)}><path d="M-22 -9C-10 -15 14 -14 22 -7C26 -2 25 6 19 10C8 14 -12 13 -21 8C-26 4 -26 -5 -22 -9Z" fill="${sh(c)}"/>${fish===1?[-12,-5,2,9,15].map(t=>`<path d="M${t} -12Q${t+5} 0 ${t} 12" stroke="#fff" stroke-width="1.3" fill="none" opacity=".45"/>`).join(''):Array.from({length:5},(_,i)=>`<path d="M${-14+i*7} -9q3 9 0 18" stroke="${dkc(c,.12)}" stroke-width=".7" fill="none" opacity=".5"/>`).join('')}${sear?`<path d="M-22 -9C-10 -15 14 -14 22 -7C26 -2 25 6 19 10C8 14 -12 13 -21 8C-26 4 -26 -5 -22 -9Z" fill="none" stroke="${dkc(fish===1?c:'#d9a35c',.25)}" stroke-width="2.4" opacity=".55"/>`:''}${fish===2&&sear?`<ellipse cx="2" cy="-1" rx="15" ry="7" fill="#d39a52" opacity=".45"/>`:''}${grill?[-10,-2,6,14].map(t=>`<path d="M${t} -11l-6 20" stroke="#3a2214" stroke-width="1.8" opacity=".5" stroke-linecap="round"/>`).join(''):''}<ellipse cx="-6" cy="-6" rx="9" ry="2.2" fill="#fff" opacity=".22"/></g>`)},
  slices(x,y,n,c,a,steak,grill){for(let i=0;i<n;i++){const ang=a+(i-(n-1)/2)*9,dx=(i-(n-1)/2)*11;o.push(`<g ${T(x+dx*Math.cos(a/57.3),y+dx*Math.sin(a/57.3),ang,1.4)}><rect x="-6.5" y="-17" width="13" height="34" rx="5.5" fill="${steak?dkc(c,.25):sh(dkc(c,.12))}"/><rect x="-4.6" y="-15" width="9.2" height="30" rx="4" fill="${steak?sh('#c86a6a'):sh(ltc(c,.18))}"/>${grill?[-9,-1,7].map(t=>`<path d="M-6 ${t}l12 -5" stroke="#3a2214" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>`).join(''):''}</g>`)}},
  shrimp(x,y,s,c){o.push(`<g ${T(x,y,R()*360,s)}><path d="M-6 4A7 7 0 1 1 6 3" stroke="${dkc(c,.1)}" stroke-width="5.6" fill="none" stroke-linecap="round"/><path d="M-6 4A7 7 0 1 1 6 3" stroke="${ltc(c,.25)}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>${[-110,-60,-10,40].map(t=>`<path d="M${f(4.6*Math.cos(t/57.3))} ${f(4.6*Math.sin(t/57.3))}L${f(9.4*Math.cos(t/57.3))} ${f(9.4*Math.sin(t/57.3))}" stroke="${dkc(c,.3)}" stroke-width=".6"/>`).join('')}<path d="M6 3l5 2l-2 -5Z" fill="#e0603a"/></g>`)},
  scallop(x,y,s){o.push(`<g ${T(x,y,0,s)}><circle r="7.5" fill="${sh('#f1dfc4')}"/><circle r="5.8" fill="${sh('#d8a75e')}"/><circle cx="-1.5" cy="-1.8" r="2" fill="#fff" opacity=".3"/></g>`)},
  egg(x,y,s,fried){if(fried)o.push(`<g ${T(x,y,R()*360,s)}><path d="M-12 -2C-13 -9 -3 -12 4 -10C12 -8 14 0 11 6C8 12 -4 12 -9 8C-12 5 -11 1 -12 -2Z" fill="${sh('#fbf8f0')}"/><circle cx="1" cy="0" r="5" fill="${sh('#f5a524')}"/><circle cx="-.5" cy="-1.6" r="1.4" fill="#fff" opacity=".55"/></g>`);
   else o.push(`<g ${T(x,y,R()*360,s)}><ellipse rx="8" ry="10" fill="${sh('#fbf7ee')}"/><circle r="4.6" fill="${sh('#f2a01f')}"/></g>`)},
  scramble(x,y,sp,n){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp;P.dot(x+Math.cos(a)*d,y+Math.sin(a)*d,rr(3,5.5),R()<.7?'#f6d35a':'#fbe9a6')}},
  wedge(x,y,s,a,c){o.push(`<g ${T(x,y,a,s)}><path d="M-10 0A10 10 0 0 1 10 0Z" fill="${dkc(c,.1)}"/><path d="M-8.4 0A8.4 8.4 0 0 1 8.4 0Z" fill="${ltc(c,.35)}"/>${[-60,-30,0,30,60].map(t=>`<path d="M0 0L${f(8*Math.sin(t/57.3))} ${f(-8*Math.cos(t/57.3))}" stroke="${ltc(c,.7)}" stroke-width=".7"/>`).join('')}</g>`)},
  herbs(x,y,sp,n,c='#3f8a35'){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp;P.leaf(x+Math.cos(a)*d,y+Math.sin(a)*d,rr(2.8,4.4),rr(1.7,2.6),R()*360,R()<.5?c:ltc(c,.15))}},
  rings(x,y,sp,n){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp;o.push(`<circle cx="${f(x+Math.cos(a)*d)}" cy="${f(y+Math.sin(a)*d)}" r="${f(rr(1.4,2.2))}" fill="none" stroke="${R()<.6?'#5aa03f':'#cfe6a8'}" stroke-width="1"/>`)}},
  seeds(x,y,sp,n){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;o.push(`<ellipse cx="${f(px)}" cy="${f(py)}" rx=".9" ry=".5" transform="rotate(${(R()*180)|0} ${f(px)} ${f(py)})" fill="${R()<.75?'#f4ead0':'#2a2420'}"/>`)}},
  drizzle(x,y,l,c,a){let d=`M${f(-l/2)} 0`;for(let i=1;i<=6;i++)d+=`Q${f(-l/2+l*(i-.5)/6)} ${f((i%2?-1:1)*rr(4,7))} ${f(-l/2+l*i/6)} 0`;o.push(`<path d="${d}" ${T(x,y,a)} stroke="${c}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".9"/><path d="${d}" ${T(x,y-.6,a)} stroke="#fff" stroke-width=".6" fill="none" opacity=".35"/>`)},
  cheese(x,y,sp,n,c){for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*sp,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;o.push(`<rect x="${f(px)}" y="${f(py)}" width="${f(rr(2.5,4.5))}" height="${f(rr(2,3.5))}" rx="1" transform="rotate(${(R()*90)|0} ${f(px)} ${f(py)})" fill="${c}" stroke="${dkc(c,.12)}" stroke-width=".4"/>`)}}
 };
 const LEAFY=new Set(['spinach','kale','arugula','greens','romaine','lettuce','bokchoy','cabbage']);
 /* one vegetable or fruit, n pieces around (x,y) */
 const veg=(k,x,y,sp,n)=>{const c=col(k),at=()=>{const a=R()*6.283,d=Math.sqrt(R())*sp;return [x+Math.cos(a)*d,y+Math.sin(a)*d]};
  for(let i=0;i<n;i++){const [px,py]=at();
   if(k==='broccoli'||k==='cauli')P.floret(px,py,Z*rr(.9,1.15),k==='cauli'?'#ece4cf':c);
   else if(k==='brussels')P.brussel(px,py,Z*rr(.85,1.05));
   else if(k==='asparagus')P.spear(px,py,rr(32,40),4.4,rr(-25,25)+(i%2)*8,c,1);
   else if(['greenbeans','snappeas','okra'].includes(k))P.spear(px,py,k==='okra'?18:rr(22,30),k==='snappeas'?5.6:k==='okra'?6.5:3.4,R()*180,c,0);
   else if(k==='tomatoes'||k==='cherries')k==='cherries'?P.dot(px,py,5,c):P.tomato(px,py,Z*rr(.85,1.05));
   else if(['bellpep','poblano','redonion','onion','fennel','celery','redcabbage','spagsq'].includes(k))P.strip(px,py,k==='redcabbage'||k==='spagsq'?rr(14,20):rr(16,24),R()*180,c,k==='redcabbage'||k==='spagsq'?2.2:k==='onion'||k==='redonion'?2.6:4.4);
   else if(['zucchini','cucumber','carrots','eggplant','squash','banana','kiwi'].includes(k))P.coin(px,py,k==='carrots'?5:6.6,c,['cucumber','zucchini','kiwi','eggplant'].includes(k));
   else if(LEAFY.has(k))P.leaf(px,py,rr(9,14),rr(5,8),R()*360,R()<.4?ltc(c,.12):c);
   else if(k==='mushrooms')P.mush(px,py,Z*rr(.85,1));
   else if(['butternut','sweetpot','mango','potato','tempeh','tofu','peach','apple','pear'].includes(k))P.cube(px,py,Z*rr(.85,1.05),c);
   else if(['blueberries','strawberries','raspberries','blackberries'].includes(k))P.berry(px,py,Z*rr(.9,1.1),c,k);
   else if(k==='artichoke')o.push(`<g ${T(px,py,R()*360)}><path d="M0 0L-7 -6Q0 -11 7 -6Z" fill="${sh(c)}"/><path d="M0 -1L-4 -5Q0 -8 4 -5Z" fill="${ltc(c,.4)}"/></g>`);
   else if(k==='corn'||k==='peas'||k==='edamame')P.dot(px,py,k==='corn'?2.6:3,c);
   else if(k==='crushed'){o.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(rr(5,8))}" fill="${sh(c)}" opacity=".9"/>`)}
   else P.dot(px,py,4,c)}};
 const vcount=k=>LEAFY.has(k)?11:['broccoli','cauli','brussels','mushrooms'].includes(k)?7:['asparagus','greenbeans','snappeas'].includes(k)?7:['corn','peas','edamame','blueberries'].includes(k)?26:['bellpep','poblano','redonion','onion','fennel','celery','redcabbage','spagsq'].includes(k)?12:9;
 /* the protein, as a group around (x,y) */
 const pk=r.pk||keys.find(k=>PC[k]&&!['oats','yogurt','chia'].includes(k));
 const grill=['plate','skew','air'].includes(fm);
 const prot=(k,x,y,sp,big=1)=>{const c=col(k);if(!k)return;
  if(PROT_FISH[k]){const n=sp>30?2:1;for(let i=0;i<n;i++)P.fillet(x+(i-(n-1)/2)*22,y+(i-(n-1)/2)*12,big*1.45,rr(-30,30),c,PROT_FISH[k])}
  else if(['chicken','thigh','turkey','pork','deli'].includes(k))P.slices(x,y,big>.8?5:3,c,rr(-40,40),0,grill);
  else if(k==='sirloin')P.slices(x,y,big>.8?5:3,c,rr(-40,40),1,0);
  else if(k==='gbeef'||k==='gturkey')P.crumbs(x,y,sp,big>.8?48:28,c);
  else if(k==='shrimp'){const n=big>.8?5:3;for(let i=0;i<n;i++){const a=i/n*6.283+R();P.shrimp(x+Math.cos(a)*sp*.6,y+Math.sin(a)*sp*.6,Z*rr(.95,1.15),c)}}
  else if(k==='scallops'){const n=big>.8?5:3;for(let i=0;i<n;i++){const a=i/n*6.283;P.scallop(x+Math.cos(a)*sp*.6,y+Math.sin(a)*sp*.6,Z)}}
  else if(k==='tofu'||k==='tempeh'){for(let i=0;i<(big>.8?12:7);i++){const a=R()*6.283,d=Math.sqrt(R())*sp;P.cube(x+Math.cos(a)*d,y+Math.sin(a)*d,Z*1.1,k==='tofu'?'#f0d9a0':c)}}
  else if(['lentils','chickpeas','bblack','edamame'].includes(k))P.beans(x,y,sp,big>.8?60:34,c,k==='lentils'?2.2:k==='bblack'?2.9:3.5);
  else if(k==='egg'){if(['breakfast','snack'].includes(fm)||/boiled|deviled/i.test(nm)){for(let i=0;i<(big>.8?3:2);i++)P.egg(x+(i-.5)*20,y+rr(-5,5),Z,0)}else P.egg(x,y,big*1.6,1)}
  else if(k==='whites')P.scramble(x,y,sp,30);
  else if(k==='tuna')P.crumbs(x,y,sp,36,c);
  else if(k==='hummus'||k==='yogurt'||k==='cottage'||k==='ricotta'){o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(sp*.75)}" fill="${sh(k==='hummus'?c:'#faf6ee')}"/><path d="M${f(x-sp*.4)} ${f(y)}a${f(sp*.4)} ${f(sp*.3)} 0 1 1 ${f(sp*.6)} ${f(sp*.15)}" stroke="${dkc(k==='hummus'?c:'#e8e0d0',.15)}" stroke-width="1.2" fill="none"/>`)}
  else P.slices(x,y,3,c,rr(-30,30),0,0)};
 const st=r.st&&VC[r.st]?r.st:keys.find(k=>['quinoa','brownrice','farro','barley','wildrice','caulirice','whiterice','wwpasta','pasta'].includes(k));
 const starch=(k,x,y,rx,ry)=>{if(!k)return;if(['sweetpot','butternut','potato'].includes(k)){for(let i=0;i<14;i++){const a=R()*6.283,d=Math.sqrt(R());P.cube(x+Math.cos(a)*d*rx,y+Math.sin(a)*d*ry,Z*1.15,col(k))}}
  else if(['lentils','chickpeas','bblack'].includes(k))P.beans(x,y,Math.min(rx,ry),Math.max(50,Math.round(rx*ry/7)),col(k),k==='lentils'?1.8:2.6);
  else if(k==='wwpasta'||k==='pasta'){for(let i=0;i<26;i++){const a=R()*6.283,d=Math.sqrt(R());P.strip(x+Math.cos(a)*d*rx,y+Math.sin(a)*d*ry,rr(14,22),R()*180,k==='wwpasta'?'#c9a56a':'#ecd28e',3.6)}}
  else P.grain(x,y,rx,ry,VC[k]||'#e8dcc0',Math.round(rx*ry/2.6))};
 const vs=[...new Set([...(r.v||[]),...keys.filter(k=>VC[k]&&!PC[k]&&k!==st&&!['quinoa','brownrice','farro','barley','wildrice','caulirice','tortilla'].includes(k))])].filter(k=>VC[k]&&k!==st).slice(0,3);
 const gn=(r.fl&&r.fl.gn||'')+' '+nm,ck=keys.find(k=>CHK.has(k)),cheeseC={cheddar:'#f0b13f',manchego:'#efd68a',parm:'#f3e6b6',mozz:'#fbf8ef'}[ck]||'#fbf9f2';
 const A0=R()*360,pol=(a,d)=>[cx+Math.cos((A0+a)/57.3)*d,cy+Math.sin((A0+a)/57.3)*d];
 /* ---- compositions ---- */
 if(kind==='glass'){const lc=col(keys.find(k=>VC[k]&&!['spinach','kale'].includes(k))||'strawberries');o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="46" fill="#ffffff" opacity=".55"/><circle cx="${f(cx)}" cy="${f(cy)}" r="41" fill="${sh(ltc(lc,.25))}"/>`);for(let i=0;i<18;i++){const a=R()*6.283,d=Math.sqrt(R())*34;o.push(`<circle cx="${f(cx+Math.cos(a)*d)}" cy="${f(cy+Math.sin(a)*d)}" r="${f(rr(.8,2))}" fill="#fff" opacity=".35"/>`)}
  o.push(`<path d="M${f(cx+6)} ${f(cy-4)}L${f(cx+70)} ${f(cy-58)}" stroke="#e9e4da" stroke-width="5" stroke-linecap="round"/><path d="M${f(cx+6)} ${f(cy-4)}L${f(cx+70)} ${f(cy-58)}" stroke="#d2462f" stroke-width="5" stroke-dasharray="4 4" stroke-linecap="round" opacity=".6"/>`);
  const fk=keys.filter(k=>VC[k]).slice(0,2);fk.forEach((k,i)=>veg(k,cx+(i?-78:78),cy+(i?40:38),12,5))}
 else if(fm==='soup'||fm==='slow'||fm==='cupsoup'){const bc=fm==='soup'&&/chowder|creamy|bisque/i.test(nm)?'#efe2c6':BROTH[r.g]||(keys.includes('crushed')?'#c9573a':'#e6c38a');
  o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(fr)}" fill="${sh(bc)}"/>`);for(let i=0;i<10;i++){const a=R()*6.283,d=Math.sqrt(R())*fr*.85;o.push(`<circle cx="${f(cx+Math.cos(a)*d)}" cy="${f(cy+Math.sin(a)*d)}" r="${f(rr(.8,2.2))}" fill="#ffd36e" opacity=".45"/>`)}
  if(pk)prot(pk,...pol(0,fr*.35),fr*.35,.6);vs.forEach((k,i)=>veg(k,...pol(120+i*110,fr*.4),fr*.3,Math.max(3,Math.round(vcount(k)*.6))));
  P.herbs(cx,cy,fr*.6,8);if(/cream|yogurt|tahini/i.test(gn))o.push(`<path d="M${f(cx-10)} ${f(cy+4)}c6 -10 18 -4 12 4c-5 7 -16 2 -8 -6" stroke="#fff" stroke-width="2.4" fill="none" opacity=".85"/>`)}
 else if(fm==='bowl'){const seg=[st,pk,...vs].filter(Boolean),n=seg.length||1;seg.forEach((k,i)=>{const a=i*360/n,[x,y]=pol(a,fr*.5),sp=fr*(n>3?.4:.46);if(k===st)starch(k,x,y,sp,sp*.9);else if(k===pk)prot(k,x,y,sp*.85,1);else veg(k,x,y,sp*.8,Math.round(vcount(k)*1.2))});
  if(vs.some(k=>LEAFY.has(k))===false&&r.gr)veg(r.gr,cx,cy,8,3);P.drizzle(cx,cy,fr*1.1,/peanut|tahini|miso/i.test(gn)?'#c98b4a':/yogurt|tzatziki|crema/i.test(gn)?'#fbf7ee':'#7a3a1a',R()*180);if(/sesame/i.test(gn))P.seeds(cx,cy,fr*.7,26);else P.herbs(cx,cy,fr*.6,7)}
 else if(fm==='salad'||fm==='sidesalad'){const g=r.gr||vs.find(k=>LEAFY.has(k))||'romaine';veg(g,cx,cy,fr*.78,fm==='salad'?46:40);vs.filter(k=>!LEAFY.has(k)).forEach((k,i)=>veg(k,...pol(i*130,fr*.45),fr*.25,Math.round(vcount(k)*.7)));
  if(pk)prot(pk,cx+rr(-6,6),cy+rr(-6,6),fr*.36,1);if(ck)P.cheese(cx,cy,fr*.6,14,cheeseC);P.drizzle(cx,cy+rr(-10,10),fr*.9,'#f1e3b0',R()*180)}
 else if(fm==='stir'){const items=[pk,...vs].filter(Boolean);for(let i=0;i<3;i++)items.forEach(k=>k===pk?prot(k,...pol(R()*360,rr(5,fr*.6)),12,.5):veg(k,...pol(R()*360,rr(5,fr*.55)),12,3));
  if(st)starch(st,...pol(200,fr*.55),fr*.3,fr*.22);o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(fr*.85)}" fill="#7a3a14" opacity=".12"/>`);P.seeds(cx,cy,fr*.7,24);P.rings(cx,cy,fr*.7,9)}
 else if(fm==='sheet'){for(let row=0;row<2;row++)for(let c2=0;c2<3;c2++){const x=cx-60+c2*60+rr(-6,6),y=cy-26+row*52+rr(-5,5),k=(row+c2)%3===0?pk:vs[(row+c2)%Math.max(1,vs.length)];if(k===pk)prot(k,x,y,18,.75);else if(k)veg(k,x,y,18,Math.round(vcount(k)*.8))}
  if(/lemon/i.test(gn))P.coin(cx+rr(-40,40),cy+rr(-20,20),6,'#f3d23c',1);P.herbs(cx,cy,60,10)}
 else if(fm==='wrap'){for(let i=0;i<3;i++){const x=cx-56+i*56,y=cy+(i%2?10:-8),a=rr(-20,20);o.push(`<g ${T(x,y,a)}><path d="M-26 0C-24 -18 24 -18 26 0C24 18 -24 18 -26 0Z" fill="${sh('#a9d47a')}"/><path d="M-22 0H22" stroke="#e6f3cf" stroke-width="1.4"/></g>`);prot(pk,x,y,9,.45);vs.forEach(k=>veg(k,x,y,10,2))}P.herbs(cx,cy,60,8)}
 else if(fm==='taco'){for(let i=0;i<3;i++){const x=cx-56+i*56,y=cy+(i%2?6:-6),a=rr(-15,15)+(i%2?180:0);o.push(`<g ${T(x,y,a)}><path d="M-25 0A25 25 0 0 1 25 0Z" fill="${sh('#e7c983')}"/>${Array.from({length:5},()=>`<circle cx="${f(rr(-18,18))}" cy="${f(rr(-16,-3))}" r="${f(rr(.8,1.8))}" fill="#8a5a2a" opacity=".45"/>`).join('')}<rect x="-23" y="-2" width="46" height="8" rx="4" fill="${dkc(col(pk),.1)}"/></g>`);veg(vs[0]||'tomatoes',x,y+2,9,3);P.herbs(x,y+2,9,3)}
  P.wedge(cx+70,cy+46,1.1,rr(0,360),'#8cc63f')}
 else if(fm==='skew'){for(let i=0;i<3;i++){const y=cy-30+i*30,a=rr(-12,12);o.push(`<path d="M-62 0H66" ${T(cx,y,a)} stroke="#c8a77a" stroke-width="2"/>`);for(let j=0;j<6;j++){const t=-48+j*19,x=cx+t*Math.cos(a/57.3),yy=y+t*Math.sin(a/57.3);if(j%2===0)pk==='shrimp'?P.shrimp(x,yy,.95,col(pk)):P.cube(x,yy,1.35,col(pk==='tofu'?'tofu':pk||'chicken'));else veg(vs[(j>>1)%Math.max(1,vs.length)]||'bellpep',x,yy,1,1)}}
  if(grill)P.herbs(cx,cy,50,6)}
 else if(fm==='stuff'){const pc=['#d8402e','#f2b630','#3f8f3a','#e2452f'];for(let i=0;i<4;i++){const [x,y]=pol(i*90+45,fr*.48),a=A0+i*90;o.push(`<g ${T(x,y,a)}><path d="M-20 -12C-10 -18 12 -18 20 -10C24 0 20 12 6 15C-8 17 -22 10 -22 0Z" fill="${sh(pc[i])}"/><path d="M-16 -8C-8 -13 10 -13 16 -7C18 0 15 9 5 11C-6 13 -17 8 -17 0Z" fill="${dkc(col(st||'brownrice'),.05)}"/><rect x="20" y="-3" width="6" height="6" rx="2" fill="#4a7a2a"/></g>`);P.crumbs(x,y,8,6,col(pk||'gturkey'));P.cheese(x,y,9,6,cheeseC)}P.herbs(cx,cy,fr*.8,8)}
 else if(fm==='zood'){for(let i=0;i<34;i++){const a=R()*6.283,d=Math.sqrt(R())*fr*.8;o.push(`<path d="M${f(cx+Math.cos(a)*d)} ${f(cy+Math.sin(a)*d)}c${f(rr(-12,12))} ${f(rr(-12,12))} ${f(rr(-14,14))} ${f(rr(-14,14))} ${f(rr(-18,18))} ${f(rr(-6,6))}" stroke="${R()<.4?'#e9efc9':'#86b35a'}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`)}
  if(keys.includes('crushed'))o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(fr*.35)}" fill="${sh('#c84a2e')}" opacity=".85"/>`);prot(pk,cx,cy,fr*.3,.8);vs.filter(k=>k!=='zucchini').forEach((k,i)=>veg(k,...pol(i*150+60,fr*.5),fr*.2,4));if(ck)P.cheese(cx,cy,fr*.4,10,cheeseC);P.herbs(cx,cy,fr*.6,6)}
 else if(fm==='parfait'||fm==='oats'||(kind==='bowl'&&fm==='dessert')){const base=fm==='oats'?'#dcc59a':fm==='dessert'?(/choc|cocoa/i.test(nm)?'#6b4430':'#f3e6cf'):'#faf6ee';o.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(fr)}" fill="${sh(base)}"/>`);
  if(fm==='oats')P.grain(cx,cy,fr*.9,fr*.9,'#d8c08f',110);const fk=keys.filter(k=>VC[k]);fk.slice(0,2).forEach((k,i)=>veg(k,...pol(i*150,fr*.38),fr*.36,Math.round(vcount(k)*1.3)));
  if(fm==='parfait'||keys.includes('oats')&&fm!=='oats')for(let i=0;i<30;i++){const [x,y]=pol(230+rr(-50,50),rr(fr*.15,fr*.8));o.push(`<path d="M${f(x)} ${f(y)}l4 -3l4 1.5l-1.5 4l-5 1.5Z" fill="${sh('#c08a4a')}"/>`)}
  if(keys.includes('chia'))P.seeds(cx,cy,fr*.85,90);if(keys.includes('pb')||/peanut|almond butter/i.test(nm))P.drizzle(cx,cy,fr*1.1,'#b07a3c',R()*180);P.herbs(cx,cy,fr*.3,2,'#5aa33f')}
 else if(kind==='skillet'||fm==='breakfast'){if(/omelet/i.test(nm)){o.push(`<g ${T(cx,cy,A0)}><path d="M-38 0A38 30 0 0 1 38 0Z" fill="${sh('#f4cf57')}"/>${Array.from({length:8},()=>`<circle cx="${f(rr(-28,28))}" cy="${f(rr(-20,-4))}" r="${f(rr(1.5,3.5))}" fill="#d9a23c" opacity=".5"/>`).join('')}</g>`);vs.forEach((k,i)=>veg(k,...pol(180+i*40,fr*.55),10,3))}
  else if(/muffin|cups?\b|bites/i.test(nm)){for(let i=0;i<6;i++){const [x,y]=pol(i*60,fr*.5);o.push(`<circle cx="${f(x)}" cy="${f(y)}" r="12" fill="${sh('#e8b955')}"/>`);vs.forEach(k=>veg(k,x,y,6,1))}P.herbs(cx,cy,fr*.3,4)}
  else if(/pancake|waffle/i.test(nm)){for(let i=0;i<3;i++)o.push(`<circle cx="${f(cx+i*3)}" cy="${f(cy-i*3)}" r="${f(fr*.72)}" fill="${sh('#d9a55a')}" stroke="#b5803c" stroke-width="1"/>`);const fk=keys.find(k=>['blueberries','strawberries','raspberries','banana'].includes(k))||'blueberries';veg(fk,cx+6,cy-6,fr*.35,9)}
  else{if(keys.includes('egg')||keys.includes('whites'))P.scramble(cx,cy,fr*.55,kind==='skillet'?26:18);vs.forEach((k,i)=>veg(k,...pol(i*120,fr*.45),fr*.3,vcount(k)));if(pk&&!['egg','whites'].includes(pk))prot(pk,...pol(60,fr*.4),fr*.25,.6);if(ck)P.cheese(cx,cy,fr*.6,10,cheeseC);P.herbs(cx,cy,fr*.6,6)}}
 else if(fm==='veg'){const k=vs[0]||keys.find(x=>VC[x]);veg(k,cx,cy,fr*.74,Math.round(vcount(k)*3.6));if(vs[1])veg(vs[1],cx,cy,fr*.6,6);if(/parm|feta|cheese/i.test(nm))P.cheese(cx,cy,fr*.6,10,'#f3e6b6');if(/lemon/i.test(gn))P.wedge(...pol(30,fr*.8),1,rr(0,360),'#f3d23c');P.herbs(cx,cy,fr*.6,5)}
 else if(fm==='starch'){const k=(r.v&&r.v[0])||st||keys[0];starch(k,cx,cy,fr*.8,fr*.74);P.herbs(cx,cy,fr*.6,10)}
 else if(fm==='snack'||fm==='dessert'){if(/bark/i.test(nm)){for(let i=0;i<5;i++){const [x,y]=pol(i*72,fr*.45);o.push(`<path d="M${f(x-14)} ${f(y-8)}L${f(x+12)} ${f(y-12)}L${f(x+15)} ${f(y+8)}L${f(x-10)} ${f(y+12)}Z" fill="${sh('#f7f2e8')}"/>`);keys.filter(k=>VC[k]).forEach(k=>veg(k,x,y,7,2))}}
  else{const parts=keys.slice(0,3);const np=parts.length||1;parts.forEach((k,i)=>{const [x,y]=np===1?[cx,cy]:pol(i*360/np,fr*.42),sp=np===1?fr*.7:fr*.42;if(VC[k])veg(k,x,y,sp,Math.round(vcount(k)*(np===1?3:1.6)));else if(PC[k])prot(k,x,y,sp,1);else if(CHK.has(k))P.cheese(x,y,sp,18,cheeseC);else for(let j=0;j<10;j++)P.dot(x+rr(-sp,sp)*.7,y+rr(-sp,sp)*.7,rr(4,6),'#d9c39a')})}}
 else{/* plate, air-fryer, custom: protein, starch and vegetables in three sectors */
  if(st)starch(st,...pol(140,fr*.48),fr*.46,fr*.38);
  vs.forEach((k,i)=>veg(k,...pol(st?240+i*50:150+i*75,fr*.55),fr*.32,Math.round(vcount(k)*(vs.length>1?1.15:1.8))));
  if(/sauce|glaze|bbq|teriyaki|tikka|curry|marsala|piccata|romesco|mole/i.test(gn+nm)){const [x,y]=pol(0,fr*.3);o.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(fr*.5)}" ry="${f(fr*.38)}" fill="${/curry|tikka/i.test(gn+nm)?'#d98a2b':/romesco|mole|bbq/i.test(gn+nm)?'#a0452a':'#8a4a22'}" opacity=".55"/>`)}
  if(pk)prot(pk,...pol(0,fr*.3),fr*.42,1);
  if(ck&&!/parm/i.test(ck))P.cheese(...pol(0,fr*.3),fr*.3,8,cheeseC);
  if(/chimichurri|pesto|salsa verde|herb/i.test(gn))P.herbs(...pol(0,fr*.3),fr*.3,10);else if(/sauce|glaze|bbq|teriyaki|tikka|curry/i.test(gn+nm))P.drizzle(...pol(0,fr*.32),fr*.5,'#7a3a1a',A0+90)}
 /* garnish shared by every dish */
 if(!['glass','board'].includes(kind)&&!['parfait','oats','dessert','snack'].includes(fm)){if(/lime/i.test(gn))P.wedge(...pol(300,fr*.8),Z,rr(0,360),'#8cc63f');else if(/lemon/i.test(gn)&&fm!=='veg')P.wedge(...pol(300,fr*.8),Z,rr(0,360),'#f3d23c');
  if(/sesame/i.test(gn)&&fm!=='bowl'&&fm!=='stir')P.seeds(cx,cy,fr*.6,18);if(/scallion/i.test(gn)&&fm!=='stir')P.rings(cx,cy,fr*.6,8);if(/cilantro|parsley|basil|dill|mint/i.test(gn)&&!['bowl','soup','sheet'].includes(fm))P.herbs(cx,cy,fr*.65,7)}
 /* ---- window light and vignette ---- */
 defs.push(`<radialGradient id="${q}l" cx=".22" cy=".12" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${q}v" cx=".5" cy=".5" r=".72"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>`);
 o.push(`<rect width="${W}" height="${H}" fill="url(#${q}l)"/><rect width="${W}" height="${H}" fill="url(#${q}v)"/>`);
 return `<svg class="pl ph2" viewBox="14 9 212 141" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs.join('')}</defs>${o.join('')}</svg>`}
