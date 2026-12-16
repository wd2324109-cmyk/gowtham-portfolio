{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,calm?Math.min(ms,120):ms));
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=x=>x*x*(3-2*x);
const F=window.Field;

/* ---------- smooth scroll ---------- */
let lenis=null;
if(window.Lenis&&!calm){lenis=new Lenis({lerp:.1,anchors:true});const tick=t=>{lenis.raf(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const glide=y=>lenis?lenis.scrollTo(y):scrollTo({top:y,behavior:calm?'auto':'smooth'});

/* ---------- opening ---------- */
$('h1').innerHTML=[...'Gowtham G'].map((c,i)=>`<span aria-hidden="true" data-c="${c}" style="--i:${i}"></span>`).join('')+'<b class="real">Gowtham G</b>';
const title=$('h1');
const fitTitle=()=>{title.style.setProperty('--fit','100px');const w=$$('span',title).reduce((s,x)=>s+x.getBoundingClientRect().width,0);title.style.setProperty('--fit',(document.documentElement.clientWidth*.965/w*100).toFixed(1)+'px')};
document.fonts.ready.then(fitTitle); addEventListener('resize',fitTitle);
F.ready.then(()=>document.documentElement.classList.add('ready'));
const line=$('#say p'); line.innerHTML=line.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');
const words=$$('span',line);

/* ---------- work: five stops on a model railway ---------- */
const stops=[
 ['Kongu','B.Sc. Computer Systems and Design','Kongu Engineering College','2020 to 2024',2020],
 ['TVS','Java Developer Trainee','TVS Supply Chain Solutions','2024 to 2025',2024,['Developed and maintained web applications in Java SE and Java EE, with business logic and database integration.','Built REST APIs and microservices with Spring Boot and Spring MVC, using Spring Security for authentication and authorization.','Managed CRUD operations, optimised queries and migrated data in MySQL and PostgreSQL with Hibernate and JDBC.']],
 ['MCA','Master of Computer Applications','Erode Sengunthar Engineering College','2024 to 2026',2024],
 ['Intern','Intern, Administration and Quality Assurance','Tamilnadu Model School','February to June 2026',2026,['Verified student admission records and supporting documents for accuracy and completeness.','Helped the quality team keep documents and data up to standard.']],
 ['Now','Program Associate','Tamilnadu Model School','June 2026 to now',2026,['I develop, test, deploy and maintain the student admissions portal, from the interface to the database.','Its API has 49 endpoints, and a test checks who may call each one.','You can try a small version of it under Projects.']]];
$('.stops').innerHTML=stops.map(([s,t,o,d,y,li],i)=>`<article class="stop${i?'':' on'}"><h3>${t}</h3><p class="at">${o}</p><p>${d}</p>${li?`<ul>${li.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}</article>`).join('');
$('.halts').innerHTML=stops.map(([s],i)=>`<button data-i="${i}">${s}</button>`).join('');
const year=$('.year'); year.innerHTML=[...'2020'].map(()=>`<span><b>${[...'0123456789'].map(d=>`<i>${d}</i>`).join('')}</b></span>`).join('');
const digits=$$('b',year), setYear=y=>[...String(y)].forEach((d,i)=>digits[i].style.transform=`translateY(${-10*d}%)`);
const halts=$$('.halts button'), told=$$('.stop'); let stop=-1, rail=null;

/* ---------- one scroll reader drives everything ---------- */
const S=Object.fromEntries(['top','say','work','journey','stack','project','skills','contact'].map(id=>[id,$('#'+id)]));
const floorBox=$('.floors');floorBox.innerHTML=['Interface','API','Security','Data access','Database'].map((n,i)=>`<button data-i="${i}">${n}</button>`).join('');const levels=$$('button',floorBox);
const toFloor=i=>glide(top0(S.stack)+(S.stack.offsetHeight-innerHeight)*(i+1.5)/6);
floorBox.addEventListener('click',e=>{const b=e.target.closest('button');if(b)toFloor(+b.dataset.i)});
let tower=null;const caps=$$('.cap'), links=$$('nav div a'), parts=links.map(l=>$(l.hash));
let spin=-42, tilt=57, at=0; const page=document.documentElement;
const read=()=>{
  const h=innerHeight, top=el=>el.getBoundingClientRect().top, enter=(el,a=0,b=1)=>clamp((1-top(el)/h-a)/(b-a));
  const a=ease(clamp(scrollY/h/.95)), b=ease(enter(S.work,0,1)), c=ease(enter(S.stack,.05,1)), d=enter(S.contact,.1,1);
  F.progress=.5*a+.5*b+c+(c>=1?d:0);
  const past=S.skills.getBoundingClientRect().bottom>=h;F.hidden=(top(tower?S.journey:S.project)<=0&&past)||(top(S.journey)<=0&&S.journey.getBoundingClientRect().bottom>=h);page.classList.toggle('bare',!!tower&&F.hidden);

  const q=clamp(-top(S.say)/(S.say.offsetHeight-h)); words.forEach((w,i)=>w.classList.toggle('in',q*1.25>=(i+.5)/words.length));

  const J=clamp(-top(S.journey)/(S.journey.offsetHeight-h)), u=J*5, now=Math.min(4,Math.floor(u)+(u%1>.8?1:0)); rail&&rail.set(J);
  if(now!==stop){stop=now;told.forEach((x,i)=>x.classList.toggle('on',i===now));halts.forEach((x,i)=>i===now?x.setAttribute('aria-current','step'):x.removeAttribute('aria-current'));setYear(stops[now][4]);queueMicrotask(()=>showToy())}

  /* the page colour behind the tiles: blue, then white for the bridge, yellow for the layers, blue again */
  page.style.background=top(S.contact)<h?'var(--blue)':top(S.stack)<h?'var(--sun)':`color-mix(in srgb,#fff ${Math.round(b*100)}%,var(--blue))`;
  const T=clamp(-top(S.stack)/(S.stack.offsetHeight-h))*6, step=Math.min(5,Math.floor(T));
  if(step!==at){caps[at].classList.remove('on');caps[step].classList.add('on');at=step;levels.forEach((b,i)=>i===step-1?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
  tower&&tower.set(step);F.explode=ease(clamp(T/.9)); F.active=step-1; F.rz=spin+T*6; F.rx=tilt;

  let here=-1; parts.forEach((p,i)=>{if(top(p)<h*.4)here=i}); links.forEach((l,i)=>l.classList.toggle('on',i===here));
};
addEventListener('scroll',read,{passive:true}); addEventListener('resize',read); read(); F.ready.then(read);

/* five giant toys, five stamps */
const toyNames=['Topple the giant books','Open the giant parcel','Toss the giant cap','Check the giant clipboard','Borrow the giant pencil'];
const toyBtn=$('#toy'), stampNote=$('#stamps'), punch=$('.punch'), got=new Set();punch.innerHTML='<i></i>'.repeat(5);
const showToy=()=>{toyBtn.textContent=toyNames[Math.max(0,stop)];stampNote.textContent=got.size===5?'Ticket full!':`${got.size} of 5 stamps`};
const playToy=i=>{if(!rail)return;rail.play(i);if(got.has(i))return;got.add(i);
  setTimeout(()=>{halts[i].classList.add('got');$$('i',punch)[i].classList.add('got');showToy();if(got.size===5){stampNote.textContent='Ticket full! You have seen my whole journey.';toot();rail.finale()}},calm?0:i===4?2600:1100)};
toyBtn.onclick=()=>playToy(Math.max(0,stop));
/* a small steam whistle, made from three notes; only ever heard after a press */
let sound=null;const toot=()=>{rail&&rail.toot();try{sound??=new (window.AudioContext||window.webkitAudioContext)();sound.resume();const t=sound.currentTime+.02;
  for(const [s,l] of [[0,.16],[.24,.6]])for(const f of [587,740,880]){const o=sound.createOscillator(),g=sound.createGain();o.type='triangle';o.frequency.setValueAtTime(f*.94,t+s);o.frequency.linearRampToValueAtTime(f,t+s+.06);g.gain.setValueAtTime(0,t+s);g.gain.linearRampToValueAtTime(.035,t+s+.04);g.gain.setValueAtTime(.035,t+s+l*.7);g.gain.linearRampToValueAtTime(0,t+s+l);o.connect(g).connect(sound.destination);o.start(t+s);o.stop(t+s+l+.02)}}catch{}};
$('#toot').onclick=toot;
/* hold to drive: the page itself is the throttle */
{const b=$('#drive');let on=false,v=0,prev=0;
 const roll=t=>{const dt=Math.min(50,t-prev);prev=t;v+=((on?innerHeight*.00068:0)-v)*(1-Math.exp(-dt/(on?420:200)));const end=top0(S.journey)+S.journey.offsetHeight-innerHeight-2,y=Math.min(end,scrollY+v*dt);
   if(y>=end)on=false;if(on||v>.02){lenis?lenis.scrollTo(y,{immediate:true}):scrollTo(0,y);requestAnimationFrame(roll)}else{v=0;b.classList.remove('on')}};
 const go=()=>{if(on)return;on=true;if(!b.classList.contains('on')){b.classList.add('on');prev=performance.now();requestAnimationFrame(roll)}},halt=()=>on=false;
 b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);go()});for(const n of ['pointerup','pointercancel','blur'])b.addEventListener(n,halt);
 b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();go()}});b.addEventListener('keyup',halt);b.addEventListener('contextmenu',e=>e.preventDefault())}
