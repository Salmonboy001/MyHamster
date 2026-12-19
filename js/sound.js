/* ---------- music & sound effects: everything is synthesized, no audio files ---------- */
const SND={ctx:null,out:null,mus:null,fx:null,noise:null,timer:0,next:0,step:0,bar:0,tick:0};
function sndCtx(){
 if(SND.ctx)return SND.ctx;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;SND.ctx=new C()}catch(e){return null}
 const c=SND.ctx;SND.out=c.createGain();SND.out.gain.value=1;
 // a soft low-pass keeps the synth from sounding harsh on phone speakers
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6000;SND.out.connect(lp);lp.connect(c.destination);
 SND.mus=c.createGain();SND.mus.gain.value=.0;SND.mus.connect(SND.out);
 SND.fx=c.createGain();SND.fx.gain.value=1;SND.fx.connect(SND.out);
 const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;SND.noise=nb;
 return c}
function sndWake(){const c=sndCtx();if(c&&c.state==='suspended')c.resume();musicSync()}

/* --- building blocks --- */
function tone(f,t0,dur,{type='sine',v=.06,a=.005,to=null,dest=null}={}){const c=SND.ctx;if(!c)return;
 const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(to)o.frequency.exponentialRampToValueAtTime(to,t0+dur);
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 o.connect(g);g.connect(dest||SND.fx);o.start(t0);o.stop(t0+dur+.05)}
function hiss(t0,dur,{f=2500,q=1.5,v=.08,to=null,type='bandpass'}={}){const c=SND.ctx;if(!c)return;
 const s=c.createBufferSource(),bp=c.createBiquadFilter(),g=c.createGain();s.buffer=SND.noise;s.loop=true;bp.type=type;bp.frequency.setValueAtTime(f,t0);if(to)bp.frequency.exponentialRampToValueAtTime(to,t0+dur);bp.Q.value=q;
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.008);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 s.connect(bp);bp.connect(g);g.connect(SND.fx);s.start(t0,Math.random()*.5);s.stop(t0+dur+.05)}
function sfxOk(){return S.sound&&sndCtx()&&SND.ctx.state!=='suspended'}

/* --- effects --- */
const SFX={
 squeak(){if(!sfxOk())return;const t=SND.ctx.currentTime,b=1100+Math.random()*300;tone(b,t,.09,{type:'sine',v:.05,to:b*1.5});tone(b*1.15,t+.1,.11,{type:'sine',v:.045,to:b*1.7})},
 crunch(v=.07){if(!sfxOk())return;const t=SND.ctx.currentTime;for(let i=0;i<3;i++)hiss(t+i*.06+Math.random()*.02,.045,{f:2600+Math.random()*1800,q:2.5,v})},
 pour(){if(!sfxOk())return;const t=SND.ctx.currentTime;for(let i=0;i<10;i++)hiss(t+i*.035+Math.random()*.02,.03,{f:3500+Math.random()*2500,q:4,v:.05})},
 water(){if(!sfxOk())return;const t=SND.ctx.currentTime;hiss(t,.5,{f:700,to:1400,q:.8,v:.05,type:'lowpass'});for(let i=0;i<5;i++){const f=420+Math.random()*360;tone(f,t+.08+i*.08,.07,{v:.035,to:f*1.8})}},
 drink(){if(!sfxOk())return;const t=SND.ctx.currentTime;for(let i=0;i<2;i++){const f=500+Math.random()*250;tone(f,t+i*.12,.06,{v:.03,to:f*1.9})}},
 sweep(){if(!sfxOk())return;const t=SND.ctx.currentTime;hiss(t,.28,{f:1800,to:4200,q:.9,v:.07});hiss(t+.3,.28,{f:1800,to:4200,q:.9,v:.06})},
 coin(){if(!sfxOk())return;const t=SND.ctx.currentTime;tone(988,t,.09,{type:'square',v:.025});tone(1319,t+.08,.25,{type:'square',v:.025})},
 pop(){if(!sfxOk())return;const t=SND.ctx.currentTime;tone(620,t,.12,{v:.07,to:240})},
 thud(){if(!sfxOk())return;const t=SND.ctx.currentTime;tone(150,t,.18,{v:.12,to:60});hiss(t,.08,{f:400,q:.7,v:.06})},
 blip(f=880){if(!sfxOk())return;tone(f,SND.ctx.currentTime,.08,{type:'triangle',v:.05,to:f*1.25})},
 shutter(){if(!sfxOk())return;const t=SND.ctx.currentTime;hiss(t,.04,{f:3000,q:.6,v:.12});hiss(t+.07,.06,{f:2000,q:.6,v:.1});tone(1800,t+.02,.03,{v:.02})},
 quest(){if(!sfxOk())return;const t=SND.ctx.currentTime;[784,988,1175,1568].forEach((f,i)=>tone(f,t+i*.08,.35,{type:'triangle',v:.05}))},
 wheel(){if(!sfxOk())return;tone(2200+Math.random()*300,SND.ctx.currentTime,.02,{type:'square',v:.008})},
 step(){if(!sfxOk())return;hiss(SND.ctx.currentTime,.025,{f:5000,q:3,v:.012})},
};
// little sounds that follow what the hamster is doing
function sndTick(dt){if(!S.sound||!SND.ctx||SND.ctx.state==='suspended'||document.hidden)return;
 const st=(typeof MG!=='undefined'&&MG)||(typeof PHOTO!=='undefined'&&PHOTO)?'':ham.st;SND.tick-=dt;if(SND.tick>0)return;
 if(st==='run'){SFX.wheel();SND.tick=.11}
 else if(st==='eat'||st==='nibble'){SFX.crunch(.035);SND.tick=.45+Math.random()*.3}
 else if(st==='drink'){SFX.drink();SND.tick=.55}
 else if(st==='walk'){SFX.step();SND.tick=.16}
 else SND.tick=.2}

