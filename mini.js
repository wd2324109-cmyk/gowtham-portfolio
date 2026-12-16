/* Miniature worlds built from simple solids: a railway, a classroom, a warehouse and the stack as a building. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const C={ivory:0xffffff,cream:0xffeecb,fog:0xc6d4f7,slate:0x2746f0,ink:0x0e1a4a,iron:0xff6b4a,rust:0xffc12e,steel:0x7a93ee,sky:0x9cc4ff,grass:0x93d6a0,leaf:0x35a268,leaf2:0x5fc084,wood:0xdca068,skin:0xb57f5c,glass:0x34509f,hair:0x1a1f24,brick:0xff8c6e,sand:0xffe2a0};

const prism=()=>{const s=new THREE.Shape([new THREE.Vector2(-.5,0),new THREE.Vector2(.5,0),new THREE.Vector2(0,1)]);const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g};
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,28),disc:new THREE.CylinderGeometry(.5,.5,1,72),cone:new THREE.ConeGeometry(.5,1,20),ball:new THREE.IcosahedronGeometry(.5,2),roof:prism(),ring:new THREE.TorusGeometry(.35,.15,14,28)};
const mats={}, mat=c=>mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.82,metalness:0});
const O=new THREE.Object3D();

/* still things are collected, then drawn as one instanced mesh per shape and colour */
const builder=()=>{
  const bins={};
  const put=(k,c,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{O.position.set(x,y,z);O.scale.set(w,h,d);O.rotation.set(rx,ry,rz,'YXZ');O.updateMatrix();(bins[k+'|'+c]??=[]).push(O.matrix.clone())};
  const bake=scene=>{for(const key in bins){const [k,c]=key.split('|'),l=bins[key],m=new THREE.InstancedMesh(G[k],mat(+c),l.length);l.forEach((x,i)=>m.setMatrixAt(i,x));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}};
  return {put,bake};
};
/* moving things are ordinary groups */
const part=(g,k,c,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{const m=new THREE.Mesh(G[k],mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.set(rx,ry,rz,'YXZ');m.castShadow=m.receiveShadow=true;g.add(m);return m};
const figure=(put,x,z,shirt,trousers,y=0,s=1)=>{put('cyl',trousers,x,y+.2*s,z,.2*s,.4*s,.16*s);put('cyl',shirt,x,y+.56*s,z,.28*s,.36*s,.2*s);put('ball',C.skin,x,y+.86*s,z,.24*s,.26*s,.24*s);put('ball',C.ink,x,y+.92*s,z-.02*s,.26*s,.2*s,.26*s)};

const stage=(canvas,{fov,shadow})=>{
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.02;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,1,160);
  scene.add(new THREE.HemisphereLight(0xffffff,0xc4cdf0,1.9));
  const sun=new THREE.DirectionalLight(0xfff1de,2.5);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=5;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
  Object.assign(sun.shadow.camera,{left:-shadow,right:shadow,top:shadow,bottom:-shadow,near:1,far:90});scene.add(sun,sun.target);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(160,160),new THREE.ShadowMaterial({opacity:.17}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const size={w:1,h:1};let onfit=null,quality=1,slow=0,count=0;
  const fit=()=>{const b=canvas.parentElement;size.w=b.clientWidth;size.h=b.clientHeight;if(!size.w||!size.h)return;r.setPixelRatio(Math.min(devicePixelRatio||1,1.75)*quality);r.setSize(size.w,size.h,false);cam.aspect=size.w/size.h;onfit&&onfit();cam.updateProjectionMatrix()};
  const ro=new ResizeObserver(fit);ro.observe(canvas.parentElement);
  let seen=false;const io=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting},{rootMargin:'15%'});io.observe(canvas);
  const run=f=>{let prev=performance.now();const tick=t=>{requestAnimationFrame(tick);const dt=clamp(t-prev,4,120);prev=t;if(seen){f(dt,t/1000);r.render(scene,cam);if(dt<90){slow+=dt;if(++count===45){if(slow/45>21&&quality>.6){quality-=.15;fit()}slow=count=0}}}};requestAnimationFrame(tick)};
  return {scene,cam,sun,ground,size,run,setFit:f=>{onfit=f;fit()}};
};

/* His face is the studio photograph, straightened and wrapped over a sculpted head.
   FACE maps the head (its own units, y up) to pixels of the 1440px photo. */
const FACE={x:612,y:268,level:.265,turn:14.6*Math.PI/180,sx:745,sy:940,left:-.27,right:.27,low:-.09,high:.5};
const faceMap=(()=>{
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  g.fillStyle='#b57f5c';g.fillRect(0,0,N,N);
  const i=new Image();i.onload=()=>{
    const w=FACE.right-FACE.left,h=FACE.high-FACE.low,X=v=>(v-FACE.left)/w*N,Y=v=>(FACE.high-v)/h*N;
    const p=document.createElement('canvas');p.width=p.height=N;const q=p.getContext('2d');
    q.translate(X(0),Y(FACE.level));q.scale(N/w/FACE.sx,N/h/FACE.sy);q.rotate(FACE.turn);q.translate(-FACE.x,-FACE.y);q.filter='saturate(1.1)';q.drawImage(i,0,0,1440,1440);
    q.setTransform(1,0,0,1,0,0);
    /* the studio light leaves one side dark: lift the shadows, more on that side */
    try{const d=q.getImageData(0,0,N,N),a=d.data;for(let n=0;n<a.length;n+=4){const x=(n/4%N)/N,e=.6+.14*smooth(.25,.75,x),f=1.16-.14*smooth(.3,.7,x);for(let j=0;j<3;j++)a[n+j]=Math.min(238,255*Math.pow(a[n+j]/255,e)*f*[1,.93,.87][j])}q.putImageData(d,0,0)}catch{}
    /* keep the face, fade its outline into plain skin */
    q.filter='none';q.globalCompositeOperation='destination-in';
    const m=document.createElement('canvas');m.width=m.height=N;const k=m.getContext('2d');k.filter='blur(13px)';k.fillStyle='#000';k.beginPath();
    k.moveTo(X(-.2),Y(.56));k.lineTo(X(.21),Y(.56));k.lineTo(X(.212),Y(.2));k.quadraticCurveTo(X(.2),Y(.06),X(.1),Y(-.012));k.quadraticCurveTo(X(.02),Y(-.045),X(-.07),Y(-.005));k.quadraticCurveTo(X(-.17),Y(.07),X(-.182),Y(.2));k.closePath();k.fill();k.filter='blur(5px)';k.fillRect(X(-.214),Y(.302),X(-.1)-X(-.214),Y(.226)-Y(.302));
    q.drawImage(m,0,0);g.drawImage(p,0,0);tex.needsUpdate=true};
  i.src='images/studio.jpg';return tex})();
const headShape=(()=>{
  const g=new THREE.SphereGeometry(1,56,44),P=g.attributes.position,U=g.attributes.uv,bump=(x,y,a,b,s,u)=>Math.exp(-((x-a)**2)/(s*s)-((y-b)**2)/(u*u));
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);
    const jaw=y<0?1-.34*(-y)**1.5:1,flat=z>0?1-.1*Math.max(0,1-Math.abs(y)):1;
    let X=x*.238*jaw,Y=.245+y*.285,Z=z*(z>0?.235*flat*(y<0?1-.1*-y:1):.25);
    if(z>0){Z+=.052*bump(X,Y,0,.165,.036,.042)+.026*bump(X,Y,0,.215,.026,.05)+.014*bump(X,Y,0,.085,.07,.03)+.018*bump(X,Y,0,.0,.07,.035)-.012*bump(X,Y,0,.04,.06,.018);
      Z+=.012*smooth(.2,.215,Y)*(1-smooth(.31,.325,Y))*(1-smooth(.19,.215,Math.abs(X)))}
    P.setXYZ(i,X,Y,Z);
    const back=z<-.05;U.setXY(i,back?.002:(X-FACE.left)/(FACE.right-FACE.left),back?.12:(Y-FACE.low)/(FACE.high-FACE.low))}
  g.computeVertexNormals();return g})();

/* ================= miniature Gowtham =================
   About two units tall, feet at y=0, facing +z. Two outfits: the dark suit and the white shirt from the photographs. */
const makeMe=({shadows=true}={})=>{
  const me=new THREE.Group(),body=new THREE.Group();me.add(body);
  const S={suit:0x2c3350,suit2:0x20263f,shirt:0xf6f6f1,hair:0x14181a,skin:0xb57f5c,shade:0x0e1214,lip:0x8f5240};
  const cloth=new THREE.MeshStandardMaterial({color:S.suit,roughness:.8}),add=(g,k,c,...a)=>{const m=part(g,k,c,...a);m.castShadow=shadows;return m};
  const limb=(g,k,...a)=>{const m=add(g,k,S.suit,...a);m.material=cloth;return m};
  const pivot=(g,x,y,z)=>{const p=new THREE.Group();p.position.set(x,y,z);g.add(p);return p};
  /* legs */
  const legs=[-1,1].map(s=>{const hip=pivot(body,s*.13,.8,0);add(hip,'cyl',S.suit2,0,-.19,0,.21,.42,.22);const knee=pivot(hip,0,-.39,0);add(knee,'cyl',S.suit2,0,-.16,0,.18,.36,.19);add(knee,'ball',S.shade,0,-.36,.06,.19,.14,.34);return {hip,knee}});
  /* torso: open white shirt, jacket over it */
  const top=pivot(body,0,.78,0);
  add(top,'cyl',S.shirt,0,.29,0,.44,.58,.3);add(top,'ball',S.shirt,0,.55,0,.48,.22,.3);
  const jacket=pivot(top,0,0,0);
  for(const s of [-1,1]){const p=limb(jacket,'box',s*.17,.27,.02,.2,.64,.36);p.rotation.z=s*.05;const l=add(jacket,'box',S.suit2,s*.105,.42,.2,.07,.34,.03);l.rotation.z=s*-.3}
  limb(jacket,'box',0,.27,-.13,.46,.64,.1);limb(jacket,'ball',-.23,.54,0,.2,.2,.3);limb(jacket,'ball',.23,.54,0,.2,.2,.3);add(jacket,'box',S.shirt,.18,.4,.212,.08,.02,.01);
  for(const y of [.12,.24,.36])add(top,'ball',0xd8d8d0,0,y,.155,.025,.025,.02);
  /* arms */
  const arms=[-1,1].map(s=>{const sh=pivot(top,s*.31,.53,0);limb(sh,'cyl',0,-.15,0,.15,.34,.16);const el=pivot(sh,0,-.3,0);limb(el,'cyl',0,-.12,0,.13,.26,.14);const bare=add(el,'cyl',S.skin,0,-.13,0,.11,.28,.11);bare.visible=false;add(el,'ball',S.skin,0,-.3,0,.14,.16,.14);if(s>0){add(el,'cyl',S.shade,0,-.23,0,.135,.05,.135);add(el,'ball',0xdfe3e3,.06,-.23,.02,.04,.07,.07)}return {sh,el,bare}});
  /* head */
  add(top,'cyl',S.skin,0,.66,0,.16,.16,.16);
  const head=pivot(top,0,.7,0);
  const skull=new THREE.Mesh(headShape,new THREE.MeshStandardMaterial({map:faceMap,roughness:.72}));skull.castShadow=shadows;head.add(skull);for(const s of [-1,1]){add(head,'ball',S.skin,s*.243,.2,-.02,.06,.15,.1);add(head,'ball',0x9c6745,s*.262,.205,-.005,.03,.08,.05)}
  add(head,'ball',S.hair,0,.385,-.06,.53,.43,.49);add(head,'ball',S.hair,0,.2,-.13,.47,.4,.3);
  /* waves laid over the crown in a spiral, drawn as one instanced mesh */
  const waves=[];for(let i=0;i<230;i++){const u=(i+.5)/230,a=i*2.39996,R=Math.sqrt(u)*.245,x=Math.cos(a)*R,z=Math.sin(a)*R*.98-.05,y=.415+.18*Math.sqrt(Math.max(0,1-u*.97))-(z<-.08?.22*u*u:0)-Math.abs(x)*.12;waves.push([x,y,z,a,u>.8&&z<0?.62:1])}
  for(let i=0;i<26;i++){const q=(i/25-.5)*2;waves.push([q*.235,.485-.1*q*q*q*q-.03*Math.abs(q)+(i%2)*.03,.185-.15*q*q,q*1.1+1.57])}
  for(const s of [-1,1])for(let i=0;i<9;i++)waves.push([s*(.232-.006*(i%3)),.41-.045*(i%4),.02-.03*i,1.57,.6]);
  const hair=new THREE.InstancedMesh(G.ball,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88}),waves.length),tone=new THREE.Color();
  waves.forEach(([x,y,z,a,k=1],i)=>{O.position.set(x,y,z);O.rotation.set(Math.sin(i*1.7)*.3,-a+.9+Math.sin(i*2.3)*.35,Math.cos(i*1.3)*.2,'YXZ');O.scale.set((.135+.03*(i%3))*k,.046,.05);O.updateMatrix();hair.setMatrixAt(i,O.matrix);hair.setColorAt(i,tone.setHex([0x1b2022,0x262c2f,0x15191b,0x31383b][i%4]))});
  hair.castShadow=shadows;hair.frustumCulled=false;head.add(hair);
  /* the sunglasses are the ones in the photograph; only their arms are solid */
  for(const s of [-1,1])add(head,'box',S.shade,s*.222,.293,.075,.014,.034,.22,s*-.16);
  /* umbrella, held in the right hand */
  const brolly=pivot(body,.4,1.35,.16);add(brolly,'cyl',C.wood,0,.55,0,.035,1.7,.035);
  const canopy=new THREE.Group();canopy.position.y=1.2;brolly.add(canopy);for(let i=0;i<8;i++){const a=new THREE.Mesh(new THREE.SphereGeometry(.95,6,7,i*Math.PI/4,Math.PI/4,0,Math.PI*.4),new THREE.MeshStandardMaterial({color:i%2?C.ivory:C.rust,roughness:.85,side:THREE.DoubleSide}));a.scale.y=.62;a.position.y=-.2;a.castShadow=shadows;canopy.add(a)}
  add(canopy,'cone',C.wood,0,.44,0,.06,.16,.06);brolly.visible=false;
  let outfit='';
  const wear=o=>{if(o===outfit)return;outfit=o;const suit=o==='suit';jacket.visible=suit;cloth.color.setHex(suit?S.suit:S.shirt);arms.forEach(a=>{a.bare.visible=!suit;a.el.children[0].visible=suit})};wear('suit');
  /* pose: walk 0..1, fly 0..1, wave 0..1, sit 0..1 */
  const mix=(o,k,v,q)=>{o.rotation[k]+=(v-o.rotation[k])*q};let open=0;
  const pose=(dt,now,{phase=0,walk=0,fly=0,wave=0,sit=0,look=0,nod=0})=>{
    const q=calm?1:1-Math.exp(-dt/70),A=legs,B=arms,w=walk*(1-fly)*(1-sit),sn=Math.sin(phase),still=1-w;
    for(const [i,s] of [[0,1],[1,-1]]){const v=sn*s;mix(A[i].hip,'x',-v*.72*w-1.45*sit+fly*(i?-.25:.2),q);mix(A[i].knee,'x',(Math.max(0,Math.sin(phase*1+(i?Math.PI:0)+2.1))*1.05+.08)*w+1.35*sit+fly*(i?.75:.35),q)}
    mix(B[0].sh,'x',sn*.6*w-.25*fly-.35*sit,q);mix(B[0].sh,'z',-.12-.75*fly,q);mix(B[0].el,'x',-.5*w-.12*still,q);
    mix(B[1].sh,'x',lerp(-sn*.6*w-.35*sit,-1.2,fly)*(1-wave),q);mix(B[1].sh,'z',lerp(.12+.1*fly,2.55,wave),q);mix(B[1].el,'x',lerp(-.5*w-.12*still,-1.15,fly)*(1-wave),q);mix(B[1].el,'z',wave*(.35+Math.sin(now*9)*.42),q);
    body.position.y=Math.abs(Math.cos(phase))*.05*w-.36*sit+(calm?0:Math.sin(now*2)*.006);mix(top,'x',.07*w+Math.sin(now*2)*.008,q);mix(top,'y',sn*.1*w,q);mix(head,'y',look,q);mix(head,'x',nod,q);mix(body,'z',calm?0:fly*Math.sin(now*2.2)*.09,q);
    open+=(fly-open)*q;brolly.visible=open>.04;canopy.scale.set(Math.max(.05,open),lerp(1.5,1,open),Math.max(.05,open));
  };
  return {group:me,pose,wear};
};