$('#ticket').onclick=async e=>{const b=e.currentTarget;if(b.classList.contains('torn'))return;b.classList.add('torn');toot();await wait(520);glide(top0(S.journey)+innerHeight*.12);setTimeout(()=>b.classList.remove('torn'),3500)};
$('.halts').addEventListener('click',e=>{const b=e.target.closest('button');if(b)glide(top0(S.journey)+(S.journey.offsetHeight-innerHeight)*(+b.dataset.i+.12)/5)});
const top0=el=>el.getBoundingClientRect().top+scrollY;

/* ---------- layer model: labels, drag, request ---------- */
const scene=$('.scene'), stage=$('.stage');
const tags=['Interface','API','Security','Data access','Database'].map(n=>{const t=document.createElement('span');t.className='tag';t.textContent=n;t.setAttribute('aria-hidden','true');stage.append(t);return t});
F.onframe=p=>{
  if(tower||F.phone||!F.pile)return; const v=F.view,s=F.pile.s,g=s*(.07+.36*v.ex),show=p>1.9&&p<2.05&&v.ex>.5;
  const cz=Math.cos(v.rz*Math.PI/180),sz=Math.sin(v.rz*Math.PI/180),cx=Math.cos(v.rx*Math.PI/180),sx=Math.sin(v.rx*Math.PI/180);
  tags.forEach((t,i)=>{t.style.opacity=show?(F.active<0||F.active===i?1:.65):0; if(!show)return;
    let best=[-1e9,0]; for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
      let x=a*s,y=b*s,z=(2-i)*g; if(F.active===i){x-=.2*s;y+=.07*s}
      const X=x*cz-y*sz,Y=x*sz+y*cz,k=1900/(1900-(Y*sx+z*cx)),px=F.pile.x+X*k,py=F.pile.y+(Y*cx-z*sx)*k; if(px>best[0])best=[px,py]}
    t.style.transform=`translate(${best[0]+14}px,${best[1]-12}px)`});
};
let drag=null;
scene.addEventListener('pointerdown',e=>{if(tower)return;drag={x:e.clientX,y:e.clientY,z:spin,r:tilt};scene.setPointerCapture(e.pointerId)});
scene.addEventListener('pointermove',e=>{if(!drag)return;spin=drag.z-(e.clientX-drag.x)*.4;tilt=clamp(drag.r-(e.clientY-drag.y)*.2,30,78);read()});
for(const n of ['pointerup','pointercancel'])scene.addEventListener(n,()=>drag=null);

const log=$('#log'), send=$('#send'), says=['Click received','GET /gowtham','Allowed in','Looking up the row','Found it'];
const slide=(a,b,ms)=>new Promise(done=>{const st=performance.now();const f=()=>{const q=clamp((performance.now()-st)/ms);F.pulse=a+(b-a)*ease(q);q<1?setTimeout(f,16):done()};f()});
const sneak=$('#sneak'), tell=t=>log.textContent=t;
const errand=async k=>{send.disabled=sneak.disabled=true;await tower[k](tell);send.textContent='Send it again';send.disabled=sneak.disabled=false};
sneak.onclick=()=>errand('sneak');
send.onclick=async()=>{
  if(tower)return errand('send');
  send.disabled=true;
  for(let i=0;i<5;i++){await slide(i-1,i,calm?1:320);log.textContent=says[i];await wait(340)}
  log.textContent='Sending it back';await slide(4,-1.6,calm?1:1000);F.pulse=-9;
  log.textContent='200 OK: Gowtham G, Erode, Tamil Nadu';send.textContent='Send it again';send.disabled=false;
};

/* ---------- project titles ---------- */
const hop=(s,h=.16)=>{if(calm||s.busy)return;s.busy=1;s.animate([{transform:'none'},{transform:'scale(1.12,.82)',offset:.18},{transform:`translateY(${-h}em) rotate(${(Math.random()*14-7).toFixed(1)}deg) scale(.96,1.08)`,offset:.5},{transform:'scale(1.06,.92)',offset:.82},{transform:'none'}],{duration:620,easing:'ease-out'}).onfinish=()=>s.busy=0};
$$('.hops').forEach(h=>{const w=h.dataset.word,eyes=h.classList.contains('eyes');h.setAttribute('aria-label',w);
  /* the moving letters are drawn by CSS; the real word lies over them, so it can be selected, copied and found */
  h.innerHTML=[...w].map(c=>`<span aria-hidden="true" data-c="${eyes&&c==='i'?'\u0131':c}">${eyes&&c==='i'?'<i class="eye"></i>':''}</span>`).join('')+`<b class="real">${w}</b>`;
  let over=null;h.addEventListener('pointermove',e=>{if(e.buttons)return;const s=$$(':scope>span',h).find(x=>{const r=x.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right});if(s&&s!==over)hop(s);over=s});h.addEventListener('pointerleave',()=>over=null);h.addEventListener('click',()=>String(getSelection())||$$(':scope>span',h).forEach((s,i)=>setTimeout(()=>hop(s,.22),i*45)))});
const eyes=$$('.eye'), eyeWord=$('.eyes');
addEventListener('pointermove',e=>{const b=eyeWord.getBoundingClientRect();if(b.bottom<-200||b.top>innerHeight+200)return;eyes.forEach(x=>{const r=x.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,l=Math.hypot(dx,dy)||1,k=Math.min(1,l/90)*.042;x.style.setProperty('--ex',(dx/l*k).toFixed(3)+'em');x.style.setProperty('--ey',(dy/l*k).toFixed(3)+'em')})},{passive:true});
if(!calm)setInterval(()=>{eyeWord.classList.add('blink');setTimeout(()=>eyeWord.classList.remove('blink'),130)},4200);
{const a=$('.hops:not(.eyes)>span');a.insertAdjacentHTML('beforeend','<button class="cap-hat" aria-label="Toss the graduation cap"><svg viewBox="0 0 100 62"><path d="M22 30v17c0 12 56 12 56 0V30" fill="#0e1a4a"/><path d="M50 4 98 24 50 44 2 24z" fill="#15256a"/><path d="M50 24 86 30v20" fill="none" stroke="#ffc933" stroke-width="4"/><circle cx="86" cy="53" r="5" fill="#ffc933"/></svg></button>');a.removeAttribute('aria-hidden');
 const hat=$('.cap-hat');hat.addEventListener('click',e=>{e.stopPropagation();calm||hat.animate([{transform:'rotate(-14deg)'},{transform:'translate(.15em,-.85em) rotate(340deg)',offset:.5,easing:'ease-in'},{transform:'rotate(706deg)'}],{duration:1300,easing:'cubic-bezier(.2,.7,.4,1)'})})}

