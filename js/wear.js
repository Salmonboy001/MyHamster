/* ---------- outfits & accessories ---------- */
const WEAR=[
 {id:'bow',slot:'head',n:'โบว์ลายจุด',p:40},
 {id:'party',slot:'head',n:'หมวกปาร์ตี้',p:50},
 {id:'beret',slot:'head',n:'หมวกเบเร่ต์',p:60},
 {id:'flower',slot:'head',n:'มงกุฎดอกไม้',p:75},
 {id:'strawhat',slot:'head',n:'หมวกฟาง',p:90},
 {id:'crown',slot:'head',n:'มงกุฎทอง',p:150},
 {id:'glasses',slot:'face',n:'แว่นกลม',p:45},
 {id:'shades',slot:'face',n:'แว่นกันแดด',p:60},
 {id:'hearts',slot:'face',n:'แว่นหัวใจ',p:75},
 {id:'bowtie',slot:'neck',n:'โบว์หูกระต่าย',p:35},
 {id:'bell',slot:'neck',n:'ปลอกคอกระดิ่ง',p:40},
 {id:'scarf',slot:'neck',n:'ผ้าพันคอ',p:55},
 {id:'cape',slot:'neck',n:'ผ้าคลุมฮีโร่',p:110},
 // seasonal: traded for event tokens from daily quests, only while the event runs; kept forever
 {id:'santa',slot:'head',n:'หมวกซานต้า',ev:'xmas',tk:8},
 {id:'antlers',slot:'head',n:'เขากวางเรนเดียร์',ev:'xmas',tk:8},
 {id:'xscarf',slot:'neck',n:'ผ้าพันคอคริสต์มาส',ev:'xmas',tk:6},
 {id:'heartband',slot:'head',n:'ที่คาดผมหัวใจ',ev:'val',tk:8},
 {id:'rosebow',slot:'neck',n:'ปลอกคอกุหลาบ',ev:'val',tk:7},
 {id:'garland',slot:'neck',n:'พวงมาลัยดอกไม้',ev:'songkran',tk:7},
 {id:'goggles',slot:'face',n:'แว่นดำน้ำ',ev:'songkran',tk:8},
 {id:'witch',slot:'head',n:'หมวกแม่มด',ev:'hallo',tk:8},
 {id:'pumpkin',slot:'head',n:'หมวกฟักทอง',ev:'hallo',tk:7}];
const WEAR_BY=Object.fromEntries(WEAR.map(w=>[w.id,w]));
const SLOT_N={head:'หัว',face:'หน้า',neck:'คอ'};
const wearOf=p=>{const w=(p&&p.wear)||{},o={};for(const s in SLOT_N)if(WEAR_BY[w[s]]&&WEAR_BY[w[s]].slot===s)o[s]=w[s];return o};
const wearKey=p=>Object.values(wearOf(p)).sort().join(',');

const NECK_Y=-.18;
function neckRadii(y){const a=hHit(new T.Vector3(2,y,0),new T.Vector3(-1,0,0)),b=hHit(new T.Vector3(0,y,2),new T.Vector3(0,0,-1)),c=hHit(new T.Vector3(0,y,-2),new T.Vector3(0,0,1));
 return{rx:a?a.p.x:.48,zf:b?b.p.z:.44,zb:c?-c.p.z:.44}}
