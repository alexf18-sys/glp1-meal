/* Shared pieces of the 3D kitchen: loading, tweens, dishes with real food relief, lights, and one "Stage" per canvas. */
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const ease={io:t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2,out:t=>1-(1-t)**3,back:t=>1+2.1*(t-1)**3+1.1*(t-1)**2,in:t=>t*t*t,
 bounce:t=>{const n=7.5625,d=2.75;if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375}};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- files ---------- */
export const env={base:'',photo:null,dishes:{},order:[]};
const grab=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r.blob()};
let thumbs,relief;
const small=()=>Math.min(screen.width,screen.height)<600;
function tex(img,srgb=true){const t=new T.Texture(img);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t}
export const loadThumbs=()=>thumbs??=grab(env.base+'3d/thumbs.webp').then(b=>small()?createImageBitmap(b,{resizeWidth:2500,resizeHeight:2500,resizeQuality:'high'}):createImageBitmap(b));
/* the relief sheet is read on the CPU for dish geometry and used as a texture on the map */
export const loadRelief=()=>relief??=grab(env.base+'3d/relief.webp').then(b=>createImageBitmap(b)).then(img=>{const c=document.createElement('canvas');c.width=c.height=3200;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);return{img,cell:i=>x.getImageData(i%25*128,(i/25|0)*128,128,128).data}});
const photoCache=new Map();
function photoBitmap(key){if(!photoCache.has(key)){if(photoCache.size>40)photoCache.delete(photoCache.keys().next().value);
  const s=env.photo(key);photoCache.set(key,(async()=>{const b=await grab(s.url);return s.crop?createImageBitmap(b,...s.crop):createImageBitmap(b)})())}return photoCache.get(key)}

/* ---------- tweens ---------- */
export class Tweens{constructor(){this.l=[]}
 add(dur,fn,{delay=0,e=ease.io,done}={}){if(calm){fn(1);done?.();return}this.l.push({t:-delay,dur,fn,e,done})}
 step(dt){const L=this.l;this.l=[];for(const w of L){w.t+=dt;if(w.t<0){this.l.push(w);continue}const k=Math.min(1,w.t/w.dur);w.fn(w.e(k));if(k<1)this.l.push(w);else w.done?.()}}
 get busy(){return this.l.length>0}}

/* ---------- a dish: the photographed food, raised by its measured depth, in a vessel that matches its rim ---------- */
const BOWL=new Set(['soup','cupsoup','slow','bowl','parfait','oats','smoothie','puree','feed']);
const gridCache={};
function grid(R,S){const k=R+'x'+S;if(gridCache[k])return gridCache[k];const uv=[],ix=[];uv.push([0,0]);
 for(let i=1;i<=R;i++)for(let j=0;j<S;j++){const r=(i/R)**.85,a=j/S*Math.PI*2;uv.push([r*Math.cos(a),r*Math.sin(a)])}
 const at=(i,j)=>i===0?0:1+(i-1)*S+(j%S);
 for(let i=0;i<R;i++)for(let j=0;j<S;j++){if(i===0)ix.push(0,at(1,j+1),at(1,j));else ix.push(at(i,j),at(i,j+1),at(i+1,j),at(i,j+1),at(i+1,j+1),at(i+1,j))}
 return gridCache[k]={uv,ix}}