/* ---------- home: stickers, sunglasses, a name that hops ---------- */
const art3={
 train:'<path d="M14 62V30q0-6 6-6h30v-8h14v8h22V12h26v50z" fill="#ff6b4a"/><path d="M90 20h16v16H90z" fill="#dce8ff"/><path d="M14 40h74v7H14z" fill="#ffc933"/><path d="M8 62h108v9H8z" fill="#0e1a4a"/><path d="M47 8h20v8H47zM10 34h6v12h-6z" fill="#0e1a4a"/><g fill="#2746f0" stroke="#0e1a4a" stroke-width="4"><circle cx="30" cy="74" r="11"/><circle cx="58" cy="74" r="11"/><circle cx="94" cy="72" r="14"/></g><circle cx="94" cy="72" r="4" fill="#ffc933"/>',
 tower:'<path d="M22 14h64v74H22z" fill="#fff"/><path d="M22 14h64v5H22zM22 29h64v4H22zM22 44h64v4H22zM22 59h64v4H22zM22 73h64v4H22z" fill="#0e1a4a"/><path d="M22 19h64v10H22z" fill="#9cc4ff"/><path d="M22 33h64v11H22z" fill="#ffe2a0"/><path d="M22 48h64v11H22z" fill="#ff8c6e"/><path d="M22 63h64v10H22z" fill="#93d6a0"/><path d="M22 77h64v11H22z" fill="#2746f0"/><path d="M86 8h17v80H86z" fill="#dce8ff" stroke="#0e1a4a" stroke-width="4"/><path d="M88 46h13v15H88z" fill="#ff6b4a"/><path d="M32 2h34v10H32z" fill="#ffc933"/><g fill="#0e1a4a"><circle cx="40" cy="23" r="3"/><circle cx="66" cy="38" r="3"/><circle cx="50" cy="53" r="3"/></g>',
 hall:'<path d="M8 8h104v54H8z" fill="#dca068"/><path d="M14 14h92v42H14z" fill="#0e1a4a"/><path d="M26 26h34M26 36h24" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="m70 34 9 10 17-21" fill="none" stroke="#ffc933" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 64h64v9H28z" fill="#ff6b4a"/><path d="M34 73h7v17h-7zM79 73h7v17h-7z" fill="#0e1a4a"/><path d="M48 56h24v8H48z" fill="#fff"/><path d="M48 56h24v4H48z" fill="#2746f0"/>',
 depot:'<path d="M14 24 60 6l46 18v60H14z" fill="#dca068"/><path d="M60 42v46L14 78V24z" fill="#e9b581"/><path d="M60 42 106 24v54L60 88z" fill="#c9854b"/><path d="M14 24 60 6l46 18-46 18z" fill="#f6cf9f"/><path d="m34 16 46 18v18l-10 4V38L24 20z" fill="#ff6b4a"/><path d="M22 60l18 5v9l-18-5z" fill="#fff"/>',
 box:'<path d="M42 30V18q0-8 8-8h20q8 0 8 8v12" fill="none" stroke="#0e1a4a" stroke-width="8"/><path d="M12 30h96v54q0 4-4 4H16q-4 0-4-4z" fill="#ff6b4a"/><path d="M8 28h104v18H8z" fill="#ffc933"/><path d="M50 40h20v16H50z" fill="#0e1a4a"/><path d="M24 62h24v15H24z" fill="#fff"/><path d="M72 62h24v15H72z" fill="#dce8ff"/><path d="m32 66-4 4 4 4M40 66l4 4-4 4" fill="none" stroke="#2746f0" stroke-width="3"/><path d="M78 70h12" stroke="#2746f0" stroke-width="4"/>',
 card:'<path d="M8 14h104v70H8z" fill="#fff"/><path d="M8 14h104v7H8zM8 77h104v7H8z" fill="#dce8ff"/><path d="M64 28v42" stroke="#9db4f5" stroke-width="3"/><path d="M18 34h36M18 46h36M18 58h24" stroke="#0e1a4a" stroke-width="4" stroke-linecap="round"/><path d="M82 27h22v25H82z" fill="#ffc933"/><circle cx="93" cy="39" r="7" fill="#ff6b4a"/><path d="M74 62h28M74 70h20" stroke="#2746f0" stroke-width="4" stroke-linecap="round"/>'};
/* name, drawing, where it leads, place on a wide screen, place on a phone, tilt, what he says */
const sheet=[
 ['Train ride','train',()=>S.journey,'5%','13%','79%','9.5%',-9,'All aboard! My work and study, by train.'],
 ['Tower','tower',()=>S.stack,'21%','20%','80%','min(47%,100% - 400px)',7,'Five floors, and one very strict guard.'],
 ['Toolbox','box',()=>S.skills,'18.5%','42%','2%','51%',-5,'Everything in there, you can throw.'],
 ['Classroom','hall',()=>office,'67%','14%','26%','min(60%,100% - 318px)',8,'Help Meena, Arun and Kavya get a seat.'],
 ['Warehouse','depot',()=>planBox,'82%','21%','77%','min(61%,100% - 300px)',-7,'Pick an order and I’ll deliver it.'],
 ['Postcard','card',()=>S.contact,'60.5%','58%','51%','min(62%,100% - 302px)',6,'Write to me. I do read them.']];
const pad=$('.stickers'), tidy=$('#tidy'); let eyesMode='',eyesTill=0; const look=(m,ms=1400)=>{eyesMode=m;eyesTill=performance.now()+ms};
pad.innerHTML=sheet.map(([n,k,,x,y,px,py],i)=>`<button class="stick" style="--i:${i};--x:${x};--y:${y};--px:${px};--py:${py}"><span><i><svg viewBox="0 0 120 94" aria-hidden="true">${art3[k]}</svg><b>${n}</b></i></span></button>`).join('');
const sticks=$$('.stick',pad).map((el,i)=>{
  const s={x:0,y:0,vx:0,vy:0,r:sheet[i][7],turn:0}, rest=sheet[i][7]; let from=null,live=false,last=0,far=0;
  const draw=()=>el.style.transform=`translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) rotate(${(s.r+s.turn).toFixed(2)}deg)`; draw();
  /* thrown stickers slide, bounce off the edges and stop */
  const step=t=>{const dt=clamp(t-last,1,50)/16.7;last=t;
    if(!from){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=.92**dt;s.vy*=.92**dt;s.r+=s.vx*.12*dt;
      const l=el.offsetLeft,t0=el.offsetTop,W=pad.clientWidth-el.offsetWidth,H=pad.clientHeight-el.offsetHeight,x=clamp(l+s.x,0,W),y=clamp(t0+s.y,F.phone?70:0,H);
      if(x!==l+s.x){s.x=x-l;s.vx*=-.5}if(y!==t0+s.y){s.y=y-t0;s.vy*=-.5}}
    s.turn+=((from?clamp(s.vx*1.4,-22,22):0)-s.turn)*(1-.8**dt);draw();
    if(from||Math.abs(s.vx)+Math.abs(s.vy)>.15||Math.abs(s.turn)>.2)requestAnimationFrame(step);else live=false};
  const wake=()=>{if(!live){live=true;last=performance.now();requestAnimationFrame(step)}};
  el.addEventListener('pointerdown',e=>{if(e.button)return;from={x:e.clientX-s.x,y:e.clientY-s.y,px:e.clientX,py:e.clientY,t:performance.now()};far=0;s.vx=s.vy=0;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!from)return;const nx=e.clientX-from.x,ny=e.clientY-from.y,now=performance.now(),dt=Math.max(1,(now-from.t)/16.7);far=Math.max(far,Math.hypot(e.clientX-from.px,e.clientY-from.py));if(far<7)return;
    if(!el.classList.contains('held')){el.classList.add('held');look('wide',1e9)}
    s.vx+=((nx-s.x)/dt-s.vx)*.5;s.vy+=((ny-s.y)/dt-s.vy)*.5;s.x=nx;s.y=ny;from.t=now;draw();wake()});
  const drop=()=>{if(!from)return;from=null;setTimeout(()=>far=0,60);if(el.classList.contains('held')){el.classList.remove('held');tidy.hidden=false;look('happy');if(calm)s.vx=s.vy=0;wake()}};
  el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop);
  el.addEventListener('click',()=>{if(far>=7){far=0;return}const t=sheet[i][2]();look('wink');glide(top0(t)-(t===office||t===planBox?(F.phone?80:100):0))});
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!from&&mini&&mini.landed&&scrollY<innerHeight*.3)speak(sheet[i][8],2600)});
  return {home:()=>{const a=el.style.transform;Object.assign(s,{x:0,y:0,vx:0,vy:0,r:rest,turn:0});draw();if(!calm)el.animate([{transform:a},{transform:el.style.transform}],{duration:650,easing:'cubic-bezier(.34,1.4,.64,1)'})}};
});
tidy.onclick=()=>{sticks.forEach(s=>s.home());tidy.hidden=true;look('happy')};

/* the letters hop, all but the one he is standing on */
let grumble=0;const hopName=e=>{const s=e.target.closest('h1 span');if(!s||!document.documentElement.classList.contains('ready'))return;
  const b=s.getBoundingClientRect(),m=meBox.getBoundingClientRect(),x=m.left+m.width/2;
  if(mini&&x>b.left-6&&x<b.right+6&&scrollY<innerHeight*.5){const t=performance.now();if(t-grumble>6000){grumble=t;speak('Careful, I’m standing on this one!',2400)}return}hop(s,.13)};