/* the walker: one small canvas carried over the page */
export {makeMe,THREE};
export const walker=(host,where)=>{
  const canvas=host.querySelector('canvas'),r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1.1;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(20,1,1,40);
  scene.add(new THREE.HemisphereLight(0xffffff,0x8d9a9a,1.9));for(const [x,y,z,i,c] of [[-3,5,6,2.3,0xfff1de],[-5,3,-4,3.2,0xdfeaf0],[5,3,-4,3.2,0xdfeaf0]]){const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
  const me=makeMe({shadows:false});scene.add(me.group);
  const blob=new THREE.Mesh(new THREE.CircleGeometry(.42,28),new THREE.MeshBasicMaterial({color:0x0a0f10,transparent:true,opacity:.26}));blob.rotation.x=-Math.PI/2;blob.position.y=.005;scene.add(blob);
  let W=0,H=0,unit=1,foot=0;
  const fit=()=>{W=canvas.clientWidth;H=canvas.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(W,H,false);const view=4.15;cam.aspect=W/H;const d=view/2/Math.tan(Math.PI/18);cam.position.set(0,1.75+d*.13,d);cam.lookAt(0,1.75,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();const p=new THREE.Vector3(0,0,0).project(cam);foot=(.5-p.y*.5)*H;unit=H/view};
  new ResizeObserver(fit).observe(canvas);fit();
  let x=null,y=0,vx=0,key='',held=false,size=0,phase=0,turn=0,wave=0,mx=0,my=0,prev=performance.now(),flying=0;
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY},{passive:true});
  const api={landed:false,wave:()=>{wave=1.9}};
  const tick=t=>{
    requestAnimationFrame(tick);const real=clamp(t-prev,4,1000),dt=Math.min(real,120),s=dt/1000,now=t/1000;prev=t;
    const g=where();if(!g)return;
    if(x===null){x=g.x;y=-40;key=g.key}
    if(g.key!==key){key=g.key;held=false}
    const want=g.hide?0:1;size+=(want-size)*(calm?1:1-Math.exp(-dt/150));
    if(size<.02&&g.hide){x=g.x;y=g.y;held=true;host.style.visibility='hidden';return}host.style.visibility='visible';
    if(calm){x=g.x;y=g.y;held=true;vx=0}
    else for(let left=real;left>0;left-=33){const u=Math.min(33,left)/1000,gap=g.x-x,max=held?430:300,goal=Math.abs(gap)<3?0:clamp(gap*3.4,-max,max);vx+=(goal-vx)*(1-Math.exp(-u/.13));x+=vx*u;
      if(held)y=g.y;else{const d=g.y-y;y+=clamp(d*3.2,-900,560)*u+Math.sign(d)*Math.min(Math.abs(d),40*u);if(Math.abs(g.y-y)<3){held=true;y=g.y}}}
    const up=!held&&Math.abs(g.y-y)>26;flying+=((up?1:0)-flying)*(1-Math.exp(-dt/110));
    const speed=Math.abs(vx),walk=clamp(speed/70);phase+=speed*s/unit*3.3;wave=Math.max(0,wave-s);
    const front=walk<.25||flying>.5,yaw=front?clamp((mx-x)/innerWidth*.8,-.4,.4):Math.sign(vx)*1.25;turn+=(yaw-turn)*(1-Math.exp(-dt/130));me.group.rotation.y=turn;
    me.wear(g.outfit);me.pose(dt,now,{phase,walk,fly:flying,wave:wave>0&&flying<.3?1:0,look:front?clamp((mx-x)/innerWidth*1.5,-.7,.7):0,nod:front?clamp((my-y+unit*1.7)/innerHeight*.7,-.35,.3):0});
    blob.material.opacity=.26*(1-flying)*size;blob.scale.setScalar(Math.max(.01,size));me.group.scale.setScalar(Math.max(.01,size));
    host.style.transform=`translate3d(${(x-W/2).toFixed(1)}px,${(y-foot).toFixed(1)}px,0)`;host.classList.toggle('left',g.left||x>innerWidth-275);
    api.landed=held&&Math.abs(vx)<60;r.render(scene,cam);
  };
  requestAnimationFrame(tick);return api;
};

