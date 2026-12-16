/* One field of tiles drawn by the GPU. Each tile carries its own patch of a photograph,
   so the assembled picture is the real photo and the loose tiles are pieces of it.
   Scenes: 0 studio portrait, 1 bridge portrait, 2 software layers, 3 studio portrait again. */
window.Field=(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const api={progress:0,intro:0,explode:0,active:-1,pulse:-9,rx:57,rz:-42,hidden:false,ok:false,pile:null,onframe:null};
const canvas=document.getElementById('field');
const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

const VS=`precision highp float;
attribute vec2 a;attribute vec3 r;attribute float l;
uniform vec2 res,m,ea,eb,c;uniform vec4 ra,rb;uniform float dpr,n,ka,kb,f,intro,time,push,s,gap,rx,rz,act,pulse,narrow,db;
varying vec2 vA;varying float vQ,vSize,vAlpha,vLit,vL,vLamp,vY,vDb,vR;
float box(vec2 p,vec2 lo,vec2 hi){vec2 q=step(lo,p)*step(p,hi);return q.x*q.y;}
float seg(vec2 p,vec2 u,vec2 v){vec2 d=v-u;float t=clamp(dot(p-u,d)/dot(d,d),0.,1.);return 1.-step(.013,length(p-u-d*t));}
float art(float k,vec2 p){
  float e=1.-box(p,vec2(.012),vec2(.988));
  if(k<.5)return max(e,max(box(p,vec2(0.),vec2(1.,.1)),max(box(p,vec2(.08,.2),vec2(.38,.5)),max(box(p,vec2(.46,.22),vec2(.92,.27)),max(box(p,vec2(.46,.34),vec2(.8,.39)),max(box(p,vec2(.08,.62),vec2(.92,.66)),max(box(p,vec2(.08,.72),vec2(.7,.76)),box(p,vec2(.08,.84),vec2(.3,.93)))))))));
  if(k<1.5){float q=max(max(seg(p,vec2(0.,.2),vec2(.3,.2)),seg(p,vec2(.3,.2),vec2(.3,.8))),max(seg(p,vec2(.3,.5),vec2(1.,.5)),max(seg(p,vec2(.7,.5),vec2(.7,.2)),max(seg(p,vec2(.7,.2),vec2(1.,.2)),seg(p,vec2(.3,.8),vec2(1.,.8))))));
    q=max(q,1.-step(.045,min(min(length(p-vec2(.3,.2)),length(p-vec2(.3,.5))),min(length(p-vec2(.7,.5)),min(length(p-vec2(.7,.2)),length(p-vec2(.3,.8)))))));return max(e,q);}
  if(k<2.5){float d=length(p-.5);float q=max(1.-step(.014,abs(d-.42)),max(1.-step(.014,abs(d-.33)),1.-step(.014,abs(d-.24))));q=max(q,1.-step(.07,length(p-vec2(.5,.45))));return max(e,max(q,box(p,vec2(.47,.48),vec2(.53,.63))));}
  if(k<3.5){float q=0.;for(int i=0;i<3;i++){float y=.12+float(i)*.28;q=max(q,max(box(p,vec2(.08,y),vec2(.34,y+.18)),box(p,vec2(.66,y),vec2(.92,y+.18))));}
    return max(e,max(q,max(seg(p,vec2(.34,.21),vec2(.66,.49)),max(seg(p,vec2(.34,.49),vec2(.66,.21)),seg(p,vec2(.34,.77),vec2(.66,.77))))));}
  float h=box(p,vec2(.06,.08),vec2(.94,.19));float g=box(p,vec2(.06,.19),vec2(.94,.92));
  float row=1.-step(.016,abs(fract((p.y-.19)/.122+.5)-.5)*.122);float col=max(1.-step(.01,abs(p.x-.35)),1.-step(.01,abs(p.x-.65)));
  return max(e,max(h,max(g*max(row,col),box(p,vec2(.06,.434),vec2(.94,.556)))));
}
vec2 flow(vec2 p,float t){return vec2(sin(p.y*5.1+t*.21+r.x*6.3)+.6*sin(p.x*9.+p.y*4.-t*.17),cos(p.x*4.7-t*.19+r.y*6.3)+.6*sin(p.y*8.-p.x*5.+t*.23));}
float keep(vec2 e){return mix(1.,smoothstep(0.,.34,a.x),e.x)*mix(1.,smoothstep(1.,.66,a.x),e.y);}
vec2 layer(out float k){
  float on=1.-step(.5,abs(l-act));
  vec3 p=vec3((a-.5)*s,(2.-l)*gap);p.xy+=vec2(-.2,.07)*s*on;
  float cz=cos(rz),sz=sin(rz),cx=cos(rx),sx=sin(rx);
  p.xy=vec2(p.x*cz-p.y*sz,p.x*sz+p.y*cz);
  p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  k=1900./(1900.-p.z);return c+p.xy*k;
}
void main(){
  float q=smoothstep(r.x*.42,r.x*.42+.58,f);
  float k=1.;vec2 P=layer(k);
  vec2 A=ka>1.5?P:ra.xy+a*ra.zw,B=kb>1.5?P:rb.xy+a*rb.zw;
  float ea1=ka>1.5?1.:keep(ea),eb1=kb>1.5?1.:keep(eb),hold=mix(ea1,eb1,q);
  vec2 pos=mix(A,B,q);
  float mid=sin(3.14159*f);mid*=mid;float loose=max(mid,1.-intro),form=smoothstep(.25,1.,mid)*db,face=1.;
  vec2 w=flow(a*1.4,time);
  if(db>.5){
    /* three drums, seen slightly from above */
    float R=min(res.x*mix(.2,.3,narrow),res.y*.33),an=a.x*6.2832+time*.28,drum=floor(r.z*2.999),lid=step(r.y,.38);
    float rad=mix(R,R*sqrt(r.y/.38),lid),hh=R*.46,y=(drum-1.)*R*.66+mix((a.y-.5)*hh,-hh*.5,lid);
    vec3 v=vec3(cos(an)*rad,y,sin(an)*rad);float dz=v.z*.89-v.y*.45;
    vec2 to=vec2(res.x*mix(.68,.5,narrow),res.y*mix(.52,.74,narrow))+vec2(v.x,v.y*.89+v.z*.45)*(1700./(1700.-dz));
    face=mix(smoothstep(-.35*R,.5*R,v.z),.75,lid);
    pos=mix(pos,to+w*3.,form);
  }
  pos+=w*mix(loose,max(4.*mid*(1.-mid)*.8*(1.-form),1.-intro),db)*vec2(res.x*.2,res.y*.24)*(.35+r.z);
  pos+=w*(1.-hold)*(1.-hold)*min(110.,res.x*.075)*(.3+r.y)*(1.-form);
  hold=mix(hold,.12+.75*face,form);vDb=form;vR=r.x;
  vec2 d=pos-m;float near=exp(-dot(d,d)/9000.);
  pos+=(d/(length(d)+1.))*near*push*(.4+r.y)*38.;
  float isP=mix(step(1.5,ka),step(1.5,kb),q);
  vec2 ca=ra.zw/n,cb=rb.zw/n;
  float full=mix(ka>1.5?4.:max(ca.x,ca.y),kb>1.5?4.:max(cb.x,cb.y),q)+1.2;
  float tile=full*mix(1.,.2+.5*r.y,clamp(loose*1.5+(1.-hold)*1.2,0.,1.));
  vLit=isP>.01?art(l,a):0.;
  float on=act<-.5?.75:(1.-step(.5,abs(l-act)));
  float hit=exp(-pow(l-pulse,2.)*5.);
  float dotS=(mix(1.3,3.,vLit)+hit*1.6)*k*mix(.85,1.,on)*mix(1.,.8,narrow);
  float size=mix(tile,dotS,isP*(1.-loose*.5));
  vSize=size;vA=a;vQ=q;vL=l;
  vLit=vLit*mix(.55,1.,on)+hit;
  vAlpha=mix(hold*(1.-.45*loose*(1.-form)),mix(.12,1.,clamp(vLit*1.25,0.,1.))*mix(.6,1.,on),isP);
  vY=pos.y/res.y;vec2 g=pos-m;vLamp=exp(-dot(g,g)/(res.y*res.y*.11));
  gl_Position=vec4(pos.x/res.x*2.-1.,1.-pos.y/res.y*2.,0.,1.);
  gl_PointSize=size*dpr;
}`;
const FS=`precision highp float;
uniform sampler2D t0,t1;uniform vec4 ra,rb;uniform float ka,kb,dim,small;uniform vec2 sa,sb;
varying vec2 vA;varying float vQ,vSize,vAlpha,vLit,vL,vLamp,vY,vDb,vR;
const vec3 BLUE=vec3(.153,.275,.941),NAVY=vec3(.055,.102,.29);
vec3 tint(float l){return l<.5?BLUE:l<1.5?vec3(.0,.42,.40):l<2.5?vec3(.86,.2,.1):l<3.5?vec3(.42,.16,.72):NAVY;}
vec4 pick(float k,vec4 R,vec2 o,vec2 sh){
  if(k>1.5)return vec4(mix(tint(vL),vec3(1.),clamp(vLit-1.1,0.,1.)),1.);
  vec2 uv=clamp(vA+o/R.zw,0.,1.);
  float down=smoothstep(sh.x,sh.y,vY);
  if(k<.5){vec4 c=texture2D(t0,uv);return vec4(mix(c.rgb*(.98+.3*vLamp),BLUE,down),c.a);}
  return vec4(mix(texture2D(t1,uv).rgb*(.92+.1*vLamp),NAVY,down*.9),1.);
}
void main(){
  vec2 p=gl_PointCoord-.5;float isP=mix(step(1.5,ka),step(1.5,kb),vQ);
  if(length(p)>mix(.8,.5,isP))discard;
  vec2 o=p*vSize;vec4 c=mix(pick(ka,ra,o,sa),pick(kb,rb,o,sb),vQ);
  c=mix(c,vec4(vR<.14?vec3(1.,.79,.2):mix(vec3(.30,.42,1.),vec3(.55,.65,1.),vR),1.),vDb*.95);
  if(c.a<.02)discard;float al=vAlpha*c.a;gl_FragColor=vec4(c.rgb*al,al);
}`;

const start=async()=>{
  if(!gl)return false;
  let imgs;try{imgs=await Promise.all([load('images/studio.jpg'),load('images/bridge.jpg')])}catch{return false}
  /* cut the figure out of its studio background, so he stands on the page colour */
  const cut=document.createElement('canvas');cut.width=cut.height=1440;{
    const g=cut.getContext('2d'),m=document.createElement('canvas');m.width=m.height=1440;const q=m.getContext('2d');
    const line=[[196,1445],[203,1200],[216,1040],[244,884],[330,836],[450,786],[556,716],[590,678],[577,612],[548,566],[520,566],[496,572],[470,556],[449,522],[443,488],[456,458],[478,450],[462,434],[424,396],[396,342],[376,290],[370,232],[376,186],[404,132],[446,90],[500,60],[560,42],[630,38],[696,52],[752,84],[796,132],[822,190],[836,250],[834,318],[856,316],[876,340],[880,372],[872,420],[852,450],[830,456],[832,510],[848,578],[866,600],[884,628],[960,674],[1060,700],[1180,716],[1300,730],[1322,752],[1362,880],[1394,1020],[1414,1160],[1445,1290],[1445,1445]];
    q.filter='blur(2.5px)';q.beginPath();line.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill();
    g.drawImage(m,0,0);g.globalCompositeOperation='source-in';g.drawImage(imgs[0],0,0,1440,1440);
    /* white edge, like a sticker */
    q.filter='none';q.strokeStyle='#fff';q.lineWidth=30;q.lineJoin='round';q.globalCompositeOperation='source-over';q.stroke();q.fillStyle='#fff';q.fill();g.globalCompositeOperation='destination-over';g.drawImage(m,0,0)}
  const sh=(k,src)=>{const x=gl.createShader(k);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(pr));return false}
  gl.useProgram(pr);
  try{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);[cut,imgs[1]].forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)})}catch{return false}

  /* tiles, ordered so the lowest software layer is drawn first */
  const n=innerWidth<760?180:250, data=new Float32Array(n*n*6); let o=0;
  for(let l=4;l>=0;l--)for(let j=0;j<n;j++)for(let i=0;i<n;i++)if((i+2*j)%5===l){data.set([(i+.5)/n,(j+.5)/n,Math.random(),Math.random(),Math.random(),l],o);o+=6}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  [['a',2,0],['r',3,8],['l',1,20]].forEach(([k,c,off])=>{const x=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(x);gl.vertexAttribPointer(x,c,gl.FLOAT,false,24,off)});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const U={};'res m ea eb c ra rb dpr n ka kb f intro time push s gap rx rz act pulse narrow db small dim sa sb t0 t1'.split(' ').forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  gl.uniform1i(U.t0,0);gl.uniform1i(U.t1,1);gl.uniform1f(U.n,n);

  let W,H,dpr,scenes;
  const fit=()=>{
    W=canvas.clientWidth;H=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(4.2e6/(W*H))));canvas.width=W*dpr;canvas.height=H*dpr;gl.viewport(0,0,canvas.width,canvas.height);
    const phone=W<=760, side=Math.max(H*1.08,W*(phone?1:.66));
    const bw=phone?Math.max(W,H*.634):Math.max(W*.5,H*.634), bh=bw/.634;
    /* between phone and desktop: keep the head below the menu, and the bridge clear of the text */
    const menu=document.querySelector('nav div').getBoundingClientRect(),headY=!phone&&W*.5+side*.11>menu.left-12?Math.max(H*.03,menu.bottom+12-side*.016):H*.03;
    const bx=phone?W*.5-bw*.5:W<1180?Math.min(0,W*.45-bw):0;
    const cs=phone?side:Math.min(Math.max(H*1.02,W*.6),W*.64), foot=(H*.05+cs)/H;
    scenes=[
      {k:0,r:[W*.5-side*.455,phone?H*.065:headY,side,side],e:[0,0],dim:1,s:phone?[.6,.8]:[.64,.88]},
      {k:1,r:[bx,phone?-(bh-H)*.35:-(bh-H)*.32,bw,bh],e:phone?[0,0]:[0,1],dim:1,s:phone?[.3,.58]:[2,3]},
      {k:2,r:[0,0,1,1],e:[0,0],dim:1,s:[2,3]},
      {k:0,r:[phone?W*.5-cs*.455:W-cs*.94,phone?H*.06:H*.05,cs,cs],e:[0,0],dim:1,s:phone?[.36,.6]:[Math.min(.8,foot-.26),Math.min(1.05,foot-.03)]}];
    api.face=scenes[0].r;
    api.pile=phone?{x:W*.5,y:H*.685,s:Math.min(W*.6,H*.29)}:{x:W*.67,y:H*.53,s:Math.min(W*.33,H*.42)};
    gl.uniform2f(U.res,W,H);gl.uniform1f(U.dpr,dpr);gl.uniform1f(U.narrow,phone?1:0);gl.uniform1f(U.small,phone?1:0);api.phone=phone;
  };
  addEventListener('resize',fit);fit();

  let mx=W*.5,my=H*.3,tx=mx,ty=my,push=0,p=0,ex=0,rx=57,rz=-42,prev=performance.now(),born=null;
  addEventListener('pointermove',e=>{const v=Math.hypot(e.clientX-tx,e.clientY-ty);tx=e.clientX;ty=e.clientY;if(!calm)push=Math.max(push,Math.min(1,push+v*.012))},{passive:true});
  api.poke=(x,y)=>{if(calm)return;tx=mx=x;ty=my=y;push=5.5};
  const frame=now=>{
    requestAnimationFrame(frame);
    const dt=clamp(now-prev,4,120);prev=now;
    const k=calm?1:1-Math.exp(-dt/110);
    p+=((calm?Math.round(api.progress):api.progress)-p)*k;ex+=(api.explode-ex)*k;rx+=(api.rx-rx)*k;rz+=(api.rz-rz)*k;
    mx+=(tx-mx)*k;my+=(ty-my)*k;push*=Math.exp(-dt/260);api.push=push;api.mx=mx;api.my=my;
    born??=now;api.intro=calm?1:clamp((now-born)/2400);
    api.view={rx,rz,ex};api.onframe&&api.onframe(p);
    if(api.hidden)return;
    const i=Math.min(2,Math.floor(p)),f=clamp(p-i),A=scenes[i],B=scenes[i+1],it=1-(1-api.intro)**3;
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4fv(U.ra,A.r);gl.uniform4fv(U.rb,B.r);gl.uniform2fv(U.sa,A.s);gl.uniform2fv(U.sb,B.s);gl.uniform2fv(U.ea,A.e);gl.uniform2fv(U.eb,B.e);
    gl.uniform1f(U.ka,A.k);gl.uniform1f(U.kb,B.k);gl.uniform1f(U.f,f);gl.uniform1f(U.db,i===0?1:0);gl.uniform1f(U.intro,it);gl.uniform1f(U.time,now/1000);
    gl.uniform2f(U.m,mx,my);gl.uniform1f(U.push,push);gl.uniform1f(U.dim,(A.dim+(B.dim-A.dim)*f)*(api.shade??1));
    gl.uniform2f(U.c,api.pile.x,api.pile.y);gl.uniform1f(U.s,api.pile.s);gl.uniform1f(U.gap,api.pile.s*(.07+.36*ex));
    gl.uniform1f(U.rx,rx*Math.PI/180);gl.uniform1f(U.rz,rz*Math.PI/180);gl.uniform1f(U.act,api.active);gl.uniform1f(U.pulse,api.pulse);
    gl.drawArrays(gl.POINTS,0,n*n);
  };
  requestAnimationFrame(frame);api.ok=true;return true;
};
api.ready=start().then(ok=>{if(!ok)document.documentElement.classList.add('flat');return ok});
return api;
})();
