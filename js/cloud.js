/* Cloud save: each signed-in player's game is kept in their own private row of the artifact's db.
   Falls back to the device (localStorage) when the db is not available or writes are refused. */
const CLOUD={ref:null,ready:false,sent:'',busy:false,state:'wait',timer:0};
function cloudLabel(){return{wait:'กำลังเชื่อมต่อบัญชี...',cloud:'เซฟไว้ในบัญชี Claude แล้ว เปิดเครื่องไหนก็เล่นต่อได้',local:'เซฟไว้ในเครื่องนี้เท่านั้น',denied:'บัญชีนี้เซฟออนไลน์ไม่ได้ เซฟไว้ในเครื่องนี้แทน'}[CLOUD.state]}
function setCloud(st){CLOUD.state=st;const e=document.getElementById('cloudDot');if(e){e.dataset.s=st;e.title=cloudLabel()}}
async function cloudPush(force){
 if(!CLOUD.ready||CLOUD.busy)return false;const json=JSON.stringify(S);if(!force&&json===CLOUD.sent)return true;
 CLOUD.busy=true;try{await CLOUD.ref.set({json,last:S.last,v:2});CLOUD.sent=json;setCloud('cloud');if(typeof pushProfile==='function')pushProfile();return true}
 catch(e){setCloud('denied');return false}finally{CLOUD.busy=false}}
function applyState(o,msg){
 if(VISIT)leaveVisit();if(MG)mgQuit();if(PHOTO)exitPhoto();cart=new Set();foodQ={};closeModal();$('away').hidden=true;if(arrangeOn)endArrange();$('snackTray').hidden=true;
 S=Object.assign(freshState(),o);catchUp();
 if(!cur()){const i=S.pets.findIndex(q=>!q.gone);if(i>=0)S.cur=i}
 if(cur())switchPet(S.cur);else if(!goneCheck())adoptCard('euro','lucky',false);
 if(S.away)showAway();save();ui();if(msg)toast(msg)}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
async function cloudInit(){
 for(let i=0;i<40&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));
 if(!(window.claude&&window.claude.use)){setCloud('local');return}
 let db,user;try{[db,user]=await Promise.all([claude.use('db'),claude.use('user')])}catch(e){}
 if(!db||!user){setCloud('local');return}
 let uid=null;try{uid=await user.id()}catch(e){}
 if(!uid){setCloud('local');return}
 const ref=db.doc('data/users/'+uid+'/save');
 let snap=null;
 for(let k=0;k<3;k++){try{snap=await withTimeout(ref.get(),10000)}catch(e){snap=null}
  if(snap&&(snap.exists||!(snap.metadata&&snap.metadata.fromCache)))break;await new Promise(r=>setTimeout(r,3000))}
 if(!snap||(!snap.exists&&snap.metadata&&snap.metadata.fromCache)){setCloud('local');return}
 if(snap.exists){try{const d=snap.data(),o=JSON.parse(d.json);
  if(o&&o.pets&&o.pets.length&&(d.last||0)>LOCAL_LAST)applyState(o,'โหลดเซฟจากบัญชีแล้ว');CLOUD.sent=JSON.stringify(S)===d.json?d.json:''}catch(e){}}
 CLOUD.ref=ref;CLOUD.db=db;CLOUD.user=user;CLOUD.uid=uid;CLOUD.ready=true;setCloud('cloud');if(typeof onCloudReady==='function')onCloudReady();
 if(S.pets.length)cloudPush();
 CLOUD.timer=setInterval(()=>{if(S.pets.length)cloudPush()},20000);
 addEventListener('visibilitychange',()=>{if(document.hidden&&S.pets.length)cloudPush()});
}
/* manual save code: move a game between devices without an account */
function saveCode(){try{return btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){return''}}
function readCode(t){try{const o=JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/\s+/g,'')))));return o&&Array.isArray(o.pets)?o:null}catch(e){return null}}
function savePanel(){
 openModal(`<h2>เซฟข้อมูล</h2><p class="cen"><span class="cdot" data-s="${CLOUD.state}"></span> ${cloudLabel()}</p>
 ${CLOUD.ready?'<div class="cen"><button class="btn alt" id="svNow">เซฟเดี๋ยวนี้</button></div>':''}
 <h3>รหัสเซฟ</h3><p class="sub">คัดลอกรหัสนี้ไปวางในเครื่องอื่น เพื่อย้ายน้องไปเล่นต่อ ใช้ได้แม้ไม่ได้เซฟออนไลน์</p>
 <textarea id="svCode" readonly rows="3"></textarea><div class="cen"><button class="btn" id="svCopy">คัดลอกรหัส</button></div>
 <h3>ใส่รหัสจากเครื่องอื่น</h3><textarea id="svIn" rows="3" placeholder="วางรหัสเซฟที่นี่"></textarea>
 <p class="cen warn" id="svErr" hidden>รหัสไม่ถูกต้อง ลองคัดลอกใหม่อีกครั้ง</p>
 <div class="cen"><button class="btn alt" id="svLoad">โหลดรหัส</button></div><p class="cen sub">โหลดรหัสแล้ว ข้อมูลในเครื่องนี้จะถูกแทนที่</p>`);
 $('svCode').value=saveCode();
 $('svCopy').onclick=async()=>{const t=$('svCode');t.select();let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch(e){try{ok=document.execCommand('copy')}catch(_){}}toast(ok?'คัดลอกแล้ว':'กดค้างที่รหัสเพื่อคัดลอกเอง')};
 if($('svNow'))$('svNow').onclick=async()=>{save();const ok=await cloudPush(true);toast(ok?'เซฟในบัญชีแล้ว':'เซฟออนไลน์ไม่ได้ เซฟในเครื่องแทน');savePanel()};
 $('svLoad').onclick=()=>{const o=readCode($('svIn').value);if(!o){$('svErr').hidden=false;return}
  openModal(`<h2>แทนที่ข้อมูลในเครื่องนี้?</h2><p class="cen">น้อง ${o.pets.filter(p=>!p.gone).map(p=>esc(p.name)).join(', ')||'-'} · ${o.coins|0} เหรียญ จะมาแทนข้อมูลตอนนี้</p><div class="cen"><button class="btn" id="svY">โหลดเลย</button> <button class="btn ghost" data-close>ยกเลิก</button></div>`);
  $('svY').onclick=()=>{applyState(o,'โหลดรหัสเซฟแล้ว');cloudPush(true)}};
}
cloudInit();
