/* Visiting friends. Each player shares a small public card (profiles/<id>) with their pets and cage.
   A visitor pats the friend's pet and can leave snacks; each visit session is one doc in visits/,
   which the host collects (adds the snacks, a little fun and bond) and then deletes. */
const FR={last:'',lastT:0,busy:false,out:null,doc:'',writeT:0,denied:false,names:{},checking:false,sayT:8};
const okSp=(sp,col)=>SPECIES[sp]&&SPECIES[sp].cols[col]?[sp,col]:['euro','lucky'];
function myProfile(){return{v:1,uid:CLOUD.uid,updated:Date.now(),cur:cur()?cur().id:'',room:{sun:!!S.room.sun,lamp:!!S.room.lamp},
 pets:pets().map(p=>({id:p.id,name:p.name,sp:p.sp,col:p.col,xp:p.xp,born:p.born,cage:{lvl:p.cage.lvl,bed:p.cage.bed,items:p.cage.items},wear:wearOf(p)}))}}
async function pushProfile(){
 if(!CLOUD.ready||FR.busy||!pets().length)return;const pr=myProfile(),key=JSON.stringify(Object.assign({},pr,{updated:0}));
 if(key===FR.last&&Date.now()-FR.lastT<30*60e3)return;
 FR.busy=true;try{await CLOUD.db.doc('profiles/'+CLOUD.uid).set(pr);FR.last=key;FR.lastT=Date.now()}catch(e){}finally{FR.busy=false}}
async function dropProfile(){if(!CLOUD.ready)return;try{await CLOUD.db.doc('profiles/'+CLOUD.uid).delete()}catch(e){}}
async function namesOf(ids){const need=ids.filter(id=>!(id in FR.names));if(need.length&&CLOUD.user&&CLOUD.user.profiles){try{const ps=await CLOUD.user.profiles(need);need.forEach(id=>FR.names[id]=(ps&&ps[id]&&ps[id].name)||'')}catch(e){need.forEach(id=>FR.names[id]='')}}
 return id=>FR.names[id]||'เพื่อน'}
function ago(t){const m=Math.max(0,(Date.now()-(t||0))/60000);return m<2?'เพิ่งเล่นอยู่':m<60?Math.round(m)+' นาทีที่แล้ว':m<1440?Math.round(m/60)+' ชม.ที่แล้ว':Math.round(m/1440)+' วันที่แล้ว'}
function visitDay(){if(!S.visitDay||S.visitDay.day!==dayKey())S.visitDay={day:dayKey(),uids:[],gifts:{}};return S.visitDay}

