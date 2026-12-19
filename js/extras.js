/* ---------- daily quests, seasonal events, welcome-back notice, photo mode ---------- */

/* ===== seasonal events ===== */
const EVENTS=[
 {id:'xmas',n:'คริสต์มาสและปีใหม่',ic:'🎄',tok:'เกล็ดหิมะ',te:'❄️',from:[12,15],to:[1,6],hello:['เมอร์รี่คริสต์มาส!','สวัสดีปีใหม่น้า~','หิมะตกแล้ว หนาวจัง!'],col:'#2f7d4f'},
 {id:'val',n:'วาเลนไทน์',ic:'💝',tok:'หัวใจ',te:'💗',from:[2,7],to:[2,16],hello:['สุขสันต์วันวาเลนไทน์!','รักเจ้าของที่สุดเลย'],col:'#d8507a'},
 {id:'songkran',n:'สงกรานต์',ic:'💦',tok:'หยดน้ำ',te:'💧',from:[4,8],to:[4,18],hello:['สุขสันต์วันสงกรานต์!','ร้อนจัง ขอเล่นน้ำหน่อย~'],col:'#2f86c8'},
 {id:'hallo',n:'ฮาโลวีน',ic:'🎃',tok:'ลูกอม',te:'🍬',from:[10,20],to:[11,2],hello:['Trick or treat!','บู้! ตกใจมั้ย'],col:'#d8742a'}];
function evNow(d=new Date()){const m=d.getMonth()+1,day=d.getDate(),v=m*100+day;
 for(const e of EVENTS){const a=e.from[0]*100+e.from[1],b=e.to[0]*100+e.to[1];
  if(a<=b?v>=a&&v<=b:v>=a||v<=b){const y=a>b&&v<=b?d.getFullYear()-1:d.getFullYear();return Object.assign({key:e.id+y},e)}}
 return null}
function evState(){const e=evNow();if(!e)return null;if(!S.ev||S.ev.key!==e.key)S.ev={key:e.key,tok:0,seen:false};return S.ev}
function evGive(n,why){const e=evNow(),st=evState();if(!e||!st||n<=0)return;st.tok+=n;toast(`${e.te} +${n} ${e.tok}${why?' · '+why:''}`)}
function evItems(){const e=evNow();return e?WEAR.filter(w=>w.ev===e.id):[]}
function evGreet(tries=0){const e=evNow(),st=evState();if(!e||st.seen||!cur())return;
 setTimeout(()=>{if(!MD.hidden||MG||PHOTO||VISIT){if(tries<20)evGreet(tries+1);return}st.seen=true;save();openModal(`<h2>${e.ic} อีเวนต์${e.n}มาแล้ว!</h2><p class="cen">ทำภารกิจประจำวันเพื่อสะสม <b>${e.te} ${e.tok}</b><br>แล้วแลกชุดพิเศษที่มีเฉพาะช่วงนี้</p>
  <div class="evrow">${evItems().map(w=>`<div class="cell">${icon(w.id)}<b>${w.n}</b><small>${e.te} ${w.tk}</small></div>`).join('')}</div>
  <div class="cen"><button class="btn" id="evGo">ดูภารกิจ</button> <button class="btn ghost" data-close>ไว้ทีหลัง</button></div>`);$('evGo').onclick=()=>questPanel();
  say(pick(e.hello),3)},tries?6000:1200)}

/* ===== daily quests (for the whole account, on top of each pet's letter wishes) ===== */
const QUESTS={
 feed:{t:'ให้อาหารน้อง',n:1,lv:0,hit:'feed'},
 water:{t:'เปลี่ยนน้ำให้น้อง',n:1,lv:0,hit:'water'},
 clean:{t:'เก็บกวาดกรง',n:1,lv:0,hit:'clean'},
 pet10:{t:'ลูบหัวน้อง 10 ครั้ง',n:10,lv:0,hit:'pet'},
 snack2:{t:'ให้ขนม 2 ชิ้น',n:2,lv:1,hit:'snack'},
 mg:{t:'เล่นมินิเกมจนจบ 1 รอบ',n:1,lv:1,hit:'mg'},
 dress:{t:'เปลี่ยนชุดให้น้อง',n:1,lv:1,hit:'dress',need:()=>(S.closet||[]).length>0},
 photo:{t:'ถ่ายรูปน้อง 1 รูป',n:1,lv:1,hit:'photo'},
 catch30:{t:'ได้ 30 คะแนนในเกมรับเมล็ด',n:30,lv:2,hit:'catch30',max:true},
 cups3:{t:'หาขนมถูก 3 รอบในเกมเดียว',n:3,lv:2,hit:'cups3',max:true},
 pet25:{t:'ลูบหัวน้อง 25 ครั้ง',n:25,lv:2,hit:'pet'}};
