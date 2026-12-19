/* ---------- mini-games: catch the seeds, find the snack ---------- */
const MG_PLAYS=3;                         // rewarded plays per pet per day
const MG_INFO={
 catch:{t:'รับเมล็ดทานตะวัน',d:'ลากนิ้วหรือเมาส์ซ้าย-ขวา พาน้องไปรับเมล็ดที่ตกลงมา ระวังก้อนหิน!',ic:'🌻'},
 cups:{t:'หาขนมใต้ถ้วย',d:'จำให้ดีว่าขนมอยู่ใต้ถ้วยไหน แล้วแตะถ้วยนั้นหลังสลับเสร็จ',ic:'🥤'}};
function mgPlaysLeft(p){return Math.max(0,MG_PLAYS-(today(p).mgPlays||0))}
function gamesPanel(){const p=cur();if(!p)return;const best=S.mgBest||{},left=mgPlaysLeft(p);
 openModal(`<h2>มินิเกมกับ${esc(p.name)}</h2><p class="cen sub">${left?`วันนี้ได้เหรียญอีก ${left} รอบ (นับตั้งแต่เริ่มเล่น) · เล่นเพื่อสนุกได้ไม่จำกัด`:'วันนี้ได้เหรียญครบแล้ว ยังเล่นเพื่อสนุกได้'}</p>
 <div class="list">${Object.entries(MG_INFO).map(([k,g])=>`<button class="mrow" data-g="${k}"><b>${g.ic} ${g.t}</b><small>${g.d}${best[k]?` · สถิติ ${best[k]}`:''}</small><span>›</span></button>`).join('')}</div>
 <div class="cen"><button class="btn ghost" data-close>ปิด</button></div>`);
 MB.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{closeModal();mgStart(b.dataset.g)})}

/* --- shared --- */
function mgMesh(kind){const g=new T.Group();
 if(kind==='seed'){put(g,sph(mat('#3a302a',{roughness:.5}),.1,.04,.055));put(g,sph(mat('#efe6d2',{roughness:.6}),.101,.012,.056))}
 else if(kind==='gold'){put(g,sph(M.gold,.11,.045,.06));put(g,sph(mat('#fff6c0',{emissive:'#ffd84a',emissiveIntensity:.6}),.03),.05,.03,0)}
 else if(kind==='berry'){const r=mat('#e83a44',{roughness:.35});put(g,sph(r,.085,.095,.085)).position.y=-.02;for(let i=0;i<5;i++){const a=i/5*Math.PI*2,l=put(g,sph(mat('#4fa34a'),.04,.012,.02),Math.cos(a)*.04,.07,Math.sin(a)*.04);l.rotation.y=-a}
  const sd=mat('#ffe48a');for(let i=0;i<8;i++){const a=i*2.4,y=-.07+(i%4)*.03;put(g,sph(sd,.008),Math.cos(a)*.083,y,Math.sin(a)*.083)}}
 else{const r=mat('#8e8a86',{roughness:.95});put(g,sph(r,.1,.075,.09));put(g,sph(r,.06,.05,.06),.06,.03,.02)}
 shade(g);return g}