title.addEventListener('pointerover',hopName);title.addEventListener('pointerdown',hopName);

/* a little display in each lens: it says hi, then two eyes follow the pointer */
{const c=$('#shades'),g=c.getContext('2d'),BOX=[440,170,370,230],LENS=[[540,313,-13],[703,258,-13]],CO=10,RO=6,P=10.6;
 const pic={H:['1...1','1...1','11111','1...1','1...1','1...1'],I:['111','.1.','.1.','.1.','.1.','111'],eye:['.11.','1111','1111','.11.'],wide:['.1111.','11..11','11..11','11..11','11..11','.1111.'],happy:['..11..','.1111.','11..11'],shut:['11111']};
 let px=innerWidth/2,py=innerHeight*.4,blink=0,next=3200,born=0,glance=[0,0],moved=-1e9,drawn='',shown=0;
 addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;moved=performance.now()},{passive:true});
 const paint=now=>{requestAnimationFrame(paint);if(!F.ok||!F.face||scrollY>innerHeight*.3){if(shown){c.style.opacity=shown=0}return}
  if(!born){if(F.intro<1)return;born=now}
  const [fx,fy,side]=F.face,u=side/1440,d=Math.min(devicePixelRatio||1,2),W=BOX[2]*u,H=BOX[3]*u;
  const cx=fx+620*u,cy=fy+286*u,near=Math.exp(-((F.mx-cx)**2+(F.my-cy)**2)/22000);
  const o=clamp((now-born)/300)*clamp(1-scrollY/(innerHeight*.05))*clamp(1-(F.push||0)*near*2.2);c.style.opacity=o.toFixed(2);shown=o;if(!o)return;
  if(now-moved>2500&&now>next-400&&!calm)glance=[Math.round(Math.random()*4-2),Math.round(Math.random()*2-1)];
  if(now>next){blink=now+130;next=now+2200+Math.random()*3200}
  const idle=now-moved>2500,ox=idle?glance[0]:Math.round(clamp((px-cx)/(innerWidth*.16),-1,1)*3),oy=idle?glance[1]:Math.round(clamp((py-cy)/(innerHeight*.28),-1,1));
  const mode=now-born<1900?'hi':now<eyesTill?eyesMode:'',k=[mode,ox,oy,now<blink&&!calm,W|0,d].join();if(k===drawn)return;drawn=k;
  c.width=W*d;c.height=H*d;c.style.cssText=`width:${W}px;height:${H}px;transform:translate(${fx+BOX[0]*u}px,${fy+BOX[1]*u}px);opacity:${o}`;g.scale(d*u,d*u);g.translate(-BOX[0],-BOX[1]);
  LENS.forEach(([x,y,a],i)=>{const name=mode==='hi'?'HI'[i]:mode==='wide'?'wide':mode==='happy'?'happy':mode==='wink'?(i?'shut':'eye'):now<blink&&!calm?'shut':'eye',p=pic[name];
   const w=p[0].length,h=p.length,sx=Math.round((CO-w)/2)+(mode==='hi'||mode==='wide'||mode==='happy'?0:ox),sy=Math.round((RO-h)/2)+(mode==='hi'||mode==='wide'?0:oy);
   g.save();g.translate(x,y);g.rotate(a*Math.PI/180);
   for(let r=0;r<RO;r++)for(let q=0;q<CO;q++){const on=p[r-sy]?.[q-sx]==='1';g.fillStyle=on?'#ffc933':'#ffffff12';g.beginPath();g.arc((q-(CO-1)/2)*P,(r-(RO-1)/2)*P,on?4.5:2.2,0,7);g.fill()}
   g.restore()})};
 requestAnimationFrame(paint);
 S.top.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a,h1'))setTimeout(()=>look('wide',1300),250)})}

/* ---------- admissions portal: a small version of the seat workflow ----------
   each state: seat look, wording, who decides next, and the moves open to them */
const flow={
 waiting:['kept','On the waiting list. A seat is kept while the headmaster asks the family.','Headmaster',[['Willing','selected'],['Not willing','unwilling']]],
 selected:['held','Selected. The seat is held until the student arrives.','Headmaster',[['Joined','joined'],['Did not join','absent']]],
 unwilling:['','Not willing, so the seat is free for someone else.','Headmaster',[['Reconsider','waiting']]],
 absent:['held','Reported as not joined. The seat stays held until that is approved.','Regional coordinator',[['Approve','released']]],
 released:['','Not joining, approved. The seat is vacant again.','Headmaster',[['Reconsider','waiting']]],
 joined:['joined','Joined, and the seat is taken.','Headmaster',[['Request transfer certificate','tc1']]],
 tc1:['joined','Transfer certificate requested. The student keeps the seat for now.','Regional coordinator',[['Approve','tc2'],['Reject','joined']]],
 tc2:['joined','Approved by the regional coordinator.','State coordinator',[['Approve','tc3'],['Reject','joined']]],
 tc3:['joined','Approved by the state coordinator.','Enrollment team',[['Issue certificate','left']]],
 left:['','Transfer certificate issued. The seat is vacant again.','',[['Start again','waiting']]]};
const pupils=[['Meena','waiting',5,'#ff6b4a','#a9714b'],['Arun','selected',2,'#35a268','#8d5c3b'],['Kavya','joined',8,'#8a5cf0','#b57f5c']].map(([name,at,seat,c,s])=>({name,at,seat,c,s}));
const others={0:['#2746f0','#b57f5c'],3:['#0e1a4a','#8d5c3b'],6:['#ff6b4a','#b57f5c'],7:['#35a268','#a9714b'],11:['#2746f0','#8d5c3b']};
let hall=null;const nameBox=$('.names');nameBox.innerHTML=pupils.map(p=>`<span>${p.name}</span>`).join('');const nameTags=$$('span',nameBox);
const seats=$('.seats'), office=$('.office'), moves=$('.moves'), logList=$('.log ol'); let who=0, notes=['Kavya joined','Arun selected','Meena added to the waiting list'];
seats.innerHTML=Array.from({length:12},(_,i)=>{const o=others[i],p=pupils.find(x=>x.seat===i);return `<div class="seat${o?' joined':''}${p?' mine':''}" style="--c:${(o||[p?.c])[0]};--s:${o?o[1]:p?.s}"><b></b><i></i><span>${p?p.name:''}</span></div>`}).join('');
$('.pupils').innerHTML=pupils.map((p,i)=>`<button data-i="${i}">${p.name}</button>`).join('');
const showPupil=()=>{
  const p=pupils[who],[,text,by,next]=flow[p.at];
  pupils.forEach((x,i)=>{const s=$$('.seat',seats)[x.seat];s.className=`seat mine ${flow[x.at][0]}${i===who?' pick':''}`});
  $$('.pupils button').forEach((b,i)=>b.setAttribute('aria-pressed',i===who));
  $('.now h3').textContent=p.name;$('.now .state').textContent=text;$('.who').textContent=by?`${by} decides`:'All done';
  moves.innerHTML=next.map(([n,to],i)=>`<button class="btn${i?' alt':''}" data-to="${to}">${n}</button>`).join('');
  logList.innerHTML=notes.slice(0,3).map(n=>`<li>${n}</li>`).join('');
  if(hall){pupils.forEach((x,i)=>hall.set(i,x.at,flow[x.at][0]));hall.pick(who);nameTags.forEach((x,i)=>x.classList.toggle('on',i===who))}
  const taken=$$('.seat.joined',seats).length,held=$$('.seat.held,.seat.kept',seats).length;hall&&hall.paint($$('.seat',seats).map(s=>(s.className.match(/kept|held|joined/)||[''])[0]),taken);seats.setAttribute('aria-label',`Classroom of 12 seats: ${taken} joined, ${held} held or kept, ${12-taken-held} vacant`);
};
$('.pupils').addEventListener('click',e=>{const b=e.target.closest('button');if(b){who=+b.dataset.i;showPupil()}});
moves.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=pupils[who],by=flow[p.at][2];
  notes.unshift(`${p.name}: ${b.textContent.toLowerCase()}${by?`, ${by.toLowerCase()}`:''}`);p.at=b.dataset.to;showPupil();$('button',moves).focus({preventScroll:true})});
showPupil();