const Q_COIN=[10,15,25],Q_BONUS=15,Q_TOK=2,Q_TOK_BONUS=3;
function questDay(){const k=dayKey();if(S.quest&&S.quest.day===k)return S.quest;
 let seed=0;for(const ch of k)seed=seed*31+ch.charCodeAt(0)>>>0;const r=()=>((seed=(seed*1103515245+12345)>>>0)/4294967296);
 const list=[0,1,2].map(lv=>{const ks=Object.keys(QUESTS).filter(q=>QUESTS[q].lv===lv&&(!QUESTS[q].need||QUESTS[q].need()));return{k:ks[Math.floor(r()*ks.length)],c:0,done:false}});
 S.quest={day:k,list,bonus:false};return S.quest}
function questLeft(){if(!cur())return 0;return questDay().list.filter(q=>!q.done).length}
function questHit(hit,n=1,isMax){if(!cur()||(typeof VISIT!=='undefined'&&VISIT))return;const Q=questDay();let changed=false;
 Q.list.forEach((q,i)=>{const D=QUESTS[q.k];if(q.done||!D||D.hit!==hit)return;q.c=isMax||D.max?Math.max(q.c,n):q.c+n;changed=true;
  if(q.c>=D.n){q.done=true;earn(Q_COIN[i],null,'ภารกิจ');SFX.quest();toast('ภารกิจสำเร็จ! '+D.t+' +'+Q_COIN[i]+' เหรียญ');setTimeout(()=>evGive(Q_TOK,'ภารกิจ'),900)}});
 if(changed&&!Q.bonus&&Q.list.every(q=>q.done)){Q.bonus=true;setTimeout(()=>{earn(Q_BONUS,null,'ทำภารกิจครบ');evGive(Q_TOK_BONUS,'ทำครบทุกข้อ');chime();say('ทำภารกิจครบแล้ว เก่งที่สุด!',3)},1800)}
 if(changed){save();ui()}}
function letterTabs(on){return `<div class="tabs"><button data-lt="wish" class="${on==='wish'?'on':''}">จดหมายน้อง</button><button data-lt="quest" class="${on==='quest'?'on':''}">ภารกิจ${questLeft()?' ('+questLeft()+')':''}</button></div>`}
function bindLetterTabs(){MB.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>b.dataset.lt==='quest'?questPanel():letter())}
function questPanel(){const Q=questDay(),e=evNow(),st=evState();
 const rows=Q.list.map((q,i)=>{const D=QUESTS[q.k],c=Math.min(q.c,D.n);return `<div class="row wish ${q.done?'done':''}"><span class="tick">${q.done?'✓':''}</span><div><b>${D.t}</b><small>${['ง่าย','กลาง','ท้าทาย'][i]} · ${c}/${D.n}</small><div class="qbar"><i style="width:${c/D.n*100}%"></i></div></div><span class="coin">+${Q_COIN[i]}${e?`<small>${e.te}${Q_TOK}</small>`:''}</span></div>`}).join('');
 const evBox=e?`<div class="evbox" style="--ec:${e.col}"><b>${e.ic} อีเวนต์${e.n}</b><span>มี ${e.te} <b>${st.tok}</b> ${e.tok}</span>
  <div class="evrow">${evItems().map(w=>{const own=(S.closet||[]).includes(w.id);return `<div class="cell">${icon(w.id)}<b>${w.n}</b>${own?'<span class="own">มีแล้ว</span>':`<button class="mini" data-ev="${w.id}" ${st.tok<w.tk?'disabled':''}>${e.te} ${w.tk}</button>`}</div>`}).join('')}</div>
  <small>ชุดพิเศษแลกได้เฉพาะช่วงอีเวนต์ ได้แล้วเก็บไว้ใส่ได้ตลอด</small></div>`:'';
 openModal(`${letterTabs('quest')}<h2>ภารกิจวันนี้</h2><div class="list">${rows}</div><p class="cen">${Q.bonus?'ทำครบแล้ว ได้โบนัส '+Q_BONUS+' เหรียญ':'ทำครบ 3 ข้อ ได้เพิ่มอีก '+Q_BONUS+' เหรียญ'+(e?` และ ${e.te}${Q_TOK_BONUS}`:'')}</p>${evBox}
 <p class="cen sub">ภารกิจใหม่ทุกวันตอนเที่ยงคืน</p><div class="cen"><button class="btn ghost" data-close>ปิด</button></div>`);
 bindLetterTabs();
 MB.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>{const w=WEAR_BY[b.dataset.ev],s=evState();if(!w||!s||s.tok<w.tk)return;s.tok-=w.tk;S.closet=S.closet||[];if(!S.closet.includes(w.id))S.closet.push(w.id);
  const p=cur();p.wear=Object.assign({},wearOf(p),{[w.slot]:w.id});hamKey='';setHam(p);pfKey='';SFX.quest();save();ui();questPanel();setTimeout(()=>say(pick(['ชุดพิเศษ! สวยมั้ย?','ใส่แล้วเข้ากับเทศกาลสุดๆ']),3),300);ham.stand=1.4})}