function mgBig(t,ms){const e=$('mgBig');e.textContent=t;e.hidden=false;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');clearTimeout(mgBig.k);if(ms)mgBig.k=setTimeout(()=>e.hidden=true,ms)}
function mgHud(){if(!MG)return;const g=MG_INFO[MG.kind];$('mgTitle').textContent=g.ic+' '+g.t;
 $('mgInfo').textContent=MG.kind==='catch'?`⏱ ${Math.max(0,Math.ceil(MG.time))}  ·  ได้ ${MG.score}`:`รอบ ${Math.min(MG.round,5)}/5  ·  ถูก ${MG.score}`}
function mgStart(kind){const p=cur();if(!p||MG||VISIT)return;
 if(p.sulk===1){say('งอนอยู่ ไม่เล่นด้วยหรอก!',2.5);toast('ง้อน้องให้หายงอนก่อนนะ');return}
 if(p.gone)return;if(PHOTO)exitPhoto();
 const d0=today(p),rw=(d0.mgPlays||0)<MG_PLAYS;d0.mgPlays=(d0.mgPlays||0)+1;save(); // a round counts as soon as it starts, so quitting can't re-roll a rewarded play
 MG={kind,p,score:0,t:0,objs:[],cam:{...CAM},phase:'intro',pt:0,rewarded:rw};
 const tall=innerWidth/innerHeight<.8;Object.assign(CAM,{yaw:0,pitch:kind==='catch'?(tall?.3:.42):(tall?.5:.7),zoom:kind==='catch'?(tall?.78:.95):(tall?.75:.85)});needFit=true;
 document.body.classList.add('playing');$('mgBar').hidden=false;
 ham.puff=0;ham.stand=0;ham.sayT=0;
 (kind==='catch'?catchInit:cupsInit)();mgHud();beep(660,.08,'triangle')}
function mgClear(){if(!MG)return;MG.objs.forEach(o=>o.parent&&o.parent.remove(o));MG.objs=[]}
function mgQuit(){if(!MG)return;mgClear();Object.assign(CAM,MG.cam);needFit=true;MG=null;document.body.classList.remove('playing');$('mgBar').hidden=true;$('mgBig').hidden=true;
 Object.assign(ham,{st:'idle',tm:1.2,act:null});ui()}
function mgFinish(){const m=MG,p=m.p,d=today(p),score=m.score,kind=m.kind;
 const rewarded=!!m.rewarded,coins=rewarded?(kind==='catch'?Math.min(15,Math.floor(score/4)):score*3+(score>=5?3:0)):0;
 S.mgBest=S.mgBest||{};const nb=score>(S.mgBest[kind]||0);if(nb)S.mgBest[kind]=score;
 p.s.fun=clamp(p.s.fun+18,0,100);if(score>0)addXp(p,kind==='catch'?Math.min(3,1+score/20):Math.min(3,1+score/3));
 if(coins>0)earn(coins,hamPos().add(new T.Vector3(0,1.1,0)),'เกม');
 if(typeof questHit==='function'){questHit('mg');if(kind==='catch')questHit('catch30',score,true);else questHit('cups3',score,true)}
 mgQuit();save();ui();chime();
 const g=MG_INFO[kind],unit=kind==='catch'?'คะแนน':'รอบ';
 openModal(`<h2>${g.ic} ${g.t}</h2><p class="cen" style="font-size:42px;font-weight:700;margin:6px 0">${score} <small style="font-size:18px">${unit}</small></p>
 <p class="cen sub">${nb&&score>0?'🎉 สถิติใหม่! · ':''}${coins?`ได้ ${coins} เหรียญ`:rewarded?'ยังไม่ได้เหรียญ ลองใหม่นะ':'วันนี้ได้เหรียญครบแล้ว เล่นเพื่อสนุก'} · น้องสนุกขึ้น</p>
 <div class="cen"><button class="btn" id="mgAgain">เล่นอีกครั้ง</button> <button class="btn ghost" data-close>กลับบ้าน</button></div>`);
 $('mgAgain').onclick=()=>{closeModal();mgStart(kind)};
 setTimeout(()=>say(score>=(kind==='catch'?30:4)?pick(['สนุกที่สุดเลย!','เก่งมากเลยน้า!','อีกรอบ อีกรอบ!']):pick(['สนุกจัง~','ขอบคุณที่เล่นด้วยน้า','เล่นอีกนะ']),2.5),300)}

/* --- game 1: catch the seeds --- */
function catchInit(){const m=MG;m.time=30;m.spawn=0;m.items=[];m.stun=0;m.tx=0;m.hz=HZ()-.15;
 ham.x=0;ham.z=m.hz;ham.st='beg';ham.ang=0;m.phase='count';m.pt=0;mgBig('3',0);toast('ลากซ้าย-ขวา พาน้องไปรับเมล็ด')}
function catchSpawn(){const m=MG,r=Math.random(),k=m.time<8&&r<.12?'gold':r<.08?'gold':r<.2?'berry':r<.36?'rock':'seed';
 const o=mgMesh(k);o.scale.setScalar(1.6);o.position.set(rnd(-HX(),HX()),FY+3.4,m.hz);o.rotation.set(rnd(0,6),rnd(0,6),0);W.cage.add(o);m.objs.push(o);
 const sh=blob(W.cage,o.position.x,FY+.016,m.hz,.3,.3,0);m.objs.push(sh);
 m.items.push({o,sh,k,vy:-(1.4+(30-m.time)*.06)-rnd(0,.4),spin:rnd(-4,4)})}
function catchTick(dt){const m=MG;
 if(m.phase==='count'){m.pt+=dt;const n=3-Math.floor(m.pt);if(m.pt<3){if($('mgBig').textContent!==String(n))mgBig(String(n),0)}else{mgBig('เริ่ม!',700);m.phase='play';beep(880,.1,'triangle')}}
 // move the hamster toward the pointer
 const dx=m.tx-ham.x,sp=(m.stun>0?1.2:3.6)*dt;ham.x+=Math.abs(dx)<sp?dx:Math.sign(dx)*sp;ham.x=clamp(ham.x,-HX(),HX());ham.z=m.hz;
 m.stun=Math.max(0,m.stun-dt);
 ham.st=m.stun>0?'sulk':Math.abs(dx)>.08?'walk':'beg';ham.tx=ham.x+Math.sign(dx||1)*.5;ham.tz=m.hz;ham.ang=0;
 if(m.phase!=='play')return;
 m.time-=dt;m.spawn-=dt;if(m.spawn<=0){catchSpawn();m.spawn=Math.max(.28,.62-(30-m.time)*.012)}
 const mouth=FY+.5*h0(),reach=.42*h0();
 for(let i=m.items.length-1;i>=0;i--){const it=m.items[i],o=it.o;o.position.y+=it.vy*dt;it.vy-=2.2*dt;o.rotation.y+=it.spin*dt;o.rotation.x+=it.spin*.7*dt;
  const hgt=o.position.y-FY;it.sh.material.opacity=clamp(.55-hgt*.15,0,.55);const s=.18+.12*clamp(1-hgt/3,0,1);it.sh.scale.set(s,1,s);it.sh.position.x=o.position.x;
  let gone=false;
  if(o.position.y<mouth+.25&&o.position.y>FY+.1&&Math.abs(o.position.x-ham.x)<reach){gone=true;catchGot(it)}
  else if(o.position.y<FY+.06){gone=true;if(it.k!=='rock')fx('spark',o.position.clone())}
  if(gone){W.cage.remove(o);W.cage.remove(it.sh);m.items.splice(i,1)}}
 if(m.time<=0){m.phase='end';mgBig('หมดเวลา!',900);{const g=MG;setTimeout(()=>{if(MG===g)mgFinish()},1000)}}
 mgHud()}
const h0=()=>1.4*(W.ham?W.ham.size:1);
function catchGot(it){const m=MG,pos=hamPos().add(new T.Vector3(0,1,0));
 if(it.k==='rock'){m.score=Math.max(0,m.score-3);m.stun=.8;SFX.thud();say(pick(['โอ๊ย!','ก้อนหินนี่นา!','ไม่อร่อยเลย']),1.2);fx('txt',pos,{t:'-3'});return}
 const v=it.k==='gold'?5:it.k==='berry'?3:1;m.score+=v;ham.puff=Math.min(1,ham.puff+.08*v);
 beep(it.k==='gold'?1050:700+Math.random()*160,.06,'triangle');fx('txt',pos,{t:'+'+v});
 if(it.k!=='seed'){fx('heart',pos,{n:it.k==='gold'?3:2});say(it.k==='gold'?pick(['เมล็ดทอง!','ว้าว วิบวับ!']):pick(['สตรอว์เบอร์รี!','หวานจัง~']),1.2)}}
function catchPoint(x,y){if(!MG||MG.kind!=='catch')return;m2.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(m2,cam);
 const pl=new T.Plane(new T.Vector3(0,0,1),-MG.hz),pt=new T.Vector3();if(ray.ray.intersectPlane(pl,pt))MG.tx=clamp(pt.x,-HX(),HX())}

/* --- game 2: find the snack under the cups --- */
function cupMesh(c){const g=new T.Group(),m=mat(c,{roughness:.35});
 const dots=ctex(256,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<14;i++){x.beginPath();x.arc((i*37)%w+(i%2)*18,20+(i%3)*42,9,0,7);x.fill()}});
 put(g,cyl(.24,.32,.56,mat('#fff',{map:dots,roughness:.35})),0,.28,0);put(g,new T.Mesh(new T.TorusGeometry(.32,.03,8,32),m),0,.02,0).rotation.x=Math.PI/2;
 put(g,sph(m,.07),0,.6,0);return tag(shade(g),'mgcup')}
