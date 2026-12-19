/* Hamster AI, interactions, panels and the main loop */
const $=id=>document.getElementById(id);
let VISIT=null,MG=null; // set while visiting a friend's cage (visit.js)
const viewPet=()=>VISIT?VISIT.p:cur();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cv=$('cv'),ctx=cv.getContext('2d');

/* ---------- audio ---------- */
let AC=null;
function beep(f=660,d=.08,type='sine',v=.06){if(!S.sound)return;const c=sndCtx();if(!c)return;try{tone(f,c.currentTime,d,{type,v})}catch(e){}}
const chime=()=>{beep(784,.1);setTimeout(()=>beep(1046,.14),90)};
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(()=>e.classList.remove('on'),2200)}

/* ---------- hamster state (current pet only) ---------- */
const ham={x:0,z:.3,ang:0,st:'idle',tm:1.5,tx:0,tz:0,act:null,t:0,puff:0,stand:0,say:'',sayT:0,petLog:[],energy:100,seenT:0,runT:0};
const ball={x:.8,z:.3,vx:0,vz:0,rot:0};
let parts=[],sayTimer=6,arrangeSel=null,arrangeOn=false,stretchT=0;
const HX=()=>dims.w/2-.32,HZ=()=>dims.d/2-.26;
function say(t,sec=2.8){ham.say=t;ham.sayT=sec}
function fx(k,pos,o){parts.push(Object.assign({k,x:pos.x,y:pos.y,z:pos.z,vy:.6,life:1.3},o||{}))}
function hamPos(){return new T.Vector3(ham.x,FY,ham.z)}
onCoins=(n,pos,label)=>{SFX.coin();const p=pos||(W.ham?W.ham.g.position.clone().add(new T.Vector3(0,.9,0)):new T.Vector3(0,1,0));
 if(W.cage&&pos)p.add(W.cage.position);fx('txt',p,{t:'+'+n,life:1.4});beep(988,.06,'triangle');if(label)toast(label+' +'+n+' เหรียญ');ui()};
onHeart=(p,h)=>{chime();const show=()=>{if(!MD.hidden)return setTimeout(show,700);openModal(`<h2>${esc(p.name)} มีหัวใจ ${h} ดวงแล้ว</h2><p class="cen sub">${TITLES[h]}</p><div class="letter">${HEART_NOTES[h]}\n\n— ${esc(p.name)}</div><div class="cen"><button class="btn" data-close>เก็บจดหมาย</button></div>`)};setTimeout(show,600)};

function goTo(x,z,act){ham.tx=clamp(x,-HX(),HX());ham.tz=clamp(z,-HZ(),HZ());ham.st='walk';ham.act=act}
function setSt(s,t){ham.st=s;ham.tm=t}
function wander(){goTo(rnd(-HX(),HX()),rnd(-HZ(),HZ()),null)}
const itemsOf=p=>p.cage.items;
function spot(p,id,lx=0,lz=0){const it=itemsOf(p)[id];if(!it||!it.on)return null;const v=itemWorld(it),r=it.r||0;return new T.Vector3(v.x+Math.sin(r)*lz+Math.cos(r)*lx,FY,v.z+Math.cos(r)*lz-Math.sin(r)*lx)}
const DEN_DOOR={house:.62,teepee:.75,mushHouse:.7};
function hamHidden(){return(ham.st==='sleep'&&ham.act==='house')||ham.st==='hide'}

function decide(p){
 const s=p.s,d=today(p);
 if(p.sulk===1&&Math.random()<.6){setSt('sulk',rnd(3,5));return}
 if(ham.energy<15){const dens=Object.keys(DEN_DOOR).filter(k=>itemsOf(p)[k]&&itemsOf(p)[k].on);if(dens.length){ham.den=pick(dens);const sp=spot(p,ham.den,0,DEN_DOOR[ham.den]);goTo(sp.x,sp.z,'house')}else goTo(-HX()+.1,-HZ()+.1,'nap');return}
 if(s.thirst<85&&p.water>3){goTo(W.drinkSpot.x,W.drinkSpot.z,'drink');return}
 if(s.hunger<85&&p.bowl>3){goTo(W.eatSpot.x,W.eatSpot.z,'eat');return}
 const st=d.wishes.find(w=>w.k==='stretch'&&!w.done);if(st&&ham.seenT>30){setSt('stretch',2.6);return}
 if(p.sick&&Math.random()<.6){setSt('sick',rnd(3,5));return}
 if(s.clean<55&&spot(p,'sand')&&Math.random()<.6){const sp=spot(p,'sand');goTo(sp.x,sp.z,'sand');return}
 const r=Math.random(),own=itemsOf(p);
 if(r<.25&&own.wheel&&own.wheel.on&&ham.energy>30){const sp=spot(p,'wheel',0,.5);goTo(sp.x,sp.z,'wheel');return}
 if(r<.31&&own.swing&&own.swing.on){const sp=spot(p,'swing',0,.5);goTo(sp.x,sp.z,'swing');return}
 if(r<.36&&own.bridge&&own.bridge.on){const sp=spot(p,'bridge',-1.2,0);goTo(sp.x,sp.z,'bridge');return}
 if(r<.4&&own.ball&&own.ball.on){goTo(ball.x-.35,ball.z,'ball');return}
 if(r<.46&&own.tunnel&&own.tunnel.on){const sp=spot(p,'tunnel',-.9,0);goTo(sp.x,sp.z,'tunnel');return}
 if(r<.5){setSt('dig',rnd(2,3));return}
 if(r<.57){setSt('groom',rnd(2,3.5));return}
 if(r<.64){setSt('look',rnd(1.6,2.6));return}
 if(r<.72){setSt('idle',rnd(1.5,3));return}
 if(r<.76){setSt('wave',2.2);say(pick(['ฮัลโหล~','หวัดดีจ้า!','มาเล่นกันมั้ย']),1.8);return}
 if(r<.8){setSt('beg',2.4);say(pick(['ขอขนมหน่อยน้า','งุ้ยๆ','มองอะไรจ๊ะ']),1.8);return}
 if(r<.84&&s.fun>40){setSt('roll',2.1);say(pick(['กลิ้งๆ~','วี้~']),1.6);return}
 if(r<.87&&s.fun>70){setSt('happy',1.6);return}
 if(r<.9&&ham.energy<60){setSt('yawn',1.7);say('ฮ้าววว~',1.4);return}
 wander();
}
function arrive(p){
 const a=ham.act;
 if(a==='eat')setSt('eat',rnd(4,6));
 else if(a==='drink')setSt('drink',rnd(3,4.5));
 else if(a==='wheel'){setSt('run',rnd(6,11));ham.runT=0}
 else if(a==='house'){setSt('sleep',999)}
 else if(a==='nap'){setSt('sleep',999)}
 else if(a==='sand')setSt('bathe',4);
 else if(a==='ball'){const q=Math.atan2(ball.z-ham.z,ball.x-ham.x);ball.vx=Math.cos(q)*2.2;ball.vz=Math.sin(q)*1.6;p.s.fun=clamp(p.s.fun+6,0,100);setSt('idle',1)}
 else if(a==='tunnel')setSt('hide',1.6);
 else if(a==='swing'){setSt('swing',rnd(5,8));say(pick(['ฟิ้ววว~','สนุกจัง!','แกว่งสูงๆ']),2)}
 else if(a==='bridge'){setSt('cross',2.6)}
 else setSt('idle',rnd(.8,2.4));
}
function updHam(p,dt){
 ham.t+=dt;ham.tm-=dt;ham.stand=Math.max(0,ham.stand-dt);ham.puff=Math.max(0,ham.puff-dt*.25);if(ham.sayT>0)ham.sayT-=dt;ham.seenT+=dt;
 const s=p.s;if(ham.st!=='sleep')ham.energy=Math.max(0,ham.energy-dt*(ham.st==='run'?1.2:.3));
 if(ham.st==='walk'){
  const dx=ham.tx-ham.x,dz=ham.tz-ham.z,d=Math.hypot(dx,dz),sp=(p.sick?.4:ham.energy<25?.5:.95)*(p.sp==='robo'?1.4:1)*dt;
  if(d<=sp){ham.x=ham.tx;ham.z=ham.tz;arrive(p)}else{ham.x+=dx/d*sp;ham.z+=dz/d*sp}return}
 if(ham.st==='eat'){if(p.bowl>0){p.bowl=Math.max(0,p.bowl-5*dt);s.hunger=clamp(s.hunger+8*dt,0,100);ham.puff=Math.min(1,ham.puff+dt*.4)}if(ham.tm<=0||s.hunger>=99||p.bowl<=0){addXp(p,.5);setSt('idle',1)}}
 else if(ham.st==='drink'){if(p.water>0){p.water=Math.max(0,p.water-5*dt);s.thirst=clamp(s.thirst+10*dt,0,100)}if(ham.tm<=0||s.thirst>=99||p.water<=0)setSt('idle',1)}
 else if(ham.st==='run'){s.fun=clamp(s.fun+2*dt,0,100);ham.runT+=dt;if(ham.runT>3&&wish(p,'wheel'))say('เห็นมั้ย เร็วสุดๆ!');if(ham.tm<=0||ham.energy<12||!spot(p,'wheel')){const sp=spot(p,'wheel',0,.55);if(sp){ham.x=sp.x;ham.z=sp.z}setSt('idle',1)}}
 else if(ham.st==='sleep'){ham.energy=Math.min(100,ham.energy+(ham.act==='house'?2.5:1.6)*dt);if(ham.energy>=99){if(ham.act==='house'){const sp=spot(p,ham.den||'house',0,(DEN_DOOR[ham.den]||.62)+.03);if(sp){ham.x=sp.x;ham.z=sp.z}}setSt('idle',1);say('นอนอิ่มแล้ว!',2)}}
 else if(ham.st==='bathe'){s.clean=clamp(s.clean+5*dt,0,100);if(ham.tm<=0){setSt('idle',1);say('ขนนุ่มฟูแล้ว~')}}
 else if(ham.st==='hide'){if(ham.tm<=0){const sp=spot(p,'tunnel',.95,0);if(sp){ham.x=clamp(sp.x,-HX(),HX());ham.z=clamp(sp.z,-HZ(),HZ())}s.fun=clamp(s.fun+6,0,100);setSt('idle',1)}}
 else if(ham.st==='swing'){s.fun=clamp(s.fun+2.5*dt,0,100);if(ham.tm<=0||!spot(p,'swing')){const sp=spot(p,'swing',0,.55)||hamPos();ham.x=clamp(sp.x,-HX(),HX());ham.z=clamp(sp.z,-HZ(),HZ());setSt('idle',1)}}
 else if(ham.st==='cross'){if(ham.tm<=0||!spot(p,'bridge')){const sp=spot(p,'bridge',1.2,0)||hamPos();ham.x=clamp(sp.x,-HX(),HX());ham.z=clamp(sp.z,-HZ(),HZ());s.fun=clamp(s.fun+5,0,100);setSt('idle',1)}}
 else if(ham.st==='stretch'){if(ham.tm<=0){if(wish(p,'stretch'))say('ฮ้าววว~ สบายตัว!');setSt('idle',1)}}
 else if(ham.tm<=0)decide(p);
}
function updBall(dt){ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;ball.rot+=Math.hypot(ball.vx,ball.vz)*dt/.16;const f=Math.pow(.35,dt);ball.vx*=f;ball.vz*=f;
 const bx=HX()+.1,bz=HZ()+.1;if(ball.x<-bx){ball.x=-bx;ball.vx=Math.abs(ball.vx)}if(ball.x>bx){ball.x=bx;ball.vx=-Math.abs(ball.vx)}if(ball.z<-bz){ball.z=-bz;ball.vz=Math.abs(ball.vz)}if(ball.z>bz){ball.z=bz;ball.vz=-Math.abs(ball.vz)}}