/* ===== welcome back: what each pet needs ===== */
function needsOf(p){const n=[];if(p.gone)return n;const s=p.s;
 if(p.sick)n.push(['🤒','ไม่สบาย ดูแลหน่อยนะ',null]);
 if(p.sulk===1)n.push(['😤','งอนอยู่ ลองให้อาหารแล้วลูบหัว',null]);
 if(s.hunger<40||p.bowl<10)n.push(['🍚','หิวแล้ว ชามข้าวหมด','feed']);
 if(s.thirst<40||p.water<10)n.push(['💧','คอแห้ง อยากได้น้ำ','water']);
 if(p.poops.length>=3||s.clean<45)n.push(['🧹','กรงเริ่มสกปรก','clean']);
 if(s.fun<35&&p.sulk!==1)n.push(['💗','เหงา อยากให้ลูบหัว',null]);
 if(p.floorCoins>0)n.push(['🪙','ขุดเจอเหรียญ '+p.floorCoins+' เหรียญ',null]);
 return n}
function needBadges(p){if(!p)return;const s=p.s,set=(id,on)=>{const e=$(id);if(e)e.classList.toggle('need',!!on)};
 set('aFood',p.bowl<15&&s.hunger<55);set('aWater',p.water<15&&s.thirst<55);set('aClean',p.poops.length>=3||s.clean<40)}
function welcomeBack(h){if(!h||h<.5||S.away||MG||VISIT||PHOTO||!cur())return;
 setTimeout(()=>{if(!MD.hidden)return;const alive=S.pets.filter(p=>!p.gone),list=alive.map(p=>[p,needsOf(p)]).filter(([,n])=>n.length);
  const hh=Math.floor(h),mm=Math.round((h-hh)*60),away=hh>=24?Math.floor(hh/24)+' วัน '+(hh%24)+' ชั่วโมง':hh?hh+' ชั่วโมง '+mm+' นาที':mm+' นาที';
  if(!list.length){toast('ไม่อยู่ '+away+' · น้องๆ สบายดี');return}
  const cp=cur(),acts={feed:['ให้อาหาร',feed],water:['ให้น้ำ',giveWater],clean:['เก็บกวาด',cleanCage]};
  openModal(`<h2>กลับมาแล้ว!</h2><p class="cen sub">ไม่อยู่ ${away} · ระหว่างนั้น...</p><div class="list">${list.map(([p,n])=>`<div class="row back"><img class="ic" alt="" src="${portraitURL(p)}"><div><b>${esc(p.name)}</b>${n.map(x=>`<small>${x[0]} ${esc(p.name)}${x[1]}</small>`).join('')}</div></div>`).join('')}</div>
  <div class="cen qa">${needsOf(cp).filter(x=>x[2]).map(x=>`<button class="btn alt" data-qa="${x[2]}">${acts[x[2]][0]}</button>`).join(' ')}</div>
  <div class="cen"><button class="btn" data-close>ไปหาน้อง</button></div>`);
  MB.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>{acts[b.dataset.qa][1]();b.disabled=true;b.textContent='✓ '+b.textContent});
  if(S.sound)setTimeout(()=>SFX.squeak(),200)},900)}