/* ================= railway ================= */
export const railway=canvas=>{
  const {scene,cam,sun,ground,size,run,setFit}=stage(canvas,{fov:24,shadow:24});
  scene.fog=new THREE.Fog(0xdce8ff,34,62);ground.position.y=-3.6;
  const {put,bake}=builder();
  const folk=[], parties=[0,1,2].map(()=>confetti(scene)), party=parties[0];
  const railZ=x=>2.2*Math.sin(x/11), turn=x=>-Math.atan(2.2/11*Math.cos(x/11));
  const stops=[8,30,52,88,95], on=x=>[8,30,52,92].some((s,i)=>Math.abs(x-s)<(i===3?12:8.6));

  /* line: sleepers, rails, piers and the iron bridge */
  for(let x=-14;x<112;x+=.5){const z=railZ(x),a=turn(x);put('box',C.wood,x,.05,z,.2,.1,1.5,a);
    for(const s of [-.45,.45])put('box',C.steel,x+Math.sin(a)*s,.15,z+Math.cos(a)*s,.54,.1,.08,a);
    if(!on(x)&&!(x>62&&x<78))put('box',C.cream,x,-.1,z,.54,.18,1.8,a)}
  for(let x=-12;x<112;x+=3)if(!on(x)&&!(x>63&&x<77)){put('box',C.fog,x,-1.9,railZ(x),.5,3.4,1.2,turn(x))}
  const beam=(x1,y1,z1,x2,y2,z2,t=.16,c=C.iron)=>{const d=new THREE.Vector3(x2-x1,y2-y1,z2-z1),l=d.length();O.position.set((x1+x2)/2,(y1+y2)/2,(z1+z2)/2);O.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),d.normalize());O.scale.set(l,t,t);O.updateMatrix();const m=O.matrix.clone();beams.push([c,m])}, beams=[];
  const Y=4.1,half=1.25;
  for(let x=62;x<78;x+=2){const z=railZ(x),z2=railZ(x+2);for(const s of [-half,half]){
      beam(x,-.15,z+s,x+2,-.15,z2+s,.24);if(x<76)beam(x+(x===62?2:0),Y,(x===62?z2:z)+s,x+2,Y,z2+s,.2);
      if(x>62)beam(x,-.1,z+s,x,Y,z+s,.15);
      const up=((x-62)/2)%2===0;beam(x,up?-.1:Y,z+s,x+2,up?Y:-.1,z2+s,.17,up?C.iron:C.rust)}
    if(x>62)beam(x,Y,z-half,x,Y,z+half,.12);beam(x,-.2,z-half,x,-.2,z+half,.14)}
  for(const x of [62,78]){put('box',C.fog,x,-1.9,railZ(x),1.1,3.4,3.4);put('box',C.cream,x,-.12,railZ(x),1.3,.2,3.7)}
  put('box',C.fog,70,-2,railZ(70),.9,3,2.6);
  put('disc',C.sky,70,-3.5,0,17,.12,20);put('disc',C.sand,70,-3.56,0,19,.08,22);
  for(const [x,z] of [[66,4],[73,5.4],[75,-5],[65,-5]])put('ball',C.fog,x,-3.35,z,.9,.5,.7);

  const tree=(x,z,s=1,c=C.leaf,y=0)=>{put('cyl',C.wood,x,y+.35*s,z,.16*s,.7*s,.16*s);put('ball',c,x,y+1.15*s,z,1.15*s,1.25*s,1.15*s);put('ball',C.leaf2,x+.28*s,y+.95*s,z+.22*s,.7*s,.7*s,.7*s)};
  const palm=(x,z,s=1)=>{put('cyl',C.wood,x,1.1*s,z,.15*s,2.2*s,.15*s,0,0,.06);for(let i=0;i<7;i++){const a=i/7*6.283;put('ball',C.leaf,x-.06+Math.cos(a)*.55*s,2.25*s,z+Math.sin(a)*.55*s,1.25*s,.1*s,.3*s,-a,0,-.35)}};
  const isle=(x,w,d,z=-3)=>{put('disc',C.wood,x,-.55,z,w,.9,d);put('disc',C.grass,x,-.06,z,w-.3,.14,d-.3);put('disc',C.fog,x,-2.1,z,w*.42,3,d*.42)};
  const panes=(x,y,z,w,h,nx,ny,c=C.glass)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)put('box',c,x+(i-(nx-1)/2)*w/nx,y+(j-(ny-1)/2)*h/ny,z,w/nx*.5,h/ny*.55,.08)};
  const halt=(x,w=6)=>{const z=railZ(x)-1.75;put('box',C.cream,x,.18,z,w,.36,1.1);for(const s of [-1,1])put('cyl',C.iron,x+s*w*.3,1,z-.2,.1,1.4,.1);put('box',C.slate,x,1.72,z-.1,w*.8,.1,1.3);put('box',C.ivory,x,1.35,z+.3,w*.35,.34,.06)};

  /* 2020: Kongu, a campus block with a clock tower and an oversized stack of books */
  isle(8,17.5,14);halt(8);
  put('box',C.ivory,7.4,1.55,-6.3,9,3.1,2.4);put('box',C.rust,7.4,3.2,-6.3,9.4,.22,2.8);panes(7.4,1.6,-5.08,8.6,2.6,9,3);
  put('box',C.cream,7.4,2.2,-5.7,2.4,4.4,2.2);put('roof',C.rust,7.4,4.4,-5.7,2.8,1.1,2.6);put('cyl',C.ivory,7.4,3.5,-4.56,1,.1,1,0,Math.PI/2);put('box',C.ink,7.4,3.62,-4.48,.06,.36,.04);put('box',C.ink,7.52,3.5,-4.48,.28,.06,.04);
  for(const s of [-.9,-.3,.3,.9])put('cyl',C.ivory,7.4+s,1,-4.3,.18,2,.18);put('box',C.cream,7.4,2.05,-4.4,2.5,.16,.9);put('box',C.fog,7.4,.1,-4,2.8,.2,1.4);
  const toy=(x,z,y=0)=>{const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);return g};
  const pile=toy(13.2,-4.1),books=[];[[C.iron,3.1,.55,2.3,.1],[C.steel,2.8,.5,2.1,-.14],[C.ivory,2.9,.6,2,.22],[C.slate,2.4,.45,1.9,-.05]].reduce((y,[c,w,h,d,a])=>{const g=new THREE.Group();part(g,'box',c,0,h/2,0,w,h,d);part(g,'box',C.ivory,.05,h/2,.05,w*.98,h*.7,d*.99);g.position.y=y;g.rotation.y=a;pile.add(g);books.push({g,y,a});return y+h},0);
  tree(1.6,-3.6);tree(2.6,-6.4,1.2,C.leaf2);tree(14.6,-6.6,1.1);palm(4,-2.7);palm(10.9,-2.8,.9);

  /* 2024: TVS, a saw-tooth warehouse with trucks and an oversized parcel */
  isle(30,18,14.5);halt(30);
  put('box',C.fog,29,1.3,-6.4,10,2.6,4);for(let i=0;i<4;i++){const x=25.3+i*2.5;put('box',C.ivory,x,3,-6.4,2.4,.8,4);put('box',C.steel,x+1.1,3.45,-6.4,.1,.8,3.8,0,0,-.12);put('roof',C.slate,x,3.4,-6.4,2.46,.75,4.05)}
  for(const x of [25.6,28.2,30.8]){put('box',C.iron,x,.95,-4.36,1.8,1.9,.1);for(let j=0;j<5;j++)put('box',C.rust,x,.3+j*.36,-4.3,1.7,.05,.05)}put('box',C.cream,33,.75,-4.36,.8,1.5,.1);
  const lorry=(x,z,a,c)=>{const s=Math.sin(a),k=Math.cos(a),at=(u,v)=>[x+u*k+v*s,z-u*s+v*k];let [X,Z]=at(-.4,0);put('box',C.ivory,X,.95,Z,2.2,1.3,1.15,a);[X,Z]=at(1.15,0);put('box',c,X,.72,Z,.8,.95,1.1,a);[X,Z]=at(1.45,0);put('box',C.glass,X,.95,Z,.24,.36,.92,a);for(const u of [-1,.1,1.15])for(const v of [-.52,.52]){const [p,q]=at(u,v);put('cyl',C.ink,p,.2,q,.4,.16,.4,a,Math.PI/2)}};
  lorry(26.2,-2.9,.25,C.iron);lorry(24,-1.2,.1,C.steel);
  const parcel=toy(35.7,-3.9);parcel.rotation.y=.35;part(parcel,'box',C.wood,0,1.15,0,2.7,2.3,2.5);part(parcel,'box',C.cream,0,1.15,0,.5,2.32,2.54);part(parcel,'box',C.ink,0,2.31,0,2.4,.02,2.2);
  const lid=new THREE.Group();lid.position.set(0,2.32,-1.27);part(lid,'box',C.wood,0,.11,1.27,2.8,.22,2.6);part(lid,'box',C.cream,0,.12,1.27,.5,.24,2.64);parcel.add(lid);
  const gifts=Array.from({length:8},(_,i)=>{const g=new THREE.Group(),s=.5+.12*(i%3);part(g,'box',[C.iron,C.rust,C.slate,C.leaf2][i%4],0,0,0,s,s,s);part(g,'box',C.ivory,0,0,0,s*.24,s*1.03,s*1.03);g.visible=false;scene.add(g);return g});
  for(const [x,z,h] of [[31.7,-2.7,0],[32.5,-2.6,0],[32.1,-2.65,.62]])put('box',C.wood,x,.32+h,z,.62,.6,.62,.1);tree(37.4,-6,1.1);tree(22.4,-5.2,1.1,C.leaf2);

  /* 2024: MCA, a glass college with an oversized mortarboard */
  isle(52,17.5,14);halt(52);
  put('box',C.ivory,50,1.9,-6.6,7.4,3.8,2.4);panes(50,1.95,-5.36,7,3.4,8,4,C.steel);put('box',C.slate,50,3.9,-6.6,7.7,.18,2.7);
  put('box',C.brick,46.6,1.3,-4.6,2.2,2.6,3.2);panes(46.6,1.4,-2.96,1.9,2,2,2);put('box',C.cream,46.6,2.68,-4.6,2.4,.16,3.4);put('box',C.glass,50.2,.8,-5.3,1.3,1.6,.12);put('box',C.fog,50.2,.1,-4.6,2,.2,1.2);
  const hat=toy(56.6,-4.4);part(hat,'cyl',C.slate,0,.75,0,2.1,1.5,2.1);part(hat,'box',C.ink,0,1.62,0,3.5,.2,3.5,.5);part(hat,'ball',C.rust,0,1.8,0,.3,.2,.3);part(hat,'cyl',C.rust,.9,1.76,.9,.07,2.3,.07,.75,Math.PI/2);part(hat,'cyl',C.rust,1.7,1.1,1.7,.16,1.3,.16);
  tree(44.5,-6.6,1.2);tree(53,-3,.8,C.leaf2);tree(59,-6.4,1);palm(48.8,-2.8,.9);

  /* 2026: the school, with a colonnade, flag and an oversized pencil */
  isle(92,25,15.5);halt(88);halt(96,4);
  put('box',C.cream,91,1.7,-7,12,3.4,2);panes(91,1.8,-5.98,11.6,3,12,2);for(let i=0;i<13;i++)put('cyl',C.ivory,85+i,1.7,-5.1,.17,3.4,.17);put('box',C.ivory,91,1.72,-5.4,12.3,.14,1.2);put('box',C.iron,91,3.5,-6.5,12.8,.2,3.4);put('box',C.cream,91,4,-6.5,3.4,1,2);put('roof',C.iron,91,4.5,-6.5,3.8,.9,2.4);
  put('box',C.cream,84.4,1.5,-4.8,2,3,3.6);panes(84.4,1.6,-2.96,1.6,2.4,2,2);put('box',C.iron,84.4,3.1,-4.8,2.4,.2,4);
  const pencil=toy(98.82,-4.4,.1);part(pencil,'cyl',C.iron,1.58,2.9,0,.62,4.6,.62,0,0,-.5);part(pencil,'cyl',C.cream,2.78,5.1,0,.64,.42,.64,0,0,-.5);part(pencil,'cone',C.wood,.24,.44,0,.62,1,.62,0,0,Math.PI-.5);part(pencil,'cone',C.ink,.09,.17,0,.24,.39,.24,0,0,Math.PI-.5);
  /* it writes one word on the grass */
  const stroke=[[0,0,0,1],[0,.5,.8,.5],[.8,0,.8,1],[1.4,.4,1.4,1],[1.4,.04,1.42,.04]].flatMap(([a,b,c,d])=>{const n=Math.max(1,Math.round(Math.hypot(c-a,(d-b)*1.5)*9));return Array.from({length:n+1},(_,i)=>[99+(a+(c-a)*i/n)*1.75,-3.7+(b+(d-b)*i/n)*2.7])});
  const ink=stroke.map(([x,z])=>{const m=new THREE.Mesh(G.ball,mat(C.ink));m.position.set(x,.05,z);m.scale.set(.34,.07,.34);m.visible=false;scene.add(m);return m});
  const clip=toy(92.7,-3.2);part(clip,'box',C.wood,0,1.5,0,2.1,2.8,.16,0,-.16);part(clip,'box',C.ivory,0,1.42,.1,1.8,2.4,.04,0,-.16);part(clip,'box',C.steel,0,2.86,-.1,.9,.3,.3,0,-.16);part(clip,'box',C.wood,0,1.1,-.75,.14,2.3,.14,0,.42);
  const ticks=[0,1,2].map(i=>{const y=2.1-i*.68,z=.15-(y-1.5)*.16;part(clip,'box',C.fog,.3,y,z,.95,.14,.03,0,-.16);part(clip,'box',C.fog,-.58,y,z,.42,.42,.03,0,-.16);const t=new THREE.Group();t.position.set(-.58,y,z+.06);part(t,'box',C.leaf,-.12,-.04,0,.12,.3,.06,0,0,.75);part(t,'box',C.leaf,.1,.06,0,.12,.56,.06,0,0,-.6);t.scale.setScalar(.001);clip.add(t);return t});
  put('cyl',C.steel,94.6,2,-2.9,.07,4,.07);tree(81.6,-4.4,1.1);tree(98,-7.4,1.3,C.leaf2);tree(102.6,-6,1);palm(88,-3.4,.95);palm(97.2,-3,.9);
  for(const [x,z,s,t] of [[5.6,-2.9,C.rust,C.slate],[9.6,-2.6,C.sky,C.ink],[6.4,-2.5,C.ivory,C.steel],[33.6,-2.4,C.rust,C.ink],[28.9,-2.1,C.steel,C.slate],[50.6,-3,C.rust,C.slate],[52.4,-2.2,C.sky,C.ink],[90,-3.6,C.sky,C.slate],[90.6,-3.3,C.ivory,C.slate],[91.3,-3.7,C.rust,C.slate],[86.4,-2.6,C.steel,C.ink]]){const g=toy(x,z);figure((k,c,...a)=>part(g,k,c,...a),0,0,s,t);folk.push({g,t:-1})}
  bake(scene);
  const bm={};beams.forEach(([c,m])=>(bm[c]??=[]).push(m));for(const c in bm){const m=new THREE.InstancedMesh(G.box,mat(+c),bm[c].length);bm[c].forEach((x,i)=>m.setMatrixAt(i,x));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m)}

  const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.8,14,1),new THREE.MeshStandardMaterial({color:C.rust,side:THREE.DoubleSide,roughness:.9}));flag.position.set(95.28,3.5,-2.9);flag.castShadow=true;scene.add(flag);
  const boat=new THREE.Group();part(boat,'box',C.rust,0,.1,0,1.5,.26,.6);part(boat,'box',C.ivory,-.2,.38,0,.6,.34,.4);scene.add(boat);
  const fish=new THREE.Group();part(fish,'ball',C.iron,0,0,0,1.1,.55,.4);part(fish,'cone',C.rust,-.66,0,0,.5,.45,.16,0,0,-Math.PI/2);part(fish,'ball',C.ink,.34,.08,.17,.1,.1,.06);fish.visible=false;scene.add(fish);let leap=-1;

  /* train: the wagons fill as the stops go by */
  const cars=[];const wheels=(g,l)=>{for(const x of l)for(const z of [-.46,.46])part(g,'cyl',C.ink,x,.22,z,.44,.1,.44,0,Math.PI/2)};
  const engine=new THREE.Group();part(engine,'box',C.slate,0,.48,0,2.5,.24,1);part(engine,'cyl',C.iron,.42,1.02,0,.86,1.6,.86,0,0,Math.PI/2);part(engine,'cyl',C.slate,1.24,1.02,0,.9,.12,.9,0,0,Math.PI/2);part(engine,'cyl',C.cream,1.32,1.02,0,.34,.06,.34,0,0,Math.PI/2);
  part(engine,'cyl',C.slate,.86,1.62,0,.26,.62,.26);part(engine,'cyl',C.slate,.86,1.95,0,.4,.1,.4);part(engine,'ball',C.cream,.25,1.46,0,.4,.36,.4);part(engine,'box',C.iron,-.78,1.2,0,.9,1.25,1);part(engine,'box',C.glass,-.78,1.48,0,.5,.42,1.03);part(engine,'box',C.slate,-.8,1.88,0,1.15,.12,1.2);part(engine,'box',C.cream,1.45,.32,0,.16,.2,1);wheels(engine,[-.85,-.1,.6]);cars.push(engine);
  const loads=[];
  for(const c of [C.steel,C.cream,C.rust]){const g=new THREE.Group();part(g,'box',C.slate,0,.42,0,1.9,.16,.95);for(const z of [-.44,.44])part(g,'box',c,0,.72,z,1.9,.5,.08);for(const x of [-.91,.91])part(g,'box',c,x,.72,0,.08,.5,.95);wheels(g,[-.58,.58]);const l=new THREE.Group();l.position.y=.5;g.add(l);loads.push(l);cars.push(g)}
  [[C.iron,0],[C.ivory,.2],[C.slate,-.15]].forEach(([c,a],i)=>part(loads[0],'box',c,0,.16+i*.28,0,1.3,.26,.72,a));
  part(loads[1],'box',C.wood,-.42,.34,0,.68,.68,.68,.1);part(loads[1],'box',C.wood,.4,.3,.02,.6,.6,.6,-.15);part(loads[1],'box',C.wood,0,.88,0,.5,.5,.5,.3);
  part(loads[2],'cyl',C.slate,0,.34,0,.72,.5,.72);part(loads[2],'box',C.ink,0,.64,0,1.15,.08,1.15,.5);part(loads[2],'ball',C.rust,0,.72,0,.14,.1,.14);
  /* Gowtham sits on the cab roof: white shirt on the way, dark suit from the school onward */
  const rider=makeMe();rider.group.scale.setScalar(.86);rider.group.position.set(-.8,1.6,.34);engine.add(rider.group);let seat=0;
  cars.forEach(c=>scene.add(c));
  const puffs=Array.from({length:9},(_,i)=>{const m=new THREE.Mesh(G.ball,new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,roughness:1}));scene.add(m);return {m,age:i/9,x:0,z:0}});

  /* toys: each one plays for a few seconds when it is touched */
  const spans=[1.7,2.3,1.9,1.8,4.2],play=[-1,-1,-1,-1,-1],done=[0,0,0,0,0],toys=[pile,parcel,hat,clip,pencil];
  const marks=[[13.2,3.5,-4.1],[35.7,3.9,-3.9],[56.6,3.2,-4.4],[92.7,4.1,-3.2],[101.9,6.7,-4.4]],arrow=new THREE.Group();part(arrow,'cone',C.iron,0,0,0,.6,.75,.6,0,Math.PI);scene.add(arrow);
  let toot=0,bow=0;const hopAll=()=>folk.forEach(f=>{f.t=-Math.random()*.35-.001;f.on=true});
  const api={rider:false,set:t=>{T=t},at:0,
    play:i=>{if(play[i]>=0)return;play[i]=0;done[i]=1},
    toot:()=>{toot=1;bow=2.4;hopAll()},
    finale:()=>{bow=6;toot=1;hopAll();[0,1,2,0,1,2].forEach((n,i)=>setTimeout(()=>parties[n].burst(x+[-1.5,2,5][n],2.6+n*.5,railZ(x)+[1.5,-1,1][n]),i*330+(i>2?1100:0)))}};
  const ray=new THREE.Raycaster(),vv=new THREE.Vector2(),find=e=>{const b=canvas.getBoundingClientRect();vv.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(vv,cam);
    const all=[...toys,...cars,boat,...folk.map(f=>f.g)],h=ray.intersectObjects(all,true)[0];if(!h)return null;let o=h.object;while(o.parent!==scene)o=o.parent;const i=toys.indexOf(o);return i>=0?{i}:cars.includes(o)?{train:1}:o===boat?{boat:1}:{f:folk.find(f=>f.g===o)}};
  canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')canvas.style.cursor=find(e)?'pointer':''});
  canvas.addEventListener('click',e=>{const h=find(e);if(!h)return;if(h.i!==undefined)api.onplay&&api.onplay(h.i);else if(h.train)api.ontoot&&api.ontoot();else if(h.boat)leap=0;else if(h.f){h.f.t=0;h.f.on=true}});
  const jump=(q,h)=>4*h*q*(1-q);
  let T=0,x=stops[0],px=0,py=0,mx=0,my=0,vel=0;
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  const place=t=>{const u=clamp(t)*5,i=Math.min(4,Math.floor(u)),f=u-i;return i>3?stops[4]:lerp(stops[i],stops[i+1],smooth(.42,1,f))};
  setFit(()=>{const phone=size.w<=760;cam.setViewOffset(size.w,size.h,phone?0:-size.w*.18,phone?-size.h*.2:-size.h*.02,size.w,size.h)});
  x=-6;
  run((dt,now)=>{
    const phone=size.w<=760,goal=place(T),k=calm?1:1-Math.exp(-dt/260),old=x;x+=(goal-x)*k;vel=lerp(vel,Math.abs(x-old)/dt*1000,.15);
    const kp=1-Math.exp(-dt/300);px+=(mx-px)*kp;py+=(my-py)*kp;
    let at=x+1.4;cars.forEach((c,i)=>{const X=at-(i?2.75+(i-1)*2.25:0);c.position.set(X,.17+(calm?0:Math.sin(now*17+i*2)*.012*Math.min(1,vel)),railZ(X));c.rotation.y=turn(X)});
    loads.forEach((l,i)=>{const s=smooth(stops[i]+1.5,stops[i]+5,x);l.scale.setScalar(Math.max(.001,s));l.position.y=.5+(1-s)*2.4});
    puffs.forEach(p=>{p.age+=dt/1000*(.22+Math.min(.4,vel*.06)+toot*1.6);if(p.age>1){p.age%=1;p.x=cars[0].position.x+.86;p.z=cars[0].position.z}
      const a=p.age;p.m.position.set(p.x-a*1.1,2.2+a*2.3,p.z-a*.5);p.m.scale.setScalar((.22+a*.85)*(1+toot*.9));p.m.material.opacity=p.x?.75*(1-a):0});
    const near=smooth(58,67,x)*(1-smooth(75,84,x)),s=dt/1000;api.at=x;
    play.forEach((p,i)=>{if(p<0)return;p=play[i]+=s;const q=clamp(p/spans[i]),end=q>=1;
      if(i===0)books.forEach((b,j)=>{const u=clamp((q*1.35-j*.1));b.g.position.y=b.y+jump(u,1.1+j*.95);b.g.rotation.y=b.a+smooth(0,1,u)*Math.PI*2*(j%2?-1:1);b.g.rotation.z=Math.sin(u*Math.PI*2)*.3});
      if(i===1){lid.rotation.x=-2.1*smooth(0,.12,q)*(1-smooth(.8,.97,q));parcel.scale.y=1+Math.sin(q*26)*.09*(1-smooth(0,.4,q));
        gifts.forEach((g,j)=>{const u=clamp((q-.08-j*.035)/.6);g.visible=u>0&&u<1;const a=j/8*6.283+.4;g.position.set(35.7+Math.cos(a)*u*2.6,2+jump(u,3.6+j%3)-u*1.6,-3.9+Math.sin(a)*u*2.2);g.rotation.set(u*7,u*9+j,0);g.scale.setScalar(Math.min(1,(1-u)*5))})}
      if(i===2){const u=smooth(0,1,q)*.5+q*.5;hat.position.y=jump(u,4.6);hat.rotation.y=u*Math.PI*6;hat.rotation.z=Math.sin(u*Math.PI*4)*.28;if(p-s<.75&&p>=.75)party.burst(56.6,4.2,-3.6)}
      if(i===3){clip.rotation.z=Math.sin(q*22)*.07*(1-q);ticks.forEach((t,j)=>{const u=clamp((q-.12-j*.2)/.22);t.scale.setScalar(Math.max(.001,u<1?u*(1+1.6*(1-u)):1))})}
      if(i===4){const n=stroke.length,w=clamp((q-.1)/.74),k2=Math.min(n-1,Math.floor(w*n)),out=smooth(0,.1,q)*(1-smooth(.86,1,q));ink.forEach((m,j)=>m.visible=w>0&&j<=k2);pencil.position.set(lerp(98.82,stroke[k2][0],out),.1+(q<.1||q>.86?Math.sin(out*Math.PI)*1.1:0),lerp(-4.4,stroke[k2][1],out));pencil.rotation.z=Math.sin(now*22)*.05*out}
      if(end){play[i]=-1;gifts.forEach(g=>g.visible=false);if(i===0)books.forEach(b=>{b.g.position.y=b.y;b.g.rotation.set(0,b.a,0)});if(i===1)parcel.scale.y=1;if(i===2){hat.position.y=0;hat.rotation.set(0,0,0)}}});
    const here=stops.reduce((b,v,i)=>Math.abs(x-v)<Math.abs(x-stops[b])?i:b,0);arrow.visible=!done[here]&&Math.abs(x-stops[here])<6;arrow.position.set(marks[here][0],marks[here][1]+Math.abs(Math.sin(now*3.2))*.4,marks[here][2]);arrow.rotation.y=now*1.5;
    folk.forEach(f=>{if(!f.on)return;f.t+=s*1.9;const u=f.t%1;if(f.t>3){f.on=false;f.g.position.y=0;return}f.g.position.y=f.t>0?jump(u,.62):0;f.g.rotation.y=f.t>0?f.t*2.1:0});
    toot=Math.max(0,toot-s*.8);bow=Math.max(0,bow-s);engine.scale.set(1-.05*Math.sin(toot*20)*toot,1+.1*Math.sin(toot*20)*toot,1);parties.forEach(c=>c.tick(dt));
    if(leap<0&&near>.6&&Math.sin(now*.9)>.995)leap=0;if(leap>=0){leap+=s*.75;fish.visible=leap<1;const u=clamp(leap);fish.position.set(66.5+u*5,-3.6+jump(u,3.4),5.2);fish.rotation.z=1.1-2.2*u;if(leap>=1)leap=-1}
    seat+=((api.rider?1:0)-seat)*(calm?1:1-Math.exp(-dt/200));rider.group.visible=seat>.02;rider.group.scale.setScalar(.86*Math.max(.01,seat));rider.wear(x>84?'suit':'shirt');rider.pose(dt,now,{sit:1,wave:(now%9)<2.2||near>.5||bow>0?1:0,look:px*.8});
    boat.position.set(70+Math.sin(now*.12)*4,-3.42+Math.sin(now*1.3)*.03,5.6);boat.rotation.y=Math.cos(now*.12)>0?0:Math.PI;
    const f=flag.geometry.attributes.position;for(let i=0;i<f.count;i++){const q=f.getX(i)+.65;f.setZ(i,calm?0:Math.sin(q*5-now*5)*.11*q)}f.needsUpdate=true;
    /* come down close to the water while crossing the bridge */
    const az=.3-.5*smooth(8,88,x)+.16*Math.sin(x/9)+px*.35-near*.3, el=.5-near*.24+py*.14, d=(phone?73:37)-near*(phone?28:13);
    const cx=lerp(x+(phone?.6:0),x+1,near),tz=lerp(-2.6,0,near)+railZ(x)*.5,ty=lerp(1.1,.7,near);
    cam.position.set(cx+Math.sin(az)*Math.cos(el)*d,ty+Math.sin(el)*d,tz+Math.cos(az)*Math.cos(el)*d);cam.lookAt(cx,ty,tz);
    scene.fog.near=d+9;scene.fog.far=d+32;
    sun.position.set(cx-13,21,15);sun.target.position.set(cx,0,-1);ground.position.x=cx;
  });
  return api;
};

