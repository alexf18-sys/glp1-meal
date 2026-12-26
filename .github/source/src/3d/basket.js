/* Grocery list: everything to buy lies around a crate; tick an item and it jumps in. */
import {T,Tweens,ease,lerp,clamp,calm,rng,sun,ground,shade} from './core.js';
const G={s:new T.SphereGeometry(1,28,18),cap:new T.CapsuleGeometry(.36,1.5,8,18),cyl:new T.CylinderGeometry(1,1,1,32),cone:new T.ConeGeometry(.42,2,20),box:new T.BoxGeometry(1,1,1),ico:new T.IcosahedronGeometry(1,1)};
const mats=new Map(),M=(c,r=.4,cc=.4)=>{const k=c+r+cc;if(!mats.has(k))mats.set(k,new T.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:cc,clearcoatRoughness:.25,envMapIntensity:.6}));return mats.get(k)};
/* one small model per kind of food; r is the size used when things bump into each other */
function model(kind,c,R){const g=new T.Group(),add=(geo,m,s,p=[0,0,0],q=[0,0,0])=>{const x=new T.Mesh(geo,m);Array.isArray(s)?x.scale.set(...s):x.scale.setScalar(s);x.position.set(...p);x.rotation.set(...q);x.castShadow=x.receiveShadow=true;g.add(x);return x};let r=.3;const st=M('#4d7d2a',.7,0);
 if(kind==='ball'){add(G.s,M(c,.3),[.3,.27,.3]);add(G.cyl,st,[.025,.12,.025],[0,.3,0],[0,0,.3])}
 else if(kind==='berry'){r=.26;for(let i=0;i<9;i++)add(G.s,M(c,.35),.1,[(R()-.5)*.34,(i%3)*.1-.1,(R()-.5)*.34])}
 else if(kind==='long'){r=.27;add(G.cap,M(c,.45),.36,[0,0,0],[0,0,Math.PI/2]);add(G.cyl,st,[.05,.1,.05],[.44,0,0],[0,0,Math.PI/2])}
 else if(kind==='carrot'){r=.27;add(G.cone,M(c,.5),[.36,.4,.36],[0,0,0],[0,0,-Math.PI/2]);for(let i=0;i<4;i++)add(G.cone,st,[.1,.16,.1],[-.5,(R()-.5)*.12,(R()-.5)*.12],[0,0,Math.PI/2+(R()-.5)*.6])}
 else if(kind==='leaf'){r=.34;for(let i=0;i<13;i++){const a=i*2.4,d=.06+i*.018;add(G.ico,M(i%3?c:'#8cc152',.7,0),[.15,.06,.19],[Math.cos(a)*d,(R()-.3)*.26,Math.sin(a)*d],[R()*2,a,R()*2])}}
 else if(kind==='tree'){r=.32;add(G.cyl,M('#b8cf7a',.6,0),[.09,.3,.09],[0,-.14,0]);for(let i=0;i<11;i++){const a=i*2.4,d=i?.17:.0;add(G.ico,M(c,.85,0),.125+R()*.03,[Math.cos(a)*d,.1+R()*.1,Math.sin(a)*d])}}
 else if(kind==='can'){r=.3;add(G.cyl,M('#d8dbe0',.2,.8),[.23,.46,.23]);add(G.cyl,M(c,.5,.3),[.236,.33,.236])}
 else if(kind==='jar'){r=.27;add(G.cyl,M(c,.25,.9),[.19,.34,.19],[0,-.05,0]);add(G.cyl,M('#f4f1ea',.5,.2),[.2,.1,.2],[0,.17,0]);add(G.cyl,M('#ffffff',.6,0),[.194,.15,.194],[0,-.06,0])}
 else if(kind==='box'){r=.33;add(G.box,M(c,.6,.1),[.38,.5,.2]);add(G.box,M('#fffaf0',.7,0),[.3,.16,.205],[0,.06,0])}
 else if(kind==='tub'){r=.29;const x=add(G.cyl,M('#fbfaf6',.35,.6),[.26,.27,.26]);add(G.cyl,M(c,.4,.5),[.275,.04,.275],[0,.15,0])}
 else if(kind==='milk'){r=.34;add(G.box,M('#fbfaf6',.45,.4),[.28,.46,.28]);add(G.box,M(c,.45,.4),[.285,.16,.285],[0,-.05,0]);add(G.cyl,M(c,.45,.4),[.2,.2,.2],[0,.27,0],[Math.PI/2,Math.PI/4,0]).scale.set(.12,.27,.16)}
 else if(kind==='egg'){r=.32;add(G.box,M('#9aa7a0',.9,0),[.62,.13,.42],[0,-.08,0]);for(let i=0;i<6;i++)add(G.s,M(i%2?'#f0d9bf':'#f7ead9',.5,.2),[.085,.11,.085],[(i%3-1)*.19,.03,i<3?-.1:.1])}
 else if(kind==='meat'){r=.33;add(G.box,M('#f6f5f1',.5,.3),[.66,.06,.46],[0,-.09,0]);add(G.s,M(c,.35,.6),[.27,.1,.18],[-.02,0,0]);add(G.s,M('#fbe3d8',.5,.3),[.2,.05,.03],[-.03,.075,-.04],[0,.3,0])}
 else if(kind==='bottle'){r=.27;add(G.cyl,M(c,.2,.9),[.14,.36,.14],[0,-.06,0]);add(G.cyl,M(c,.2,.9),[.055,.2,.055],[0,.2,0]);add(G.cyl,M('#f4f1ea',.5,.3),[.07,.07,.07],[0,.31,0]);add(G.cyl,M('#fffaf0',.7,0),[.145,.17,.145],[0,-.07,0])}
 else if(kind==='herb'){r=.25;for(let i=0;i<9;i++){const a=i*2.4;add(G.cyl,st,[.012,.36,.012],[Math.cos(a)*.04,-.04,Math.sin(a)*.04],[Math.cos(a)*.35,0,Math.sin(a)*.35]);add(G.ico,M(i%2?c:'#5fae45',.7,0),[.1,.05,.1],[-Math.sin(a)*.12,.14+(i%3)*.05,Math.cos(a)*.12],[a,a,0])}add(G.cyl,M('#e5352b',.6,0),[.06,.05,.06],[0,-.06,0])}
 else if(kind==='bulb'){r=.24;add(G.s,M(c,.5,.2),[.2,.17,.2]);add(G.cone,M(c,.5,.2),[.22,.13,.22],[0,.2,0])}
 else {r=.24;add(G.cyl,M('#e9e4da',.2,.9),[.15,.3,.15]);add(G.cyl,M(c,.6,.1),[.155,.17,.155],[0,-.05,0]);add(G.cyl,M('#2c2c2c',.5,.3),[.155,.08,.155],[0,.19,0])}
 g.userData.r=r;return g}