/* ---------- care actions ---------- */
function feed(){const p=cur();if(!p)return;const d=today(p);
 if(p.bowl>=95&&d.fed){say('ชามยังเต็มอยู่เลย');return}
 p.bowl=100;d.fed=true;const h=new Date().getHours();if(h>=17||h<5)wish(p,'dinner');if(h>=5&&h<11)wish(p,'breakfast');
 for(let i=0;i<8;i++)fx('seed',W.bowlPos.clone().add(new T.Vector3(rnd(-.2,.2),.9,rnd(-.1,.1))),{vy:-1.5,life:.7});
 if(p.sulk===1){p.sulk=2;p.sulkPets=0;setTimeout(()=>say('อิ่มแล้ว... แต่ยังงอนอยู่นิดนึงนะ',3.5),800)}
 SFX.pour();questHit('feed');checkCare(p);save();ui();
 if(ham.st==='idle'||ham.st==='look'||ham.st==='dig'||ham.st==='groom'){ham.tm=0}
}
function giveWater(){const p=cur();if(!p)return;const d=today(p);
 if(p.water>=95&&d.watered){say('น้ำยังเต็มอยู่น้า');return}
 p.water=100;d.watered=true;wish(p,'water');SFX.water();questHit('water');checkCare(p);save();ui();toast('เปลี่ยนน้ำใหม่แล้ว')}
function cleanCage(){const p=cur();if(!p)return;const n=p.poops.length;
 if(!n&&p.s.clean>90){say('กรงสะอาดแล้วน้า');return}
 p.poops.forEach((q,i)=>W.poops[i]&&fx('spark',W.poops[i].position.clone()));p.poops=[];p.s.clean=clamp(p.s.clean+30+n*5,0,100);
 wish(p,'clean');addXp(p,.5);SFX.sweep();questHit('clean');toast('เก็บกวาดเรียบร้อย');save();ui()}
function pet(){
 const p=cur();if(!p)return;const d=today(p),now=performance.now()/1000;
 if(ham.st==='sleep'){setSt('idle',1);say('งือ... ตื่นแล้วก็ได้',2.5);return}
 if(p.sulk===1){say(pick(LINES.sulk));ham.ang+=Math.PI;setSt('sulk',2.5);return}
 ham.petLog=ham.petLog.filter(t=>now-t<8);ham.petLog.push(now);
 if(ham.petLog.length>8&&p.sulk!==2){say(pick(LINES.annoyed));wander();return}
 fx('heart',hamPos().add(new T.Vector3(0,.95,0)),{n:2});if(Math.random()<.3&&!p.sick&&p.sulk!==2)setSt('happy',1.4);else ham.stand=.9;SFX.squeak();
 p.s.fun=clamp(p.s.fun+6,0,100);d.pets++;questHit('pet');
 if(p.sulk===2){p.sulkPets++;say(p.sulkPets>=5?'หายงอนแล้ว! รักนะ':'อีก '+(5-p.sulkPets)+' ครั้งน้า',2);if(p.sulkPets>=5){p.sulk=0;addXp(p,2);chime()}}
 else if(p.sick){if(p.s.hunger>50&&p.s.thirst>50){p.sickPets++;if(p.sickPets>=3){p.sick=false;p.neglectH=0;say('หายป่วยแล้ว ขอบคุณน้า!',3);chime()}else say('ค่อยยังชั่วขึ้นนิดนึง',2)}else say('หิว... ขอข้าวกับน้ำก่อนน้า',2.5)}
 else say(pick(LINES.pet),1.6);
 if(d.petCoins<5){d.petCoins++;earn(2,hamPos().add(new T.Vector3(0,1.1,0)))}
 if(d.petXp<6){d.petXp++;addXp(p,1)}
 wish(p,'pet3');checkCare(p);
 if(ham.st==='walk')setSt('idle',1.2);save();ui();
}
function collectCoins(){const p=cur();if(!p||!p.floorCoins)return;const n=p.floorCoins;p.floorCoins=0;
 W.coins.forEach(c=>{if(c.visible)fx('spark',c.position.clone())});earn(n,new T.Vector3(0,FY+.6,0),'เก็บเหรียญที่น้องขุดเจอ');wish(p,'coins');save()}
function openGift(){if(S.bag===dayKey())return;S.bag=dayKey();setTimeout(()=>evGive(1,'ของขวัญประจำวัน'),1200);const n=Math.round(rnd(10,30));fx('spark',W.gift.position.clone().add(new T.Vector3(0,.7,0)));chime();
 openModal(`<h2>กล่องของขวัญวันนี้</h2><p class="cen big">${n} เหรียญ</p><p class="cen sub">กลับมาเปิดใหม่พรุ่งนี้นะ</p><div class="cen"><button class="btn" data-close>รับเลย</button></div>`);earn(n);save()}
