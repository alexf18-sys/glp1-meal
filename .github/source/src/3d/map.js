/* Recipes: every dish in the library as a photo disc in one space. Filters and sorting move them; nothing is hidden in a list. */
import {T,Tweens,ease,lerp,clamp,smooth,calm,rng,mapTextures,env} from './core.js';
import {MapControls} from 'three/examples/jsm/controls/MapControls.js';
const GA=Math.PI*(3-Math.sqrt(5));
export class MapView{
 constructor(){this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(42,1,.1,900);this.cam.position.set(0,60,90);this.tw=new Tweens();this.t=0;this.hover=-1;this.idle=true;this.labels=[];this.names=[]}
 /* all: [{cell,seed}] in recipe order; cell -1 = no photo */
 async load(all,bg){const n=this.n=all.length,tx=await mapTextures();const q=new T.PlaneGeometry(2,2),g=this.geo=new T.InstancedBufferGeometry();g.index=q.index;g.setAttribute('position',q.attributes.position);g.instanceCount=n;
  this.A=new Float32Array(n*4);this.B=new Float32Array(n*4);const I=new Float32Array(n*2),R=rng(9);for(let i=0;i<n;i++){I[i*2]=all[i].cell;I[i*2+1]=R();this.A[i*4]=(R()-.5)*8;this.A[i*4+1]=(R()-.5)*8;this.A[i*4+2]=(R()-.5)*8;this.A[i*4+3]=0}this.B.set(this.A);this.seed=I;
  this.aA=new T.InstancedBufferAttribute(this.A,4);this.aB=new T.InstancedBufferAttribute(this.B,4);g.setAttribute('pa',this.aA);g.setAttribute('pb',this.aB);g.setAttribute('info',new T.InstancedBufferAttribute(I,2));g.setAttribute('id',new T.InstancedBufferAttribute(Float32Array.from({length:n},(_,i)=>i),1));
  this.u={k:{value:1},t:{value:0},col:{value:tx.color},rel:{value:tx.relief},bg:{value:new T.Color(bg)},hov:{value:-1},far:{value:new T.Vector2(40,160)},m:{value:new T.Vector2()},hk:{value:0}};
  const mat=new T.ShaderMaterial({uniforms:this.u,alphaToCoverage:true,vertexShader:`
attribute vec4 pa,pb;attribute vec2 info;attribute float id;uniform float k,t,hov,hk;varying vec2 q;varying vec3 vv;flat varying float cell;varying float hv,sz;
float e(float x){return x<.5?4.*x*x*x:1.-pow(-2.*x+2.,3.)/2.;}
void main(){float d=info.y*.45,x=e(clamp((k*1.45-d),0.,1.));vec4 P=mix(pa,pb,x);float mid=sin(x*3.14159);P.y+=mid*(3.+info.y*9.)*step(.001,abs(pa.w)+abs(pb.w));
 P.y+=sin(t*.6+info.y*40.)*.07*P.w;hv=step(abs(id-hov),.5)*hk;float s=P.w*(1.+hv*.35);vec4 mv=viewMatrix*vec4(P.xyz,1.);float tilt=sin(t*.5+info.y*30.)*.1;q=position.xy;
 vec2 c=position.xy*s;mv.xyz+=vec3(c.x,c.y,-c.y*tilt+hv*.4);vv=-mv.xyz;cell=info.x;sz=s;gl_Position=projectionMatrix*mv;if(P.w<.002)gl_Position=vec4(2.,2.,2.,0.);}`,
   fragmentShader:`
uniform sampler2D col,rel;uniform vec3 bg;uniform vec2 far,m;varying vec2 q;varying vec3 vv;flat varying float cell;varying float hv,sz;
vec2 at(vec2 p){return (vec2(mod(cell,25.),floor(cell/25.))+.5+clamp(p,-.985,.985)*.5)/25.;}
void main(){float r=length(q),w=fwidth(r);float al=1.-smoothstep(1.-w*1.5,1.,r);if(al<=0.)discard;vec2 p=vec2(q.x,-q.y);vec3 V=normalize(vv);vec3 c;float dist=length(vv);
 if(cell<0.){c=mix(vec3(.98,.95,.88),vec3(.85,.8,.7),smoothstep(.62,.66,r));}
 else{vec2 dx=dFdx(at(p)),dy=dFdy(at(p));float near=1.-smoothstep(20.,55.,dist);
  float h=textureGrad(rel,at(p),dx,dy).r-.5;vec2 off=(vec2(V.x,-V.y)*.5+m*.35)*h*.3*near;vec2 a=at(p*1.0+off);c=textureGrad(col,a,dx,dy).rgb;
  float s=.012;float hx=textureGrad(rel,at(p+vec2(s*2.,0.)),dx,dy).r-textureGrad(rel,at(p-vec2(s*2.,0.)),dx,dy).r,hy=textureGrad(rel,at(p+vec2(0.,s*2.)),dx,dy).r-textureGrad(rel,at(p-vec2(0.,s*2.)),dx,dy).r;
  float l=clamp((hx*.7+hy*.9)*2.2*near,-.35,.5);c*=1.04+l;}
 c*=1.-.35*smoothstep(.93,1.,r);c=mix(c,vec3(1.),hv*smoothstep(.9,.94,r));
 float aw=smoothstep(45.,150.,dist);c=mix(c,clamp((c-dot(c,vec3(.33)))*1.3+dot(c,vec3(.33))*1.22,0.,1.),aw);
 float f=smoothstep(far.x,far.y,dist);c=mix(c,bg,f*.96);gl_FragColor=vec4(c,al);
#include <colorspace_fragment>
}`});mat.toneMapped=false;
  this.mesh=new T.Mesh(g,mat);this.mesh.frustumCulled=false;this.scene.add(this.mesh);this.axes=new T.Group();this.scene.add(this.axes);this.ready=true}
 enter(){if(this.ctl)return;const c=this.ctl=new MapControls(this.cam,this.stage.canvas);c.enableDamping=true;c.dampingFactor=.08;c.minDistance=2.2;c.maxDistance=260;c.maxPolarAngle=1.42;c.minPolarAngle=.05;c.zoomToCursor=true;c.zoomSpeed=1.3;c.screenSpacePanning=false;c.addEventListener('start',()=>{this.idle=false;this.fly=null})}
 leave(){}
 now(){const e=x=>x<.5?4*x*x*x:1-((-2*x+2)**3)/2,k=this.u.k.value;if(k>=1){this.A.set(this.B);return}for(let i=0;i<this.n;i++){const x=e(clamp(k*1.45-this.seed[i*2+1]*.45));for(let j=0;j<4;j++){const a=i*4+j;this.A[a]=lerp(this.A[a],this.B[a],x)}}}
 go(cam){this.now();this.aA.needsUpdate=this.aB.needsUpdate=true;this.u.k.value=0;this.tw.l=[];this.tw.add(this.intro?1.9:2.6,k=>this.u.k.value=k,{e:t=>t});if(cam)this.move(cam.pos,cam.at,this.intro?1.7:3);this.intro=true}
 move(pos,at,dur=1.5,done){const p0=this.cam.position.clone(),a0=(this.ctl?.target||new T.Vector3()).clone(),p1=new T.Vector3(...pos),a1=new T.Vector3(...at);this.fly={done};const f=this.fly;
  this.tw.add(dur,k=>{if(this.fly!==f)return;this.cam.position.lerpVectors(p0,p1,k);this.ctl?.target.lerpVectors(a0,a1,k);if(k>=1){this.fly=null;done?.()}},{e:ease.io})}
 /* how: 'fit' (one spiral, best first), 'group' (one spiral per group), 'plot' (nutrition axes) */
 arrange(ids,how,opt={}){const B=this.B;this.now();for(let i=0;i<this.n;i++){B[i*4]=this.A[i*4]*1.05;B[i*4+1]=this.A[i*4+1]-14;B[i*4+2]=this.A[i*4+2]*1.05;B[i*4+3]=0}
  this.how=how;this.ids=ids;this.groups=[];for(const o of this.axes.children){o.geometry.dispose();o.material.dispose()}this.axes.clear();const wide=this.cam.aspect>1?1:1/Math.max(.45,this.cam.aspect);let cam,R;
  if(how==='group'){const g=opt.groups.filter(x=>x.ids.length).sort((a,b)=>b.ids.length-a.ids.length),c=.98;const placed=[];
   g.forEach((x,i)=>{x.r=c*Math.sqrt(x.ids.length)+2.6;if(!i){x.x=x.z=0}else{let best=null;for(const p of placed)for(let a=0;a<48;a++){const q=a/48*Math.PI*2,X=p.x+Math.cos(q)*(p.r+x.r),Z=p.z+Math.sin(q)*(p.r+x.r);if(placed.every(o=>Math.hypot(o.x-X,o.z-Z)>=o.r+x.r-.01)){const d=Math.hypot(X*(wide>1.2?1.35:.62),Z);if(!best||d<best.d)best={d,X,Z}}}x.x=best.X;x.z=best.Z}placed.push(x);
    x.ids.forEach((id,k)=>{const r=c*Math.sqrt(k+.4),a=k*GA,o=id*4;B[o]=x.x+Math.cos(a)*r;B[o+2]=x.z+Math.sin(a)*r;B[o+1]=1.6*Math.exp(-r*r/(x.r*x.r)*3)*Math.min(4,x.r*.3);B[o+3]=.92})});
   this.groups=placed.map(x=>({name:x.name,n:x.ids.length,p:[x.x,Math.min(4,x.r*.3)*1.6+2,x.z],r:x.r}));R=Math.max(...placed.map(p=>Math.max((Math.abs(p.x)+p.r)*(wide>1.2?.95:.98),Math.abs(p.z)+p.r)));const V=Math.max(R,15);cam={pos:[0,V*1.02*wide,V*.78*wide],at:[0,0,-V*.06]}}
  else if(how==='plot'){const m=opt.max,RR=rng(4);R=48;for(const id of ids){const v=opt.val(id),o=id*4;B[o]=(clamp(v[0]/m[0],0,1.05)-.5)*96+(RR()-.5)*1.5;B[o+1]=clamp(v[1]/m[1],0,1.05)*46+(RR()-.5)*1.1;B[o+2]=(clamp(v[2]/m[2],0,1.05)-.5)*50+(RR()-.5)*1.8;B[o+3]=.62}
   const pts=[-50,-2,27,50,-2,27,-50,-2,27,-50,48,27,-50,-2,27,-50,-2,-27];for(let i=1;i<=5;i++){const x=-50+i*20;pts.push(x,-2,27,x,-2,-27)}for(let i=1;i<=3;i++){const z=27-i*18;pts.push(-50,-2,z,50,-2,z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));this.axes.add(new T.LineSegments(g,new T.LineBasicMaterial({color:opt.line,transparent:true,opacity:.35})));
   this.groups=[{name:opt.names[0],n:0,p:[22,1,27],ax:1},{name:opt.names[1],n:0,p:[-49,30,27],ax:1},{name:opt.names[2],n:0,p:[-50,1,-27],ax:1}];cam={pos:[wide>1.2?-20:-26,wide>1.2?62:50,wide>1.2?165:112],at:[wide>1.2?0:-4,wide>1.2?16:27,0]}}
  else{const n=ids.length,c=n>400?1.02:n>60?1.3:1.75;ids.forEach((id,k)=>{const r=c*Math.sqrt(k+.6),a=k*GA,o=id*4;const big=n>400?1+.55*Math.exp(-k/70):1;const rr=n>400?r*(1+.5*Math.exp(-k/70)):r;B[o]=Math.cos(a)*rr;B[o+2]=Math.sin(a)*rr;B[o+1]=n>400?Math.sin(r*.13)*r*.06+4*Math.exp(-r*r/160):0;B[o+3]=(n>400?.84:n>60?1.05:1.4)*big});
   R=c*Math.sqrt(n+1)+2;const near=Math.max(12,Math.min(R,wide>1.2?17:34));cam={pos:[0,Math.max(6,near*1.02)*wide,Math.max(6.5,near*1.12)*wide],at:[0,0,near*.05]}}
  this.R=R;this.u.far.value.set(R*1.1+30,R*3.2+90);this.go(cam);this.home=cam}
 again(){if(this.home)this.move(this.home.pos,this.home.at,1.2)}
 at(id,out=[]){const o=id*4,k=this.u.k.value>=1?this.B:this.B;out[0]=k[o];out[1]=k[o+1];out[2]=k[o+2];out[3]=k[o+3];return out}
 open(id,done){const p=this.at(id);if(!p[3])return done?.();const v=this.cam.position.clone().sub(new T.Vector3(p[0],p[1],p[2])).normalize().multiplyScalar(p[3]*3.6);this.back={pos:this.cam.position.toArray(),at:this.ctl.target.toArray()};this.idle=false;this.move([p[0]+v.x,p[1]+v.y,p[2]+v.z],[p[0],p[1],p[2]],.75,done)}
 ret(){if(this.back){this.move(this.back.pos,this.back.at,.9);this.back=null}}
 pick(x,y){if(!this.ids||this.u.k.value<.8)return -1;const M=this.vp??=new T.Matrix4();M.multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse);const e=M.elements,w=this.w/2,h=this.h/2,f=this.cam.projectionMatrix.elements[5]*h,B=this.B;let best=-1,bd=1e9;
  for(const id of this.ids){const o=id*4,X=B[o],Y=B[o+1],Z=B[o+2],W=e[3]*X+e[7]*Y+e[11]*Z+e[15];if(W<.3||W>bd)continue;const sx=(e[0]*X+e[4]*Y+e[8]*Z+e[12])/W*w+w,sy=h-(e[1]*X+e[5]*Y+e[9]*Z+e[13])/W*h,r=Math.max(7,B[o+3]*f/W);if((sx-x)**2+(sy-y)**2<r*r){best=id;bd=W}}return best}
 resize(){this.cam.fov=this.w<700?50:42}
 point(x,y){if(this.u)this.u.m.value.set(x*.6,y*.6)}
 update(dt){this.t+=dt;if(!this.ready)return;this.u.t.value=calm?0:this.t;this.tw.step(dt);const c=this.ctl;if(c){if(!this.fly)c.update();else this.cam.lookAt(c.target);if(this.idle&&!this.fly&&!calm){const a=dt*.035,o=this.cam.position.clone().sub(c.target).applyAxisAngle(new T.Vector3(0,1,0),a);this.cam.position.copy(c.target).add(o)}}
  this.cam.updateMatrixWorld();const u=this.u;u.hov.value=this.hover>=0?this.hover:u.hov.value;u.hk.value+=((this.hover>=0?1:0)-u.hk.value)*Math.min(1,dt*12);this.place()}
 /* group names, and dish names once you are close enough to read them */
 place(){const v=new T.Vector3(),k=smooth(.55,1,this.u.k.value);this.labels.forEach((el,i)=>{const g=this.groups[i];if(!g){el.style.opacity=0;return}v.set(...g.p).project(this.cam);const on=v.z<1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1;el.style.opacity=on?k:0;el.style.transform=`translate(${((v.x*.5+.5)*this.w).toFixed(1)}px,${((-v.y*.5+.5)*this.h).toFixed(1)}px) translate(-50%,-50%)`});
  if(!this.names.length||!this.ids)return;const near=[];if(k>=1){const M=this.vp??=new T.Matrix4();M.multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse);const e=M.elements,B=this.B,f=this.cam.projectionMatrix.elements[5]*this.h/2;
   for(const id of this.ids){const o=id*4,X=B[o],Y=B[o+1],Z=B[o+2],W=e[3]*X+e[7]*Y+e[11]*Z+e[15];if(W<.5)continue;const r=B[o+3]*f/W;if(r<44)continue;const x=(e[0]*X+e[4]*Y+e[8]*Z+e[12])/W,y=(e[1]*X+e[5]*Y+e[9]*Z+e[13])/W;if(Math.abs(x)>1.02||Math.abs(y)>1.02)continue;near.push([r-W*.2-Math.hypot(x,y)*20,id,(x*.5+.5)*this.w,(-y*.5+.5)*this.h+r+3,r])}near.sort((a,b)=>b[0]-a[0])}
  const used=[];let i=0;for(const [,id,x,y,r] of near){if(i>=this.names.length)break;const w=Math.min(150,Math.max(96,r*1.9));if(used.some(o=>Math.abs(o[0]-x)<(o[2]+w)/2&&Math.abs(o[1]-y)<34))continue;used.push([x,y,w]);const el=this.names[i++];if(el._id!==id){el._id=id;el.textContent=this.nameOf(id)}el.style.width=w+'px';el.style.opacity=1;el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,0)`}for(;i<this.names.length;i++)this.names[i].style.opacity=0}}