function cupsInit(){const m=MG,cols=['#e8574a','#5aa0e8','#f5c330'],gap=Math.min(1.05,HX()-.35);m.gap=gap;m.round=1;m.cups=[];
 cols.forEach((c,i)=>{const g=cupMesh(c);g.traverse(o=>o.userData.id=i);g.position.set((i-1)*gap,FY,.25);W.cage.add(g);m.objs.push(g);m.cups.push({g,slot:i,lift:1})});
 m.snack=mgMesh('berry');m.snack.scale.setScalar(2.3);W.cage.add(m.snack);m.objs.push(m.snack);
 ham.x=0;ham.z=-HZ()+.1;ham.st='beg';cupsRound()}
function cupsRound(){const m=MG;m.win=Math.floor(Math.random()*3);m.phase='show';m.pt=0;m.pick=-1;m.cups.forEach(c=>c.lift=1);
 m.swaps=[];const n=2+m.round*2;let prev=-1;for(let i=0;i<n;i++){let a=Math.floor(Math.random()*3),b=(a+1+Math.floor(Math.random()*2))%3;if(a*3+b===prev){a=(a+1)%3;b=(b+1)%3}prev=a*3+b;m.swaps.push([a,b])}
 m.swapT=Math.max(.22,.62-m.round*.08);m.si=0;mgBig(m.round===1?'จำให้ดีนะ!':'รอบที่ '+m.round,1100);mgHud();say(pick(['ขนมอยู่นี่น้า','ดูดีๆ นะ','จำไว้นะ!']),1.4)}