/* ===== photo mode ===== */
let PHOTO=null;
const PH_POSES=[['idle','นั่งเฉยๆ'],['wave','โบกมือ'],['beg','ยืนขอ'],['happy','ดีใจ'],['look','มองกล้อง'],['stretch','บิดขี้เกียจ'],['yawn','หาว'],['groom','ล้างหน้า'],['roll','กลิ้ง'],['sleep','หลับ']];
const PH_FRAMES=[['none','ไม่มีกรอบ'],['polaroid','โพลารอยด์'],['dots','ลายจุด'],['flowers','ดอกไม้'],['hearts','หัวใจ'],['season','เทศกาล']];
function enterPhoto(){const p=cur();if(!p||MG||VISIT||PHOTO)return;if(arrangeOn)endArrange();
 PHOTO={pose:'idle',frame:'polaroid',cam:{...CAM}};document.body.classList.add('photo');
 Object.assign(ham,{x:clamp(ham.x,-HX()+.4,HX()-.4),z:clamp(ham.z,-HZ()+.3,HZ()-.2),st:'idle',tm:99,act:null,sayT:0,stand:0,puff:0});if(hamHidden())Object.assign(ham,{x:0,z:.3});
 Object.assign(CAM,{zoom:.6,pitch:.36,yaw:0});needFit=true;
 // a soft fill light that follows the camera so night photos aren't too dark
 if(!W.photoL){W.photoL=new T.PointLight('#fff4e6',0,12,1.5);sc.add(W.photoL)}W.photoL.intensity=isDark()?1.6:.45;photoBar()}
function photoBar(){const e=evNow(),fr=PH_FRAMES.filter(f=>f[0]!=='season'||e);
 $('photoBar').hidden=false;$('photoBar').innerHTML=`<div class="chips scroll">${PH_POSES.map(([k,n])=>`<button class="${PHOTO.pose===k?'on':''}" data-pp="${k}">${n}</button>`).join('')}</div>
 <div class="chips scroll">${fr.map(([k,n])=>`<button class="${PHOTO.frame===k?'on':''}" data-pf="${k}">${k==='season'?e.ic+' ':''}${n}</button>`).join('')}</div>
 <div class="phrow"><button class="btn ghost" id="phX">ออก</button><button id="phShot" aria-label="ถ่ายรูป"></button><small>ลากเพื่อหมุนมุม<br>ถ่างนิ้วเพื่อซูม</small></div>`;
 $('photoBar').querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{PHOTO.pose=b.dataset.pp;ham.t=0;photoBar()});
 $('photoBar').querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{PHOTO.frame=b.dataset.pf;photoBar()});
 $('phX').onclick=exitPhoto;$('phShot').onclick=snapPhoto}
function exitPhoto(){if(!PHOTO)return;if(W.photoL)W.photoL.intensity=0;Object.assign(CAM,PHOTO.cam);needFit=true;PHOTO=null;document.body.classList.remove('photo');$('photoBar').hidden=true;Object.assign(ham,{st:'idle',tm:1});ui()}
function photoTick(dt){if(W.photoL)W.photoL.position.copy(cam.position).add(new T.Vector3(0,.6,0));ham.st=PHOTO.pose;ham.tm=99;ham.t=(ham.t||0)+dt;ham.sayT=0;ham.stand=0;ham.ang=Math.atan2(cam.position.x-ham.x,cam.position.z-ham.z)}
function snapPhoto(){const p=cur();if(!p)return;
 fitCam(true);renderFrame();const src=R.domElement,sw=src.width,sh=src.height;
 // crop a 4:5 window sized to the hamster on screen
 const v=new T.Vector3(),top=new T.Vector3();W.ham.g.getWorldPosition(v);top.copy(v);v.y+=.3;top.y+=1.05;v.project(cam);top.project(cam);
 const hp=Math.abs(top.y-v.y)/2*sh;let ch=Math.max(hp*4.2,sh*.32),cw=ch*.8;if(cw>sw){cw=sw;ch=cw*1.25}if(ch>sh){ch=sh;cw=ch*.8}
 const cx=clamp((v.x+1)/2*sw-cw/2,0,sw-cw),cy=clamp((1-v.y)/2*sh-ch/2,0,sh-ch);
 const fr=PHOTO.frame,pad=fr==='none'?0:fr==='polaroid'?48:40,bot=fr==='polaroid'?190:fr==='none'?0:96,OW=1080,s=(OW-pad*2)/cw,OH=Math.round(ch*s+pad+bot+(fr==='none'?0:pad*0));
 const c=document.createElement('canvas');c.width=OW;c.height=OH+(fr==='none'?0:pad);const x=c.getContext('2d');
 const bg={none:'#fff',polaroid:'#fffdf7',dots:'#ffe7ec',flowers:'#eaf6dd',hearts:'#ffe3ea',season:'#fff'}[fr];x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
 if(fr==='season'){const e=evNow();x.fillStyle=e?e.col:'#d8473a';x.fillRect(0,0,c.width,c.height)}
 decoFrame(x,fr,c.width,c.height,pad);
 x.save();if(fr!=='none'){x.beginPath();x.roundRect(pad,pad,OW-pad*2,ch*s,fr==='polaroid'?6:28);x.clip()}
 x.drawImage(src,cx,cy,cw,ch,pad,pad,OW-pad*2,ch*s);x.restore();
 if(fr!=='none'){const e=evNow(),ty=pad+ch*s+(bot+pad)/2;x.textAlign='center';x.textBaseline='middle';
  x.fillStyle=fr==='season'?'#fff':'#4a2f1d';x.font='700 58px Mali, sans-serif';x.fillText((fr==='season'&&e?e.ic+' ':'')+p.name,OW/2,ty-(fr==='polaroid'?22:14));
  x.font='500 32px Mali, sans-serif';x.fillStyle=fr==='season'?'rgba(255,255,255,.85)':'#9a7a5c';const d=new Date();
  x.fillText(`${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()+543} · ${titleOf(p)}`,OW/2,ty+(fr==='polaroid'?42:34))}
 const url=c.toDataURL('image/jpeg',.92);SFX.shutter();
 const fl=$('flash');fl.classList.remove('go');void fl.offsetWidth;fl.classList.add('go');
 questHit('photo');
 setTimeout(()=>{openModal(`<h2>รูปของ${esc(p.name)}</h2><img class="snap" alt="" src="${url}"><div class="cen"><button class="btn" id="phSave">บันทึกรูป</button> ${navigator.canShare?'<button class="btn alt" id="phShare">แชร์</button> ':''}<button class="btn ghost" data-close>ถ่ายต่อ</button></div><p class="cen sub">บนมือถือ กดค้างที่รูปเพื่อบันทึกลงอัลบั้มได้ด้วย</p>`);
  const name=`${p.name}-${dayKey()}.jpg`;
  $('phSave').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();toast('บันทึกรูปแล้ว')};
  const sh=$('phShare');if(sh)sh.onclick=async()=>{try{const b=await (await fetch(url)).blob(),f=new File([b],name,{type:'image/jpeg'});if(navigator.canShare({files:[f]}))await navigator.share({files:[f],title:p.name});else toast('อุปกรณ์นี้แชร์รูปไม่ได้ ลองกดบันทึกรูปแทน')}catch(e){}}},250)}