/* ---------- model warehouse ---------- */
let sent=0;
const goods=['Boxes','Tyres','Drums','Crates','Pipes','Sacks'], stock=goods.map(()=>4); let order=[], busy=false, depot=null;
const floor=$('.floor'), pinBox=$('.pins'); pinBox.innerHTML=goods.map((g,i)=>`<button data-i="${i}"></button>`).join('');
const pins=$$('button',pinBox), said=$('#said'), pick=$('#pick'), lucky=$('#lucky'), steps=$$('.steps li');
const mark=n=>steps.forEach((x,i)=>x.classList.toggle('on',i<n));
const paint=()=>{
  pins.forEach((b,i)=>{b.textContent=F.phone?`${goods[i]} ${stock[i]}`:`${goods[i]}, ${stock[i]} left`;b.setAttribute('aria-label',`${goods[i]}, ${stock[i]} left`);b.setAttribute('aria-pressed',order.includes(i))});
  $('#order').innerHTML=order.length?order.map(i=>`<li>${goods[i]}<button data-i="${i}" aria-label="Remove ${goods[i]}" ${busy?'hidden':''}>Remove</button></li>`).join(''):'<li class="empty">No products yet. Choose a rack in the model.</li>';
  pick.disabled=busy||!order.length;lucky.disabled=busy;if(!busy)mark(order.length?1:0);if(depot){depot.select(order);if(!busy)depot.stock(stock)}
};
const toggle=i=>{
  if(busy)return;
  if(order.includes(i))order=order.filter(x=>x!==i);
  else if(order.length>2){said.textContent='One pick carries three products. Remove one first.';return}
  else if(!stock[i]){stock[i]=4;said.textContent=`${goods[i]} had run out, so the rack was refilled.`;paint();return}
  else order.push(i);
  said.textContent=order.length?'Ready to schedule.':'Choose a rack to begin.';paint();
};
pinBox.addEventListener('click',e=>{const b=e.target.closest('button');if(b)toggle(+b.dataset.i)});
$('#order').addEventListener('click',e=>{const b=e.target.closest('button');if(b)toggle(+b.dataset.i)});
lucky.onclick=()=>{if(busy)return;order=goods.map((_,i)=>i).filter(i=>stock[i]).sort(()=>Math.random()-.5).slice(0,3);if(!order.length){stock.fill(4);order=[0,2,4]}paint();pick.onclick()};
pick.onclick=async()=>{
  busy=true;paint();mark(2);
  const route=[...order].sort((a,b)=>b%3-a%3), x=i=>75+(i%3)*140, D=depot||{move:()=>wait(200),take:()=>wait(200),load:()=>wait(200),leave:()=>wait(200),back:()=>wait(200)};
  for(const [n,i] of route.entries()){
    said.textContent=`Going to ${goods[i].toLowerCase()}.`;
    await D.move(x(i),200);await D.move(x(i),i<3?142:258);await D.take(i,stock[i],n);stock[i]--;paint();await D.move(x(i),200);
  }
  mark(3);said.textContent='All picked. Loading the truck.';await D.move(400,200);await D.load();await wait(250);await D.leave();
  depot&&depot.cheer();sent+=route.length;const n=$('#sent');n.textContent=sent;calm||n.animate([{transform:'scale(1.7) rotate(-8deg)'},{transform:'none'}],{duration:600,easing:'cubic-bezier(.34,1.56,.64,1)'});mark(4);said.textContent=`Delivered ${route.length} ${route.length>1?'products':'product'}. Stock is up to date.`;
  await wait(500);await D.back();order=[];busy=false;paint();mark(4);
};
paint(); addEventListener('resize',()=>paint());

