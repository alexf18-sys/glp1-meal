/* Today: a turning table with the day's four meals, and three gauges set into its rim. */
import {T,Tweens,ease,lerp,clamp,calm,rng,makeDish,emptyPlate,sun,ground,shade,steam} from './core.js';
const POS=[[-1,-1],[1,-1],[-1,1],[1,1]];           /* breakfast, lunch, dinner, snack: back row, then front row */
function gauge(r0,r1){const u={p:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},o:{value:.2}};
 const m=new T.Mesh(new T.RingGeometry(r0,r1,160,1),new T.ShaderMaterial({uniforms:u,transparent:true,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float p,o;uniform vec3 a,b;varying vec2 q;void main(){float t=fract(atan(q.x,q.y)/6.2831853+1.);float on=1.-smoothstep(p-.0015,p+.0015,t);if(p<=0.)on=0.;gl_FragColor=vec4(mix(b,a,on),mix(o,1.,on));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
 m.material.toneMapped=false;m.rotation.x=-Math.PI/2;return{m,u}}
export class TableView{
 constructor(){this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(30,1,.1,80);this.tw=new Tweens();this.t=0;this.px=this.py=0;this.sig=['','','',''];this.labels=[];this.spin=0;this.drag=0;
  const s=this.scene;this.light=sun(s,{size:5.2});ground(s);this.leaf=shade(s);
  const S=this.susan=new T.Group();s.add(S);
  const g=new T.LatheGeometry([[0,0],[2.95,0],[3.03,.03],[3.06,.09],[3.03,.15],[2.96,.18],[0,.18]].map(p=>new T.Vector2(...p)),128);
  this.disc=new T.Mesh(g,new T.MeshPhysicalMaterial({roughness:.32,clearcoat:.7,clearcoatRoughness:.18,envMapIntensity:.5}));this.disc.castShadow=this.disc.receiveShadow=true;S.add(this.disc);
  this.g=[gauge(2.8,2.9),gauge(2.66,2.76),gauge(2.52,2.62)];this.g.forEach(x=>{x.m.position.y=.184;s.add(x.m)});
  this.slots=POS.map(([x,z],i)=>{const h=new T.Group();h.position.set(x*1.2,.18,z*1.16);S.add(h);return{h,dishes:[],i}});
  this.garnish()}
 garnish(){const R=rng(11),g=new T.Group(),M=(c,r=.35)=>new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.6}),tom=M('#d9281e',.18),pea=M('#6fae2e',.4),stem=M('#3f7a25',.6),lem=M('#8dbb2b',.4),leafM=M('#2f7d32',.55);leafM.side=T.DoubleSide;
  const put=(m,x,y,z)=>{m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m},sph=new T.SphereGeometry(1,32,20);
  const tomato=(x,z,r)=>{const b=put(new T.Mesh(sph,tom),x,r*.9,z);b.scale.set(r,r*.9,r);const st=new T.Group();for(let i=0;i<5;i++){const l=new T.Mesh(new T.ConeGeometry(.12,.75,5),stem);l.rotation.z=1.35;l.position.x=-.36;const p=new T.Group();p.rotation.y=i*1.256;p.add(l);st.add(p)}st.position.y=.98;b.add(st);b.rotation.set(R()*.7-.2,R()*6,R()*.7-.35)};
  tomato(3.3,1.95,.27);tomato(3.75,1.5,.21);tomato(3.35,-2.05,.22);
  for(let i=0;i<16;i++){const a=i<11?.55+R()*.4:-.75+R()*.25,d=3.35+R()*.9,r=.065+R()*.02;put(new T.Mesh(sph,pea),Math.cos(a)*d,r,Math.sin(a)*d*.95).scale.setScalar(r)}
  const lemon=put(new T.Mesh(sph,lem),3.95,.27,-1.35);lemon.scale.set(.38,.27,.27);lemon.rotation.y=.7;
  const ls=new T.Shape();ls.moveTo(0,0);ls.bezierCurveTo(.3,.2,.28,.7,0,1);ls.bezierCurveTo(-.28,.7,-.3,.2,0,0);const lg=new T.ShapeGeometry(ls,10),lp=lg.attributes.position;for(let i=0;i<lp.count;i++)lp.setZ(i,Math.abs(lp.getX(i))*.5-(lp.getY(i)-.5)**2*.35);lg.computeVertexNormals();
  for(const [x,z,s,a] of [[2.75,2.55,.6,-.6],[3.2,2.45,.5,-1.3],[3.0,-2.45,.55,2.6],[-2.6,-2.35,.5,1],[-2.95,-1.9,.42,2]]){const l=put(new T.Mesh(lg,leafM),x,.09,z);l.scale.setScalar(s);l.rotation.set(-Math.PI/2+.15,0,a)}
  this.gar=g;this.scene.add(g)}
 colors(c){this.disc.material.color.set(c.disc);this.light.s.color.set(c.sun);this.light.s.intensity=c.i;this.light.h.intensity=c.fill;this.light.s.position.set(...c.at);this.scene.environmentIntensity=c.env;
  this.g.forEach((x,i)=>{x.u.a.value.set(c.g[i]);x.u.b.value.set(c.track)})}
 /* day: {key, dir, slots:[[{id,key,fm,svg}...]x4], gauges:[0..n x3]} */
 async set(day){const turn=this.day!=null&&day.key!==this.day,first=this.day==null;this.day=day.key;const n=this.run=(this.run||0)+1;
  day.gauges.forEach((v,i)=>{const u=this.g[i].u.p,a=u.value,b=clamp(v);this.tw.add(1.1,k=>u.value=lerp(a,b,k),{delay:first?.6+i*.12:i*.08,e:ease.out})});
  if(turn){const a=this.spin,b=a+(day.dir<0?-1:1)*Math.PI*2;this.tw.add(1.15,k=>this.spin=lerp(a,b,k),{done:()=>this.spin=0})}
  await Promise.all(this.slots.map(async(s,i)=>{const l=day.slots[i].slice(0,2),sig=l.map(x=>x.id).join()||'-';if(!turn&&sig===this.sig[i])return;this.sig[i]=sig;
   const made=await Promise.all(l.map(d=>makeDish(d).catch(()=>emptyPlate())));if(!made.length)made.push(emptyPlate());
   if(s.want!==sig&&s.want&&this.run!==n&&this.sig[i]!==sig){made.forEach(m=>m.dispose?.());return}s.want=sig;
   const old=s.dishes;s.dishes=made;const dl=(first?.25:turn?.12:0)+i*.09;
   for(const o of old){const y=o.position.y,sc=o.scale.x,sx=(Math.random()-.5)*5;this.tw.add(.5,k=>{o.position.y=y+k*3.4;o.rotation.x=sx*k;o.scale.setScalar(Math.max(.001,sc*(1-k*k)))},{delay:dl,e:ease.in,done:()=>{s.h.remove(o);o.dispose?.()}})}
   made.forEach((o,j)=>{const side=j>0,sc=side?.5:made.length>1?.9:.98,x=side?POS[i][0]*1.02:0,z=side?-.55:0,ry=(i%2?-.25:.2)+(first?0:0);o.position.set(x,5,z);o.scale.setScalar(sc);o.visible=calm;s.h.add(o);
    if(o.userData.hot&&!side&&!calm){const st=steam();st.position.y=o.userData.H;o.add(st);o.userData.steam=st}
    this.tw.add(.85,k=>{o.visible=true;o.position.y=lerp(4.6,0,k)},{delay:dl+(old.length?.28:0)+j*.12,e:ease.bounce});
    this.tw.add(1.1,k=>{o.rotation.y=ry+(1-k)*2.6},{delay:dl+(old.length?.28:0)+j*.12,e:ease.out})})}))}
 resize(w,h){const phone=w<700;this.phone=phone;this.cam.fov=phone?33:30;const a=w/h;
  /* wide: the table sits right of the words; narrow: it sits below them */
  this.dist=phone?Math.max(13.2,8.3/a):Math.max(13.7,16.4/a);this.sx=phone?0:clamp((a-1.05)*1.7,.4,1.9);this.sz=phone?0:.42}
 point(x,y){this.tx=x;this.ty=y}
 update(dt){this.t+=dt;const t=this.t;this.tw.step(dt);this.leaf.userData.sway(t);this.px+=((this.tx||0)-this.px)*Math.min(1,dt*4);this.py+=((this.ty||0)-this.py)*Math.min(1,dt*4);
  this.susan.rotation.y=this.spin+this.drag;const d=this.dist,el=this.phone?1.0:.86,ax=this.px*.09,ay=el-this.py*.05;
  const off=this.sx;this.cam.position.set(Math.sin(ax)*d*Math.cos(ay)-off,Math.sin(ay)*d,Math.cos(ax)*Math.cos(ay)*d+this.sz);this.cam.lookAt(-off,0,this.sz);
  for(const s of this.slots)for(const o of s.dishes)o.userData.steam?.userData.tick(t+s.i);this.place()}
 place(){const v=new T.Vector3();this.slots.forEach((s,i)=>{const el=this.labels[i];if(!el)return;const back=i<2;v.set(0,back?.1:0,back?-1.2:1.16);s.h.localToWorld(v);v.project(this.cam);const o=1-clamp(Math.abs(Math.sin((this.spin+this.drag)/2))*6);
   el.style.transform=`translate(${((v.x*.5+.5)*this.w).toFixed(1)}px,${((-v.y*.5+.5)*this.h).toFixed(1)}px) translate(${this.phone?(i%2?-34:-66):-50}%,${back?'-100%':'0'})`;el.style.opacity=o.toFixed(2)});
  const c=this.center;if(c){v.set(0,.2,0).project(this.cam);c.style.transform=`translate(${((v.x*.5+.5)*this.w).toFixed(1)}px,${((-v.y*.5+.5)*this.h).toFixed(1)}px) translate(-50%,-50%)`}}
 hit(x,y){const r=this.ray??=new T.Raycaster();r.setFromCamera(new T.Vector2(x/this.w*2-1,1-y/this.h*2),this.cam);let best=null;const p=new T.Plane(new T.Vector3(0,1,0),-.4),q=new T.Vector3();if(!r.ray.intersectPlane(p,q))return null;
  this.slots.forEach((s,i)=>{const w=s.h.getWorldPosition(new T.Vector3());w.y=.4;s.dishes.forEach((o,j)=>{const c=o.getWorldPosition(new T.Vector3());c.y=.4;if(q.distanceTo(c)<o.scale.x*1.02)best={slot:i,dish:j}})});return best}}