function decoFrame(x,fr,w,h,pad){
 const dot=(cx,cy,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(cx,cy,r,0,7);x.fill()};
 const heart=(cx,cy,s,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(cx,cy+s*.35);x.bezierCurveTo(cx,cy,cx-s*.5,cy,cx-s*.5,cy+s*.35);x.bezierCurveTo(cx-s*.5,cy+s*.65,cx,cy+s*.8,cx,cy+s);x.bezierCurveTo(cx,cy+s*.8,cx+s*.5,cy+s*.65,cx+s*.5,cy+s*.35);x.bezierCurveTo(cx+s*.5,cy,cx,cy,cx,cy+s*.35);x.fill()};
 const flower=(cx,cy,r,c)=>{for(let i=0;i<5;i++){const a=i/5*Math.PI*2;dot(cx+Math.cos(a)*r,cy+Math.sin(a)*r,r*.8,c)}dot(cx,cy,r*.6,'#f5c330')};
 const edge=(fn,step)=>{for(let t=step/2;t<w;t+=step){fn(t,pad/2,0);fn(t,h-pad/2,1)}for(let t=step/2+pad;t<h-pad;t+=step){fn(pad/2,t,2);fn(w-pad/2,t,3)}};
 if(fr==='dots')edge((a,b,i)=>dot(a,b,9,['#f6a6b8','#fff','#ffd36a'][Math.round(a+b)%3]),44);
 if(fr==='flowers')edge((a,b)=>flower(a,b,8,['#ffffff','#f6b7cf','#c9a7f0'][Math.round(a*7+b)%3]),62);
 if(fr==='hearts')edge((a,b)=>heart(a,b-12,24,['#e8574a','#f68aa6'][Math.round(a+b)%2]),58);
 if(fr==='season'){const e=evNow(),id=e&&e.id;
  if(id==='xmas')edge((a,b)=>{x.fillStyle='#fff';x.font='28px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('❄',a,b)},54);
  else if(id==='val')edge((a,b)=>heart(a,b-12,24,'#ffd0dc'),54);
  else if(id==='songkran')edge((a,b)=>dot(a,b,10,['#bfe6ff','#ffffff'][Math.round(a+b)%2]),46);
  else edge((a,b)=>{x.font='28px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(Math.round(a+b)%2?'🍬':'🦇',a,b)},58)}}