/* ---------- miniature Gowtham: where he stands for each part of the page ---------- */
const ruler=document.createElement('canvas').getContext('2d');
/* the line a figure can stand on: the top of a small letter, inside a line of display type */
const perch=(el,ch)=>{const c=getComputedStyle(el),fs=parseFloat(c.fontSize),lh=parseFloat(c.lineHeight)||fs;ruler.font=`${c.fontWeight} ${fs}px "Gabarito"`;const m=ruler.measureText(ch);return (lh-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent-m.actualBoundingBoxAscent};
const mix=(a,b,t)=>a+(b-a)*clamp(t), planBox=$('.plan'), toolbox=$('.box');
const where=()=>{
  const h=innerHeight,w=document.documentElement.clientWidth,ph=F.phone,floorY=h-(ph?6:16),top=e=>e.getBoundingClientRect().top;
  let g;
  if(top(S.contact)<h*.5){const b=hello.getBoundingClientRect(),n=document.createRange();n.selectNodeContents(hello);const q=n.getBoundingClientRect(),fs=parseFloat(getComputedStyle(hello).fontSize),en=hello.lang==='en';
    g={key:'contact'+hello.lang,x:q.right-fs*(en?.27:.45),y:b.top+(en?perch(hello,'o'):b.height*.24),outfit:'suit',left:true,line:'Thanks for walking with me.'};
    /* measured without the folding animation, so he stays put */
    const c={top:card.offsetTop-scrollY,right:card.offsetLeft+card.offsetWidth};if(g.y<(ph?150:190)&&c.top>(ph?110:160))g={key:'card',x:c.right-(ph?60:80),y:c.top+(ph?0:3),left:true,outfit:'suit',line:'Write me a postcard?'};
    else if(g.y<(ph?150:190))g={key:'card',hide:'card',x:c.right-80,y:Math.max(190,c.top),outfit:'suit'}}
  else if(top(S.skills)<h*.5){const b=toolbox.getBoundingClientRect(),lip=ph?160:180;
    g=b.top>=lip&&b.top<h-20?{key:'toolbox',x:b.right-(ph?58:100),y:b.top,outfit:'shirt',left:true,line:ph?'Tap a block, or shake the box.':'Pick one up and throw it.'}
      :b.top<lip?{key:'toolbox',hide:'toolbox',x:b.right-(ph?58:100),y:Math.max(lip,b.top),outfit:'shirt'}:{key:'skillfloor',x:w*(ph?.84:.9),y:floorY,outfit:'shirt'}}
  else if(top(S.project)<h*.5){const b=planBox.getBoundingClientRect(),o=office.getBoundingClientRect(),lip=ph?170:190;
    if(o.top>=lip&&o.top<h-30)g={key:'office',x:mix(o.right-90,o.left+o.width*(ph?.7:.48),1-(o.top-190)/(h-220)),y:o.top,outfit:'suit'};
    else if(o.top<lip&&o.bottom>h*.3)g={key:'office',hide:'office',x:o.left+o.width*(ph?.7:.48),y:Math.max(190,o.top),outfit:'suit'};
    else if(b.top<(ph?170:190)&&b.bottom>h*.42)g={key:'depot',hide:'depot',x:b.left+b.width*(ph?.7:.48),y:Math.max(190,b.top+b.height*.4),outfit:'shirt'};
    else if(b.top>=(ph?170:190)&&b.top<h-30)g={key:'plan',x:mix(b.right-90,b.left+b.width*(ph?.7:.48),1-(b.top-190)/(h-220)),y:b.top,outfit:'shirt'};
    else g={key:'projfloor',x:w*(ph?.84:.9),y:floorY,outfit:'shirt'}}
  else if(top(S.stack)<h*.5){const T=-top(S.stack)/(S.stack.offsetHeight-h);g=tower?{key:'tower',hide:'tower',x:w*(ph?.8:.82),y:h*.6,outfit:'suit'}:{key:'stack',x:w*mix(.1,ph?.85:.44,T),y:floorY,outfit:'suit',line:'Drag the model, it turns.'}}
  else if(top(S.journey)<h*.45)g={key:'train',hide:'train',x:w*.72,y:h*.62,outfit:'shirt'};
  else if(top(S.work)<h*.5)g={key:'work',x:w*mix(ph?.2:.08,ph?.8:.4,(h*.5-top(S.work))/(h*1.1)),y:floorY,outfit:'shirt',line:'Got your ticket? The train leaves from here.'};
  else if(scrollY>h*.42)g={key:'say',x:w*mix(ph?.14:.07,ph?.86:.5,(scrollY-h*.42)/(S.say.offsetHeight-h*.3)),y:floorY,outfit:'suit'};
  else{const a=$$('span',title),o=a[1].getBoundingClientRect(),m=a[2].getBoundingClientRect(),b=title.getBoundingClientRect();g={key:'name',x:mix(o.left+o.width/2,m.left+m.width*.6,scrollY/(h*.36)),y:b.top+perch(title,'o'),outfit:'suit',line:'Move a sticker, or scroll and I’ll walk you through.'}}
  if(rail)rail.rider=g.hide==='train'; if(depot)depot.boss=g.hide==='depot'; if(hall)hall.me=g.hide==='office'; if(tower)tower.me=g.hide==='tower';
  talk(g); return g;
};
const meBox=$('#me'), bubble=$('#me p'); let mini=null, heard=new Set(), hush=0, lastLine='', since=0, sinceKey='';
const speak=(s,ms=3600)=>{bubble.textContent=s;meBox.classList.add('talk');clearTimeout(hush);hush=setTimeout(()=>meBox.classList.remove('talk'),ms)};
/* he says one thing per section, once he has arrived */
const talk=g=>{const t=performance.now();if(g.key!==sinceKey){sinceKey=g.key;since=t;lastLine=g.line||'';meBox.classList.remove('talk')}
  if(g.line&&!heard.has(g.key)&&t-since>700&&mini&&mini.landed){heard.add(g.key);speak(g.line);if(/^(name|contact)/.test(g.key))mini.wave()}};
$('#me button').addEventListener('click',()=>{mini&&mini.wave();speak(lastLine||'Hello!')});
const meet=M=>{mini=M.walker(meBox,where)};

/* the models load once the page itself is up */
F.ready.then(()=>import('./mini.js')).then(M=>{
  rail=M.railway($('#rail'));rail.onplay=playToy;rail.ontoot=toot;read();
  try{hall=M.classroom($('#hall'),nameTags);hall.fill(others,pupils);hall.onpick=i=>{who=i;showPupil()};hall.recount=showPupil;$('.room').classList.add('live');showPupil()}catch(e){hall=null;console.error(e)}
  try{tower=M.tower($('#tower'));tags.forEach(t=>t.remove());stage.classList.add('live');sneak.hidden=false;
    $('.cap p').textContent='Keep scrolling and I’ll ride the lift down, floor by floor. Choose a floor to jump to it.';
    tower.onpick=toFloor;read()}catch(e){tower=null;console.error(e)}
  depot=M.warehouse($('#depot'),pins);depot.onpick=toggle;depot.stock(stock);paint();
  setTimeout(()=>meet(M),calm?0:1500);
}).catch(e=>{console.error(e);floor.classList.add('plain')});

/* ---------- skills: group, then s = the school, t = TVS, v = Visibility ---------- */
const skills=[['Java','ltv'],['JavaScript','ls'],['SQL','ls'],['HTML','ls'],['CSS','ls'],['Spring Boot','ft'],['Spring MVC','ft'],['Spring Security','ft'],['React','fs'],['Node.js','fs'],['Express','fs'],['Hono','fs'],['MySQL','dtv'],['PostgreSQL','dts'],['Hibernate','dt'],['JDBC','dt'],['Drizzle ORM','ds'],['AWS Lambda','ds'],['Git','ds'],['Windows','o'],['Linux','o']];
const views={'':['All skills',n=>`${n} skills.`],l:['Languages',n=>`${n} languages.`],f:['Frameworks',n=>`${n} frameworks and libraries.`],d:['Tools, cloud and databases',n=>`${n} tools, cloud services and databases.`],o:['Operating systems',n=>`${n} operating systems.`],s:['Used at the school',n=>`${n} of these are part of my work at Tamilnadu Model School.`],t:['Used at TVS',n=>`${n} of these were part of my work at TVS Supply Chain Solutions.`],v:['Used on Visibility',n=>`${n} of these were part of my work on Visibility.`]};
const ask=$('.ask'), list=$('.list');
/* what each one was for */
const jobs={'Java':'Web applications at TVS, and the back end of Visibility.','JavaScript':'Both ends of the school’s admissions portal.','SQL':'The queries behind the admissions portal.','HTML':'The screens of the admissions portal.','CSS':'The screens of the admissions portal.','Spring Boot':'REST APIs and microservices at TVS.','Spring MVC':'REST APIs and web applications at TVS.','Spring Security':'Sign-in and permissions at TVS.','React':'Every screen of the admissions portal.','Node.js':'Runs the admissions portal’s API.','Express':'The first version of the admissions portal’s API.','Hono':'The admissions portal’s API, in the version for AWS Lambda.','MySQL':'Query tuning and migration at TVS, and the orders on Visibility.','PostgreSQL':'The admissions portal’s database, and data migration at TVS.','Hibernate':'Turned Java objects into rows at TVS.','JDBC':'Database access for Java at TVS.','Drizzle ORM':'Tables and queries for the admissions portal.','AWS Lambda':'Runs a version of the admissions portal’s API.','Git':'Version control for the admissions portal and this website.'};
const card0=document.createElement('p');card0.className='tip';card0.setAttribute('aria-hidden','true');toolbox.append(card0);let tipOn=null,tipEnd=0;
const tipAt=()=>{if(!tipOn)return;if(performance.now()>tipEnd){card0.classList.remove('on');tipOn=null;return}
  const b=toolbox.getBoundingClientRect(),r=tipOn.getBoundingClientRect(),W=toolbox.clientWidth,x=clamp(r.left-b.left+r.width/2-card0.offsetWidth/2,8,Math.max(8,W-card0.offsetWidth-8)),y0=r.top-b.top-card0.offsetHeight-22;
  card0.style.transform=`translate(${x.toFixed(1)}px,${(y0<8?Math.max(8,r.bottom-b.top+4):y0).toFixed(1)}px)`;requestAnimationFrame(tipAt)};
const tip=(b,n)=>{const idle=!tipOn;card0.innerHTML=`<b>${n}</b>${jobs[n]||'Part of my everyday setup.'}`;tipOn=b;tipEnd=performance.now()+6000;card0.classList.add('on');if(idle)tipAt()};
const story=n=>jobs[n]?`${n}: ${jobs[n]}`:`${n}: part of my everyday setup.`;
list.innerHTML=skills.map(([n,w],i)=>`<li class="${w[0]}" data-w="${w}"><button data-i="${i}">${n}</button></li>`).join('');
ask.innerHTML=Object.entries(views).map(([k,[n]])=>`<button data-k="${k}">${n}</button>`).join('');
const blocks=$$('li',list), shake=$('#shake'); let kind='', toys=null;
const filter=k=>{kind=k;let n=0;$$('button',ask).forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
  blocks.forEach(l=>{const ok=l.dataset.w.includes(k);l.classList.toggle('off',!ok);n+=ok});$('#count').textContent=views[k][1](n);toys&&toys.sort(k)};
ask.addEventListener('click',ev=>{const b=ev.target.closest('button');if(b)filter(b.dataset.k)}); filter('');

/* the blocks are real buttons; Matter only decides where each one is */
const toybox=()=>{
  const {Engine,Bodies,Body,Composite,Sleeping}=Matter, engine=Engine.create({enableSleeping:true}); engine.gravity.y=1.25;
  toolbox.classList.add('live'); let W=0,H=0,walls=[],seen=false,held=null,prev=performance.now(),bank=0;const u=16.6;
  const bits=blocks.map(l=>({l,b:$('button',l),body:null,w:0,h:0,slot:null}));
  const lay=()=>{
    const w=toolbox.clientWidth,h=toolbox.clientHeight;if(!w||Math.abs(w-W)<2&&Math.abs(h-H)<2)return;W=w;H=h;Composite.clear(engine.world,false);
    const o={isStatic:true,friction:.6};walls=[Bodies.rectangle(W/2,H+250,W+900,500,o),Bodies.rectangle(-200,H/2-900,400,H+2600,o),Bodies.rectangle(W+200,H/2-900,400,H+2600,o)];
    bits.forEach((t,i)=>{t.w=t.b.offsetWidth;t.h=t.b.offsetHeight;t.slot=null;
      t.body=Bodies.rectangle(clamp(Math.random()*W,t.w/2+4,W-t.w/2-4),-70-i*(F.phone?58:62),t.w,t.h,{chamfer:{radius:Math.min(12,t.h*.25)},restitution:.36,friction:.35,frictionAir:.012,density:.0012,angle:(Math.random()-.5)*.5,sleepThreshold:45});Body.setInertia(t.body,t.body.inertia*3)});
    Composite.add(engine.world,[...walls,...bits.map(t=>t.body)]);if(kind)sort(kind);place()};
  const place=()=>bits.forEach(t=>{const p=t.body.position;t.l.style.transform=`translate(${(p.x-t.w/2).toFixed(1)}px,${(p.y-t.h/2).toFixed(1)}px) rotate(${t.body.angle.toFixed(4)}rad)`});
  const wakeAll=()=>bits.forEach(t=>Sleeping.set(t.body,false));
  const free=t=>{if(!t.slot)return;t.slot=null;Body.setStatic(t.body,false);t.body.collisionFilter.mask=0xFFFFFFFF;Body.setVelocity(t.body,{x:(Math.random()-.5)*5,y:-2});Body.setAngularVelocity(t.body,(Math.random()-.5)*.12)};
  /* matching blocks fly up and line up; the rest stay in the pile */
  const sort=k=>{
    wakeAll();const on=k?bits.filter(t=>t.l.dataset.w.includes(k)):[];bits.forEach(t=>{if(!on.includes(t))free(t)});
    const gap=F.phone?7:14,rows=[[]];let x=0;on.forEach(t=>{if(x+t.w>W-gap*2&&rows.at(-1).length){rows.push([]);x=0}rows.at(-1).push(t);x+=t.w+gap});
    let y=gap+4;rows.forEach(r=>{const w=r.reduce((s,t)=>s+t.w+gap,-gap);let X=(W-w)/2;r.forEach(t=>{t.slot={x:X+t.w/2,y:y+t.h/2};X+=t.w+gap;Body.setStatic(t.body,true);t.body.collisionFilter.mask=0;Body.setAngle(t.body,Math.atan2(Math.sin(t.body.angle),Math.cos(t.body.angle)))});if(r[0])y+=r[0].h+gap})};
  const toss=(t,f=1)=>{if(t.slot)return;Sleeping.set(t.body,false);Body.setVelocity(t.body,{x:(Math.random()-.5)*12*f,y:-(9+Math.random()*7)*f});Body.setAngularVelocity(t.body,(Math.random()-.5)*.35*f)};
  const step=now=>{
    requestAnimationFrame(step);const dt=Math.min(now-prev,400);prev=now;if(!seen)return;
    /* fixed steps only: uneven ones make a crowded box explode */
    for(bank+=dt;bank>=u;bank-=u){
      bits.forEach(t=>{if(t.slot){const p=t.body.position,k=1-Math.exp(-u/130);Body.setPosition(t.body,{x:p.x+(t.slot.x-p.x)*k,y:p.y+(t.slot.y-p.y)*k});Body.setAngle(t.body,t.body.angle*(1-k))}});
      if(held){const t=held.t,p=t.body.position;Sleeping.set(t.body,false);Body.setVelocity(t.body,{x:clamp((held.x-p.x)*.32,-42,42),y:clamp((held.y-p.y)*.32,-42,42)});Body.setAngularVelocity(t.body,t.body.angularVelocity*.86)}
      Engine.update(engine,u)}
    if(!held)bits.forEach(t=>{const a=Math.atan2(Math.sin(t.body.angle),Math.cos(t.body.angle));if(!t.slot&&Math.abs(a)>1.75&&t.body.speed<.4&&t.body.position.y>0){Sleeping.set(t.body,false);Body.setVelocity(t.body,{x:(Math.random()-.5)*3,y:-7});Body.setAngularVelocity(t.body,-a*.075)}});
    /* anything squeezed out is dropped back in */
    bits.forEach(t=>{const p=t.body.position;if(p.y>H+60||p.x<-60||p.x>W+60){Body.setPosition(t.body,{x:W*(.25+Math.random()*.5),y:-80-bits.indexOf(t)*60});Body.setVelocity(t.body,{x:0,y:0})}});place()};
  const at=e=>{const b=toolbox.getBoundingClientRect();return {x:e.clientX-b.left-toolbox.clientLeft,y:e.clientY-b.top-toolbox.clientTop}};
  /* a mouse can carry blocks; on a touch screen a swipe still scrolls the page */
  list.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||e.pointerType!=='mouse'||e.button)return;const t=bits[b.dataset.i],p=at(e);if(t.slot)return;held={t,x:p.x,y:p.y,sx:p.x,sy:p.y};e.preventDefault();b.focus({preventScroll:true})});
  addEventListener('pointermove',e=>{if(held){const p=at(e);held.x=clamp(p.x,8,W-8);held.y=clamp(p.y,-40,H-8);held.far=Math.max(held.far||0,Math.hypot(p.x-held.sx,p.y-held.sy))}},{passive:true});
  addEventListener('pointerup',()=>{if(held){const h=held;held=null;h.t.moved=h.far>8}});addEventListener('pointercancel',()=>held=null);
  new ResizeObserver(lay).observe(toolbox);new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;prev=performance.now()},{rootMargin:'-12% 0px'}).observe(toolbox);
  lay();requestAnimationFrame(step);
  return {sort,hop:i=>{const t=bits[i];if(t.moved){t.moved=false;return false}toss(t,.8);return true},shake:()=>{if(kind)filter('');bits.forEach(t=>toss(t,1.5));calm||toolbox.animate([{transform:'none'},{transform:'translateX(-12px) rotate(-.7deg)'},{transform:'translateX(12px) rotate(.7deg)'},{transform:'translateX(-8px) rotate(-.4deg)'},{transform:'translateX(6px)'},{transform:'none'}],{duration:480})}};
};
list.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const [n,w]=skills[b.dataset.i];if(toys&&!toys.hop(+b.dataset.i))return;$('#count').textContent=story(n);tip(b,n);if(mini&&meBox.style.visibility!=='hidden')mini.wave()});
if(window.Matter&&!calm)document.fonts.ready.then(()=>{toys=toybox();shake.onclick=()=>toys.shake()});else shake.hidden=true;