/* ---- friends list ---- */
async function friendsPanel(){
 if(!CLOUD.ready){openModal(`<h2>ไปเยี่ยมเพื่อน</h2><p class="cen">ต้องเซฟในบัญชีได้ก่อน (จุดที่มุมรูปน้องเป็นสีเขียว) ถึงจะไปเยี่ยมกรงเพื่อนได้</p><p class="cen sub">${cloudLabel()}</p><div class="cen"><button class="btn ghost" data-close>ปิด</button></div>`);return}
 openModal(`<h2>ไปเยี่ยมเพื่อน</h2><p class="cen sub">กำลังหาเพื่อน...</p>`);pushProfile();
 let list=[];try{const snap=await withTimeout(CLOUD.db.collection('profiles').limit(80).get(),10000);
  list=snap.docs.map(d=>d.data()).filter(f=>f&&typeof f.uid==='string'&&f.uid!==CLOUD.uid&&Array.isArray(f.pets)&&f.pets.length).sort((a,b)=>(b.updated||0)-(a.updated||0)).slice(0,40)}
 catch(e){openModal(`<h2>ไปเยี่ยมเพื่อน</h2><p class="cen">โหลดรายชื่อไม่สำเร็จ ลองใหม่อีกครั้งนะ</p><div class="cen"><button class="btn" id="frRetry">ลองใหม่</button></div>`);$('frRetry').onclick=friendsPanel;return}
 const nm=await namesOf(list.map(f=>f.uid).concat((S.visitLog||[]).map(v=>v.from)));
 if(MD.hidden)return; // closed while loading
 const vd=visitDay();
 const rows=list.map((f,i)=>{const fp=f.pets.find(p=>p.id===f.cur)||f.pets[0],[sp,col]=okSp(fp.sp,fp.col),h=heartsOf({xp:fp.xp|0}),done=vd.uids.includes(f.uid);
  return `<button class="mrow prow" data-f="${i}"><img class="mini-pf" alt="" src="${portraitURL({id:'f'+i+sp+col,sp,col})}"><span><b>${esc(fp.name||'น้อง')}${f.pets.length>1?` <small class="inl">+${f.pets.length-1}</small>`:''}</b><small>บ้านของ${esc(nm(f.uid))} · ${'♥'.repeat(h)||'เพิ่งรู้จัก'} · ${ago(f.updated)}${done?' · เยี่ยมแล้ววันนี้':''}</small></span><span>›</span></button>`}).join('');
 const log=(S.visitLog||[]).slice(0,6).map(v=>`<div class="row g"><div><b>${esc(nm(v.from))}</b><small>${ago(v.t)} · ลูบหัว ${v.pets} ครั้ง${v.gifts&&v.gifts.length?' · ฝาก'+v.gifts.map(g=>SNACKS.find(s=>s.id===g).n).join(' '):''}</small></div><span></span></div>`).join('');
 openModal(`<h2>ไปเยี่ยมเพื่อน</h2><p class="cen sub">แตะเพื่อไปบ้านเพื่อน ลูบหัวน้องของเพื่อนได้ เยี่ยมเพื่อนครั้งแรกของวันได้ 5 เหรียญ (วันละ 3 บ้าน)</p>
 <div class="list">${rows||'<p class="cen">ยังไม่มีเพื่อนเล่นเกมนี้ ลองส่งลิงก์ให้เพื่อนดูนะ</p>'}</div>
 ${log?`<h3>ใครมาเยี่ยมเราบ้าง</h3><div class="list">${log}</div>`:''}
 <div class="cen"><button class="btn ghost" data-close>ปิด</button></div>`);
 MB.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const f=list[+b.dataset.f];if(f.pets.length>1)pickFriendPet(f,nm(f.uid));else enterVisit(f,f.pets[0].id,nm(f.uid))});
}
function pickFriendPet(f,name){
 openModal(`<h2>บ้านของ${esc(name)}</h2><p class="cen sub">อยากไปหาน้องตัวไหน</p><div class="list">${f.pets.map((fp,i)=>{const[sp,col]=okSp(fp.sp,fp.col);return `<button class="mrow prow" data-p="${i}"><img class="mini-pf" alt="" src="${portraitURL({id:'fp'+i+sp+col,sp,col})}"><span><b>${esc(fp.name||'น้อง')}</b><small>${SPECIES[sp].n} · ${'♥'.repeat(heartsOf({xp:fp.xp|0}))||'เพิ่งรู้จัก'}</small></span><span>›</span></button>`}).join('')}</div>`);
 MB.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>enterVisit(f,f.pets[+b.dataset.p].id,name))}

/* ---- visiting ---- */
function cleanItems(it){const out={};if(!it||typeof it!=='object')return out;
 for(const id of Object.keys(it)){if(!ITEM[id]||!BUILD[id]||ITEM[id].bed||ITEM[id].room)continue;const v=it[id]||{};out[id]={u:clamp(+v.u||0,-1,1),v:clamp(+v.v||0,-1,1),r:+v.r||0,on:v.on!==false}}return out}
function enterVisit(f,petId,name){
 const fp=f.pets.find(p=>p.id===petId)||f.pets[0],[sp,col]=okSp(fp.sp,fp.col);
 const p=newPet(String(fp.name||'น้อง').slice(0,14),sp,col);
 Object.assign(p,{id:'v_'+String(f.uid).slice(0,16)+'_'+String(fp.id).slice(0,12),xp:Math.max(0,+fp.xp||0),visit:true,bowl:100,water:100,poops:[],floorCoins:0,
  s:{hunger:88,thirst:88,fun:70,clean:96},cage:{lvl:clamp((fp.cage&&fp.cage.lvl)|0,0,2),bed:fp.cage&&BED_COL[fp.cage.bed]?fp.cage.bed:'def',items:cleanItems(fp.cage&&fp.cage.items)},wear:wearOf({wear:fp.wear&&typeof fp.wear==='object'?fp.wear:{}})});
 closeModal();if(arrangeOn)endArrange();$('snackTray').hidden=true;
 VISIT={uid:f.uid,name,p,room:{sun:!!(f.room&&f.room.sun),lamp:!!(f.room&&f.room.lamp)},pats:0};
 FR.out={pets:0,gifts:[]};FR.doc='visits/'+CLOUD.uid+'_'+f.uid+'_'+Date.now().toString(36);FR.writeT=0;
 document.body.classList.add('visiting');$('visitBar').hidden=false;$('vbName').textContent='บ้านของ'+name;
 syncCage(p);setHam(p);Object.assign(ham,{x:0,z:.3,st:'idle',tm:1,act:null,seenT:0,energy:100,den:null});
 if(p.cage.items.ball){const b=itemWorld(p.cage.items.ball);ball.x=b.x;ball.z=b.z}else{ball.x=.8;ball.z=.3}
 pfKey='';ui();setTimeout(()=>say(pick(['สวัสดี! มาเยี่ยมเหรอ','มาเล่นด้วยกันนะ!','ยินดีต้อนรับสู่บ้านเรา~']),3),500)}