function dotsTex(bg,fg,n){return ctex(128,64,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;for(let i=0;i<(n||10);i++){c.beginPath();c.arc((i*29)%w+(i%2)*14,10+(i%3)*22,5,0,7);c.fill()}})}
function heartShape(s){const h=new T.Shape();h.moveTo(0,-s*.9);h.bezierCurveTo(-s*1.3,-s*.1,-s*.9,s*.95,0,s*.4);h.bezierCurveTo(s*.9,s*.95,s*1.3,-s*.1,0,-s*.9);return h}
/* builds one accessory in the hamster's face-group space (origin = body centre) */
function wearObj(id){const g=new T.Group();
 switch(id){
 case 'bow':{const m=mat('#fff',{map:dotsTex('#e8494f','#fff',12),roughness:.5}),r=mat('#d83a40',{roughness:.5}),b=put(g,new T.Group(),.17,.35,.06);b.rotation.set(-.2,0,-.45);
  [-1,1].forEach(s=>{const l=put(b,sph(m,.085,.06,.035),s*.075,0,0);l.rotation.z=s*.35});put(b,sph(r,.035,.032,.03));break}
 case 'party':{const t=ctex(128,128,(c,w,h)=>{c.fillStyle='#5aa0e8';c.fillRect(0,0,w,h);['#f5c330','#e8574a','#fff'].forEach((col,i)=>{c.fillStyle=col;for(let y=i*14;y<h;y+=42)c.fillRect(0,y,w,8)})});
  const k=put(g,new T.Group(),.04,.385,0);k.rotation.z=-.22;put(k,new T.Mesh(new T.ConeGeometry(.1,.27,28),mat('#fff',{map:t,roughness:.5})),0,.12,0);put(k,sph(mat('#ffffff',{roughness:.9}),.04),0,.27,0);
  const rim=put(k,new T.Mesh(new T.TorusGeometry(.1,.018,8,24),mat('#f5c330',{roughness:.6})),0,-.01,0);rim.rotation.x=Math.PI/2;break}
 case 'beret':{const m=mat('#c9404a',{roughness:.9}),k=put(g,new T.Group(),-.03,.4,.02);k.rotation.set(-.12,0,.28);put(k,sph(m,.21,.055,.2));put(k,cyl(.02,.02,.04,m),0,.06,0);break}
 case 'flower':{const k=put(g,new T.Group(),0,.355,.03);k.rotation.x=-.16;const r=put(k,new T.Mesh(new T.TorusGeometry(.19,.018,8,36),mat('#5f9a52',{roughness:.7})));r.rotation.x=Math.PI/2;
  const cols=['#f6b7cf','#fff6e0','#f5c330','#e8a0e0','#ffffff','#f6b7cf','#f5c330'];
  cols.forEach((c,i)=>{const a=Math.PI*(.05+i/6*.9),f=put(k,new T.Group(),Math.cos(a)*.19,.012,Math.sin(a)*.19);f.lookAt(Math.cos(a)*2,.6,Math.sin(a)*2);
   for(let j=0;j<5;j++){const q=j/5*Math.PI*2;put(f,sph(mat(c,{roughness:.6}),.026,.026,.01),Math.cos(q)*.026,Math.sin(q)*.026,0)}put(f,sph(mat('#f3b93a'),.016,.016,.012),0,0,.006)});
  for(let i=0;i<6;i++){const a=Math.PI*(1.1+i/5*.8),l=put(k,sph(mat('#6aa84f'),.035,.012,.02),Math.cos(a)*.19,0,Math.sin(a)*.19);l.rotation.y=-a}break}
 case 'strawhat':{const st=ctex(256,64,(c,w,h)=>{c.fillStyle='#e8c77a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){c.fillStyle=x%12?'rgba(160,110,40,.25)':'rgba(255,240,200,.3)';c.fillRect(x,0,3,h)}}),m=mat('#fff',{map:st,roughness:.85});
  const k=put(g,new T.Group(),0,.395,0);k.rotation.set(-.1,0,.08);put(k,cyl(.36,.36,.016,m));put(k,cyl(.15,.17,.12,m),0,.065,0);put(k,sph(m,.15,.04,.15),0,.125,0);
  put(k,cyl(.172,.172,.03,mat('#e8574a',{roughness:.6}),true),0,.02,0);const f=put(k,new T.Group(),.16,.03,.06);for(let j=0;j<5;j++){const q=j/5*Math.PI*2;put(f,sph(mat('#fff'),.022,.022,.01),Math.cos(q)*.022,Math.sin(q)*.022,0)}put(f,sph(M.yellow,.013),0,0,.006);f.rotation.y=.9;break}
 case 'crown':{const k=put(g,new T.Group(),0,.39,0);k.rotation.z=.12;const gm=M.gold;put(k,cyl(.12,.12,.07,gm,true));
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;put(k,new T.Mesh(new T.ConeGeometry(.03,.07,8),gm),Math.cos(a)*.115,.065,Math.sin(a)*.115);put(k,sph(gm,.014),Math.cos(a)*.115,.105,Math.sin(a)*.115)}
  ['#e8494f','#5aa0e8','#6ac27a'].forEach((c,i)=>{const a=Math.PI/2+(i-1)*.7;put(k,sph(mat(c,{roughness:.15,metalness:.2}),.018,.018,.01),Math.cos(a)*.122,0,Math.sin(a)*.122).lookAt(Math.cos(a)*2,0,Math.sin(a)*2)});break}
 case 'santa':{const red=mat('#d8303a',{roughness:.8}),fur=mat('#ffffff',{roughness:1}),k=put(g,new T.Group(),0,.375,0);k.rotation.set(-.1,0,.12);k.scale.setScalar(1.45);
  put(k,new T.Mesh(new T.CylinderGeometry(.02,.15,.16,28),red),0,.09,0);const tip=put(k,new T.Group(),0,.17,0);tip.rotation.z=-1.1;put(tip,new T.Mesh(new T.CylinderGeometry(.008,.022,.12,16),red),0,.05,0);put(tip,sph(fur,.036),0,.12,0);
  const b=put(k,new T.Mesh(new T.TorusGeometry(.15,.035,10,32),fur),0,.01,0);b.rotation.x=Math.PI/2;break}
 case 'antlers':{const br=mat('#8a5a32',{roughness:.8}),band=put(g,new T.Mesh(new T.TorusGeometry(.2,.012,8,32,Math.PI),mat('#6b3f2a')),0,.33,.02);
  [-1,1].forEach(s=>{const a=put(g,new T.Group(),s*.14,.37,.02);a.rotation.z=-s*.38;a.scale.setScalar(1.6);put(a,new T.Mesh(new T.CylinderGeometry(.014,.02,.16,10),br),0,.08,0);
   [[.06,.4],[.11,.7]].forEach(([y,r],i)=>{const t=put(a,new T.Group(),0,y,0);t.rotation.z=s*(i?-.9:.9);put(t,new T.Mesh(new T.CylinderGeometry(.01,.014,.07,8),br),0,.035,0)});put(a,sph(br,.017),0,.16,0)});
  put(g,sph(mat('#e8303a',{roughness:.3,emissive:'#ff2030',emissiveIntensity:.25}),.018),.16,.34,.06);break}
 case 'heartband':{const pm=mat('#f68aa6',{roughness:.5}),band=put(g,new T.Mesh(new T.TorusGeometry(.215,.014,8,32,Math.PI),pm),0,.27,.03);band.rotation.x=-.25;
  [-1,1].forEach(s=>{const sp=put(g,new T.Group(),s*.09,.44,.03);sp.rotation.z=-s*.25;put(sp,cyl(.005,.005,.09,mat('#999999',{metalness:.6,roughness:.3})),0,.045,0);
   const h=new T.Mesh(new T.ExtrudeGeometry(heartShape(.05),{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),mat('#e8304f',{roughness:.35}));h.position.set(0,.1,-.01);h.rotation.z=Math.PI;sp.add(h)});break}
 case 'witch':{const pu=mat('#4a2a6a',{roughness:.8}),k=put(g,new T.Group(),0,.385,0);k.rotation.set(-.08,0,.1);k.scale.setScalar(1.15);put(k,cyl(.3,.3,.014,pu));put(k,new T.Mesh(new T.CylinderGeometry(.08,.15,.14,28),pu),0,.075,0);
  put(k,cyl(.152,.152,.03,mat('#e8832a',{roughness:.6}),true),0,.02,0);const t=put(k,new T.Group(),0,.14,0);t.rotation.z=-.5;put(t,new T.Mesh(new T.ConeGeometry(.08,.17,24),pu),0,.08,0);
  put(k,box(.05,.04,.012,M.gold),0,.02,.152);break}
 case 'pumpkin':{const om=mat('#ec8a2e',{roughness:.6}),k=put(g,new T.Group(),0,.37,0);k.rotation.z=.1;k.scale.setScalar(1.6);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put(k,sph(om,.075,.08,.075),Math.cos(a)*.06,.06,Math.sin(a)*.06)}
  put(k,cyl(.014,.02,.07,mat('#4f7a2a')),0,.15,0);const l=put(k,sph(mat('#5f9a3a'),.04,.01,.025),.04,.14,0);l.rotation.z=-.4;break}
 case 'goggles':{const rub=mat('#2f86c8',{roughness:.5}),ln=new T.MeshPhysicalMaterial({color:'#bfe8ff',roughness:.05,transparent:true,opacity:.45,clearcoat:1});
  const L=[-1,1].map(s=>{const e=onBody(put(g,new T.Group()),s*.15,.045,.04);put(e,new T.Mesh(new T.TorusGeometry(.078,.02,10,30),rub));put(e,new T.Mesh(new T.CircleGeometry(.072,30),ln),0,0,.004);return e});
  const R0=neckRadii(.06),st=put(g,new T.Mesh(new T.TorusGeometry(1,.014,6,48),rub),0,.06,(R0.zf-R0.zb)/2);st.rotation.x=Math.PI/2;st.scale.set(R0.rx+.008,(R0.zf+R0.zb)/2+.008,1);
  const br=put(g,cyl(.012,.012,.07,rub),0,.06,L[0].position.z+.02);br.rotation.z=Math.PI/2;break}
 case 'garland':{const R0=neckRadii(NECK_Y),zc=(R0.zf-R0.zb)/2,cols=['#ffffff','#ffffff','#f5a623','#ffffff','#e8574a'];for(let i=0;i<26;i++){const a=i/26*Math.PI*2;
   put(g,sph(mat(cols[i%5],{roughness:.7}),.03),Math.cos(a)*(R0.rx+.02),NECK_Y,zc+Math.sin(a)*((R0.zf+R0.zb)/2+.02))}
  const e=onBody(put(g,new T.Group()),0,NECK_Y-.05,.04);[0,1,2].forEach(i=>put(e,sph(mat(i===1?'#e8574a':'#f5a623'),.026),0,-i*.045,0));break}
 case 'glasses':case 'shades':case 'hearts':{const fr=mat(id==='glasses'?'#6b3f2a':id==='shades'?'#222222':'#e8494f',{roughness:.35});
  const lens=id==='shades'?new T.MeshPhysicalMaterial({color:'#1c1c26',roughness:.08,clearcoat:1,transparent:true,opacity:.92}):id==='hearts'?new T.MeshStandardMaterial({color:'#ff8fb0',transparent:true,opacity:.55,roughness:.1}):new T.MeshStandardMaterial({color:'#e8f6ff',transparent:true,opacity:.18,roughness:.05});
  const L=[-1,1].map(s=>{const e=onBody(put(g,new T.Group()),s*.155,.045,.04);
   if(id==='hearts'){const hs=heartShape(.075);put(e,new T.Mesh(new T.ShapeGeometry(hs),lens),0,0,.002);const fl=new T.Mesh(new T.ExtrudeGeometry(heartShape(.085),{depth:.012,bevelEnabled:false}),fr);fl.position.z=-.006;e.add(fl)}
   else{const r=put(e,new T.Mesh(new T.TorusGeometry(id==='shades'?.078:.075,.011,8,30),fr));if(id==='shades')r.scale.y=.82;const ln=put(e,new T.Mesh(new T.CircleGeometry(.072,30),lens),0,0,-.002);if(id==='shades')ln.scale.y=.82}
   return e});
  const a=L[0].position,b=L[1].position,br=put(g,cyl(.008,.008,b.x-a.x-.13,fr),0,(a.y+b.y)/2+.02,(a.z+b.z)/2+.01);br.rotation.z=Math.PI/2;
  if(id==='shades')[-1,1].forEach(s=>put(g,sph(mat('#ffffff',{transparent:true,opacity:.7}),.018,.01,.004),s*.155-.03,.075,a.z+.03));break}
 case 'bowtie':{const m=mat('#fff',{map:dotsTex('#2f5fa8','#f5c330',10),roughness:.5}),e=onBody(put(g,new T.Group()),0,NECK_Y+.03,.01);
  [-1,1].forEach(s=>{const l=put(e,new T.Mesh(new T.ConeGeometry(.055,.1,4),m),s*.05,0,.01);l.rotation.z=s*Math.PI/2;l.scale.z=.45});put(e,sph(mat('#24488a'),.026,.024,.02),0,0,.02);break}
 case 'bell':case 'scarf':case 'xscarf':case 'rosebow':case 'cape':{const xs=id==='xscarf';if(xs)id='scarf';const y=id==='scarf'?NECK_Y+.01:NECK_Y,R0=neckRadii(y),zc=(R0.zf-R0.zb)/2,rz=(R0.zf+R0.zb)/2;
  const s1=xs?'#d83a40':'#5aa0e8',s2=xs?'#2f7d4f':'#fffaf0',col=id==='bell'?'#e8574a':id==='cape'?'#d83a40':id==='rosebow'?'#f39ab6':'#fff',band=mat(col,id==='scarf'?{map:ctex(128,32,(c,w,h)=>{for(let x=0;x<w;x+=16){c.fillStyle=(x/16)%2?(xs&&(x/16)%4===1?'#fffaf0':s2):s1;c.fillRect(x,0,16,h)}},[6,1]),roughness:.9}:{roughness:.6});
  const t=id==='scarf'?.05:.022,ring=put(g,new T.Mesh(new T.TorusGeometry(1,t,10,48),band),0,y,zc);ring.rotation.x=Math.PI/2;ring.scale.set(R0.rx+t*.4,rz+t*.4,1);
  if(id==='bell'){const e=onBody(put(g,new T.Group()),0,y-.035,.03);put(e,sph(M.gold,.04),0,0,0);put(e,cyl(.012,.012,.01,mat('#5a3a10')),0,-.02,.03).rotation.x=Math.PI/2;put(e,new T.Mesh(new T.TorusGeometry(.04,.006,6,20),M.gold),0,0,0).rotation.x=Math.PI/2}
  if(id==='scarf'){const e=onBody(put(g,new T.Group()),.18,y-.03,.035);const tm=mat(xs?'#2f7d4f':'#fffaf0',{roughness:.9}),tl=put(e,box(.09,.13,.025,tm),0,-.05,0);tl.rotation.z=.18;put(e,box(.095,.03,.03,mat(xs?'#d83a40':'#5aa0e8',{roughness:.9})),.01,-.115,0);if(xs)put(e,sph(mat('#fff',{roughness:1}),.028),.02,-.14,.01)}
  if(id==='rosebow'){const e=onBody(put(g,new T.Group()),0,y-.02,.03),rm=mat('#d8304a',{roughness:.5});put(e,sph(rm,.045,.04,.03));for(let i=0;i<6;i++){const a=i/6*Math.PI*2;put(e,sph(rm,.03,.026,.02),Math.cos(a)*.032,Math.sin(a)*.03,-.004)}put(e,sph(mat('#a81f36'),.02,.02,.015),0,.004,.022);[-1,1].forEach(s=>{const l=put(e,sph(mat('#4f9a3a'),.03,.012,.016),s*.06,-.02,-.006);l.rotation.z=s*.5})}
  if(id==='cape'){const R1=neckRadii(-.02),cm=mat('#d83a40',{roughness:.7,side:T.DoubleSide}),c=put(g,new T.Mesh(new T.CylinderGeometry(1,1.06,.36,32,1,true,Math.PI*.66,Math.PI*.68),cm),0,-.06,(R1.zf-R1.zb)/2);c.scale.set(R1.rx+.025,1,(R1.zf+R1.zb)/2+.03);
   const cl=put(g,new T.Group(),0,y,R0.zf);put(cl,sph(M.gold,.03,.03,.02))}
  break}}
 return g}
function dress(h,p){if(!h)return;if(h.wearG)h.fc.remove(h.wearG);const w=wearOf(p);h.wearG=new T.Group();h.fc.add(h.wearG);
 for(const s in w){const o=wearObj(w[s]);if(s==='head')o.userData.head=1;h.wearG.add(o)}shade(h.wearG);h.wearG.traverse(m=>{if(m.isMesh)m.userData.tap='ham'})}
// wearing slides the hat down a little when the hamster squashes (sleep) or hops; nothing else to animate

/* ---------- wardrobe in the shop ---------- */
function wearCell(p,it){const own=(S.closet||[]).includes(it.id),on=wearOf(p)[it.slot]===it.id;
 const st=own?(on?`<button class="mini on" data-off="${it.slot}">ถอด</button>`:`<button class="mini" data-wear="${it.id}">ใส่</button>`):`<label class="chk"><input type="checkbox" data-c="wear:${it.id}" ${cart.has('wear:'+it.id)?'checked':''}><span>${it.p}</span></label>`;
 return `<div class="cell${on?' worn':''}">${icon(it.id)}<b>${it.n}</b>${st}</div>`}
function wearTab(p){if(!p)return'<p class="cen sub">รับน้องมาเลี้ยงก่อนนะ</p>';const w=wearOf(p);
 return `<div class="dressup"><img class="dress-pf" alt="" src="${portraitURL(p)}"><div><b>${esc(p.name)}</b><small>${Object.keys(SLOT_N).map(s=>SLOT_N[s]+': '+(w[s]?WEAR_BY[w[s]].n:'—')).join(' · ')}</small><small>ซื้อครั้งเดียว น้องทุกตัวใส่ได้</small></div></div>`+
  (typeof evNow==='function'&&evNow()?`<p class="cen sub">${evNow().ic} ชุดพิเศษช่วง${evNow().n} แลกได้ที่ จดหมาย &gt; ภารกิจ</p>`:'')+Object.keys(SLOT_N).map(s=>`<p class="slot-h">${SLOT_N[s]==='หัว'?'หมวกและที่คาดผม':SLOT_N[s]==='หน้า'?'แว่นตา':'ของใส่คอ'}</p><div class="grid">${WEAR.filter(it=>it.slot===s&&(!it.ev||(S.closet||[]).includes(it.id))).map(it=>wearCell(p,it)).join('')}</div>`).join('')}
function wearBind(p){
 MB.querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{const it=WEAR_BY[b.dataset.wear];p.wear=Object.assign({},wearOf(p),{[it.slot]:it.id});wearChanged(p);say(pick(['สวยมั้ย?','เข้ากับเราสุดๆ','ชอบมากเลย!']),2)});
 MB.querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{const w=wearOf(p);delete w[b.dataset.off];p.wear=w;wearChanged(p)})}
function wearChanged(p){if(typeof questHit==='function')questHit('dress');hamKey='';setHam(p);pfKey='';save();ui();beep(760,.06,'triangle');ham.stand=1.2;shop()}