/* ---------- contact ---------- */
const hi=[['English','Hello','en'],['Tamil','வணக்கம்','ta'],['Hindi','नमस्ते','hi']], lang=$('.lang'), hello=$('#hello'), MAIL='wd2324109@gmail.com';
const greet=i=>{const [,w,l]=hi[i];hello.lang=l;hello.setAttribute('aria-label',w);
  /* only Latin letters can be split: Tamil and Hindi letters join up */
  if(l==='en')hello.innerHTML=[...w].map(c=>`<span aria-hidden="true">${c}</span>`).join('');else hello.textContent=w};
greet(0);
hello.addEventListener('pointerover',e=>{const s=e.target.closest('#hello span');s&&hop(s)});
lang.innerHTML=hi.map(([n],i)=>`<button data-i="${i}" aria-pressed="${!i}">${n}</button>`).join('');
lang.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
  $$('button',lang).forEach(x=>x.setAttribute('aria-pressed',x===b));greet(+b.dataset.i);
  if(!calm)hello.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:900,easing:'cubic-bezier(.16,1,.3,1)'})});

/* the time where I am */
const clock=$('.clock'), tellTime=()=>{const f=o=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',...o}).format(new Date()),h=+f({hour:'2-digit',hourCycle:'h23'});
  $('span',clock).textContent=`It’s ${f({hour:'numeric',minute:'2-digit',hour12:true})} in Erode`;clock.classList.toggle('night',h<6||h>=19)};
tellTime();setInterval(tellTime,20000);

/* postcard: the stamp sets the subject and a first line to start from */
const art2={
 job:'<svg viewBox="0 0 72 88"><rect x="14" y="36" width="44" height="32" rx="5" fill="#2746f0"/><path d="M27 36v-6a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v6" fill="none" stroke="#0e1a4a" stroke-width="5"/><path d="M14 50h44" stroke="#0e1a4a" stroke-width="4"/><rect x="31" y="46" width="10" height="9" rx="2" fill="#ffc933"/></svg>',
 project:'<svg viewBox="0 0 72 88"><path d="M36 14c12 9 15 24 11 40H25c-4-16-1-31 11-40z" fill="#ff6b4a"/><circle cx="36" cy="36" r="6.5" fill="#fff" stroke="#0e1a4a" stroke-width="3"/><path d="M25 46 15 59l11-2zM47 46l10 13-11-2z" fill="#2746f0"/><path d="M30 58h12l-6 17z" fill="#ffc933"/></svg>',
 hello:'<svg viewBox="0 0 72 88"><circle cx="36" cy="44" r="23" fill="#ffc933"/><circle cx="28" cy="39" r="3.2" fill="#0e1a4a"/><circle cx="44" cy="39" r="3.2" fill="#0e1a4a"/><path d="M25 49q11 13 22 0" fill="none" stroke="#0e1a4a" stroke-width="4" stroke-linecap="round"/></svg>'};