/* ================= confetti, shared by the two project models ================= */
const confetti=scene=>{
  const n=90,m=new THREE.InstancedMesh(G.box,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),n),c=new THREE.Color(),bits=Array.from({length:n},()=>({life:0}));
  for(let i=0;i<n;i++)m.setColorAt(i,c.setHex([C.slate,C.rust,C.iron,C.ivory,C.leaf2][i%5]));m.frustumCulled=false;m.visible=false;scene.add(m);
  return {burst:(x,y,z,low=0)=>{if(calm)return;m.visible=true;bits.forEach(b=>{const a=Math.random()*6.283,s=1+Math.random()*2.6;Object.assign(b,{life:1.5+Math.random()*.9,x,y,z,f:low,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:5+Math.random()*4.5,r:Math.random()*6})})},
    tick:dt=>{if(!m.visible)return;const s=dt/1000;let any=false;bits.forEach((b,i)=>{b.life-=s;if(b.life>0){any=true;b.vy-=9.5*s;if(b.vy<-2.2)b.vy=-2.2;b.x+=b.vx*s;b.y=Math.max(b.f+.06,b.y+b.vy*s);b.z+=b.vz*s;b.r+=s*7}
      O.position.set(b.x||0,b.y||0,b.z||0);O.rotation.set(b.r||0,(b.r||0)*.7,0);O.scale.set(.2,.03,.13).multiplyScalar(clamp(b.life*2,.001,1));O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true;m.visible=any}};
};

/* ================= classroom: the admissions workflow in miniature ================= */
const kid=({shirt,skin,bow})=>{
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);const piv=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o};
  const legs=[-1,1].map(s=>{const h=piv(body,s*.11,.5,0);part(h,'cyl',C.ink,0,-.2,0,.17,.42,.18);part(h,'ball',0x1a1f33,0,-.43,.06,.18,.13,.28);return h});
  part(body,'cyl',shirt,0,.72,0,.42,.5,.3);part(body,'ball',shirt,0,.95,0,.42,.2,.3);
  const arms=[-1,1].map(s=>{const a=piv(body,s*.25,.92,0);part(a,'cyl',shirt,0,-.12,0,.13,.26,.14);part(a,'cyl',skin,0,-.32,0,.1,.2,.1);part(a,'ball',skin,0,-.44,0,.13,.13,.13);return a});
  const head=piv(body,0,1.04,0);part(head,'ball',skin,0,.24,0,.52,.52,.5);part(head,'ball',C.hair,0,.33,-.05,.57,.44,.52);
  for(const s of [-1,1]){part(head,'ball',0x1a1410,s*.1,.22,.235,.055,.07,.03);if(bow){part(head,'ball',C.hair,s*.3,.2,-.1,.17,.3,.17);part(head,'ball',C.iron,s*.28,.32,-.08,.12,.1,.12)}}
  if(!bow)part(head,'ball',C.hair,.04,.5,.12,.3,.16,.24);part(head,'ball',0xb5533f,0,.1,.235,.1,.035,.03);
  const bag=piv(body,0,.72,-.22);part(bag,'box',bow?C.rust:C.slate,0,.02,0,.36,.42,.2);
  const mix=(o,k,v,q)=>{o.rotation[k]+=(v-o.rotation[k])*q};
  return {group:g,bag,pose:(dt,t,{walk=0,sit=0,wave=0,ph=0})=>{const q=calm?1:1-Math.exp(-dt/80),s=Math.sin(ph);
    mix(legs[0],'x',-s*.75*walk-1.5*sit,q);mix(legs[1],'x',s*.75*walk-1.5*sit,q);mix(arms[0],'x',s*.7*walk-.75*sit,q);mix(arms[1],'x',(-s*.7*walk-.75*sit)*(1-wave),q);mix(arms[1],'z',wave?2.6+Math.sin(t*10)*.35:.08,q);mix(arms[0],'z',-.08,q);
    body.position.y=Math.abs(Math.cos(ph))*.06*walk-.02*sit+(calm?0:Math.sin(t*2+g.id)*.008);head.rotation.y=calm?0:Math.sin(t*.7+g.id)*.18*(1-walk);bag.visible=sit<.5}};
};
export const classroom=(canvas,tags)=>{
  const {scene,cam,sun,ground,size,run,setFit}=stage(canvas,{fov:22,shadow:13});ground.position.y=-.62;sun.position.set(-7,16,10);
  const {put,bake}=builder(),party=confetti(scene);
  const desk=i=>({x:-5.1+(i%4)*2.65,z:-2.5+Math.floor(i/4)*2.75});
  /* room */
  put('box',C.slate,.4,-.36,0,17,.5,12);put('box',C.cream,-.9,-.06,0,14,.12,11.6);put('box',C.grass,6.95,-.06,0,3.1,.12,11.6);put('box',C.fog,5.55,-.04,0,.9,.12,11.6);
  put('box',C.ivory,-1.1,1.35,-5.65,14,2.8,.22);put('box',C.ivory,-7.95,1.35,0,.22,2.8,11.5);put('box',C.iron,-1.1,2.8,-5.65,14.1,.14,.34);put('box',C.iron,-7.95,2.8,0,.34,.14,11.6);
  for(const z of [-3,0,3]){put('box',C.sky,-7.82,1.5,z,.06,1.3,1.8);put('box',C.ivory,-7.78,1.5,z,.06,1.4,.1);put('box',C.ivory,-7.78,1.5,z,.06,.1,1.9)}
  put('box',C.wood,-1.6,1.55,-5.52,6.6,1.75,.1);put('box',C.leaf,-6.6,.35,-4.9,.1,.1,.1);
  for(const [x,c] of [[3.6,C.rust],[4.4,C.iron],[5.1,C.slate]])put('box',c,x,1.6,-5.5,.6,.8,.06,0,0,x===4.4?.06:-.05);
  for(const [x,h,c] of [[-7.2,1,C.iron],[-7.2,1,C.iron]])put('cyl',c,x,.3,-4.8,.7,.6,.7);put('ball',C.leaf,-7.2,1.15,-4.8,1.1,1.3,1.1);put('ball',C.leaf2,-6.95,1.3,-4.6,.7,.8,.7);
  for(const z of [-4.6,5]){put('cyl',C.wood,7.6,.55,z,.2,1.1,.2);put('ball',C.leaf,7.6,1.6,z,1.5,1.5,1.5);put('ball',C.leaf2,7.95,1.35,z+.35,.9,.9,.9)}
  put('box',C.iron,7.95,.42,-1.2,.5,.1,3.6);put('box',C.iron,8.18,.8,-1.2,.1,.5,3.6);for(const z of [-2.7,.3])put('box',C.ink,7.95,.2,z,.4,.4,.12);
  for(let i=0;i<5;i++)put('box',C.rust,6.35,.01,-3+i*1.15,.14,.02,.6);
  for(let i=0;i<12;i++){const {x,z}=desk(i);for(const s of [-.62,.62])put('box',C.wood,x+s,.36,z,.1,.72,.6);put('box',C.iron,x,.42,z-.82,.7,.09,.62);put('box',C.iron,x,.84,z-1.12,.7,.62,.08);for(const a of [-.28,.28])for(const b of [-.6,-1.06])put('box',C.ink,x+a,.2,z+b,.07,.4,.07)}
  bake(scene);
  /* the notice board counts who has joined */
  const bc=document.createElement('canvas');bc.width=768;bc.height=192;const bt=new THREE.CanvasTexture(bc);bt.colorSpace=THREE.SRGBColorSpace;
  const board=new THREE.Mesh(new THREE.PlaneGeometry(6.3,1.55),new THREE.MeshStandardMaterial({map:bt,roughness:.95}));board.position.set(-1.6,1.55,-5.45);scene.add(board);
  const notice=n=>{const g=bc.getContext('2d');g.fillStyle='#0e1a4a';g.fillRect(0,0,768,192);g.fillStyle='#fff';g.font='800 92px Gabarito, sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(`${n} of 12 joined`,384,102);bt.needsUpdate=true};
  const look={kept:0xffe08a,held:C.iron,joined:C.slate,'':0xffffff},tops=Array.from({length:12},(_,i)=>{const {x,z}=desk(i),m=new THREE.Mesh(G.box,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.6}));m.position.set(x,.77,z);m.scale.set(1.55,.12,.85);m.castShadow=m.receiveShadow=true;m.userData.to=new THREE.Color(0xffffff);scene.add(m);return m});
  const sitAt=i=>{const d=desk(i);return {x:d.x,z:d.z-.72}},SITY=.02;
  const extras=[];
  const people=[];
  /* a paper over the head collects one stamp for each approval */
  const paper=()=>{const g=new THREE.Group();part(g,'box',C.ivory,0,0,0,.5,.64,.04);for(const y of [.2,.1])part(g,'box',C.fog,0,y,.025,.34,.035,.01);const s=[-.14,0,.14].map((x,i)=>{const m=part(g,'cyl',[C.iron,C.rust,C.leaf2][i],x,-.16,.03,.12,.03,.12,0,Math.PI/2);return m});g.visible=false;scene.add(g);return {g,s}};
  const arrow=new THREE.Group();part(arrow,'cone',C.iron,0,0,0,.42,.5,.42,0,Math.PI);scene.add(arrow);
  const me=makeMe();me.wear('suit');me.group.position.set(-6.7,0,4.3);scene.add(me.group);let shown=0,cheer=0,pickd=0;
  const GATE=5.55;
  const spot=(p,at)=>{const i=people.indexOf(p);
    if(/joined|tc/.test(at))return {...sitAt(p.seat),sit:1};if(at==='waiting')return {x:6.5,z:1.1+i*1.7,face:-1.2};if(at==='selected')return {x:GATE,z:-.9-i*1.1,face:-1.2};
    if(at==='absent')return {x:7.15,z:-1.6-i*.9,face:.2};if(at==='left')return {x:7.9,z:6.6+i*.3,gone:1};return {x:7.5,z:1.9+i*1.2,face:.7}};
  const route=(p,s)=>{const back=desk(p.seat).z-1.5,g=p.k.group.position,w=[];if(g.x<GATE-.4){w.push([g.x,back],[GATE,back])}if(s.sit){w.push([GATE,back],[s.x,back],[s.x,s.z])}else w.push([GATE,s.z],[s.x,s.z]);return w};
  const api={me:false,
    fill:(o,list)=>{for(const i in o){const k=kid({shirt:new THREE.Color(o[i][0]).getHex(),skin:new THREE.Color(o[i][1]).getHex(),bow:i%2==0}),s=sitAt(+i);k.group.position.set(s.x,SITY,s.z);k.group.scale.setScalar(1.22);scene.add(k.group);extras.push({k,w:Math.random()*9})}
      list.forEach((p,i)=>{const k=kid({shirt:new THREE.Color(p.c).getHex(),skin:new THREE.Color(p.s).getHex(),bow:p.name!=='Arun'}),q={k,seat:p.seat,at:p.at,way:[],ph:0,wave:0,size:1,paper:paper()};people.push(q);const s=spot(q,p.at);k.group.position.set(s.x,0,s.z);k.group.rotation.y=s.face||0;k.group.traverse(m=>m.userData.p=i);scene.add(k.group)})},
    set:(i,at,seatLook)=>{const p=people[i];tops[p.seat].userData.to.setHex(look[seatLook]);if(at===p.at)return;const was=p.at,to=spot(p,at),from=spot(p,was);p.at=at;if(was==='left'){p.k.group.position.set(7.9,0,6.6)}
      if(!(to.sit&&from.sit))p.way=route(p,to);if(at==='joined'&&!/tc/.test(was))p.party=true;if(at==='unwilling')p.wave=1.4},
    paint:(looks,n)=>{looks.forEach((l,i)=>tops[i].userData.to.setHex(look[l]));notice(n)},
    pick:i=>{pickd=i}};
  notice(0);document.fonts&&document.fonts.ready.then(()=>api.recount&&api.recount());
  let az=.34,ta=az,el=.6,te=el,drag=null,mx=0;const ray=new THREE.Raycaster(),v=new THREE.Vector2();
  const find=e=>{const b=canvas.getBoundingClientRect();v.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(v,cam);return ray.intersectObjects(people.map(p=>p.k.group),true)[0]?.object.userData.p};
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ta,e:te,far:0};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.far=Math.max(drag.far,Math.hypot(dx,dy));ta=clamp(drag.a-dx*.006,-.55,1.2);te=clamp(drag.e+dy*.004,.34,1.15)}else canvas.style.cursor=find(e)===undefined?'grab':'pointer'});
  canvas.addEventListener('pointerup',e=>{if(drag&&drag.far<6){const i=find(e);if(i!==undefined&&api.onpick){people[i].wave=1.4;api.onpick(i)}}drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5},{passive:true});
  setFit(()=>{});const P=new THREE.Vector3();
  run((dt,now)=>{
    const k=1-Math.exp(-dt/170),s=dt/1000;az+=(ta-(drag?0:mx*.16)-az)*k;el+=(te-el)*k;
    const d=Math.max(34,50/Math.max(.7,cam.aspect));cam.position.set(.4+Math.sin(az)*Math.cos(el)*d,.4+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(.4,.5,0);cam.updateMatrixWorld();
    tops.forEach(t=>t.material.color.lerp(t.userData.to,k));
    extras.forEach(e=>{e.w-=s;if(e.w<-1.5)e.w=5+Math.random()*10;e.k.pose(dt,now,{sit:1,wave:e.w<0||cheer>0?1:0})});
    people.forEach((p,i)=>{const g=p.k.group,to=spot(p,p.at);let walk=0;p.wave=Math.max(0,p.wave-s);
      if(p.way.length){let go=(calm?1e3:4.6)*s;while(p.way.length&&go>0){const [x,z]=p.way[0],dx=x-g.position.x,dz=z-g.position.z,l=Math.hypot(dx,dz);if(l<=go){g.position.x=x;g.position.z=z;go-=l;p.way.shift()}else{g.position.x+=dx/l*go;g.position.z+=dz/l*go;go=0;let e=Math.atan2(dx,dz)-g.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));g.rotation.y+=e*(1-Math.exp(-dt/70))}}walk=p.way.length?1:0;p.ph+=s*13}
      else{let e=(to.sit?0:to.face||0)-g.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));g.rotation.y+=e*k;if(p.party){p.party=false;cheer=2.2;party.burst(g.position.x,1.6,g.position.z)}}
      const still=!p.way.length;g.position.y+=((to.sit&&still?SITY:0)-g.position.y)*k;p.size+=((to.gone&&still?0:1)-p.size)*k;g.scale.setScalar(1.22*Math.max(.001,p.size));
      p.k.pose(dt,now,{walk,sit:to.sit&&still?1:0,ph:p.ph,wave:(p.wave>0&&!walk)||(to.sit&&cheer>0&&still)?1:0});
      const n={tc1:0,tc2:1,tc3:2}[p.at];p.paper.g.visible=n!==undefined;if(n!==undefined){p.paper.g.position.set(g.position.x,2.6+Math.sin(now*2.4)*.06,g.position.z);p.paper.g.rotation.y=az;p.paper.s.forEach((m,j)=>m.visible=j<n)}
      if(i===pickd){arrow.visible=p.size>.2;arrow.position.set(g.position.x,(n!==undefined?3.45:2.5)+Math.abs(Math.sin(now*3.4))*.22,g.position.z);arrow.rotation.y=now*1.6}
      P.set(g.position.x,-.05,g.position.z+(to.sit&&still?1.35:.35)).project(cam);tags[i].style.transform=`translate(-50%,0) translate(${(P.x*.5+.5)*size.w}px,${(.5-P.y*.5)*size.h}px)`;tags[i].style.opacity=p.size>.5?1:0});
    cheer=Math.max(0,cheer-s);party.tick(dt);
    shown+=((api.me?1:0)-shown)*(calm?1:1-Math.exp(-dt/200));me.group.visible=shown>.02;me.group.scale.setScalar(1.3*Math.max(.01,shown));me.group.rotation.y=.7+Math.sin(now*.4)*.15;me.pose(dt,now,{wave:cheer>0?1:0});
  });
  return api;
};

