/* State, saving, real-time simulation and the coin economy */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dayKey=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const yesterdayKey=()=>{const d=new Date();d.setDate(d.getDate()-1);return dayKey(d)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

function newPet(name,sp,col){
 return{id:uid(),name,sp,col,s:{hunger:75,thirst:75,fun:70,clean:95},bowl:50,water:60,xp:0,maxH:0,
  born:Date.now(),seen:Date.now(),neglectH:0,sick:false,sickPets:0,sulk:0,sulkPets:0,
  fav:pick(SNACKS).id,favFound:false,poops:[],poopAcc:0,floorCoins:0,digAcc:0,
  cage:{lvl:0,items:{},bed:'def'},wear:{},d:{},gone:false,goneSeen:false};
}
function freshState(){return{v:2,coins:0,sound:true,pets:[],cur:0,pantry:{seed:2},parcels:[],room:{},closet:[],
 bag:'',fwDay:'',visitLog:[],visitSeen:{},visitDay:null,streak:{n:0,last:'',ms:{}},flowerDay:'',last:Date.now(),away:null,guideSeen:false,pending:[]}}

let S=freshState();
let LOCAL_LAST=0; // when this device last saved a game with pets (for choosing between device and cloud saves)
function load(){
 try{const raw=localStorage.getItem(SAVE_KEY);if(raw){S=Object.assign(freshState(),JSON.parse(raw));LOCAL_LAST=S.pets.length?S.last||0:0;return}}catch(e){}
 try{const old=JSON.parse(localStorage.getItem(OLD_KEY)||'null');if(old&&old.adopted)migrate(old)}catch(e){}
}
function migrate(o){
 const p=newPet(o.name||'ลักกี้','euro','lucky');
 p.xp=HEART_XP[clamp(o.hearts|0,0,5)];p.maxH=o.hearts|0;p.born=o.born||Date.now();
 for(const k of['ball','tunnel','wheel','sand','house'])if(o.own&&o.own[k])p.cage.items[k]=spotFor(k);
 if(o.bed==='bedPink')p.cage.bed='bedPeach';if(o.bed==='bedMint')p.cage.bed='bedMint';
 S.pets=[p];S.coins=o.coins|0;
 if(o.own&&o.own.sun)S.room.sun=true;if(o.own&&o.own.lamp)S.room.lamp=true;
 const inv=o.inv||{};S.pantry={seed:2,cookie:inv.cookie|0,broc:inv.broc|0,apple:inv.berry|0};
 S.daily={};save();
}
function save(){S.last=Date.now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
const pets=()=>S.pets.filter(p=>!p.gone);
const cur=()=>{const p=S.pets[S.cur];return p&&!p.gone?p:null};
function spotFor(id){const d=DEFAULT_SPOT[id]||[rnd(-.8,.8),rnd(-.7,.7)];return{u:d[0],v:d[1],r:0,on:true}}

/* hearts & relationship */
const heartsOf=p=>{let h=0;for(let i=1;i<HEART_XP.length;i++)if(p.xp>=HEART_XP[i])h=i;return h};
const titleOf=p=>TITLES[heartsOf(p)];
const daysWith=p=>Math.max(1,Math.ceil((Date.now()-p.born)/864e5));

/* per-day record of a pet; wishes are drawn each new day */
function today(p){
 const k=dayKey();
 if(p.d.day!==k){
  const own=p.cage.items,h=new Date().getHours();
  const pool=Object.keys(WISHES).filter(w=>{const W=WISHES[w];return(!W.need||own[W.need])&&(!W.when||W.when(h)||w==='dinner')});
  const ws=[];while(ws.length<3&&pool.length){const w=pool.splice(Math.floor(Math.random()*pool.length),1)[0];if(w==='breakfast'&&ws.includes('dinner'))continue;if(w==='dinner'&&ws.includes('breakfast'))continue;ws.push(w)}
  p.d={day:k,fed:false,watered:false,pets:0,petCoins:0,snacks:0,petXp:0,openDig:0,wishes:ws.map(w=>({k:w,c:0,done:false})),bonus:false};
 }
 return p.d;
}

/* real-time needs: per hour */
const RATE={hunger:5,thirst:5,fun:6,clean:2.2};
function simulate(p,h,live){
 if(p.gone||h<=0)return;
 const s=p.s;
 s.hunger=clamp(s.hunger-RATE.hunger*h,0,100);s.thirst=clamp(s.thirst-RATE.thirst*h,0,100);
 s.fun=clamp(s.fun-RATE.fun*h,0,100);s.clean=clamp(s.clean-(RATE.clean+p.poops.length*.4)*h,0,100);
 if(!live){
  if(s.hunger<85&&p.bowl>0){const e=Math.min(p.bowl,(100-s.hunger)*.6);p.bowl-=e;s.hunger=clamp(s.hunger+e/.6,0,100)}
  if(s.thirst<85&&p.water>0){const e=Math.min(p.water,(100-s.thirst)*.5);p.water-=e;s.thirst=clamp(s.thirst+e/.5,0,100)}
 }
 p.poopAcc+=h;while(p.poopAcc>=3){p.poopAcc-=3;if(p.poops.length<6)p.poops.push({u:rnd(-.85,.85),v:rnd(-.7,.8)})}
 if(s.hunger>25){p.digAcc+=h;while(p.digAcc>=.5){p.digAcc-=.5;if(p.floorCoins<40)p.floorCoins++}}
 if(s.hunger<=0||s.thirst<=0){
  p.neglectH+=h;if(p.neglectH>36&&!p.sick){p.sick=true;p.sickPets=0}
  p.xp=Math.max(0,p.xp-h*(p.sick?2.5:.6));
  const leaveAt=48+22*(p.maxH/5);
  if(p.neglectH>leaveAt&&heartsOf(p)===0){p.gone=true;p.goneAt=Date.now()}
 }else p.neglectH=Math.max(0,p.neglectH-h*3);
}
/* catch up the time the game was closed */
function catchUp(){
 const now=Date.now();
 if(S.away){S.last=now;return 0}
 const h=Math.min((now-(S.last||now))/HOUR,24*40);
 if(h<=0)return 0;
 for(const p of S.pets){
  const steps=Math.ceil(h/.25);for(let i=0;i<steps;i++)simulate(p,h/steps,false);
  if(h>24&&!p.gone&&(p.s.fun<20||p.neglectH>0))p.sulk=1;
 }
 return h;
}

/* coins */
let onCoins=null;
function earn(n,pos,label){if(n<=0)return;S.coins+=n;onCoins&&onCoins(n,pos,label)}

/* daily care: called after each care action */
function checkCare(p){if(p.visit)return;
 const d=today(p),k=dayKey(),gain=[];
 if(d.fed&&d.watered&&S.fwDay!==k){S.fwDay=k;earn(30,null,'ให้อาหารและน้ำครบ');gain.push('fw')}
 const all=pets().every(q=>{const e=today(q);return e.fed&&e.watered&&e.pets>0});
 if(all&&S.flowerDay!==k){
  S.flowerDay=k;
  S.streak.n=S.streak.last===yesterdayKey()?S.streak.n+1:1;S.streak.last=k;
  earn(Math.min(20,2*S.streak.n),null,'ดูแลครบ '+S.streak.n+' วัน');
  for(const[n,c]of STREAK_MS)if(S.streak.n>=n&&!S.streak.ms[n]){S.streak.ms[n]=1;earn(c,null,'โบนัสดูแลติดกัน '+n+' วัน')}
  gain.push('flower');
 }
 return gain;
}
/* progress a wish; returns true when it just completed */
function wish(p,k,n=1){if(p.visit)return false;
 const d=today(p),w=d.wishes.find(x=>x.k===k&&!x.done);if(!w)return false;
 w.c+=n;if(w.c>=WISHES[k].n){w.done=true;earn(WISH_COIN,null,'จดหมาย: '+WISHES[k].t);addXp(p,2);
  if(!d.bonus&&d.wishes.every(x=>x.done)){d.bonus=true;earn(WISH_BONUS,null,'ทำครบทุกข้อ')}return true}
 return false;
}
let onHeart=null;
function addXp(p,n){if(p.visit)return 0;const h0=heartsOf(p);p.xp=Math.max(0,p.xp+n);const h=heartsOf(p);if(h>p.maxH){p.maxH=h;onHeart&&onHeart(p,h)}return h-h0}