export class BasketView{
 constructor(){this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(28,1,.1,60);this.tw=new Tweens();this.t=0;this.items=new Map();this.light=sun(this.scene,{size:6.5,x:-5,y:8,z:4});ground(this.scene);this.leaf=shade(this.scene,[-4,5.6,2.4]);
  const w=M('#d9a566',.7,0),w2=M('#c58f50',.75,0),g=this.crate=new T.Group(),W=1.75,D=1.15,H=1.15,b=(x,y,z,sx,sy,sz,m=w)=>{const o=new T.Mesh(G.box,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;g.add(o)};this.box=[W,D,H];
  for(let i=0;i<5;i++)b(-W+.35+i*(W*2-.7)/4,.05,0,.62,.08,D*2);for(let i=0;i<3;i++){const y=.24+i*.38;b(0,y,D+.05,W*2+.2,.3,.08,i%2?w2:w);b(0,y,-D-.05,W*2+.2,.3,.08,i%2?w2:w);b(W+.05,y,0,.08,.3,D*2+.02,i%2?w:w2);b(-W-.05,y,0,.08,.3,D*2+.02,i%2?w:w2)}
  for(const x of [-1,1])for(const z of [-1,1])b(x*(W-.06),.6,z*(D-.06),.14,1.12,.14,w2);this.scene.add(g)}
 colors(c){this.light.s.color.set(c.sun);this.light.s.intensity=c.i;this.light.h.intensity=c.fill;this.scene.environmentIntensity=c.env}
 spot(i,n){/* rings around the crate, front and sides first */const R=rng(i*77+3);let k=i,ring=0,cap=16;while(k>=cap){k-=cap;ring++;cap+=5}const m=Math.min(cap,n-(i-k)),a=Math.PI*(.5)+((k+.5)/m-.5)*Math.PI*1.62*(k%1?1:1),T0=this.tall,rx=T0?2.45+ring*.42:2.75+ring*.78,rz=T0?2.05+ring*.95:2.0+ring*.62;return[Math.cos(a)*rx+(R()-.5)*.18,Math.sin(a)*rz+(R()-.5)*.18]}
 set(list){const first=!this.items.size,seen=new Set();list.forEach((it,i)=>{seen.add(it.key);let o=this.items.get(it.key);const R=rng(i*131+7);
   if(!o){const g=model(it.kind,it.color,R),r=g.userData.r;o={g,r,in:false,p:new T.Vector3(),v:new T.Vector3(),q:new T.Quaternion(),name:it.name,key:it.key};const [x,z]=this.spot(i,list.length);o.p.set(x,r*.75,z);o.home=[x,r*.75,z];g.rotation.y=R()*6;g.position.copy(o.p);this.scene.add(g);this.items.set(it.key,o);
    if(it.done)this.drop(o,i*.03);else{g.scale.setScalar(.001);this.tw.add(.55,k=>g.scale.setScalar(Math.max(.001,k)),{delay:.1+Math.min(1.1,i*.022),e:ease.back})}}
   else if(it.done&&!o.in)this.drop(o,0);else if(!it.done&&o.in)this.take(o)});
  for(const [k,o] of this.items)if(!seen.has(k)){this.scene.remove(o.g);this.items.delete(k)}}
 drop(o,delay){o.in=true;o.live=false;const [W,D]=this.box,a=o.g.position.clone(),b=new T.Vector3((Math.random()-.5)*W*1.1,1.7+Math.random()*.4,(Math.random()-.5)*D*1.1),s=o.g.rotation.y;o.g.scale.setScalar(1);
  this.tw.add(.55,k=>{o.p.lerpVectors(a,b,k);o.p.y=lerp(a.y,b.y,k)+Math.sin(k*Math.PI)*1.5;o.g.position.copy(o.p);o.g.rotation.set(k*4,s,k*3)},{delay,e:t=>t,done:()=>{o.live=true;o.still=0;o.v.set((b.x-a.x)*.4,-1,(b.z-a.z)*.4)}})}
 take(o){o.in=o.live=false;const a=o.g.position.clone(),h=o.home,q=o.g.quaternion.clone(),e=new T.Quaternion().setFromEuler(new T.Euler(0,1,0));this.tw.add(.6,k=>{o.g.position.set(lerp(a.x,h[0],k),lerp(a.y,h[1],k)+Math.sin(k*Math.PI)*2,lerp(a.z,h[2],k));o.g.quaternion.slerpQuaternions(q,e,k)},{e:ease.io});for(const x of this.items.values())if(x.live)x.still=0}
 /* simple physics: spheres that fall, bump and settle inside the crate */
 phys(dt){const L=[...this.items.values()].filter(o=>o.live),[W,D]=this.box;if(!L.length)return;const h=Math.min(dt,.033)/3;for(let s=0;s<3;s++){for(const o of L){if(o.still>50)continue;o.v.y-=11*h;o.v.multiplyScalar(1-h*.9);o.p.addScaledVector(o.v,h);const r=o.r;if(o.p.y<r*.8+.09){o.p.y=r*.8+.09;o.v.y*=-.25;o.v.x*=.9;o.v.z*=.9}if(o.p.x>W-r){o.p.x=W-r;o.v.x*=-.3}if(o.p.x<r-W){o.p.x=r-W;o.v.x*=-.3}if(o.p.z>D-r){o.p.z=D-r;o.v.z*=-.3}if(o.p.z<r-D){o.p.z=r-D;o.v.z*=-.3}}
   for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],m=(a.r+b.r)*.82;if(a.still>50&&b.still>50)continue;const dx=b.p.x-a.p.x,dy=b.p.y-a.p.y,dz=b.p.z-a.p.z,q=dx*dx+dy*dy+dz*dz;if(q>=m*m||!q)continue;const l=Math.sqrt(q),k=(m-l)/l*.5;a.p.x-=dx*k;a.p.y-=dy*k;a.p.z-=dz*k;b.p.x+=dx*k;b.p.y+=dy*k;b.p.z+=dz*k;const rv=((b.v.x-a.v.x)*dx+(b.v.y-a.v.y)*dy+(b.v.z-a.v.z)*dz)/l;if(rv<0){const f=rv*.55/l;a.v.x+=dx*f;a.v.y+=dy*f;a.v.z+=dz*f;b.v.x-=dx*f;b.v.y-=dy*f;b.v.z-=dz*f;if(rv<-1)a.still=b.still=0}}}
  for(const o of L){const sp=o.v.length();o.still=sp<.22?(o.still||0)+1:0;if(o.still<=50){const ax=new T.Vector3(o.v.z,0,-o.v.x),l=ax.length();if(l>.01)o.g.rotateOnWorldAxis(ax.divideScalar(l),l*dt/o.r*.6)}o.g.position.lerp(o.p,.6)}}
 resize(w,h){const a=w/h;this.tall=a<1.15;this.d=this.tall?14.2/Math.max(.6,a):a>1.9?12.2:13.6}
 point(x,y){this.tx=x;this.ty=y}
 update(dt){this.t+=dt;this.tw.step(dt);this.leaf.userData.sway(this.t);this.phys(dt||.0001);this.px=(this.px||0)+((this.tx||0)-(this.px||0))*Math.min(1,dt*4);const e=.68,a=this.px*.12+Math.sin(this.t*.2)*.03,d=this.d;this.cam.position.set(Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(a)*Math.cos(e)*d);this.cam.lookAt(0,.35,this.tall?(this.w<700?1.5:1.15):.55)}
 hit(x,y){const r=this.ray??=new T.Raycaster();r.setFromCamera(new T.Vector2(x/this.w*2-1,1-y/this.h*2),this.cam);let b=null,bd=1e9;for(const o of this.items.values()){const s=new T.Sphere(o.g.position,o.r*1.05),q=r.ray.intersectSphere(s,new T.Vector3());if(q){const d=q.distanceTo(this.cam.position);if(d<bd){b=o;bd=d}}}return b}}