/* ================= warehouse ================= */
export const warehouse=(canvas,pins)=>{
  const {scene,cam,sun,ground,size,run,setFit}=stage(canvas,{fov:22,shadow:13});
  ground.position.y=-.62;sun.position.set(-8,16,9);
  const W=(x,y)=>[(x-280)/36,(y-200)/36], at=i=>W(75+(i%3)*140,i<3?76:324);
  const {put,bake}=builder();
  put('box',C.slate,0,-.36,0,16.4,.5,12);put('box',C.fog,0,-.06,0,16,.12,11.6);
  put('box',C.ivory,-1.6,.85,-5.65,12.8,1.8,.2);put('box',C.ivory,-7.9,.85,0,.2,1.8,11.4);
  for(let i=0;i<5;i++)put('box',C.glass,-6+i*2.2,1.1,-5.53,1.2,.7,.05);
  for(let i=0;i<14;i++)put('box',C.rust,-7+i*.8,.01,0,.42,.02,.1);
  for(const z of [-1.75,1.75])put('box',C.ivory,4.6,.01,z,4.6,.02,.1);
  const racks=[],cells=[[-.72,.36],[.72,.36],[-.72,1.46],[.72,1.46]],items=[];
  const good=(i)=>{const g=new THREE.Group();
    if(i===0){part(g,'box',C.wood,0,.36,0,.95,.72,.85);part(g,'box',C.cream,0,.37,0,.18,.73,.87)}
    if(i===1)for(const y of [.16,.46])part(g,'ring',C.ink,0,y,0,.86,.86,.95,0,Math.PI/2);
    if(i===2){part(g,'cyl',C.steel,0,.4,0,.66,.8,.66);for(const y of [.12,.4,.68])part(g,'cyl',C.sky,0,y,0,.71,.06,.71)}
    if(i===3){part(g,'box',C.sand,0,.36,0,.82,.66,.74);for(const y of [.12,.36,.6])part(g,'box',C.wood,0,y,0,.92,.13,.84)}
    if(i===4)for(const [x,y] of [[-.2,.18],[.2,.18],[0,.5]])part(g,'cyl',C.rust,x,y,0,.36,1.05,.36,0,Math.PI/2);
    if(i===5){part(g,'ball',C.cream,0,.32,0,.95,.64,.75);part(g,'ball',C.ivory,.04,.62,0,.5,.3,.46)}
    return g};
  for(let i=0;i<6;i++){const [x,z]=at(i),c=new THREE.MeshStandardMaterial({color:C.iron,roughness:.7});
    const g=new THREE.Group();g.position.set(x,0,z);
    for(const a of [-1.52,1.52])for(const b of [-.55,.55]){const m=part(g,'box',C.iron,a,1.15,b,.12,2.3,.12);m.material=c}
    for(const y of [.26,1.36]){const m=part(g,'box',C.ivory,0,y,0,3.2,.1,1.25);for(const b of [-.6,.6]){const n=part(g,'box',C.iron,0,y-.02,b,3.16,.14,.08);n.material=c}}
    const hit=new THREE.Mesh(G.box,new THREE.MeshBasicMaterial({visible:false}));hit.position.y=1.2;hit.scale.set(3.4,2.6,1.6);hit.userData.i=i;g.add(hit);
    items[i]=cells.map(([a,b])=>{const m=good(i);m.position.set(a,b-.04,0);g.add(m);return m});
    scene.add(g);racks.push({g,c,hit,up:0,want:0})}
  const worker=(x,z,s)=>figure(put,x,z,s,C.ink,0,1.25);worker(6.6,-3.4,C.rust);worker(7,-2.7,C.ivory);worker(-7,1.3,C.sky);
  bake(scene);
  const boss=makeMe();boss.wear('shirt');boss.group.position.set(5.3,0,3.1);scene.add(boss.group);let shown=0,cheer=0;

  const bot=new THREE.Group();part(bot,'box',C.slate,0,.26,0,1.35,.34,1);part(bot,'box',C.ivory,0,.47,0,1.25,.08,.92);part(bot,'cyl',C.slate,.52,.86,0,.14,.8,.14);const eye=part(bot,'ball',C.rust,.52,1.34,0,.34,.34,.34);for(const x of [-.42,.42])for(const z of [-.48,.48])part(bot,'cyl',C.ink,x,.16,z,.32,.12,.32,0,Math.PI/2);
  const tray=new THREE.Group();tray.position.set(-.16,.5,0);bot.add(tray);let [bx,bz]=W(400,200);bot.position.set(bx,0,bz);scene.add(bot);
  const truck=new THREE.Group();part(truck,'box',C.slate,0,.42,0,4.3,.2,1.7);part(truck,'box',C.ivory,-.65,.62,0,2.9,.1,1.9);for(const z of [-.92,.92])part(truck,'box',C.ivory,-.65,1,z,2.9,.75,.08);part(truck,'box',C.ivory,.78,1.2,0,.08,1.15,1.9);part(truck,'box',C.iron,1.6,1.12,0,1.15,1.5,1.75);part(truck,'box',C.glass,1.98,1.42,0,.46,.58,1.5);part(truck,'box',C.cream,2.2,.6,0,.1,.22,1.6);
  for(const x of [-1.4,-.55,1.55])for(const z of [-.82,.82])part(truck,'cyl',C.ink,x,.32,z,.66,.24,.66,0,Math.PI/2);const bed=new THREE.Group();bed.position.set(-.65,.68,0);truck.add(bed);truck.position.set(5.6,0,0);scene.add(truck);

  const tween=(ms,f)=>new Promise(done=>{const s=performance.now(),len=calm?1:ms;const step=()=>{const q=clamp((performance.now()-s)/len);f(q*q*(3-2*q));q<1?setTimeout(step,16):done()};step()});
  const hop=async(obj,to,ms=520)=>{/* carry an object to a new parent along an arc */
    const a=new THREE.Vector3(),b=new THREE.Vector3();obj.getWorldPosition(a);scene.attach(obj);to.group.updateWorldMatrix(true,false);b.copy(to.pos).applyMatrix4(to.group.matrixWorld);const s0=obj.scale.x;
    await tween(ms,q=>{obj.position.lerpVectors(a,b,q);obj.position.y+=Math.sin(q*Math.PI)*1.5;obj.scale.setScalar(lerp(s0,to.s,q))});to.group.attach(obj);obj.position.copy(to.pos);obj.rotation.set(0,0,0)};
  const party=confetti(scene);
  const api={boss:false,cheer:()=>{cheer=3.2;party.burst(5.3,1.4,0)},
    select:o=>racks.forEach((r,i)=>r.want=o.includes(i)?1:0),
    stock:s=>items.forEach((l,i)=>l.forEach((m,j)=>m.visible=j<s[i])),
    move:async(x,y)=>{const [X,Z]=W(x,y),x0=bx,z0=bz,d=Math.hypot(X-x0,Z-z0);if(d>.01){const a0=bot.rotation.y;let a1=-Math.atan2(Z-z0,X-x0);while(a1-a0>Math.PI)a1-=2*Math.PI;while(a1-a0<-Math.PI)a1+=2*Math.PI;await tween(Math.min(260,Math.abs(a1-a0)*170),q=>bot.rotation.y=lerp(a0,a1,q))}
      await tween(d*125+60,q=>bot.position.set(lerp(x0,X,q),0,lerp(z0,Z,q)));bx=X;bz=Z},
    take:async(i,left,n)=>{const src=items[i][left-1],c=good(i);src.parent.add(c);c.position.copy(src.position);src.visible=false;await hop(c,{group:tray,pos:new THREE.Vector3(-.36+n*.4,.02+(n===2?.0:0),0),s:.46})},
    load:async()=>{for(const [n,c] of [...tray.children].entries())await hop(c,{group:bed,pos:new THREE.Vector3(-.9+n*.95,0,0),s:.85},420)},
    leave:async()=>{await tween(1500,q=>{truck.position.x=5.6+q*q*13;truck.scale.setScalar(1-smooth(.72,1,q))});bed.clear()},
    back:()=>tween(1100,q=>{truck.position.x=lerp(18,5.6,1-(1-q)**2);truck.scale.setScalar(Math.max(.001,smooth(0,.3,q)))})
  };

  /* drag to look around, click a rack to choose it */
  let az=-.42,ta=az,el=.66,te=el,drag=null,mx=0;const ray=new THREE.Raycaster(),v=new THREE.Vector2();
  const find=e=>{const b=canvas.getBoundingClientRect();v.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(v,cam);return ray.intersectObjects(racks.map(r=>r.hit))[0]?.object.userData.i};
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ta,e:te,far:0};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.far=Math.max(drag.far,Math.hypot(dx,dy));ta=clamp(drag.a-dx*.006,-1.25,.6);te=clamp(drag.e+dy*.004,.36,1.15)}else canvas.style.cursor=find(e)===undefined?'grab':'pointer'});
  canvas.addEventListener('pointerup',e=>{if(drag&&drag.far<6){const i=find(e);if(i!==undefined)api.onpick&&api.onpick(i)}drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
  addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5},{passive:true});
  setFit(()=>{});
  const red=new THREE.Color(C.iron),lit=new THREE.Color(0xffffff),p=new THREE.Vector3();
  run((dt,now)=>{
    const k=1-Math.exp(-dt/170);az+=(ta+(drag?0:mx*.18)-az)*k;el+=(te-el)*k;
    const d=Math.max(34,(cam.aspect<1.1?51:53)/Math.max(.7,cam.aspect)),cx=.3;cam.position.set(cx+Math.sin(az)*Math.cos(el)*d,.4+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(cx,-.1,0);cam.updateMatrixWorld();
    racks.forEach((r,i)=>{r.up+=(r.want-r.up)*k;r.g.position.y=r.up*.32;r.c.color.copy(red).lerp(lit,r.up*.0);r.c.emissive.setHex(C.rust).multiplyScalar(r.up*.55);
      p.set(0,-.1,.95).add(r.g.position);p.project(cam);pins[i].style.transform=`translate(-50%,-30%) translate(${(p.x*.5+.5)*size.w}px,${(.5-p.y*.5)*size.h}px)`});
    party.tick(dt);shown+=((api.boss?1:0)-shown)*(calm?1:1-Math.exp(-dt/200));cheer=Math.max(0,cheer-dt/1000);boss.group.visible=shown>.02;boss.group.scale.setScalar(1.15*Math.max(.01,shown));
    {const face=Math.atan2(bot.position.x-5.3,bot.position.z-3.1);let e=(cheer?az:face)-boss.group.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));boss.group.rotation.y+=e*k}boss.pose(dt,now,{wave:cheer?1:0});
    if(!calm)eye.position.y=1.34+Math.sin(now*3)*.04;
  });
  return api;
};