const slotX=s=>(s-1)*MG.gap;
function cupsTick(dt){const m=MG;m.pt+=dt;const w=m.cups[m.win];
 if(m.phase==='show'){m.snack.position.set(slotX(w.slot),FY+.2,.25);if(m.pt>1.6){m.phase='drop';m.pt=0}}
 else if(m.phase==='drop'){m.cups.forEach(c=>c.lift=Math.max(0,1-m.pt/.4));if(m.pt>.6){m.phase='shuffle';m.pt=0;m.snack.visible=false;ham.st='look'}}
 else if(m.phase==='shuffle'){const k=Math.min(1,m.pt/m.swapT),[a,b]=m.swaps[m.si],ca=m.cups.find(c=>c.slot===a),cb=m.cups.find(c=>c.slot===b),e=k<.5?2*k*k:1-2*(1-k)*(1-k);
  m.cups.forEach(c=>{c.g.position.set(slotX(c.slot),FY,.25)});
  ca.g.position.set(slotX(a)+(slotX(b)-slotX(a))*e,FY,.25+Math.sin(k*Math.PI)*.4);cb.g.position.set(slotX(b)+(slotX(a)-slotX(b))*e,FY,.25-Math.sin(k*Math.PI)*.4);
  if(k>=1){ca.slot=b;cb.slot=a;m.si++;m.pt=0;beep(520+m.si*30,.04,'triangle');if(m.si>=m.swaps.length){m.phase='pick';ham.st='beg';mgBig('แตะถ้วยที่มีขนม',900);say('อยู่ใต้ถ้วยไหนน้า~',2)}}}
 else if(m.phase==='reveal'){const k=Math.min(1,m.pt/.35);m.cups.forEach((c,i)=>{if(i===m.pick||i===m.win&&!m.ok&&m.pt>.6)c.lift=Math.max(c.lift,i===m.pick?k:Math.min(1,(m.pt-.6)/.35))});
  if(m.pt>1.8){if(m.ok&&m.round<5){m.round++;cupsRound()}else{m.phase='end';if(m.ok)m.round=6;{const g=MG;setTimeout(()=>{if(MG===g)mgFinish()},200)}}}}
 if(m.phase!=='shuffle')m.cups.forEach(c=>c.g.position.set(slotX(c.slot),FY,.25));
 m.cups.forEach(c=>{c.g.position.y=FY+c.lift*.95;c.g.rotation.z=c.lift*.15*(c.slot-1)});
 if(m.phase==='show'||m.phase==='reveal')m.snack.position.set(slotX(w.slot),FY+.2,.25);
 ham.x=0;ham.z=-HZ()+.1;if(m.phase==='reveal')ham.st=m.ok?'happy':'sulk';ham.ang=0}
function cupsTap(x,y){const m=MG;if(m.phase!=='pick')return;const h=pickAt(x,y);if(h.tap!=='mgcup')return;
 m.pick=h.id;m.ok=h.id===m.win;m.phase='reveal';m.pt=0;m.snack.visible=true;
 if(m.ok){m.score++;fx('heart',hamPos().add(new T.Vector3(0,1,0)),{n:3});beep(880,.1,'triangle');say(pick(['เก่งมาก!','เจอแล้ว เย้!','ตาไวสุดๆ']),1.5)}
 else{beep(220,.15,'square');say(pick(['อ๊ะ ไม่ใช่~','อยู่นี่ต่างหาก!','เกือบแล้วน้า']),1.6)}
 mgHud()}

/* --- hooks --- */
function mgTick(dt){if(!MG)return;MG.t+=dt;ham.t+=dt;ham.puff=Math.max(0,ham.puff-dt*.05);if(ham.sayT>0)ham.sayT-=dt;
 if(MG.kind==='catch')catchTick(dt);else cupsTick(dt)}
function mgTap(x,y){if(MG&&MG.kind==='cups')cupsTap(x,y);else catchPoint(x,y)}
cv.addEventListener('pointermove',e=>{if(MG)catchPoint(e.clientX,e.clientY)});
cv.addEventListener('pointerdown',e=>{if(MG)catchPoint(e.clientX,e.clientY)});
$('mgQuit').onclick=()=>{if(MG)mgQuit()};