/* --- background music: a gentle music box that follows the time of day --- */
const MUS={
 day:{bpm:84,base:523.25,prog:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],dens:.72},
 dusk:{bpm:72,base:440,prog:[[0,4,7],[5,9,12],[9,12,16],[7,11,14]],dens:.6},
 night:{bpm:58,base:392,prog:[[0,4,7],[9,12,16],[5,9,12],[0,4,7]],dens:.45}};
const PENTA=[0,2,4,7,9,12,14,16,19,21];
function musRng(seed){let s=seed*9301+49297;return()=>((s=(s*9301+49297)%233280)/233280)}
function musicOn(){return S.sound&&S.music!==false&&!document.hidden}
function musicSync(){const c=SND.ctx;if(!c)return;const on=musicOn();
 SND.mus.gain.setTargetAtTime(on?.055:0,c.currentTime,.4);
 if(on&&!SND.timer){SND.next=c.currentTime+.15;SND.timer=setInterval(musicPump,120)}
 else if(!on&&SND.timer){clearInterval(SND.timer);SND.timer=0}}
function musicPump(){const c=SND.ctx;if(!c||c.state==='suspended')return;
 const ph=typeof phase!=='undefined'&&MUS[phase]?phase:'day',m=MUS[ph],e=60/m.bpm/2; // eighth notes
 while(SND.next<c.currentTime+.5){
  const t=SND.next,st=SND.step%8,bar=SND.bar%4,ch=m.prog[bar];
  // the melody repeats in 4-bar phrases with a variation every other time, so it sounds composed rather than random
  const rnd=musRng(bar*13+(Math.floor(SND.bar/4)%2)*7+st*31+(ph==='night'?5:0));
  if(st===0){tone(m.base/2*Math.pow(2,ch[0]/12),t,e*7,{v:.11,a:.02,dest:SND.mus});tone(m.base/2*Math.pow(2,ch[2]/12),t+e*4,e*4,{v:.06,a:.02,dest:SND.mus})}
  let semi=null;
  if(st===0||st===4)semi=ch[st?1:2]+(rnd()<.5?12:0);
  else if(rnd()<m.dens)semi=PENTA[Math.floor(rnd()*PENTA.length)];
  if(semi!==null){const f=m.base*Math.pow(2,semi/12),len=e*(st%2?1.6:2.6);
   tone(f,t,len,{v:.09,a:.004,dest:SND.mus});tone(f*2,t,len*.5,{v:.018,a:.003,dest:SND.mus})}
  SND.next+=e;SND.step++;if(SND.step%8===0)SND.bar++}}
document.addEventListener('visibilitychange',()=>{if(SND.ctx)musicSync()});
['pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{if(S.sound)sndWake()},{passive:true}));