function lathe(pts,seg=72){return new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg)}
const china=new T.MeshPhysicalMaterial({color:'#f6f3ec',roughness:.28,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.7});
const plateGeo=lathe([[0,-.13],[.5,-.13],[.56,-.17],[.62,-.17],[.66,-.13],[.98,-.02],[1.02,.0],[1.02,.02],[.98,.025],[.72,-.045],[.66,-.062],[0,-.066]]);
export function emptyPlate(){const g=new T.Group(),m=new T.Mesh(plateGeo,china);m.castShadow=m.receiveShadow=true;m.position.y=.17;g.add(m);g.userData.top=.1;return g}
/* svg: fallback drawing (a data URI) for added recipes that have no photo */
export async function makeDish({key,fm,svg},{rings=72,segs=144,thumb=false}={}){
 const g=new T.Group(),D=env.dishes[key],i=env.order.indexOf(key);let map,pos,uvs,cut=1,h=()=>0,amp=0;
 if(D){const [x,y,a,b,c]=D;cut=D[5];const cell=(await loadRelief()).cell(i),px=(u,v)=>cell[(clamp(v,0,127)*128+clamp(u,0,127))*4];
  h=(u,v)=>{const X=(u+1)*63.5,Y=(v+1)*63.5,x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0;return((px(x0,y0)*(1-fx)+px(x0+1,y0)*fx)*(1-fy)+(px(x0,y0+1)*(1-fx)+px(x0+1,y0+1)*fx)*fy-128)/127};
  amp=.13;
  if(thumb){map=thumbTex??=tex(await loadThumbs());const cx=(i%25+.5)/25,cy=((i/25|0)+.5)/25;uvs=(u,v)=>[cx+u*.485/25,cy+v*.485/25]}
  else{map=tex(await photoBitmap(key));uvs=(u,v)=>[(x+a*u+b*v)/600,(y+b*u+c*v)/400]}}
 else{const img=new Image();img.src=svg;await img.decode();const c=document.createElement('canvas');c.width=640;c.height=426;c.getContext('2d').drawImage(img,0,0,640,426);map=tex(c);uvs=(u,v)=>[.5+u*.32,.5+v*.48];cut=0}
 const G=grid(rings,segs),P=new Float32Array(G.uv.length*3),UV=new Float32Array(G.uv.length*2),rad=cut?1:.86;
 G.uv.forEach(([u,v],k)=>{const r=Math.hypot(u,v),e=cut?smooth(1.001,.965,r):smooth(1,.9,r);P[k*3]=u*rad;P[k*3+2]=v*rad;const z=h(u,v);P[k*3+1]=(z>.45?.45+(z-.45)*.55:z)*amp*e;const q=uvs(u,v);UV[k*2]=q[0];UV[k*2+1]=q[1]});
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));geo.setAttribute('uv',new T.BufferAttribute(UV,2));geo.setIndex(G.ix);geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({map,roughness:.62,metalness:0,envMapIntensity:.35,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.16});
 const food=new T.Mesh(geo,mat);food.castShadow=!thumb;food.receiveShadow=true;g.add(food);
 let H;if(cut){const deep=BOWL.has(fm)||D[9]<-.22;H=deep?.5:.16;
  const prof=deep?[[0,-H],[.42,-H],[.46,-H+.03],[.6,-H+.07],[.82,-H*.55],[.95,-H*.22],[1,-.03],[1.012,0],[.995,.006]]:[[0,-H],[.55,-H],[.62,-H+.02],[.7,-.1],[.96,-.03],[1.012,-.004],[.995,.006]];
  const v=new T.Mesh(lathe(prof),new T.MeshPhysicalMaterial({color:'#'+D[6],roughness:.35,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.6,side:T.DoubleSide}));v.castShadow=v.receiveShadow=true;g.add(v)}
 else{H=.17;const p=new T.Mesh(plateGeo,china);p.castShadow=p.receiveShadow=true;g.add(p);food.position.y=.012}
 for(const m of g.children)m.position.y+=H;g.userData={H,food,key,hot:!D||!/^(salad|smoothie|parfait|oats|snack|dessert|sidesalad|wrap|kid-(feed|snack))/.test(key)&&fm!=='salad'};
 g.dispose=()=>{geo.dispose();mat.dispose();if(!thumb)map.dispose()};return g}
let thumbTex;export const mapTextures=async()=>({color:thumbTex??=tex(await loadThumbs()),relief:tex(small()?await createImageBitmap((await loadRelief()).img,{resizeWidth:1600,resizeHeight:1600,resizeQuality:'high'}):(await loadRelief()).img,false)});

/* ---------- stage: one canvas, its renderer and the current scene ---------- */
const stages=new Set();
export class Stage{
 constructor(maxDpr=1.75){const c=this.canvas=document.createElement('canvas');c.className='g3c';
  const r=this.r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.toneMapping=T.NeutralToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
  this.dpr=Math.min(devicePixelRatio||1,maxDpr);this.seen=true;this.slow=0;this.w=this.h=1;
  const p=new T.PMREMGenerator(r);this.envMap=p.fromScene(new RoomEnvironment(),.04).texture;p.dispose();
  this.ro=new ResizeObserver(()=>this.size());this.io=new IntersectionObserver(e=>{this.seen=e[e.length-1].isIntersecting});this.io.observe(c);
  c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;env.onLost?.()});stages.add(this);kick()}
 mount(host,view){if(this.host!==host){if(this.host)this.ro.unobserve(this.host);this.host=host;host.prepend(this.canvas);this.ro.observe(host)}
  if(this.view!==view){this.view?.leave?.();this.view=view;view.scene.environment=this.envMap;view.stage=this;view.enter?.()}this.size();this.seen=true;kick()}
 unmount(){this.view?.leave?.();this.view=null;this.canvas.remove();if(this.host)this.ro.unobserve(this.host);this.host=null}
 size(){if(!this.host)return;const w=this.host.clientWidth,h=this.host.clientHeight;if(!w||!h)return;if(w===this.w&&h===this.h&&this.pd===this.dpr)return;this.w=w;this.h=h;this.pd=this.dpr;
  this.r.setPixelRatio(this.dpr);this.r.setSize(w,h,false);if(this.view)this.view.w=0;this.draw(0)}
 draw(dt){const v=this.view;if(!v||!this.host||this.lost||!this.host.isConnected)return;if(v.w!==this.w||v.h!==this.h){v.w=this.w;v.h=this.h;v.cam.aspect=this.w/this.h;v.resize?.(this.w,this.h);v.cam.updateProjectionMatrix()}
  v.update(dt);this.r.render(v.scene,v.cam)}}