function leaveVisit(){if(!VISIT)return;flushVisit();VISIT=null;document.body.classList.remove('visiting');$('visitBar').hidden=true;$('vTray').hidden=true;
 const p=cur();if(p){syncCage(p);setHam(p);Object.assign(ham,{x:0,z:.3,st:'idle',tm:1,act:null,seenT:0,den:null});const b=p.cage.items.ball;if(b){const w=itemWorld(b);ball.x=w.x;ball.z=w.z}clampHam();setTimeout(()=>say('กลับมาแล้ว! ไปไหนมา~',3),500)}
 pfKey='';ui();save()}
function queueVisit(){FR.writeT=2.5}
async function flushVisit(){if(!FR.out||!VISIT||(!FR.out.pets&&!FR.out.gifts.length)||FR.denied)return;FR.writeT=0;
 const doc={id:FR.doc,from:CLOUD.uid,to:VISIT.uid,day:dayKey(),t:Date.now(),pets:FR.out.pets,gifts:FR.out.gifts.slice(),pet:VISIT.p.name};
 const np=doc.pets,ng=doc.gifts.length;try{await CLOUD.db.doc(doc.id).set(doc);if(FR.out){FR.out.pets=Math.max(0,FR.out.pets-np);FR.out.sent=(FR.out.sent|0)+np;FR.out.gifts.splice(0,ng)}FR.doc='visits/'+CLOUD.uid+'_'+doc.to+'_'+Date.now().toString(36)}catch(e){FR.denied=true;toast('บัญชีนี้ส่งการเยี่ยมให้เพื่อนไม่ได้ แต่ยังเล่นกับน้องได้นะ')}}
function visitPet(){
 const p=VISIT.p,now=performance.now()/1000;if(ham.st==='sleep'){setSt('idle',1);say('งือ... ใครมาน่ะ',2.5);return}
 ham.petLog=ham.petLog.filter(t=>now-t<8);ham.petLog.push(now);if(ham.petLog.length>8){say('พอก่อนน้า~');wander();return}
 fx('heart',hamPos().add(new T.Vector3(0,.95,0)),{n:2});ham.stand=.9;beep(700+Math.random()*200,.07,'triangle');say(pick(LINES.pet),1.6);VISIT.pats++;
 if(FR.out.pets+(FR.out.sent|0)<20){FR.out.pets++;queueVisit()}
 const vd=visitDay();if(!vd.uids.includes(VISIT.uid)){vd.uids.push(VISIT.uid);if(vd.uids.length<=3)earn(5,hamPos().add(new T.Vector3(0,1.1,0)),'ไปเยี่ยมบ้านเพื่อน');save()}
 if(ham.st==='walk')setSt('idle',1.2)}
function visitSnackTray(){const t=$('vTray');if(!t.hidden){t.hidden=true;return}const vd=visitDay(),n=vd.gifts[VISIT.uid]|0,left=3-n;
 t.innerHTML=`<div class="trayhd"><span>ฝากขนมให้${esc(VISIT.p.name)} · วันนี้ฝากได้อีก ${left} ชิ้น</span><button class="btn" id="vtX">ปิด</button></div><div class="tray">${SNACKS.map(s=>`<button data-g="${s.id}" ${left<=0?'disabled':''}>${icon(s.id)}<b>${s.n}</b><small>${(S.pantry[s.id]|0)>0?'มี '+S.pantry[s.id]:s.p+' เหรียญ'}</small></button>`).join('')}</div>`;
 t.hidden=false;$('vtX').onclick=()=>t.hidden=true;t.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>giveVisitSnack(b.dataset.g))}
function giveVisitSnack(id){const vd=visitDay(),sn=SNACKS.find(s=>s.id===id);if((vd.gifts[VISIT.uid]|0)>=3){toast('วันนี้ฝากครบ 3 ชิ้นแล้ว');return}
 if((S.pantry[id]|0)>0)S.pantry[id]--;else if(S.coins>=sn.p)S.coins-=sn.p;else{toast('เหรียญไม่พอ');return}
 vd.gifts[VISIT.uid]=(vd.gifts[VISIT.uid]|0)+1;FR.out.gifts.push(id);queueVisit();
 ham.puff=1;setSt('nibble',3);fx('heart',hamPos().add(new T.Vector3(0,.95,0)),{n:3});say(pick(['ขอบคุณน้า!','อร่อยจัง!','จะเก็บไว้กินนะ']),2.5);beep(880,.1,'triangle');
 toast('ฝาก'+sn.n+'ไว้ให้แล้ว เพื่อนจะได้รับตอนเปิดเกม');save();ui();$('vTray').hidden=true;visitSnackTray()}