/* ================= the stack as a building: one floor per layer, with him as the courier ================= */
export const tower=canvas=>{
  const {scene,cam,sun,ground,size,run:loop,setFit}=stage(canvas,{fov:22,shadow:13});
  const H=3.1,LX=5.75,PZ=.8,Y=i=>(4-i)*H,TOP=5*H,GROUND=H-.5;
  ground.position.y=GROUND+.01;ground.visible=false;sun.position.set(-9,21,24);sun.target.position.set(1,7.5,0);
  const {put,bake}=builder(),party=confetti(scene),PALE={coral:0xffd9cf,mint:0xd2f0de,night:0x1b2a66};
  /* words are painted on small canvases */
  const face=(w,h)=>{const c=document.createElement('canvas');c.width=Math.round(w*160);c.height=Math.round(h*160);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}));scene.add(m);return {m,g:c.getContext('2d'),W:c.width,H:c.height,done:()=>t.needsUpdate=true}};
  const painted=[],sign=(text,x,y,z,w,h,bg,fg,{left=false,k=.66}={})=>{const s=face(w,h);s.m.position.set(x,y,z);const draw=()=>{s.g.fillStyle=bg;s.g.fillRect(0,0,s.W,s.H);s.g.fillStyle=fg;s.g.font=`800 ${s.H*k}px Gabarito, sans-serif`;s.g.textBaseline='middle';s.g.textAlign=left?'left':'center';s.g.fillText(text,left?s.H*.45:s.W/2,s.H*.54);s.done()};draw();painted.push(draw);return s.m};

  /* shell */
  const walls=[0xcfe0fe,0xfff0d3,PALE.coral,PALE.mint,PALE.night],floors=[C.ivory,C.fog,C.cream,C.ivory,C.fog];
  for(const w of walls){mat(w).emissive.setHex(w);mat(w).emissiveIntensity=w===PALE.night?.5:.42}
  for(let i=0;i<5;i++){const y=Y(i);put('box',floors[i],0,y-.25,0,9.2,.5,4.6);put('box',walls[i],0,y+H/2-.25,-2.2,9,H-.5,.2);put('box',walls[i],-4.5,y+H/2-.25,0,.2,H-.5,4.6)}
  put('box',C.ivory,0,TOP-.25,0,9.2,.5,4.6);
  [['Interface','#2746f0','#fff'],['API','#ffffff','#0e1a4a'],['Security','#ff6b4a','#0e1a4a'],['Data access','#5fc084','#0e1a4a'],['Database','#2746f0','#fff']].forEach(([n,b,f],i)=>sign(n,0,Y(i)+H-.25,2.32,9.2,.52,b,f,{left:true,k:.74}));
  /* lift shaft */
  for(const x of [4.72,6.82])for(const z of [-1,2.1])put('box',C.slate,x,TOP/2+.2,z,.14,TOP+.9,.14);
  put('box',C.fog,LX,TOP/2+.2,-1.12,2.2,TOP+.9,.1);put('box',C.slate,LX,TOP+.7,.55,2.5,.22,3.5);put('box',C.slate,LX,-.4,.55,2.4,.3,3.4);
  for(let i=0;i<5;i++)put('box',C.ivory,LX,Y(i)+.02,-1.04,1.7,.08,.06);
  /* roof */
  put('box',C.wood,-2.7,TOP+.4,-.9,.14,.9,.14);put('box',C.wood,.9,TOP+.4,-.9,.14,.9,.14);put('box',C.ink,-.9,TOP+1.5,-.95,4.9,1.5,.16);sign('Full stack',-.9,TOP+1.5,-.85,4.7,1.3,'#fff','#2746f0',{k:.62});
  put('cyl',C.iron,3.3,TOP+.85,-.6,1.3,1.1,1.3);put('cone',C.ink,3.3,TOP+1.65,-.6,1.5,.5,1.5);for(const a of [-.4,.4])put('box',C.ink,3.3+a,TOP+.15,-.6,.1,.4,.1);
  put('cyl',C.wood,-3.9,TOP+.2,1.3,.6,.4,.6);put('ball',C.leaf,-3.9,TOP+.75,1.3,.95,.9,.95);put('ball',C.leaf2,-3.65,TOP+.9,1.45,.55,.55,.55);
  /* the street: the database sits below it */
  for(const [x,w] of [[-6.25,3.2],[8.5,3.2]]){put('box',C.wood,x,GROUND/2-.5,0,w,GROUND+.8,4.6);put('box',C.grass,x,GROUND,0,w,.24,4.7);}
  for(const [x,z,s] of [[-7,-.7,1.15],[-5.5,.9,.7],[8.3,-.7,1.1],[9.4,.9,.7]]){put('cyl',C.wood,x,GROUND+.5*s,z,.18*s,1*s,.18*s);put('ball',C.leaf,x,GROUND+1.6*s,z,1.4*s,1.5*s,1.4*s);put('ball',C.leaf2,x+.32*s,GROUND+1.4*s,z+.35*s,.85*s,.85*s,.85*s)}

  /* 0 interface: a visitor, a screen and one big button */
  let y=Y(0);put('box',C.ink,-2.4,y+1.4,-2.04,3.6,2,.14);put('cyl',C.ivory,1.35,y+.4,.3,.62,.8,.62);put('cyl',C.slate,1.35,y+.82,.3,.72,.1,.72);
  for(const [x,c] of [[2.6,C.rust],[3.4,C.iron]])put('box',c,x,y+1.55,-2.06,.66,.86,.06);
  put('cyl',C.wood,-4,y+.2,1.2,.5,.4,.5);put('ball',C.leaf,-4,y+.75,1.2,.75,.85,.75);
  const screen=face(3.36,1.76);screen.m.position.set(-2.4,y+1.4,-1.95);
  const show=(state)=>{const {g,W,H:h}=screen,u=h/280;g.fillStyle='#fff';g.fillRect(0,0,W,h);g.fillStyle=state==='no'?'#ff6b4a':'#2746f0';g.fillRect(0,0,W,44*u);g.fillStyle='#fff';for(let i=0;i<3;i++){g.beginPath();g.arc((26+i*26)*u,22*u,8*u,0,7);g.fill()}
    g.fillStyle='#0e1a4a';g.textAlign='center';g.textBaseline='middle';const big=(t,y,s)=>{g.font=`800 ${s*u}px Gabarito, sans-serif`;g.fillText(t,W/2,y*u)};
    if(state==='idle'){big('Who is Gowtham?',118,60);g.fillStyle='#ffc933';g.beginPath();g.roundRect(W/2-90*u,168*u,180*u,66*u,18*u);g.fill();g.fillStyle='#0e1a4a';big('Ask',203,40)}
    if(state==='wait'){big('Asking…',160,72)}if(state==='ok'){big('Gowtham G',130,78);big('Erode, Tamil Nadu',206,42)}if(state==='no'){big('401',130,98);big('No pass',214,44)}screen.done()};
  const press=new THREE.Group();press.position.set(1.35,y+.92,.3);part(press,'cyl',C.iron,0,0,0,.5,.18,.5);scene.add(press);

  /* 1 API: the front desk */
  y=Y(1);put('box',C.slate,-.9,y+.45,.1,3,.9,.8);put('box',C.ivory,-.9,y+.93,.12,3.2,.1,1);put('cyl',C.rust,.2,y+1.04,.3,.3,.16,.3);put('ball',C.rust,.2,y+1.12,.3,.26,.2,.26);put('box',C.ivory,-1.8,y+1.02,.2,.6,.08,.42);
  put('box',C.wood,-2.6,y+1.5,-1.95,3,1.9,.34);for(let a=0;a<4;a++)for(let b=0;b<3;b++){put('box',C.cream,-3.66+a*.71,y+.9+b*.6,-1.77,.6,.48,.04);if((a*5+b*3)%4)put('box',[C.iron,C.slate,C.rust,C.leaf2][(a+b*2)%4],-3.66+a*.71,y+.84+b*.6,-1.72,.4,.26,.06,0,0,((a+b)%3-1)*.12)}
  [['GET','#35a268'],['POST','#2746f0'],['PUT','#d94a2b']].forEach(([t,c],i)=>sign(t,.4+i*1.28,y+1.75,-2.05,1.16,.56,c,'#fff',{k:.62}));

  /* 2 security: barrier, scanner, guard */
  y=Y(2);put('box',C.ink,1,y+.5,-.95,.3,1,.3);for(const z of [-.5,1.9])put('box',C.slate,-.9,y+1.1,z,.24,2.2,.24);put('box',C.slate,-.9,y+2.2,.7,.26,.26,2.7);
  put('box',C.iron,-2.9,y+1.1,-1.95,1.5,1.2,.3);put('cyl',C.ink,-2.9,y+1.15,-1.78,.3,.06,.3,0,Math.PI/2);put('box',C.ink,-2.9,y+.95,-1.78,.12,.36,.06);
  for(const s of [-.42,.42])put('cyl',C.steel,-2.9+s,y+1.85,-1.95,.18,.5,.18);put('cyl',C.steel,-2.9,y+2.12,-1.95,.18,1.02,.18,0,0,Math.PI/2);
  const arm=new THREE.Group();arm.position.set(1,y+.95,-.95);for(let i=0;i<6;i++)part(arm,'box',i%2?C.ivory:C.iron,0,0,.28+i*.5,.14,.16,.5);scene.add(arm);
  const lampMat=new THREE.MeshStandardMaterial({color:0xffffff,emissive:C.rust,emissiveIntensity:.5}),lamps=[-.5,1.9].map(z=>{const m=part(scene,'ball',C.ivory,-.9,y+2.42,z,.34,.34,.34);m.material=lampMat;return m});

  /* 3 data access: objects go in, rows come out */
  y=Y(3);put('box',C.ink,-1.25,y+.62,-.75,5.6,.16,1);for(const x of [-3.8,-2.5,0,1.3])put('box',C.steel,x,y+.28,-.75,.16,.56,.7);
  put('box',C.slate,-1.3,y+1.15,-.75,1.5,1.5,1.35);put('box',C.ivory,-1.3,y+1.96,-.75,1.6,.14,1.45);put('cyl',C.iron,-1.6,y+2.18,-.75,.2,.35,.2);
  sign('Objects',-3.35,y+2,-2.05,1.5,.5,'#ff6b4a','#0e1a4a',{k:.62});sign('Rows',.65,y+2,-2.05,1.3,.5,'#ffffff','#0e1a4a',{k:.62});
  const gears=[[-1.6,1.3,.62],[-.98,1.02,.46]].map(([x,h,s])=>{const g=new THREE.Group();g.position.set(x,y+h,-.04);part(g,'cyl',C.rust,0,0,0,s,.1,s,0,Math.PI/2);for(let i=0;i<6;i++){const a=i/6*Math.PI;part(g,'box',C.rust,0,0,0,s*1.28,.12,.09,0,0,a)}part(g,'cyl',C.ink,0,0,.04,s*.3,.1,s*.3,0,Math.PI/2);scene.add(g);return g});
  const goods=Array.from({length:8},(_,i)=>{const g=new THREE.Group(),ball=part(g,i%2?'ball':'box',[C.iron,C.rust,C.slate,C.leaf2][i%4],0,.24,0,.46,.46,.46),row=new THREE.Group();part(row,'box',C.ivory,0,.06,0,.56,.1,.7);[C.iron,C.rust,C.slate].forEach((c,j)=>part(row,'box',c,0,.13,-.22+j*.22,.42,.04,.14));g.add(row);scene.add(g);return {g,ball,row,o:i/8}});

  /* 4 database: the archive */
  y=Y(4);[[-3.35,'MySQL'],[-1.65,'PostgreSQL']].forEach(([x,n])=>{for(let i=0;i<3;i++){put('disc',C.slate,x,y+.3+i*.58,-1,1.36,.46,1.36);put('disc',C.sky,x,y+.56+i*.58,-1,1.28,.1,1.28)}sign(n,x,y+.9,-.29,1.28,.36,'#ffffff','#0e1a4a',{k:.64})});
  put('box',C.wood,.95,y+1.1,-1.55,2.5,2.1,1);const drawers=[];for(let a=0;a<3;a++)for(let b=0;b<3;b++){const g=new THREE.Group();g.position.set(.17+a*.78,y+.45+b*.64,-1.02);part(g,'box',C.sand,0,0,-.35,.68,.54,.8);part(g,'box',C.ink,0,.04,.07,.26,.07,.06);scene.add(g);drawers.push(g)}
  const card=part(drawers[4],'box',C.rust,0,.3,-.2,.44,.5,.06);card.visible=false;
  put('box',C.rust,3.3,y+1.9,-2.04,.7,.5,.06);
  bake(scene);

  /* people */
  const folk=[[C.leaf2,0xa9714b,true,0,.5,.3,.9],[C.iron,C.skin,true,1,-.9,-.75,.2],[C.ink,0x8d5c3b,false,2,1.7,-1.05,.35],[C.slate,0xa9714b,false,3,.9,-1.6,0],[C.rust,C.skin,true,4,-.35,-.1,.8]].map(([shirt,skin,bow,f,x,z,r])=>{const k=kid({shirt,skin,bow});k.group.position.set(x,Y(f)+(f===1?.18:0),z);k.group.rotation.y=r;k.group.scale.setScalar(1.15);k.bag.scale.setScalar(.001);scene.add(k.group);return {k,wave:0,r,f}});
  const guard=folk[2];part(guard.k.group,'cyl',C.slate,0,1.6,-.02,.62,.16,.6);part(guard.k.group,'box',C.ink,0,1.53,.3,.46,.05,.26);
  const me=makeMe();me.wear('suit');scene.add(me.group);
  const letter=new THREE.Group();letter.position.set(0,1.02,.4);part(letter,'box',C.ivory,0,0,0,.62,.42,.07);part(letter,'ball',C.iron,0,0,.04,.14,.14,.06);me.group.add(letter);
  const found=new THREE.Group();found.position.set(0,1.05,.42);part(found,'box',C.rust,0,0,0,.6,.66,.07);for(const h of [.16,0,-.16])part(found,'box',C.ink,0,h,.04,.4,.06,.02);me.group.add(found);
  /* the disguise */
  const sack=new THREE.Group();sack.position.set(0,1.8,0);part(sack,'box',C.wood,0,0,0,.72,.82,.7);for(const s of [-1,1])part(sack,'ball',C.ink,s*.15,.06,.35,.15,.17,.04);part(sack,'box',C.ink,0,-.17,.35,.2,.04,.03);me.group.add(sack);
  letter.visible=found.visible=sack.visible=false;
  const car=new THREE.Group();part(car,'box',C.ivory,0,-.07,0,1.9,.14,2.5);part(car,'box',C.iron,0,2.55,0,1.9,.14,2.5);part(car,'box',C.cream,0,1.25,-1.2,1.8,2.5,.06);for(const s of [-1,1])part(car,'box',C.iron,s*.9,1.25,-1.16,.1,2.5,.1);const rope=part(car,'cyl',C.ink,0,4,0,.05,1,.05);car.position.set(LX,0,.55);scene.add(car);
  const glow=new THREE.PointLight(0xfff0d0,0,9,1.4);scene.add(glow);

  /* he walks to the lift, rides, and walks out again */
  const spots=[2.6,1.7,2.95,2.2,2.6];let mf=0,mx=spots[0],cy=Y(0),goal={f:0,x:spots[0]},arrived=null,ph=0,shown=0,step=0,busy=false,wave=0,gate=0,lamp='idle',pull=0,pushed=0,shake=0;
  const go=(f,x=spots[f])=>new Promise(r=>{goal={f,x};arrived=r}), rest=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,350):ms));
  const settle=()=>{goal={f:step?step-1:0,x:spots[step?step-1:0]};arrived=null};
  const api={me:false,
    set:n=>{if(n===step)return;step=n;if(!busy)settle()},
    send:async say=>{
      busy=true;lamp='idle';show('idle');await go(0,2.35);folk[0].wave=.5;pushed=1;say('Someone clicks the button');show('wait');letter.visible=true;await rest(650);pushed=0;
      await go(1);folk[1].wave=.9;say('API: GET /gowtham');await rest(650);
      await go(2);say('Security: checking the pass');await rest(600);gate=1;lamp='yes';say('Security: allowed in');await rest(300);await go(2,-1.7);
      await go(3);folk[3].wave=.9;say('Data access: turning it into a query');await rest(700);
      await go(4);folk[4].wave=.9;say('Database: looking up the row');pull=1;gate=0;await rest(1000);letter.visible=false;found.visible=true;pull=0;say('Found it. Going back up');await rest(350);
      await go(0,2.35);lamp='idle';show('ok');found.visible=false;folk[0].wave=wave=2.4;party.burst(.9,Y(0)+1.2,1,Y(0));say('200 OK: Gowtham G, Erode, Tamil Nadu');await rest(1500);busy=false;settle()},
    sneak:async say=>{
      busy=true;lamp='idle';show('wait');sack.visible=true;say('A totally normal visitor arrives');await go(0,2.35);await rest(500);
      await go(1);folk[1].wave=.9;say('API: um, GET /everything?');await rest(800);
      await go(2);say('Security: one moment, please');await rest(700);lamp='no';shake=1.6;guard.wave=2.2;say('401 Unauthorized. No pass, no entry');show('no');await rest(1500);
      await go(0,2.35);sack.visible=false;lamp='idle';wave=1.6;say('It was me all along. The guard did well');await rest(1700);show('idle');busy=false;settle()}};
  show('idle');document.fonts&&document.fonts.ready.then(()=>{painted.forEach(f=>f());if(!busy)show('idle')});

  /* drag to look around, click a floor to go there */
  let az=.3,ta=az,el=.13,te=el,drag=null,px=0;const ray=new THREE.Raycaster(),v=new THREE.Vector2();
  const hits=walls.map((_,i)=>{const m=new THREE.Mesh(G.box,new THREE.MeshBasicMaterial({visible:false}));m.position.set(1.1,Y(i)+H/2-.2,0);m.scale.set(11.8,H,4.8);m.userData.i=i;scene.add(m);return m});
  const find=e=>{const b=canvas.getBoundingClientRect();v.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);ray.setFromCamera(v,cam);return ray.intersectObjects(hits)[0]?.object.userData.i};
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:ta,e:te,far:0};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.far=Math.max(drag.far,Math.hypot(dx,dy));ta=clamp(drag.a-dx*.006,-.75,.95);te=clamp(drag.e+dy*.004,-.05,.6)}else canvas.style.cursor=find(e)===undefined?'grab':'pointer'});
  canvas.addEventListener('pointerup',e=>{if(drag&&drag.far<6){const i=find(e);if(i!==undefined&&api.onpick)api.onpick(i)}drag=null});canvas.addEventListener('pointercancel',()=>drag=null);
  addEventListener('pointermove',e=>{px=e.clientX/innerWidth-.5},{passive:true});
  setFit(()=>{});let first=true;const c={x:1.1,y:8.4,w:15.6,h:21.5},T=Math.tan(11*Math.PI/180),green=new THREE.Color(C.leaf2),red=new THREE.Color(0xff2a10),amber=new THREE.Color(C.rust);
  loop((dt,now)=>{
    const s=dt/1000,k=calm||first?1:1-Math.exp(-dt/260),q=1-Math.exp(-dt/110),near=step>0&&!busy;first=false;
    const want=near?{x:1.05,y:clamp(Y(step-1)+1.2,3.6,12),w:13.9,h:8.5}:{x:1.1,y:8.75,w:16.4,h:22};for(const n in c)c[n]+=(want[n]-c[n])*k;
    az+=(ta-(drag?0:px*.14)-az)*q;el+=(te-el)*q;const d=Math.max(c.h,c.w/cam.aspect)/2/T;
    cam.position.set(c.x+Math.sin(az)*Math.cos(el)*d,c.y+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(c.x,c.y,0);cam.updateMatrixWorld();

    /* courier */
    let walk=0,dir=0;const run=(calm?1e3:busy?7.2:5)*s,stepTo=x=>{const g=x-mx;if(Math.abs(g)<=run){mx=x;return true}mx+=Math.sign(g)*run;walk=1;dir=Math.sign(g);return false};
    if(mf!==goal.f||Math.abs(cy-Y(mf))>.001){if(stepTo(LX)){const g=Y(goal.f)-cy,u=(calm?1e3:clamp(Math.abs(g)*3.6,2.6,15))*s;if(Math.abs(g)<=u){cy=Y(goal.f);mf=goal.f}else cy+=Math.sign(g)*u}}
    else if(stepTo(goal.x)&&arrived){const f=arrived;arrived=null;f()}
    ph+=walk*s*(busy?15:12);car.position.y=cy;rope.scale.y=Math.max(.1,TOP+.6-cy-2.6);rope.position.y=2.6+rope.scale.y/2;
    shown+=((api.me?1:0)-shown)*(calm?1:1-Math.exp(-dt/200));wave=Math.max(0,wave-s);const g=me.group;g.visible=shown>.02;g.position.set(mx,cy,PZ);g.scale.setScalar(1.02*Math.max(.01,shown));
    g.rotation.y+=((walk?dir*1.35:az*.8-(mx<LX-.5?.25:0))-g.rotation.y)*(1-Math.exp(-dt/80));me.pose(dt,now,{phase:ph,walk,wave:wave>0?1:0});

    /* the rest of the house */
    folk.forEach(f=>{f.wave=Math.max(0,f.wave-s);f.k.pose(dt,now,{wave:f.wave>0?1:0})});
    press.position.y+=(Y(0)+(pushed?.84:.92)-press.position.y)*q;shake=Math.max(0,shake-s);
    arm.rotation.x+=((gate?-1.35:0)-arm.rotation.x)*q;arm.rotation.z=shake&&!calm?Math.sin(now*40)*.05*shake:0;
    lampMat.emissive.copy(lamp==='yes'?green:lamp==='no'?red:amber);lampMat.emissiveIntensity=lamp==='no'&&!calm?.6+Math.abs(Math.sin(now*6))*1.1:lamp==='yes'?1.2:.4;
    gears[0].rotation.z=calm?0:now*1.3;gears[1].rotation.z=calm?0:-now*1.75;
    goods.forEach(o=>{const t=((calm?0:now*.075)+o.o)%1,x=lerp(-3.85,1.3,t),row=x>-1.3;o.g.position.set(x,Y(3)+.7,-.75);o.ball.visible=!row;o.row.visible=row;o.g.scale.setScalar(Math.max(.01,smooth(0,.05,t)*(1-smooth(.95,1,t))));if(!row)o.ball.rotation.y=now});
    const dz=drawers[4].position;dz.z+=((pull?-.42:-1.02)-dz.z)*q;card.visible=dz.z>-.9;card.position.y=.3+Math.sin(now*4)*.04;
    const lf=lamp==='no'?2:near?step-1:mf;glow.position.set(.5,Y(lf)+2,2.4);glow.color.set(lamp==='no'?0xff5a3c:0xfff0d0);glow.intensity+=((near||busy?7:0)-glow.intensity)*q;
    party.tick(dt);
  });
  return api;
};
