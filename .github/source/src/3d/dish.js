/* Recipe page: one dish, close up, that you can turn. A ring around it splits its calories into protein, carbs and fat. */
import {T,Tweens,ease,lerp,clamp,calm,makeDish,sun,ground,shade,steam} from './core.js';
export class DishView{
 constructor(){this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(28,1,.1,60);this.tw=new Tweens();this.t=0;this.ry=0;this.vy=0;this.el=.92;this.tel=.92;this.px=this.py=0;
  this.light=sun(this.scene,{size:3,i:2.9,x:-4,y:6,z:2});ground(this.scene);this.leaf=shade(this.scene,[-1.5,4.2,-.5]);this.leaf.scale.setScalar(.7);this.g=new T.Group();this.scene.add(this.g);this.ring=new T.Group();this.scene.add(this.ring)}
 async set(d,split,cols){const n=this.run=(this.run||0)+1;const o=await makeDish(d,{rings:120,segs:240}).catch(()=>null);if(n!==this.run){o?.dispose();return}
  for(const c of [...this.g.children]){this.g.remove(c);c.dispose?.()}for(const c of [...this.ring.children]){this.ring.remove(c);c.geometry.dispose();c.material.dispose()}if(!o)return;this.tw.l=[];this.g.add(o);
  if(o.userData.hot&&!calm){const s=steam(6);s.position.y=o.userData.H;o.add(s);this.st=s}else this.st=null;
  this.tw.add(1,k=>{o.position.y=lerp(3.4,0,k)},{e:ease.bounce});const r0=-2.4;this.tw.add(1.5,k=>{this.ry=lerp(r0,0,k)},{e:ease.out});this.vy=0;this.el=.45;this.tel=.92;
  let a=Math.PI/2;const gap=.05,tot=split.reduce((x,y)=>x+y,0)||1;split.forEach((v,i)=>{const len=v/tot*Math.PI*2;if(len<.08){a-=len;return}const geo=new T.TorusGeometry(1.32,.045,14,Math.max(8,len*30|0),Math.max(.02,len-gap)),m=new T.Mesh(geo,new T.MeshPhysicalMaterial({color:cols[i],roughness:.3,clearcoat:.8,envMapIntensity:.5}));m.castShadow=m.receiveShadow=true;
   m.rotation.x=-Math.PI/2;m.rotation.z=a-len+gap/2;m.position.y=.045;a-=len;const h=new T.Mesh(geo,m.material);this.ring.add(m);m.scale.setScalar(.001);this.tw.add(.9,k=>m.scale.setScalar(Math.max(.001,k)),{delay:.45+i*.12,e:ease.back})})}
 resize(w,h){const a=w/h,desk=w>=440&&h>620;this.lift=desk?.5:.06;this.d=desk?Math.max(7.1,6.3/a):6.2/Math.min(1,a)}
 point(x,y){this.tx=x;this.ty=y}
 turn(dx,dy){this.ry+=dx*.009;this.vy=dx*.5;this.tel=clamp(this.tel+dy*.005,.28,1.5)}
 update(dt){this.t+=dt;this.tw.step(dt);this.leaf.userData.sway(this.t);if(!this.held){this.ry+=this.vy*dt;this.vy*=Math.exp(-dt*2.2);if(!calm)this.ry+=dt*.1}this.px+=((this.tx||0)-this.px)*Math.min(1,dt*5);this.py+=((this.ty||0)-this.py)*Math.min(1,dt*5);
  this.el+=(this.tel-this.el)*Math.min(1,dt*3);this.g.rotation.y=this.ry;const e=clamp(this.el-this.py*.08,.2,1.52),a=this.px*.16,d=this.d;this.cam.position.set(Math.sin(a)*Math.cos(e)*d,Math.sin(e)*d+.1,Math.cos(a)*Math.cos(e)*d);this.cam.lookAt(0,.12,0);this.cam.translateY(-this.lift);this.st?.userData.tick(this.t)}}