function visitTap(x,y){const h=pickAt(x,y);
 if(h.tap==='ham'&&!hamHidden())return visitPet();
 if(h.tap==='item'&&h.id==='ball'){const q=Math.atan2(ball.z-h.pt.z,ball.x-h.pt.x)+rnd(-.6,.6);ball.vx=Math.cos(q)*2.6;ball.vz=Math.sin(q)*2;beep(330,.06,'square',.03);return}
 if(h.pt&&!hamHidden()&&Math.hypot(h.pt.x-ham.x,h.pt.z-ham.z)<.35)visitPet()}
function visitTick(dt){if(FR.writeT>0){FR.writeT-=dt;if(FR.writeT<=0)flushVisit()}
 FR.sayT-=dt;if(FR.sayT<=0){FR.sayT=rnd(14,24);if(!hamHidden()&&ham.sayT<=0&&ham.st!=='sleep')say(pick(['เพื่อนเจ้าของเราใจดีจัง','ดูบ้านเราสิ สวยมั้ย','อยู่เล่นนานๆ นะ',...LINES.happy]),3)}
 const s=VISIT.p.s;s.hunger=Math.max(s.hunger,80);s.thirst=Math.max(s.thirst,80)}

/* ---- receiving visits ---- */
async function checkVisits(){
 if(!CLOUD.ready||FR.checking)return;FR.checking=true;
 try{const snap=await withTimeout(CLOUD.db.collection('visits').where('to','==',CLOUD.uid).limit(30).get(),10000);S.visitSeen=S.visitSeen||{};S.visitLog=S.visitLog||[];
  const got=[];
  for(const ds of snap.docs){const d=ds.data();if(!d||d.to!==CLOUD.uid||typeof d.from!=='string')continue;
   const key=d.from+'|'+d.t;const path=ds.ref&&ds.ref.path?ds.ref.path:(typeof d.id==='string'&&d.id.startsWith('visits/'+d.from+'_'+CLOUD.uid+'_')?d.id:ds.id?'visits/'+ds.id:null);
   if(!S.visitSeen[key]){const pt=clamp(d.pets|0,0,20),gifts=(Array.isArray(d.gifts)?d.gifts:[]).filter(g=>SNACKS.some(s=>s.id===g)).slice(0,3);
    gifts.forEach(g=>S.pantry[g]=(S.pantry[g]|0)+1);const p=cur();if(p&&pt){p.s.fun=clamp(p.s.fun+Math.min(20,pt*2),0,100);addXp(p,1)}
    S.visitSeen[key]=Date.now();const v={from:d.from,t:+d.t||Date.now(),pets:pt,gifts,pet:String(d.pet||'').slice(0,14)};S.visitLog.unshift(v);got.push(v)}
   if(path){try{await CLOUD.db.doc(path).delete()}catch(e){}}}
  S.visitLog=S.visitLog.slice(0,20);for(const k in S.visitSeen)if(Date.now()-S.visitSeen[k]>14*864e5)delete S.visitSeen[k];
  if(got.length){save();ui();const nm=await namesOf(got.map(v=>v.from));
   const html=got.map(v=>`<div class="row g"><div><b>${esc(nm(v.from))}</b><small>ลูบหัวน้อง ${v.pets} ครั้ง${v.gifts.length?' · ฝาก'+v.gifts.map(g=>SNACKS.find(s=>s.id===g).n).join(' ')+'ไว้ในตู้ขนม':''}</small></div><span></span></div>`).join('');
   if(MD.hidden&&!VISIT&&!MG)openModal(`<h2>มีเพื่อนมาเยี่ยม!</h2><div class="list">${html}</div><p class="cen sub">ขนมที่เพื่อนฝากไว้อยู่ในกล่องขนมแล้ว</p><div class="cen"><button class="btn" data-close>เย้!</button></div>`);
   else toast(nm(got[0].from)+' แวะมาเยี่ยมบ้านเรา');chime()}}
 catch(e){}finally{FR.checking=false}}
function onCloudReady(){pushProfile();checkVisits();setInterval(checkVisits,60000);setInterval(pushProfile,60000)}
$('vbSnack').onclick=visitSnackTray;$('vbHome').onclick=leaveVisit;