const stampsOf={job:['A job','A role for you','Hi Gowtham, we have a role you might like…','var(--sun)'],project:['A project','A project idea','Hi Gowtham, I have an idea for a project…','var(--coral)'],hello:['Just hello','Hello from your portfolio','Hi Gowtham, I liked the train…','#8fb0ff']};
const card=$('.card'), note=$('#note'), sender=$('#sender'), stampBox=$('.stamp'), flyBtn=$('#fly'), after=$('.after');let stampKind='job';
$('.stamps').insertAdjacentHTML('beforeend',Object.entries(stampsOf).map(([k,[n]])=>`<label><input type="radio" name="stamp" value="${k}"${k==='job'?' checked':''}>${n}</label>`).join(''));
const setStamp=(k,show=true)=>{stampKind=k;stampBox.innerHTML=art2[k];stampBox.style.setProperty('--tone',stampsOf[k][3]);note.placeholder=stampsOf[k][2];
  if(show&&!calm){stampBox.animate([{transform:'translateY(-46px) rotate(14deg) scale(1.5)',opacity:0},{transform:'none',opacity:1,offset:.7,easing:'ease-out'},{transform:'scale(1.06,.95)',offset:.85},{transform:'none'}],{duration:420,easing:'ease-in'});
    $('.mark').animate([{opacity:0,transform:'rotate(-9deg) scale(1.9)'},{opacity:0,transform:'rotate(-9deg) scale(1.9)',offset:.72},{opacity:.75,transform:'rotate(-9deg)'}],{duration:900,easing:'ease-in'})}};
$('.stamps').addEventListener('change',e=>setStamp(e.target.value)); setStamp('job',false);
card.addEventListener('submit',e=>{e.preventDefault();flyBtn.click()});

const draft=()=>{const from=sender.value.trim(),body=(note.value.trim()||stampsOf[stampKind][2])+(from?`\n\n${from}`:'');return `mailto:${MAIL}?subject=${encodeURIComponent(stampsOf[stampKind][1])}&body=${encodeURIComponent(body)}`};
/* the card folds up, loops over the page and leaves; the draft opens as it goes */
const flight=()=>new Promise(done=>{
  const b=card.getBoundingClientRect(),w=innerWidth,h=innerHeight,x0=b.left+b.width/2,y0=clamp(b.top+b.height/2,80,h-60);
  const plane=document.createElement('div');plane.className='plane';plane.innerHTML='<svg viewBox="0 0 130 80"><path d="M4 34 126 6 58 50z" fill="#fff"/><path d="M58 50 126 6 70 74z" fill="#dce8ff"/><path d="M58 50 126 6 50 66z" fill="#9db4f5"/><path d="M50 66 58 50l8 9z" fill="#c9d6f5"/></svg>';
  const P=[[x0,y0],[x0+w*.1,y0-h*.02],[w*.62,h*.62],[w*.8,h*.36],[w*.66,h*.16],[w*.5,h*.3],[w*.66,h*.44],[w*.9,h*.22],[w*1.16,-h*.12]];
  const at=q=>{const s=q*(P.length-1),i=Math.min(P.length-2,Math.floor(s)),f=s-i,p=n=>P[clamp(n,0,P.length-1)],c=k=>{const a=p(i-1)[k],b=p(i)[k],d=p(i+1)[k],e=p(i+2)[k];return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f)};return [c(0),c(1)]};
  const N=48,keys=[];let turn=0,last=null;for(let i=0;i<=N;i++){const q=i/N,[x,y]=at(q),[u,v]=at(Math.min(1,q+.01)),[m,n]=at(Math.max(0,q-.01));let a=Math.atan2(v-n,u-m)*57.3;if(last!==null){while(a+turn-last>180)turn-=360;while(a+turn-last<-180)turn+=360}a+=turn;last=a;keys.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(a+12).toFixed(1)}deg) scale(${(q<.06?.3+q*11:1-.25*q).toFixed(2)})`})}
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','trail');const line=Array.from({length:80},(_,i)=>at(i/79)).map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(0)} ${y.toFixed(0)}`).join('');
  svg.innerHTML=`<defs><mask id="tm"><path d="${line}" pathLength="1" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="1" stroke-dashoffset="1"/></mask></defs><path d="${line}" mask="url(#tm)" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 15"/>`;
  card.animate([{transform:'none',opacity:1},{transform:'scale(1,.5)',opacity:1,offset:.45},{transform:'scale(.22,.12) rotate(-8deg)',opacity:0}],{duration:420,easing:'cubic-bezier(.6,0,.9,.4)',fill:'forwards'}).onfinish=()=>{
    document.body.append(svg,plane);const t=2700;$('mask path',svg).animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:t,fill:'forwards',easing:'ease-in-out'});
    setTimeout(()=>F.poke&&F.poke(w*.72,h*.3),t*.5);
    plane.animate(keys,{duration:t,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{plane.remove();svg.animate([{opacity:1},{opacity:0}],{duration:700}).onfinish=()=>svg.remove();done()}}});
/* the letter goes straight to my inbox; if the service can't take it, the old way still works: a draft in the visitor's email app */
const reply=$('#reply');
const post=async()=>{const stop=new AbortController(),t=setTimeout(()=>stop.abort(),12000);
  try{const r=await fetch(`https://formsubmit.co/ajax/${MAIL}`,{method:'POST',signal:stop.signal,headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({name:sender.value.trim()||'A visitor',email:reply.value.trim(),message:note.value.trim(),_subject:stampsOf[stampKind][1],_honey:$('#trap').value,_template:'box',_captcha:'false'})});
    const j=await r.json();return r.ok&&String(j.success)==='true'}catch{return false}finally{clearTimeout(t)}};
const ask4=(el,t)=>{after.textContent=t;el.setAttribute('aria-invalid','true');el.focus()};
for(const el of [note,reply])el.addEventListener('input',()=>el.removeAttribute('aria-invalid'));
flyBtn.onclick=async()=>{
  if(!note.value.trim())return ask4(note,'Write a line or two on the postcard first.');
  if(!reply.value.trim()||!reply.checkValidity())return ask4(reply,'Add your email address, so I can write back.');
  const url=draft();flyBtn.disabled=true;flyBtn.textContent='Sending';after.textContent='Your postcard is on its way.';if(mini)mini.wave();
  /* a paused tab must not hold the letter back */
  const [sent]=await Promise.all([post(),calm?0:Promise.race([flight(),wait(4600)])]);$$('.plane,.trail').forEach(x=>x.remove());
  if(sent){note.value='';after.textContent='Postcard sent! I’ll reply to your email address.';flyBtn.textContent='Send another'}
  else{const a=document.createElement('a');a.href=url;document.body.append(a);a.click();a.remove();flyBtn.textContent='Send the postcard';
    after.textContent=`It couldn’t be sent from here, so I’ve opened it as a draft in your email app. If nothing opened, write to ${MAIL}.`}
  if(!calm){card.getAnimations().forEach(a=>a.cancel());card.animate([{transform:'translateY(60px) rotate(5deg)',opacity:0},{transform:'none',opacity:1}],{duration:700,easing:'cubic-bezier(.34,1.56,.64,1)'})}
  flyBtn.disabled=false;if(sent&&mini&&meBox.style.visibility!=='hidden'){speak('Got it. Thank you!');mini.wave()}
};
$('#copy').onclick=async ev=>{const b=ev.currentTarget;try{await navigator.clipboard.writeText(MAIL);b.textContent='Email copied'}catch{b.textContent='Select the address to copy it'}setTimeout(()=>b.textContent='Copy email',2200)};
/* the short version, for anyone in a hurry */
{const d=$('#brief');$('#quick').onclick=()=>{d.showModal();lenis&&lenis.stop()};d.addEventListener('close',()=>lenis&&lenis.start());
 d.addEventListener('click',e=>{if(e.target===d)return d.close();const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();e.stopPropagation();d.close();setTimeout(()=>glide(top0($(a.hash))),60)}})}
$('#up').onclick=()=>lenis?lenis.scrollTo(0,{duration:3.2}):scrollTo({top:0,behavior:calm?'auto':'smooth'});
/* a click on the portrait scatters its tiles */
for(const s of [S.top,S.contact])s.addEventListener('pointerdown',e=>{if(!e.target.closest('h1,button,a,input,textarea,label,.card')&&F.poke)F.poke(e.clientX,e.clientY)});
}