function openParcel(i){const pc=S.parcels[i];if(!pc)return;S.parcels.splice(i,1);const p=S.pets.find(q=>q.id===pc.pet&&!q.gone)||cur();if(!p){S.parcels.splice(i,0,pc);return}const names=[];
 for(const id of pc.items){const it=ITEM[id];names.push(it.n);
  if(id==='expand'){if(p.cage.lvl<2)p.cage.lvl++}
  else if(it.room)S.room[id]=true;
  else if(it.bed){p.cage.own=p.cage.own||{};p.cage.own[id]=true;p.cage.bed=id}
  else p.cage.items[id]=spotFor(id);
 }
 if(p===cur()){syncCage(p);clampHam()}chime();
 openModal(`<h2>แกะกล่องแล้ว!</h2><p class="cen">${names.map(esc).join(' · ')}</p><p class="cen sub">อยากย้ายที่วาง เปิดเมนู แล้วเลือก จัดกรง</p><div class="cen"><button class="btn alt" id="goArr">จัดกรงเลย</button> <button class="btn" data-close>เยี่ยม!</button></div>`);
 $('goArr').onclick=()=>{closeModal();startArrange()};save();ui()}
function clampHam(){ham.x=clamp(ham.x,-HX(),HX());ham.z=clamp(ham.z,-HZ(),HZ());ball.x=clamp(ball.x,-HX(),HX());ball.z=clamp(ball.z,-HZ(),HZ())}
function giveSnack(id){const p=cur();if(!p)return;const d=today(p),sn=SNACKS.find(x=>x.id===id);
 if(d.snacks>=SNACK_LIMIT){toast('วันนี้ให้ขนมครบ 3 ชิ้นแล้ว พรุ่งนี้ค่อยให้ใหม่');return}
 if(ham.st==='sleep'){toast(p.name+' หลับอยู่ ไว้ให้ตอนตื่นนะ');return}
 if((S.pantry[id]|0)>0)S.pantry[id]--;else if(S.coins>=sn.p)S.coins-=sn.p;else{toast('เหรียญไม่พอ');return}
 d.snacks++;p.s.hunger=clamp(p.s.hunger+sn.full,0,100);p.s.fun=clamp(p.s.fun+8,0,100);
 const fav=id===p.fav;addXp(p,sn.xp*(fav?2:1));ham.puff=1;setSt('nibble',3);fx('heart',hamPos().add(new T.Vector3(0,.95,0)),{n:fav?5:3});
 if(fav){say('ของโปรดเลย!!',3);if(!p.favFound){p.favFound=true;chime();toast('เจอแล้ว! ของโปรดของ'+p.name+'คือ '+sn.n)}}else say(pick(['อร่อยยย!','งั่มๆ','ขอบคุณน้า']));
 wish(p,'snack');SFX.crunch();questHit('snack');save();ui();renderSnack();
}

/* ---------- UI ---------- */
const STATS=[['hunger','อิ่ม','#e8862e'],['thirst','น้ำ','#4a9be0'],['fun','สนุก','#e65f8a'],['clean','สะอาด','#5bb0a0']];
$('stats').innerHTML=STATS.map(([k,l])=>`<div class="st"><span>${l}</span><i><b id="s_${k}"></b></i></div>`).join('');
const heartSvg=f=>`<svg viewBox="0 0 20 20"><path d="M10 17s-7-4.4-7-9.2A3.8 3.8 0 0 1 10 5.6a3.8 3.8 0 0 1 7 2.2C17 12.6 10 17 10 17z" fill="${f?'#d8473a':'none'}" stroke="#d8473a" stroke-width="1.8"/></svg>`;
let pfKey='';
function ui(){
 const p=viewPet(),own=cur();$('coins').textContent=S.coins;
 if(!p){$('nm').textContent='';return}
 $('nm').textContent=p.name;$('hearts').innerHTML=[1,2,3,4,5].map(i=>heartSvg(i<=heartsOf(p))).join('');
 const tg=VISIT?'บ้านเพื่อน':p.sick?'ไม่สบาย':p.sulk?'งอนอยู่':ham.st==='sleep'?'หลับอยู่':'';$('tagl').textContent=tg;$('tagl').hidden=!tg;
 const k=p.id+(ham.st==='sleep');if(k!==pfKey){pfKey=k;$('pf').src=portraitURL(p,ham.st==='sleep')}
 STATS.forEach(([k,,c])=>{const e=$('s_'+k),v=p.s[k];e.style.width=v+'%';e.style.background=v<25?'#d8473a':c});
 if(!own)return;const d=today(own),left=d.wishes.filter(w=>!w.done).length+questLeft();$('mailN').textContent=left||'';needBadges(own);
 const prog=[d.fed,d.watered,d.pets>0].filter(Boolean).length;$('flower').setAttribute('data-p',S.flowerDay===dayKey()?3:prog);
 $('snackN').textContent=SNACK_LIMIT-d.snacks||'';
}
/* modal */
const MD=$('modal'),MB=$('mB');let mClose=null;
function openModal(html,onClose,locked){MB.innerHTML=html;MD.hidden=false;mClose=onClose||null;MD.dataset.locked=locked?1:'';$('mX').hidden=!!locked;MB.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);MB.scrollTop=0}
function closeModal(){MD.hidden=true;const f=mClose;mClose=null;f&&f()}
$('mX').onclick=closeModal;MD.addEventListener('click',e=>{if(e.target===MD&&!MD.dataset.locked)closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(!MD.hidden&&!MD.dataset.locked)closeModal();else if(!$('snackTray').hidden)$('snackTray').hidden=true}});