/* one loop drives every stage; it sleeps when nothing is on screen */
export const clock={manual:false,step(dt,paint=true){for(const s of stages)if(s.view&&!s.paused){if(paint)s.draw(dt);else s.view.update(dt)}}};
let on=false,last=0,odd=false,woke=0;
for(const n of ['pointermove','pointerdown','wheel','touchmove','keydown'])addEventListener(n,()=>{woke=performance.now()},{passive:true,capture:true});
function kick(){if(!on&&!clock.manual){on=true;last=performance.now();requestAnimationFrame(tick)}}
function tick(now){on=false;if(clock.manual)return;const dt=Math.min(.05,(now-last)/1000);const ms=now-last;last=now;let live=false;odd=!odd;
 if(!document.hidden)for(const s of stages)if(s.view&&s.host){live=true;if(s.seen&&!s.paused){
   /* nothing being touched and nothing animating: half the frame rate, to spare the battery */
   s.owed=(s.owed||0)+dt;if(odd&&now-woke>1500&&!s.view.tw.busy)continue;s.draw(s.owed);s.owed=0;
   /* slower devices: drop the resolution a little until it is smooth */
   s.slow=ms>37?s.slow+1:Math.max(0,s.slow-1);if(s.slow>45&&s.dpr>.8){s.dpr=Math.max(.8,s.dpr*.8);s.slow=0;s.size()}}}
 if(live){on=true;requestAnimationFrame(tick)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});

/* ---------- light ---------- */
export function sun(scene,{x=-5,y=8,z=3,size=6,color='#fff4e2',i=2.6,fill=.55,map=2048}={}){const s=new T.DirectionalLight(color,i);s.position.set(x,y,z);s.castShadow=true;s.shadow.mapSize.set(map,map);
 const c=s.shadow.camera;c.left=c.bottom=-size;c.right=c.top=size;c.near=.5;c.far=40;s.shadow.bias=-.0004;s.shadow.normalBias=.02;s.shadow.radius=3;
 const h=new T.HemisphereLight('#ffffff','#c9b9a8',fill);scene.environmentIntensity=.55;scene.add(s,s.target,h);return{s,h}}
export function ground(scene,size=60){const m=new T.ShadowMaterial({color:'#000',opacity:.32}),p=new T.Mesh(new T.PlaneGeometry(size,size),m);p.rotation.x=-Math.PI/2;p.receiveShadow=true;scene.add(p);return p}
/* leaves outside the frame: they only cast moving, dappled shade */
export function shade(scene,at=[-3.6,5.2,2.2]){const g=new T.Group(),sh=new T.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.5,.5,.42,1.7,0,2.5);sh.bezierCurveTo(-.42,1.7,-.5,.5,0,0);
 const geo=new T.ShapeGeometry(sh,8),mat=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false,depthWrite:false}),R=rng(5);
 for(let b=0;b<3;b++){const br=new T.Group();for(let i=0;i<9;i++)for(const s of [-1,1]){const l=new T.Mesh(geo,mat);l.castShadow=true;const k=.28+R()*.16;l.scale.set(k,k*(1.15-i*.06),k);l.position.set(0,i*.33,0);l.rotation.z=s*(1.05-i*.05)+R()*.1;br.add(l)}
  br.position.set(b*1.25-.8,b*.35-1.2,b*.3);br.rotation.set(-.9,0,-.5+b*.42);g.add(br)}
 g.position.set(...at);scene.add(g);g.userData.sway=t=>g.children.forEach((b,i)=>{b.rotation.y=Math.sin(t*.5+i*1.7)*.09;b.rotation.x=-.9+Math.sin(t*.37+i)*.05});return g}
/* soft rising steam over hot food */
export function steam(n=5){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);
 const t=steam.t??=new T.CanvasTexture(c),g=new T.Group();for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,opacity:0}));s.userData.o=i/n;g.add(s)}
 g.userData.tick=time=>g.children.forEach((s,i)=>{const k=(time*.16+s.userData.o)%1;s.position.set(Math.sin(time*.6+i*2.1+k*4)*.13*(.4+k)+(i%3-1)*.16,.15+k*1.25,Math.cos(time*.5+i)*.1);const z=.35+k*.75;s.scale.set(z,z*1.25,1);s.material.opacity=.2*Math.sin(k*Math.PI)});return g}
export {T};