/* shop */
let shopTab='sup',cart=new Set(),foodQ={},spSel='euro';
function owns(p,id){const it=ITEM[id];if(it.room)return!!S.room[id];if(it.bed)return!!(p.cage.own&&p.cage.own[id]);return!!p.cage.items[id]}
const inParcel=(p,id)=>S.parcels.some(x=>x.pet===p.id&&x.items.includes(id));
function priceOf(key){if(key.startsWith('pet:'))return PET_PRICE;if(key.startsWith('wear:'))return(WEAR_BY[key.slice(5)]||{p:0}).p;if(key==='expand'){const p=cur();return EXPAND_PRICE[p.cage.lvl+S.parcels.filter(x=>x.pet===p.id&&x.items.includes('expand')).length]||0}return ITEM[key].p}
function shop(){
 const p=cur(),tabs=[['sup','ของใช้'],['deco','ตกแต่ง'],['wear','ชุด'],['pet','น้องใหม่'],['food','ของกิน']];
 let body='';
 if(shopTab==='sup'){body='<div class="list">'+SUPPLIES.map(it=>{
   if(it.id==='expand'){const lv=p.cage.lvl+(inParcel(p,'expand')?1:0);if(lv>=2)return row(it.id,it.n,'กรงใหญ่สุดแล้ว',null,'มีแล้ว');return row('expand',it.n,'ระดับ '+(lv+1)+' เป็นระดับ '+(lv+2),EXPAND_PRICE[lv])}
   return owns(p,it.id)?row(it.id,it.n,it.d,null,'มีแล้ว'):inParcel(p,it.id)?row(it.id,it.n,it.d,null,'รอแกะกล่อง'):row(it.id,it.n,it.d,it.p)}).join('')+'</div>'}
 else if(shopTab==='deco'){body='<div class="grid">'+DECO.slice().sort((a,b)=>(!!(a.bed||a.room))-(!!(b.bed||b.room))||a.p-b.p).map(it=>{const o=owns(p,it.id),wait=inParcel(p,it.id);
   let st=o?(it.bed?(p.cage.bed===it.id?'<button class="mini" disabled>ใช้อยู่</button>':`<button class="mini" data-bed="${it.id}">ใช้</button>`):'<span class="own">มีแล้ว</span>'):wait?'<span class="own">รอแกะ</span>':`<label class="chk"><input type="checkbox" data-c="${it.id}" ${cart.has(it.id)?'checked':''}><span>${it.p}</span></label>`;
   return `<div class="cell">${icon(it.id)}<b>${it.n}</b>${it.d?`<small>${it.d}</small>`:''}${st}</div>`}).join('')+'</div>'+(p.cage.bed!=='def'?'<p class="cen"><button class="mini" data-bed="def">กลับไปใช้ขี้เลื่อยสีเดิม</button></p>':'')}
 else if(shopTab==='wear'){body=wearTab(p)}
 else if(shopTab==='pet'){const sp=SPECIES[spSel];
  body=`<div class="chips">${Object.entries(SPECIES).map(([k,v])=>`<button class="${k===spSel?'on':''}" data-sp="${k}">${v.n}</button>`).join('')}</div>
  <div class="cards">${Object.entries(sp.cols).map(([c,v])=>{const key='pet:'+spSel+':'+c;return `<label class="pcard"><img alt="" src="${portraitURL({id:'shop',sp:spSel,col:c})}"><b>${sp.n}${v.n}</b><span class="chk"><input type="checkbox" data-c="${key}" ${cart.has(key)?'checked':''}><span>${PET_PRICE}</span></span></label>`}).join('')}</div><p class="cen sub">${sp.d} · แต่ละตัวมีกรงของตัวเอง</p>`}
 else{body='<div class="list">'+SNACKS.map(s=>`<div class="row">${icon(s.id)}<div><b>${s.n}</b><small>สนิท +${s.xp}${s.note?' · '+s.note:''} · มี ${S.pantry[s.id]|0}</small><small class="price">${s.p} เหรียญ</small></div><div class="qty"><button data-q="${s.id}" data-d="-1" aria-label="ลด">−</button><span>${foodQ[s.id]|0}</span><button data-q="${s.id}" data-d="1" aria-label="เพิ่ม">+</button></div></div>`).join('')+'</div><p class="cen sub">ขนมกินได้วันละ 3 ชิ้นต่อตัว</p>'}
 const total=[...cart].reduce((a,k)=>a+priceOf(k),0)+Object.entries(foodQ).reduce((a,[k,n])=>a+n*SNACKS.find(s=>s.id===k).p,0);
 const msg=total?(total>S.coins?`<span class="warn">รวม ${total} ขาดอีก ${total-S.coins} เหรียญ</span>`:`รวม ${total} เหรียญ`):(shopTab==='wear'?'ติ๊กชุดที่อยากได้ ซื้อแล้วใส่ได้ทันที':shopTab==='deco'||shopTab==='sup'?'ติ๊กของที่อยากได้ เลือกที่วางเองได้ทุกชิ้น':'ติ๊กหรือกดเพิ่มของที่อยากได้');
 openModal(`<div class="tabs">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${k===shopTab?'on':''}">${l}</button>`).join('')}</div>
 <p class="cen jar">ในโหลมี <b>${S.coins}</b> เหรียญ · <button class="link" id="howCoin">หาเหรียญอย่างไร</button></p>${body}
 <p class="cen tot">${msg}</p><div class="cen"><button class="btn" id="order" ${!total||total>S.coins?'disabled':''}>สั่งซื้อ</button></div>`);
 MB.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{shopTab=b.dataset.tab;shop()});
 MB.querySelectorAll('[data-c]').forEach(b=>b.onchange=()=>{b.checked?cart.add(b.dataset.c):cart.delete(b.dataset.c);shop()});
 MB.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{spSel=b.dataset.sp;shop()});
 MB.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const k=b.dataset.q;foodQ[k]=Math.max(0,(foodQ[k]|0)+ +b.dataset.d);shop()});
 if(shopTab==='wear')wearBind(p);
 MB.querySelectorAll('[data-bed]').forEach(b=>b.onclick=()=>{p.cage.bed=b.dataset.bed;syncCage(p);save();shop()});
 $('howCoin').onclick=()=>guide('coin');$('order').onclick=()=>order(total);
 function row(id,n,d,price,state){return `<div class="row">${icon(id)}<div><b>${n}</b><small>${d}</small></div>${state?`<span class="own">${state}</span>`:`<label class="chk"><input type="checkbox" data-c="${id}" ${cart.has(id)?'checked':''}><span>${price}</span></label>`}</div>`}
}
function order(total){
 const p=cur();S.closet=S.closet||[];for(const k of[...cart]){if(k.startsWith('wear:')?S.closet.includes(k.slice(5)):!k.startsWith('pet:')&&k!=='expand'&&(owns(p,k)||inParcel(p,k)))cart.delete(k)}
 total=[...cart].reduce((a,k)=>a+priceOf(k),0)+Object.entries(foodQ).reduce((a,[k,n])=>a+n*SNACKS.find(s=>s.id===k).p,0);if(!total||total>S.coins)return shop();S.coins-=total;
 S.closet=S.closet||[];const boxItems=[],newPets=[],clothes=[];for(const k of cart){if(k.startsWith('pet:')){const[,sp,c]=k.split(':');newPets.push([sp,c])}else if(k.startsWith('wear:')){const id=k.slice(5);if(WEAR_BY[id]&&!S.closet.includes(id)){S.closet.push(id);clothes.push(id)}}else boxItems.push(k)}
 if(clothes.length){const w=wearOf(p);clothes.forEach(id=>{const s=WEAR_BY[id].slot;if(!w[s])w[s]=id});p.wear=w;hamKey='';setHam(p);pfKey=''}
 for(const[k,n]of Object.entries(foodQ))if(n)S.pantry[k]=(S.pantry[k]|0)+n;
 if(boxItems.length)S.parcels.push({pet:p.id,items:boxItems});
 cart=new Set();foodQ={};chime();save();ui();
 if(newPets.length){S.pending=(S.pending||[]).concat(newPets);closeModal();nextAdoption()}
 else if(clothes.length&&!boxItems.length){shopTab='wear';shop();toast('ได้ชุดใหม่แล้ว! แตะ ใส่ เพื่อเปลี่ยนชุด');setTimeout(()=>say(pick(['ชุดใหม่! สวยมั้ย?','ขอบคุณน้า ชอบมาก!']),2.5),300);ham.stand=1.5}
 else{openModal(`<h2>สั่งซื้อแล้ว!</h2><p class="cen">${boxItems.length?'กล่องพัสดุมาส่งที่โต๊ะแล้ว แตะกล่องเพื่อแกะ'+(clothes.length?' ชุดใหม่ใส่ให้น้องแล้ว':''):'ของกินเข้าตู้แล้ว ให้ได้จากกล่องขนม'}</p><div class="cen"><button class="btn" data-close>ตกลง</button></div>`)}
}
const ICON_C={ball:'#e8b36a',tunnel:'#6cb8d8',sand:'#ecd5a0',wheel:'#d8473a',house:'#c98a4b',expand:'#f1dcae',plant:'#6aa84f',mush:'#e8574a',daisy:'#ffffff',pumpkin:'#ec8a2e',duck:'#ffd23f',cactus:'#5f9a52',jar:'#cfe8f6',pinwheel:'#5aa0e8',rugBerry:'#e8494f',rugCloud:'#ffffff',flags:'#f5c330',lantern:'#3a4a42',sakura:'#f6b7cf',stars:'#fff3a0',rainbow:'#9a7ae0',bedPeach:'#f6d2c0',bedMint:'#e6e7c4',sun:'#f5c330',lamp:'#e8574a',seed:'#3b2a20',apple:'#e0384a',broc:'#4f9a3a',cookie:'#e6a45a'};
function icon(id){const u=iconURL(id);return u?`<img class="ic" alt="" src="${u}">`:`<span class="ic dot" style="--c:${ICON_C[id]||'#ccc'}"></span>`}

/* snack tray */
function renderSnack(){const p=cur();if(!p)return;const d=today(p),left=SNACK_LIMIT-d.snacks;
 $('snackTray').innerHTML=`<div class="trayhd"><span>วันนี้อีก ${left} ชิ้น${p.favFound?' · ของโปรด: '+SNACKS.find(s=>s.id===p.fav).n:' · ลองหาของโปรดของ'+esc(p.name)}</span><button class="btn" id="trayX">ปิด</button></div><div class="tray">${SNACKS.map(s=>`<button data-s="${s.id}" ${left<=0?'disabled':''}>${icon(s.id)}<b>${s.n}</b><small>${(S.pantry[s.id]|0)>0?'มี '+S.pantry[s.id]:s.p+' เหรียญ'}</small></button>`).join('')}</div>`;
 $('trayX').onclick=()=>$('snackTray').hidden=true;$('snackTray').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>giveSnack(b.dataset.s))}

/* letter of the day */
function letter(tab){if(tab==='quest')return questPanel();const p=cur(),d=today(p);
 openModal(`${letterTabs('wish')}<h2>วันนี้ ${esc(p.name)} อยากให้</h2><div class="list">${d.wishes.map(w=>{const W0=WISHES[w.k];return `<div class="row wish ${w.done?'done':''}"><span class="tick">${w.done?'✓':''}</span><div><b>${W0.t}${W0.n>1?' ('+Math.min(w.c,W0.n)+'/'+W0.n+')':''}</b><small>${W0.h}</small></div><span class="coin">+${WISH_COIN}</span></div>`}).join('')}</div>
 <p class="cen">${d.bonus?'ทำครบแล้ว ได้โบนัสอีก '+WISH_BONUS+' เหรียญ':'ทำครบทุกข้อ ได้เพิ่มอีก '+WISH_BONUS+' เหรียญ'}</p>
 <p class="cen"><button class="link" id="goAway">ไม่อยู่หลายวัน</button></p><div class="cen"><button class="btn ghost" data-close>ปิดจดหมาย</button></div>`);
 $('goAway').onclick=awayAsk;bindLetterTabs()}
/* flower calendar */
function flower(){const k=dayKey(),done=S.flowerDay===k;
 openModal(`<h2>${done?'ดอกไม้บานแล้ว!':'ดอกไม้ของวันนี้'}</h2><div class="bigflower" data-p="${done?3:0}">${$('flower').innerHTML}</div>
 <p class="cen sub">ดูแลน้องทุกตัวให้ครบ ทั้งให้อาหาร ให้น้ำ และลูบหัว ดอกไม้จะบาน</p>
 <div class="list">${pets().map(p=>{const d=today(p);return `<div class="row"><img class="mini-pf" alt="" src="${portraitURL(p)}"><div><b>${esc(p.name)}</b><small>${[['อาหาร',d.fed],['น้ำ',d.watered],['ลูบหัว',d.pets>0]].map(([l,v])=>(v?'✓ ':'○ ')+l).join('   ')}</small></div><span></span></div>`}).join('')}</div>
 <p class="cen">ดูแลครบติดกัน <b class="big">${S.streak.last===k||S.streak.last===yesterdayKey()?S.streak.n:0}</b> วัน · ได้เพิ่มวันละ 2 สูงสุด 20</p>
 <div class="ms">${STREAK_MS.map(([n,c])=>`<div class="${S.streak.ms[n]?'got':''}">${n} วัน<b>${c}</b></div>`).join('')}</div>`)}
/* menu */
function menu(){const p=cur(),left=today(p).wishes.filter(w=>!w.done).length;
 const ml=mgPlaysLeft(p),rows=[['letter','จดหมายน้อง',left?'วันนี้เหลืออีก '+left+' ข้อ':'วันนี้ทำครบแล้ว'],['games','มินิเกม',ml?'เล่นกับน้อง วันนี้ได้เหรียญอีก '+ml+' รอบ':'เล่นกับน้อง (วันนี้ได้เหรียญครบแล้ว)'],['quests','ภารกิจวันนี้',questLeft()?'เหลืออีก '+questLeft()+' ข้อ':'ทำครบแล้ว'],['photo','ถ่ายรูปน้อง','จัดท่า ใส่กรอบ แล้วเก็บรูปไว้'],['dress','แต่งตัวน้อง','หมวก แว่น ของใส่คอ'],['arrange','จัดกรง','ย้ายและหมุนของในกรง'],['pets','น้องทั้งหมด',pets().length+' ตัว · แตะเพื่อไปหา'],['friends','ไปเยี่ยมเพื่อน','ลูบหัวน้องของเพื่อน ฝากขนมให้'],['away','ฝากคุณยาย','ไม่อยู่หลายวัน ฝากได้ 30 วัน'],['guide','วิธีเล่น',''],['save','เซฟข้อมูล',typeof cloudLabel==='function'?cloudLabel():''],['sound','เสียง',S.sound?'เปิดอยู่':'ปิดอยู่'],['music','เพลงประกอบ',S.music===false?'ปิดอยู่':'เปิดอยู่ (กล่องดนตรีตามช่วงเวลา)'],['fx','เอฟเฟกต์กล้อง',S.fx===false?'ปิดอยู่':'เปิดอยู่ (ฉากเบลอแบบโมเดลจิ๋ว ไฟเรืองแสง)'],['quality','คุณภาพภาพ',({high:'สูง (ภาพคมที่สุด)',normal:'ปกติ',low:'ลื่นสุด (เหมาะกับมือถือ)'}[quality()])+(S.quality?'':' · เลือกให้อัตโนมัติ')],['rename','เปลี่ยนชื่อน้อง',''],['reset','เริ่มใหม่ทั้งหมด','ลบข้อมูลในเครื่องนี้']];
 openModal(`<h2>${esc(p.name)}</h2><p class="cen sub">${titleOf(p)} · อยู่ด้วยกัน ${daysWith(p)} วัน · ${SPECIES[p.sp].n}${SPECIES[p.sp].cols[p.col].n}</p><div class="list">${rows.map(([k,t,s])=>`<button class="mrow" data-m="${k}"><b>${t}</b><small>${s}</small><span>›</span></button>`).join('')}</div><div class="cen"><button class="btn ghost" data-close>ปิดเมนู</button></div>`);
 MB.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>({letter,arrange:()=>{closeModal();startArrange()},pets:petList,away:awayAsk,guide:()=>guide('coin'),sound:()=>{S.sound=!S.sound;save();if(S.sound)sndWake();else musicSync();menu()},music:()=>{S.music=S.music===false;save();sndWake();menu()},photo:()=>{closeModal();enterPhoto()},quests:()=>letter('quest'),fx:()=>{S.fx=S.fx===false;save();menu()},quality:()=>{S.quality={high:'normal',normal:'low',low:'high'}[quality()];save();applyQuality();menu()},rename,reset:resetAsk,save:()=>savePanel(),friends:()=>friendsPanel(),games:()=>gamesPanel(),dress:()=>{shopTab='wear';shop()}})[b.dataset.m]())}
function applyQuality(){perfReset();R.setPixelRatio(prCap());R.shadowMap.type=quality()==='low'?T.PCFShadowMap:T.PCFSoftShadowMap;{const sm={high:2048,normal:1024,low:768}[quality()],sh=W.sun.shadow;if(sh.mapSize.x!==sm){sh.mapSize.set(sm,sm);if(sh.map){sh.map.dispose();sh.map=null}}}sc.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});const cp=cur();if(cp){cageKey='';syncCage(cp)}needFit=true;for(const k in portraitCache)delete portraitCache[k];hamKey='';const p=viewPet();if(p)setHam(p);pfKey='';ui();toast('คุณภาพภาพ: '+(quality()==='high'?'สูง':'ปกติ'))}
function rename(){const p=cur();openModal(`<h2>เปลี่ยนชื่อน้อง</h2><div class="fld"><span>ชื่อใหม่</span><input id="rn" maxlength="14"></div><div class="cen"><button class="btn" id="rnB">บันทึก</button></div>`);$('rn').value=p.name;$('rnB').onclick=()=>{const v=$('rn').value.trim();if(v){p.name=v;save();ui();closeModal();toast('ชื่อใหม่: '+v)}}}
function resetAsk(){openModal(`<h2>เริ่มใหม่ทั้งหมด?</h2><p class="cen">น้องทุกตัว เหรียญ และของทั้งหมดในเครื่องนี้จะหายไป กู้คืนไม่ได้</p><p class="cen sub">ถ้าเซฟไว้ในบัญชี ข้อมูลในบัญชีจะถูกลบด้วย</p><div class="cen"><button class="btn" id="rsY">ลบและเริ่มใหม่</button> <button class="btn ghost" data-close>ยกเลิก</button></div>`);$('rsY').onclick=async()=>{S=freshState();save();if(typeof cloudPush==='function'&&CLOUD.ready){for(let i=0;i<100&&CLOUD.busy;i++)await new Promise(r=>setTimeout(r,100));if(!(await cloudPush(true))){toast('ลบข้อมูลในบัญชีไม่สำเร็จ ลองใหม่อีกครั้ง');return}}if(typeof dropProfile==='function')await dropProfile();location.reload()}}
function petList(){const all=S.pets;
 openModal(`<h2>น้องทั้งหมด</h2><div class="list">${all.map((p,i)=>`<button class="mrow prow ${p.gone?'gone':''}" data-i="${i}" ${p.gone?'disabled':''}><img class="mini-pf" alt="" src="${portraitURL(p)}"><span><b>${esc(p.name)}${i===S.cur?' (ตอนนี้)':''}</b><small>${p.gone?'จากไปแล้ว':SPECIES[p.sp].n+' · '+titleOf(p)+' · '+'♥'.repeat(heartsOf(p))}</small></span><span>${p.gone?'':'›'}</span></button>`).join('')}</div><p class="cen sub">รับน้องเพิ่มได้ที่ร้านค้า แถบน้องใหม่</p>`);
 MB.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{switchPet(+b.dataset.i);closeModal()})}
function switchPet(i){if(!S.pets[i]||S.pets[i].gone)return;if(arrangeOn)endArrange();cart=new Set();foodQ={};S.cur=i;const p=cur();p.seen=Date.now();syncCage(p);setHam(p);Object.assign(ham,{x:0,z:.3,st:'idle',tm:1,act:null,seenT:0,energy:100});ball.x=.8;ball.z=.3;pfKey='';ui();save();setTimeout(()=>say('มาหาเราแล้ว!'),400)}
function guide(tab){const G0=GUIDE[tab];
 openModal(`<div class="tabs">${Object.entries(GUIDE).map(([k,v])=>`<button data-g="${k}" class="${k===tab?'on':''}">${v.t}</button>`).join('')}</div><p class="cen sub">${G0.top}</p><div class="list">${G0.rows.map(r=>`<div class="row g"><div><b>${r[0]}</b><small>${r[1]}</small></div>${r[2]?`<span class="coin">${r[2]}</span>`:'<span></span>'}</div>`).join('')}</div><p class="cen foot">${G0.foot}</p><div class="cen"><button class="btn ghost" data-close>ปิดคู่มือ</button></div>`);
 MB.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>guide(b.dataset.g));S.guideSeen=true}
/* away mode */
function awayAsk(){const p=cur();openModal(`<h2>ฝาก${esc(p.name)}ไว้กับคุณยาย</h2><div class="suitcase"></div><p class="cen">ไม่อยู่หลายวัน ฝากไว้ได้นานสุด 30 วัน<br>น้องไม่หิวและไม่จากไป รับกลับเมื่อไรก็ได้<br>ระหว่างฝากไม่ได้เหรียญ แต่จำนวนวันที่ดูแลติดกันไม่หาย</p><div class="cen"><button class="btn" id="awY">ฝากเลย</button></div><p class="cen"><button class="link" data-close>ยังไม่ฝาก</button></p>`);
 $('awY').onclick=()=>{S.away={since:Date.now()};save();closeModal();showAway()}}
function showAway(){const days=Math.floor((Date.now()-S.away.since)/864e5);$('away').hidden=false;
 $('away').innerHTML=`<div class="paper awaycard"><h2>น้องอยู่บ้านคุณยาย</h2><div class="suitcase"></div><p class="cen">${days?'ฝากไว้ '+days+' วันแล้ว':'เพิ่งฝากไว้วันนี้'} · ฝากได้นานสุด 30 วัน</p><div class="cen"><button class="btn" id="awBack">รับกลับบ้าน</button></div></div>`;
 $('awBack').onclick=()=>{const el=Date.now()-S.away.since,over=Math.max(0,el-30*864e5);S.away=null;S.last=Date.now()-over;S.streak.last=S.streak.n?yesterdayKey():S.streak.last;catchUp();S.pets.forEach(p=>{p.seen=Date.now()});$('away').hidden=true;save();ui();setTimeout(()=>say('คิดถึงจัง! คุณยายให้กินเมล็ดเยอะเลย',3.5),500)}}
/* arrange mode */
function startArrange(){const p=cur();arrangeOn=true;arrangeSel=null;$('bar').hidden=true;$('snackTray').hidden=true;renderArrange()}
function renderArrange(){const p=cur(),ids=Object.keys(p.cage.items).filter(id=>!ITEM[id].fixed||true);
 $('arrange').hidden=false;
 $('arrange').innerHTML=`<div class="trayhd"><span>${arrangeSel?'แตะพื้นกรงตรงที่อยากวาง '+ITEM[arrangeSel].n:'จัดกรง: เลือกของ แล้วแตะพื้นกรงเพื่อวาง'}</span><button class="btn" id="arDone">เสร็จ</button></div>
 <div class="tray arr">${ids.length?ids.map(id=>{const it=p.cage.items[id],fx0=ITEM[id].fixed;return `<div class="acell ${arrangeSel===id?'sel':''}">${icon(id)}<b>${ITEM[id].n}</b><div>${it.on&&!fx0?`<button class="mini" data-mv="${id}">ย้าย</button><button class="mini" data-rot="${id}">หมุน</button>`:''}<button class="mini" data-tg="${id}">${it.on?'เก็บ':'วาง'}</button></div></div>`}).join(''):'<p class="sub">ยังไม่มีของในกรง ซื้อได้ที่ร้านค้า</p>'}</div>`;
 $('arDone').onclick=endArrange;
 $('arrange').querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{arrangeSel=arrangeSel===b.dataset.mv?null:b.dataset.mv;renderArrange()});
 $('arrange').querySelectorAll('[data-rot]').forEach(b=>b.onclick=()=>{const it=p.cage.items[b.dataset.rot];it.r=((it.r||0)+Math.PI/4)%(Math.PI*2);syncCage(p);save()});
 $('arrange').querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{const it=p.cage.items[b.dataset.tg];it.on=!it.on;if(!it.on&&(ham.act===b.dataset.tg||ham.st==='run'&&b.dataset.tg==='wheel'||ham.st==='hide'&&b.dataset.tg==='tunnel')){setSt('idle',1);ham.act=null}if(arrangeSel===b.dataset.tg)arrangeSel=null;syncCage(p);save();renderArrange()});
}
function endArrange(){arrangeOn=false;arrangeSel=null;$('arrange').hidden=true;$('bar').hidden=false;save()}
/* adoption */
function adoptCard(sp,col,first,fromPending){
 const s=SPECIES[sp],c=s.cols[col];
 openModal(`<h2>ใบรับเลี้ยง</h2><div class="cert"><img class="cert-pf" alt="" src="${portraitURL({id:'adopt',sp,col})}">
 <p>สัญญาว่าจะให้อาหารและน้ำทุกวัน ลูบหัวบ่อยๆ และเก็บกวาดกรงให้สะอาด ถ้าปล่อยจนหัวใจหมด น้องจะจากไป</p>
 <div class="fld"><span>ชื่อน้อง</span><input id="an" maxlength="14"></div><div class="fld"><span>สายพันธุ์</span><b>${s.n}</b></div><div class="fld"><span>สีขน</span><b>${c.n}</b></div></div>
 <div class="cen"><button class="btn big" id="ab">รับเลี้ยง</button></div>`,null,true);
 $('an').value=first?'ลักกี้':'';$('an').placeholder='ตั้งชื่อให้น้อง';
 $('ab').onclick=()=>{const name=$('an').value.trim()||(first?'ลักกี้':s.n);if(fromPending&&S.pending&&S.pending.length)S.pending.shift();const p=newPet(name,sp,col);S.pets.push(p);switchPet(S.pets.length-1);closeModal();chime();
  setTimeout(()=>say('เราชื่อ'+name+'นะ!',3.5),500);save();nextAdoption();if(first&&!S.guideSeen)setTimeout(()=>guide('care'),2500)}}
function nextAdoption(){if(S.pending&&S.pending.length){const[sp,c]=S.pending[0];adoptCard(sp,c,false,true)}}
function goneCheck(){const g=S.pets.find(p=>p.gone&&!p.goneSeen);if(!g)return false;g.goneSeen=true;save();
 openModal(`<h2>${esc(g.name)} จากไปแล้ว</h2><div class="letter">ไม่ได้กินข้าวกินน้ำมานาน หัวใจก็หมดลง ${esc(g.name)}เลยกลับไปอยู่ร้านสัตว์เลี้ยงหัวมุมถนน\nเหรียญกับของทุกชิ้นยังอยู่ครบนะ</div><div class="cen"><button class="btn" data-close>เข้าใจแล้ว</button></div>`,()=>{if(!pets().length)adoptCard('euro','lucky',false);else if(!cur())switchPet(S.pets.findIndex(p=>!p.gone))},true);return true}

/* ---------- input ---------- */
let down=null,pinch=null;const ptrs=new Map();
cv.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});cv.setPointerCapture(e.pointerId);
 if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);down=null}else down={x:e.clientX,y:e.clientY,moved:false}});
cv.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(!pr)return;
 if(ptrs.size===2&&pinch){pr.x=e.clientX;pr.y=e.clientY;const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);zoomBy(pinch/d);pinch=d;return}
 if(MG){pr.x=e.clientX;pr.y=e.clientY;return}
 if(down){const dx=e.clientX-pr.x,dy=e.clientY-pr.y;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)down.moved=true;if(down.moved)orbit(dx,dy)}pr.x=e.clientX;pr.y=e.clientY});
const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(down&&!down.moved&&e.type==='pointerup')tap(e.clientX,e.clientY);down=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();if(MG)return;zoomBy(e.deltaY>0?1.08:.93)},{passive:false});
function tap(x,y){if(MG)return mgTap(x,y);if(typeof PHOTO!=='undefined'&&PHOTO)return;if(VISIT){sndWake();return visitTap(x,y)}const p=cur();if(!p||S.away)return;sndWake();const h=pickAt(x,y);
 if(arrangeOn){if(h.tap==='item'){arrangeSel=h.id;renderArrange();return}
  if(arrangeSel){const uv=floorUV(h.pt),it=p.cage.items[arrangeSel];if(Math.abs(h.pt.x)<dims.w/2+.2&&Math.abs(h.pt.z)<dims.d/2+.2){it.u=uv.u;it.v=uv.v;if(arrangeSel==='ball'){ball.x=itemWorld(it).x;ball.z=itemWorld(it).z}syncCage(p);beep(600,.06);arrangeSel=null;renderArrange();save()}}return}
 if(h.tap==='ham'&&!hamHidden())return pet();
 if(h.tap==='coin')return collectCoins();
 if(h.tap==='gift')return openGift();
 if(h.tap==='parcel')return openParcel(h.id);
 if(h.tap==='poop'){p.poops.splice(h.id,1);p.s.clean=clamp(p.s.clean+8,0,100);fx('spark',W.poops[h.id].position.clone());wish(p,'clean');beep(700,.06);save();ui();return}
 if(h.tap==='item'&&h.id==='ball'){const q=Math.atan2(ball.z-h.pt.z,ball.x-h.pt.x)+rnd(-.6,.6);ball.vx=Math.cos(q)*2.6;ball.vz=Math.sin(q)*2;beep(330,.06,'square',.03);wish(p,'ball');return}
 if(h.tap==='item'&&h.id===(ham.den||'house')&&hamHidden()){say('ครอก...ฟี้...',2);return}
 // near the hamster on the floor also counts as a pet
 if(!hamHidden()&&Math.hypot(h.pt.x-ham.x,h.pt.z-ham.z)<.35)pet();
}
$('aFood').onclick=feed;$('aWater').onclick=giveWater;$('aClean').onclick=cleanCage;
$('aSnack').onclick=()=>{const t=$('snackTray');t.hidden=!t.hidden;if(!t.hidden)renderSnack()};
$('aShop').onclick=shop;$('bCam').onclick=()=>enterPhoto();$('bMail').onclick=letter;$('bFlower').onclick=flower;$('bMenu').onclick=menu;$('card').onclick=()=>{if(!VISIT)petList()};

/* ---------- render sync & overlay ---------- */
function syncWorld(p,dt){
 const ph=hourPhase();if(ph!==phase)setPhase(ph);
 const dark=isDark();const room=VISIT?VISIT.room:S.room;W.sun3.visible=!!room.sun;W.lamp3.visible=!!room.lamp;const lit=room.lamp&&dark;W.lampL.intensity=lit?.7:0;W.capM.emissiveIntensity=lit?.45:0;
 W.sunHead.rotation.z=Math.sin(performance.now()/1400)*.06;
 W.gift.visible=!VISIT&&S.bag!==dayKey();W.gift.position.y=Math.abs(Math.sin(performance.now()/400))*.04;
 W.parcels.forEach((b,i)=>b.visible=!VISIT&&i<S.parcels.length);
 const nS=Math.round(p.bowl/100*W.seeds.length);W.seeds.forEach((s,i)=>s.visible=i<nS);W.food.visible=p.bowl>2;
 const wl=Math.max(.02,p.water/100);W.water.scale.y=wl;W.water.position.y=.98-.35+.35*wl;
 const nc=Math.min(W.coins.length,Math.ceil(p.floorCoins/4));let seed=0;for(const ch of p.id)seed+=ch.charCodeAt(0);
 W.coins.forEach((c,i)=>{c.visible=i<nc;if(c.visible){const f=k=>{const x=Math.sin(seed*12.9898+i*78.233+k)*43758.5453;return(x-Math.floor(x))*2-1};c.position.set(f(1)*(dims.w/2-.45),FY+.02,f(2)*(dims.d/2-.35))}});
 W.poops.forEach((g,i)=>{const q=p.poops[i];g.visible=!!q;if(q)g.position.set(q.u*(dims.w/2-.3),FY,q.v*(dims.d/2-.25))});
 if(W.spin)W.spin.rotation.z-=(ham.st==='run'?12:0)*dt;
 if(W.ballMesh&&W.items.ball){W.items.ball.position.set(ball.x,FY,ball.z);W.ballMesh.rotation.z=-ball.rot}
 if(W.pin)W.pin.rotation.z+=dt*2;
 const t=performance.now()/1000;W.flies.forEach(f=>{f.position.y=.12+((Math.sin(t*1.3+f.userData.ph)+1)/2)*.25});if(W.flyM)W.flyM.emissiveIntensity=dark?.8+Math.sin(t*6)*.4:.15;
 if(W.lanL){W.lanL.intensity=dark?.9:0;W.lanM.emissiveIntensity=dark?1:.1}
 if(W.moonL){W.moonL.intensity=dark?.8:0;W.moonM.emissiveIntensity=dark?1:.25}if(W.mhM)W.mhM.emissiveIntensity=dark?1.1:.15;
 if(W.swing)W.swing.rotation.x=Math.sin(t*(ham.st==='swing'?3:1.1))*(ham.st==='swing'?.38:.04);if(W.starM)W.starM.emissiveIntensity=dark?1:.15;
 // hamster
 const H=W.ham;H.g.visible=!hamHidden();
 const st=ham.st;let ta=ham.ang;
 if(st==='walk')ta=Math.atan2(ham.tx-ham.x,ham.tz-ham.z);else if(st==='eat')ta=Math.atan2(W.bowlPos.x-ham.x,W.bowlPos.z-ham.z);else if(st==='drink')ta=Math.atan2(W.bottlePos.x-ham.x,W.bottlePos.z-ham.z);
 else if(st==='look'||st==='nibble'||st==='stretch'||st==='wave'||st==='beg'||st==='happy'||st==='yawn'||ham.stand>0)ta=Math.atan2(cam.position.x-ham.x,cam.position.z-ham.z);else if(st==='run')ta=(p.cage.items.wheel.r||0)+Math.PI/2;
 const dA=Math.atan2(Math.sin(ta-ham.ang),Math.cos(ta-ham.ang));ham.ang+=dA*Math.min(1,dt*(st==='run'?30:8));H.g.rotation.y=ham.ang;
 if(st==='run'){const w=spot(p,'wheel');if(w)H.g.position.set(w.x,FY+.22,w.z)}
 else if(st==='swing'&&W.swingSeat){const v=W.swingSeat.getWorldPosition(new T.Vector3());W.cage.worldToLocal(v);H.g.position.set(v.x,v.y+.03,v.z);H.g.rotation.x=W.swing.rotation.x;ham.ang=(p.cage.items.swing.r||0);H.g.rotation.y=ham.ang}
 else if(st==='cross'){const it=p.cage.items.bridge,k=clamp(1-ham.tm/2.6,0,1),r=it.r||0,c=itemWorld(it),lx=-1.2+2.4*k,q=lx/1.45,y=Math.abs(q)>.6?0:(.05+.22*Math.sin((q+.6)/1.2*Math.PI))*1.45+.03;H.g.position.set(c.x+Math.cos(r)*lx,FY+Math.max(0,y),c.z-Math.sin(r)*lx);ham.ang=r+Math.PI/2;H.g.rotation.y=ham.ang}
 else H.g.position.set(ham.x,FY,ham.z);
 if(st!=='swing')H.g.rotation.x=0;
 pose(H,st==='swing'?'look':st==='cross'?'walk':st,{t:ham.t,puff:ham.puff,stand:ham.stand,scale:st==='run'?.95:st==='swing'?1.1:1.4});
}
function heartPath(x,y,s,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y+s*.35);ctx.bezierCurveTo(x,y,x-s*.5,y,x-s*.5,y+s*.35);ctx.bezierCurveTo(x-s*.5,y+s*.65,x,y+s*.85,x,y+s);ctx.bezierCurveTo(x,y+s*.85,x+s*.5,y+s*.65,x+s*.5,y+s*.35);ctx.bezierCurveTo(x+s*.5,y,x,y,x,y+s*.35);ctx.fill()}
function star(x,y,r){ctx.fillStyle='#fff3a0';ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.35:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}ctx.fill()}
let ovDirty=true;
function overlay(dt){
 {const vp=viewPet();const busy=parts.length||(vp&&W.ham&&(ham.sayT>0||ham.st==='sleep'||vp.sulk===1||vp.floorCoins>0));if(!busy&&!ovDirty)return;ovDirty=!!busy}
 const dpr=Math.min(devicePixelRatio||1,quality()==='low'?1.5:2),Wd=Math.round(innerWidth*dpr),Ht=Math.round(innerHeight*dpr);if(cv.width!==Wd||cv.height!==Ht){cv.width=Wd;cv.height=Ht}
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,Wd,Ht);const k=clamp(Math.min(innerWidth/1000,innerHeight/720),.6,1.3)*dpr;
 parts=parts.filter(q=>(q.life-=dt)>0);
 parts.forEach(q=>{q.y+=q.vy*dt;if(q.k==='seed')q.vy-=6*dt;const s=proj(q.x,q.y,q.z);ctx.setTransform(k,0,0,k,s.x*dpr,s.y*dpr);ctx.globalAlpha=Math.min(1,q.life*1.6);
  if(q.k==='heart'){for(let i=0;i<(q.n||1);i++)heartPath((i-(q.n-1)/2)*16,-i%2*8,16,'#e8574a')}
  else if(q.k==='seed'){ctx.fillStyle='#3b2a20';ctx.beginPath();ctx.ellipse(0,0,4,2,0,0,7);ctx.fill()}
  else if(q.k==='spark')star(0,0,10);
  else if(q.k==='txt'){ctx.font='700 22px Mali, sans-serif';ctx.textAlign='center';ctx.lineWidth=5;ctx.strokeStyle='#fffaf0';ctx.strokeText(q.t,0,0);ctx.fillStyle='#b5661a';ctx.fillText(q.t,0,0);ctx.textAlign='start'}
  ctx.globalAlpha=1});
 const p=viewPet();if(!p||!W.ham)return;
 const head=new T.Vector3();W.ham.hd.getWorldPosition(head);
 let anchor=head.clone().add(new T.Vector3(0,.5,0));
 if(ham.st==='sleep'&&ham.act==='house'){const h=spot(p,ham.den||'house')||hamPos();anchor=h.add(new T.Vector3(0,1.25,0))}else if(ham.st==='hide'){const h=spot(p,'tunnel')||hamPos();anchor=h.add(new T.Vector3(0,.8,0))}
 const a=proj(anchor.x,anchor.y,anchor.z);
 if(ham.st==='sleep'){ctx.setTransform(k,0,0,k,a.x*dpr,a.y*dpr);ctx.fillStyle='#6b4a33';ctx.font='700 22px Mali, sans-serif';const t=performance.now()/600;for(let i=0;i<3;i++){const f=(t+i/3)%1;ctx.globalAlpha=1-f;ctx.fillText('z',10+f*20+i*4,-f*30)}ctx.globalAlpha=1}
 if(p.sulk===1&&ham.sayT<=0){ctx.setTransform(k,0,0,k,a.x*dpr,a.y*dpr);ctx.font='700 26px Mali, sans-serif';ctx.fillStyle='#d8473a';ctx.fillText('ฮึ่ม',14,-4)}
 if(ham.sayT>0){ctx.setTransform(1,0,0,1,0,0);ctx.font=`600 ${Math.round(19*k)}px Mali, sans-serif`;const t=ham.say,w=ctx.measureText(t).width+28*k,h=36*k,x=a.x*dpr,y=a.y*dpr-8*k;
  const bx=clamp(x-w/2,8*dpr,Wd-w-8*dpr),by=y-h;ctx.fillStyle='#fffaf0';ctx.strokeStyle='#4a2f1d';ctx.lineWidth=2.5*k;ctx.beginPath();ctx.roundRect(bx,by,w,h,16*k);ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(x-8*k,by+h-1);ctx.lineTo(x,by+h+10*k);ctx.lineTo(x+8*k,by+h-1);ctx.fill();ctx.beginPath();ctx.moveTo(x-8*k,by+h);ctx.lineTo(x,by+h+10*k);ctx.lineTo(x+8*k,by+h);ctx.stroke();
  ctx.fillStyle='#4a2f1d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,bx+w/2,by+h/2+1);ctx.textAlign='start';ctx.textBaseline='alphabetic'}
 // coin hint on the floor
 if(p.floorCoins>0&&W.coins[0].visible){const c=W.coins[0].getWorldPosition(new T.Vector3()),s=proj(c.x,c.y+.25,c.z);ctx.setTransform(k,0,0,k,s.x*dpr,s.y*dpr);ctx.globalAlpha=.6+.4*Math.sin(performance.now()/300);star(0,0,8);ctx.globalAlpha=1}
}

/* ---------- loop ---------- */
let last=performance.now(),slow=0,saveT=0,digT=0;
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(!frame.ok){frame.ok=1;window.ldReady&&setTimeout(ldReady,150)}
 const p=cur();
 if(PHOTO&&p){simulate(p,dt/3600,true);photoTick(dt);syncWorld(p,dt);saveT+=dt;if(saveT>5){saveT=0;save()}}
 else if(MG){simulate(MG.p,dt/3600,true);mgTick(dt);if(MG)syncWorld(MG.p,dt);saveT+=dt;if(saveT>5){saveT=0;save()}}
 else if(VISIT){if(!S.away)for(const q of S.pets)simulate(q,dt/3600,false);updHam(VISIT.p,dt);updBall(dt);visitTick(dt);saveT+=dt;if(saveT>5){saveT=0;save();ui()}syncWorld(VISIT.p,dt)}
 else if(!p&&!S.away&&MD.hidden&&S.pets.some(q=>q.gone&&!q.goneSeen))goneCheck();
 else if(p&&!S.away){
  simulate(p,dt/3600,true);updHam(p,dt);updBall(dt);
  slow+=dt;if(slow>1){for(const q of S.pets)if(q!==p)simulate(q,slow/3600,false);slow=0;if(p.gone){goneCheck()}}
  digT+=dt;if(digT>240){digT=0;const d=today(p);if(d.openDig<20&&p.s.hunger>25&&p.floorCoins<40){d.openDig++;p.floorCoins++;setSt('dig',2.5);say('ขุดเจอเหรียญ!',2)}}
  sayTimer-=dt;if(sayTimer<=0){sayTimer=rnd(16,28);if(!hamHidden()&&ham.sayT<=0&&ham.st!=='sleep'){const s=p.s;
   const need=p.sick?'sick':p.sulk===1?'sulk':s.hunger<30?'hungry':s.thirst<30?'thirsty':s.clean<35?'dirty':s.fun<30?'bored':(phase==='night'&&Math.random()<.3)?'night':'happy';const ev=need==='happy'&&Math.random()<.3&&evNow();say(ev?pick(ev.hello):pick(LINES[need]),3)}}
  saveT+=dt;if(saveT>5){saveT=0;save();ui()}
  syncWorld(p,dt);
 }
 fitCam();renderFrame();overlay(dt);sndTick(dt);
 requestAnimationFrame(frame);
}
function start(){
 load();
 if(!initScene()){$('nogl').hidden=false;return}
 setPhase(hourPhase());
 const away=!!S.away,h=catchUp();
 if(!S.pets.length){buildCage(0,'def');adoptCard('euro','lucky',true)}
 else{if(!cur()){const i=S.pets.findIndex(q=>!q.gone);if(i>=0)S.cur=i}
  const p=cur();if(p){syncCage(p);setHam(p);p.seen=Date.now();today(p)}else buildCage(0,'def');
  if(!goneCheck()){if(!p)adoptCard('euro','lucky',false);else if(h>.2)setTimeout(()=>{say(p.sulk?'หายไปไหนมา! งอนแล้วนะ':'กลับมาแล้ว! คิดถึงจัง',3.5)},700)}}
 if(away)showAway();
 else if(cur()&&MD.hidden&&S.pending&&S.pending.length)setTimeout(nextAdoption,800);
 else if(cur()){welcomeBack(h);evGreet()}
 if(!cur()){W.ham=makeHam('euro','lucky');W.ham.g.position.set(0,FY,.3);pose(W.ham,'idle',{t:1,scale:1.4});W.cage.add(W.ham.g)}
 ui();save();requestAnimationFrame(frame);
}
addEventListener('visibilitychange',()=>{if(document.hidden){save();return}if(!S.pets.length)return;const h=catchUp();last=performance.now();if(!cur()||cur().gone){if(!goneCheck()&&!cur()&&MD.hidden)adoptCard('euro','lucky',false)}else{if(h>.2&&!MG&&!VISIT&&!PHOTO)say(cur().sulk?'หายไปไหนมา! งอนแล้วนะ':'กลับมาแล้ว! คิดถึงจัง',3);welcomeBack(h);evGreet()}save();ui()});addEventListener('pagehide',save);
start();
