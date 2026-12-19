/* 3D scene: room, cage (3 sizes), items, decor, hamster models, camera, picking */
const T=window.THREE;
const FY=.46;
let R,sc,cam,PR,PS,PC;
const LOWPOLY=(()=>{try{const q=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}').quality;if(q)return q==='low';return Math.min(innerWidth,innerHeight)<700&&matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<560}catch(e){return false}})();
const SPH=T?new T.SphereGeometry(1,LOWPOLY?22:32,LOWPOLY?16:24):null,SPH_LO=T?new T.SphereGeometry(1,10,8):null;
const mat=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8,metalness:0},o||{}));
function ctex(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1])}t.anisotropy=8;return t}
const sph=(m,sx,sy,sz)=>{const o=new T.Mesh(SPH,m);o.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);return o};
const put=(p,o,x,y,z)=>{o.position.set(x||0,y||0,z||0);p.add(o);return o};
const cyl=(rt,rb,h,m,open)=>new T.Mesh(new T.CylinderGeometry(rt,rb,h,LOWPOLY?18:28,1,!!open),m);
const box=(w,h,d,m)=>new T.Mesh(new T.BoxGeometry(w,h,d),m);
const shade=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});return o};
const tag=(o,t,id)=>{o.traverse(m=>{m.userData.tap=t;m.userData.id=id});return o};
function rrShape(w,h,r){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function slab(w,h,r,d,m,bev){const g=new T.ExtrudeGeometry(rrShape(w,h,r),{depth:d,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:5,curveSegments:24});g.rotateX(-Math.PI/2);return new T.Mesh(g,m)}
const ring=(w,h,r,y,n)=>rrShape(w,h,r).getSpacedPoints(n).slice(0,-1).map(p=>new T.Vector3(p.x,y,-p.y));
const tube=(pts,rad,m,closed)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed!==false),Math.max(64,pts.length*3),rad,10,closed!==false),m);

const M={};      // shared materials
const W={};      // world refs
const CAM={yaw:0,pitch:.63,zoom:1,ty:.5};
let dims={w:5.4,d:2.5};

function initScene(){
 if(!T)return false;
 try{R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true})}catch(e){return false}
 if(!R.getContext())return false;
 R.setPixelRatio(prCap());R.shadowMap.enabled=true;R.shadowMap.type=quality()==='low'?T.PCFShadowMap:T.PCFSoftShadowMap;
 sc=new T.Scene();sc.background=new T.Color('#f6e6bc');cam=new T.PerspectiveCamera(30,1,.1,120);
 Object.assign(M,{cream:mat('#fff7ea',{roughness:.55}),coral:mat('#e2624f',{roughness:.55}),red:mat('#d8473a',{roughness:.45}),white:mat('#ffffff',{roughness:.35}),
  fence:mat('#fffaf2',{roughness:.4}),wood:mat('#b07a45',{roughness:.6}),terra:mat('#d9775c',{roughness:.7}),leaf:mat('#6aa84f',{roughness:.7}),
  yellow:mat('#f5c330',{roughness:.6}),brown:mat('#6a3d1d'),pink:mat('#f6b4aa',{roughness:.8}),gold:mat('#f3b93a',{emissive:'#f0a020',emissiveIntensity:.3,roughness:.3,metalness:.3}),
  glow:mat('#fff2b0',{emissive:'#ffd24a',emissiveIntensity:.2}),kraft:mat('#c99a62',{roughness:.9}),tape:mat('#e8d2a8',{roughness:.7})});
 buildLights();fxInit();buildRoom();buildTableThings();
 // portrait renderer
 try{const c=document.createElement('canvas');c.width=c.height=160;PR=new T.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});PR.setSize(160,160,false);
  PS=new T.Scene();PS.add(new T.HemisphereLight('#fff6e8','#c9a27a',.75));const d=new T.DirectionalLight('#ffffff',.6);d.position.set(2,3,4);PS.add(d);
  PC=new T.PerspectiveCamera(28,1,.1,20);PC.position.set(0,.75,2.15);PC.lookAt(0,.36,0)}catch(e){PR=null}
 return true;
}
function buildLights(){
 W.hemi=new T.HemisphereLight('#fff6e8','#b98a5a',.8);sc.add(W.hemi);
 const s=W.sun=new T.DirectionalLight('#fff1dc',.8);s.position.set(3.5,9,6);s.castShadow=true;const sm={high:2048,normal:1024,low:768}[quality()];s.shadow.mapSize.set(sm,sm);
 Object.assign(s.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:1,far:30});s.shadow.bias=-.0006;sc.add(s);
 W.amb=new T.AmbientLight('#ffffff',.18);sc.add(W.amb);
 W.lampL=new T.PointLight('#ffbf6a',0,7,2);sc.add(W.lampL);
}
function buildRoom(){
 const wood=ctex(512,512,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#c48446':'#cf9152';c.fillRect(0,i*64,w,64);c.fillStyle='rgba(110,60,25,.28)';c.fillRect(0,i*64,w,2);c.strokeStyle='rgba(110,60,25,.12)';for(let k=0;k<6;k++){const y=i*64+8+k*9;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+5,w*.6,y-5,w,y+2);c.stroke()}}},[5,4]);
 const table=new T.Mesh(new T.PlaneGeometry(50,34),mat('#fff',{map:wood,roughness:.55}));table.rotation.x=-Math.PI/2;table.receiveShadow=true;sc.add(table);
 const rugT=ctex(128,128,(c,w,h)=>{c.fillStyle='#fff4e8';c.fillRect(0,0,w,h);c.fillStyle='rgba(236,128,86,.42)';c.fillRect(0,0,w/2,h);c.fillRect(0,0,w,h/2);c.fillStyle='rgba(236,128,86,.3)';c.fillRect(0,0,w/2,h/2);for(let i=0;i<w;i+=2){c.fillStyle=`rgba(120,70,40,${i%4?.05:.09})`;c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}},[12,6]);
 W.rug=new T.Mesh(new T.PlaneGeometry(13,6.6),mat('#fff',{map:rugT,roughness:1}));W.rug.rotation.x=-Math.PI/2;W.rug.position.set(0,.012,.4);W.rug.receiveShadow=true;sc.add(W.rug);
 const paper=ctex(128,128,(c,w,h)=>{c.fillStyle='#f6e6bc';c.fillRect(0,0,w,h);const fl=(x,y)=>{c.fillStyle='#efcf92';for(let i=0;i<5;i++){const a=i*1.2566;c.beginPath();c.arc(x+Math.cos(a)*5,y+Math.sin(a)*5,3.6,0,7);c.fill()}c.fillStyle='#f2a56a';c.beginPath();c.arc(x,y,2.6,0,7);c.fill()};fl(32,32);fl(96,96)},[20,6]);
 const wall=new T.Mesh(new T.PlaneGeometry(50,14),mat('#fff',{map:paper,roughness:1}));wall.position.set(0,7,-3.4);wall.receiveShadow=true;sc.add(wall);
 put(sc,box(50,.22,.1,M.cream),0,.11,-3.35);
 const WZ=-3.38;
 W.winC=document.createElement('canvas');W.winC.width=512;W.winC.height=320;W.winT=new T.CanvasTexture(W.winC);
 put(sc,new T.Mesh(new T.PlaneGeometry(3.6,2.3),new T.MeshBasicMaterial({map:W.winT})),0,2.05,WZ);
 [[0,3.23,3.95,.16,.14],[0,.89,3.95,.16,.14],[-1.9,2.05,.16,2.5,.14],[1.9,2.05,.16,2.5,.14],[0,2.05,.07,2.3,.08],[0,2.05,3.6,.07,.08]].forEach(([x,y,w,h,d])=>shade(put(sc,box(w,h,d,M.cream),x,y,WZ+.05)));
 shade(put(sc,box(4.4,.1,.42,M.cream),0,.85,WZ+.2));
 const pot=(x,s,f)=>{const g=new T.Group();put(g,cyl(.16*s,.12*s,.24*s,M.terra),0,.12*s,0);f(g);put(sc,shade(g),x,.9,WZ+.2)};
 pot(-1.15,1,g=>{for(let i=0;i<7;i++){const l=sph(M.leaf,.06,.18,.04);l.position.set(Math.cos(i)*.08,.38,Math.sin(i)*.06);l.rotation.z=(i-3)*.28;g.add(l)}});
 pot(.35,.85,g=>{put(g,sph(mat('#5f9a52'),.1,.2,.1),0,.36,0);put(g,sph(mat('#f28a9a'),.04),0,.56,0)});
 pot(1.25,.9,g=>{for(let i=0;i<5;i++)put(g,sph(M.leaf,.09),Math.cos(i*1.25)*.08,.3+(i%2)*.06,Math.sin(i*1.25)*.06)});
 const curt=mat('#fff',{roughness:.95,map:ctex(64,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#d8644c');g.addColorStop(.5,'#f08a6e');g.addColorStop(1,'#d8644c');c.fillStyle=g;c.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){c.fillStyle=`rgba(255,255,255,${y%4?.04:.08})`;c.fillRect(0,y,w,1)}for(let x=0;x<w;x+=2){c.fillStyle='rgba(90,30,20,.05)';c.fillRect(x,0,1,h)}})});
 for(const sd of[-1,1]){for(let i=0;i<5;i++)shade(put(sc,cyl(.14,.16,2.9,curt),sd*(2.18+i*.2),1.8,WZ+.16+(i%2)*.04));
  const tie=new T.Mesh(new T.TorusGeometry(.5,.05,8,24),M.cream);tie.rotation.x=Math.PI/2;tie.scale.set(1,.5,1);put(sc,tie,sd*2.55,1.45,WZ+.2)}
 const lp=[];for(let i=0;i<=20;i++){const t=i/20;lp.push(new T.Vector3(-2.7+5.4*t,3.1-Math.sin(t*Math.PI)*.45,WZ+.1))}
 sc.add(tube(lp,.012,mat('#6b4a33'),false));
 W.bulb=mat('#ffeaa8',{emissive:'#ffc24a',emissiveIntensity:.2});
 for(let i=1;i<20;i+=2)put(sc,sph(W.bulb,.05,.065,.05),lp[i].x,lp[i].y-.08,lp[i].z+.02);
 // books & mug always on the table
 [['#5aa0b8',1.1],['#ea7c62',1],['#f0c048',1.05]].forEach(([c,w],i)=>{const b=put(sc,box(w,.16,.75,mat(c,{roughness:.7})),-5.6,.08+i*.165,-1.6);b.rotation.y=(i-1)*.12;shade(b)});
 const mug=new T.Group();const mugM=glossy('#fffaf0');put(mug,cyl(.26,.24,.55,mugM),0,.27,0);put(mug,new T.Mesh(new T.TorusGeometry(.14,.04,8,20),mugM),.28,.3,0);put(mug,sph(mat('#e8862e'),.07,.07,.02),0,.3,.25);
 put(sc,shade(mug),5.6,0,-1.6);
}
function paintWindow(ph){
 const c=W.winC.getContext('2d'),w=512,h=320,n=ph==='night';
 const sky={day:['#8fcdf0','#e4f4f8'],dusk:['#f2936a','#fcd99c'],dawn:['#f4b2a2','#fde6c2'],night:['#1c2452','#3d4282']}[ph];
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
 if(n){c.fillStyle='#fff8d0';for(let i=0;i<40;i++){c.beginPath();c.arc((i*97)%w,(i*53)%170,1.6,0,7);c.fill()}c.fillStyle='#fff3c4';c.beginPath();c.arc(380,70,26,0,7);c.fill();c.fillStyle=sky[0];c.beginPath();c.arc(392,62,24,0,7);c.fill()}
 else{c.fillStyle=ph==='day'?'#fff4b8':'#ffcf78';c.beginPath();c.arc(ph==='day'?400:110,ph==='day'?70:190,30,0,7);c.fill();c.fillStyle='rgba(255,255,255,.85)';[[90,70],[250,50],[330,110]].forEach(([x,y])=>[0,22,44].forEach((d,i)=>{c.beginPath();c.arc(x+d,y-(i===1?10:0),18,0,7);c.fill()}))}
 const hill=(col,y0,a)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);c.lineTo(0,y0);c.bezierCurveTo(w*.3,y0-a,w*.6,y0+a,w,y0-a*.4);c.lineTo(w,h);c.fill()};
 hill(n?'#2d4a3e':'#9fd07a',215,50);
 for(let i=0;i<7;i++){const x=40+i*72,y=205+Math.sin(i*2)*12;c.fillStyle=n?'#4a3a30':'#8a5a3a';c.fillRect(x-3,y,6,26);c.fillStyle=n?'#25443a':(i%2?'#6fb05a':'#7cbf62');c.beginPath();c.arc(x,y,20+(i%3)*4,0,7);c.fill()}
 hill(n?'#21392f':'#80bd62',265,30);c.fillStyle=n?'#3a4a3a':'#f6d55a';for(let i=0;i<30;i++){c.beginPath();c.arc((i*61)%w,285+(i*17)%30,2.4,0,7);c.fill()}
 W.winT.needsUpdate=true;
}
let phase='';
function hourPhase(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;if(h>=6.5&&h<17)return'day';if(h>=17&&h<19)return'dusk';if(h>=5.5&&h<6.5)return'dawn';return'night'}
const isDark=()=>phase==='night'||phase==='dusk';
function setPhase(ph){phase=ph;paintWindow(ph);const n=ph==='night',d=ph==='dusk'||ph==='dawn';
 W.hemi.intensity=n?.42:d?.55:.52;W.hemi.color.set(n?'#b8c0ff':d?'#ffd8b8':'#fff6e8');W.sun.intensity=n?.25:d?.55:.68;W.sun.color.set(n?'#a8b4ff':d?'#ffc890':'#fff1dc');
 W.amb.intensity=n?.12:.08;if(W.rim){W.rim.intensity=n?.12:d?.3:.3;W.rim.color.set(n?'#9aa8ff':d?'#ffc08a':'#ffe6c0')}W.bulb.emissiveIntensity=n||d?1.1:.2;sc.background.set(n?'#5b5470':'#f6e6bc')}

/* table things: gift box, parcels, room decor */
function buildTableThings(){
 // daily gift box
 const g=W.gift=new T.Group(),paperM=mat('#f6efe2',{roughness:.7}),rib=mat('#d8473a',{roughness:.5});
 const dots=ctex(64,64,(c,w,h)=>{c.fillStyle='#fdf6ea';c.fillRect(0,0,w,h);c.fillStyle='#e8862e';[[16,16],[48,48]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,7,0,7);c.fill()})},[2,2]);
 put(g,box(.62,.48,.62,mat('#fff',{map:dots,roughness:.7})),0,.24,0);put(g,box(.68,.12,.68,mat('#fff',{map:dots,roughness:.7})),0,.52,0);
 put(g,box(.7,.13,.12,rib),0,.52,0);put(g,box(.12,.13,.7,rib),0,.52,0);put(g,box(.64,.5,.1,rib),0,.24,0);put(g,box(.1,.5,.64,rib),0,.24,0);
 for(const s of[-1,1]){const b=put(g,new T.Mesh(new T.TorusGeometry(.12,.04,8,20),rib),s*.1,.66,0);b.rotation.y=Math.PI/2;b.rotation.x=s*.5}
 W.giftLid=g;tag(shade(g),'gift');sc.add(g);
 // parcels (up to 3 shown)
 W.parcels=[0,1,2].map(i=>{const p=new T.Group();put(p,box(.7,.45,.55,M.kraft),0,.225,0);put(p,box(.72,.03,.14,M.tape),0,.46,0);put(p,box(.2,.12,.01,mat('#fff')),.15,.3,.28);tag(shade(p),'parcel',i);sc.add(p);return p});
 // room decor
 const sun=W.sun3=new T.Group();put(sun,cyl(.3,.22,.45,M.terra),0,.22,0);put(sun,cyl(.32,.32,.08,mat('#c9644a')),0,.46,0);put(sun,cyl(.03,.035,1.3,M.leaf),0,1.1,0);
 for(const s of[-1,1]){const l=put(sun,sph(M.leaf,.18,.05,.09),s*.17,.9+(s>0?.25:0),0);l.rotation.z=s*.4}
 W.sunHead=put(sun,new T.Group(),0,1.8,.05);W.sunHead.rotation.x=.35;put(W.sunHead,sph(M.brown,.17,.17,.07));
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2,p=put(W.sunHead,sph(M.yellow,.07,.16,.03),Math.cos(a)*.26,Math.sin(a)*.26,-.01);p.rotation.z=a-Math.PI/2}
 sc.add(shade(sun));
 const lamp=W.lamp3=new T.Group();put(lamp,cyl(.13,.17,.6,mat('#fbecd0')),0,.3,0);
 W.capM=mat('#e8574a',{emissive:'#ff7a40',emissiveIntensity:0,roughness:.5});put(lamp,new T.Mesh(new T.SphereGeometry(.55,32,16,0,Math.PI*2,0,Math.PI/2),W.capM),0,.58,0).scale.set(1,.75,1);
 [[-.22,.82,.25],[.15,.9,.3],[.3,.72,.3],[-.05,.98,-.05],[-.35,.68,-.1]].forEach(([x,y,z])=>put(lamp,sph(M.white,.07,.07,.03),x,y,z).lookAt(0,.5,0));
 lamp.scale.setScalar(.85);sc.add(shade(lamp));sun.visible=lamp.visible=false;W.parcels.forEach(b=>b.visible=false);
}

/* ---------- cage ---------- */
const BED_COL={def:['#f1dcae','#e2c48c'],bedPeach:['#f6d2c0','#e8b49e'],bedMint:['#e6e7c4','#c9cf9a']};
const bedTex={};
function bedMat(k){if(!bedTex[k]){const[a,b]=BED_COL[k]||BED_COL.def;bedTex[k]=mat('#fff',{roughness:1,map:ctex(256,256,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<140;i++){c.save();c.translate(Math.random()*w,Math.random()*h);c.rotate(Math.random()*3);c.fillStyle=i%3?b:'rgba(255,255,255,.7)';c.beginPath();c.ellipse(0,0,rnd(4,9),rnd(2,4),0,0,7);c.fill();c.restore()}},[.7,.7])})}return bedTex[k]}
let cageKey='';
function buildCage(lvl,bed){
 if(W.cage){sc.remove(W.cage);W.cage.traverse(o=>{if(o.geometry&&o.geometry!==SPH&&o.geometry!==SPH_LO)o.geometry.dispose()})}
 const[w,d]=CAGE_DIMS[lvl];dims={w,d,lvl};
 W.flies=[];W.lanL=null;W.pin=null;W.spin=null;W.ballMesh=null;W.starM=null;W.lanM=null;W.moonL=null;W.moonM=null;W.mhM=null;W.swing=null;W.swingSeat=null;
 const g=W.cage=new T.Group();
 const tray=slab(w+1.1,d+1,.9,.24,[M.cream,M.coral],.09);tray.position.y=.09;g.add(shade(tray));
 g.add(shade(tube(ring(w+1.22,d+1.12,.95,.42,100),.07,M.cream)));
 const bm=slab(w+.75,d+.65,.75,.01,[bedMat(bed),M.cream],.03);bm.position.y=FY-.04;bm.receiveShadow=true;g.add(bm);W.floor=bm;
 const fw=mat('#ffffff',{roughness:.6}),yl=mat('#f3c246'),fz=(d+1)/2+.095;
 {const xs=[];for(let x=-(w/2)+.2;x<=w/2-.19;x+=.8)xs.push(x);const pe=new T.InstancedMesh(SPH_LO,fw,xs.length*5),ce=new T.InstancedMesh(SPH_LO,yl,xs.length),o=new T.Object3D();
  xs.forEach((x,k)=>{for(let i=0;i<5;i++){const a=i*1.2566;o.position.set(x+Math.cos(a)*.055,.24+Math.sin(a)*.055,fz);o.scale.set(.045,.045,.02);o.updateMatrix();pe.setMatrixAt(k*5+i,o.matrix)}o.position.set(x,.24,fz+.012);o.scale.set(.03,.03,.02);o.updateMatrix();ce.setMatrixAt(k,o.matrix)});g.add(pe,ce)}
 const fence=new T.Group(),fp=ring(w+.85,d+.75,.8,0,Math.round((w+d)*10));
 {const im=new T.InstancedMesh(new T.CylinderGeometry(.02,.02,.72,10),M.fence,fp.length),o=new T.Object3D();fp.forEach((p,i)=>{o.position.set(p.x,FY+.36,p.z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});fence.add(im)}
 fence.add(tube(fp.map(p=>new T.Vector3(p.x,FY+.72,p.z)),.035,M.fence));fence.add(tube(fp.map(p=>new T.Vector3(p.x,FY+.03,p.z)),.03,M.fence));
 fp.forEach((p,i)=>{if(i%9===0)put(fence,sph(M.red,.065),p.x,FY+.74,p.z)});g.add(shade(fence));
 // bowl (fixed)
 const bowl=W.bowl=new T.Group();put(bowl,cyl(.37,.3,.15,glossy('#fffdf8')),0,.075,0);const rim=put(bowl,new T.Mesh(new T.TorusGeometry(.355,.03,10,40),glossy('#d8473a',{roughness:.3})),0,.15,0);rim.rotation.x=Math.PI/2;
 W.food=put(bowl,cyl(.31,.31,.02,mat('#e6d2a8')),0,.1,0);W.seeds=[];const sd=mat('#3b2a20'),sl=mat('#ede3cc');
 for(let i=0;i<26;i++){const a=i*2.4,r=.05+(i%6)*.042,s=sph(i%3?sd:sl,.05,.018,.028);s.rotation.y=a;put(bowl,s,Math.cos(a)*r,.12+(i%4)*.01,Math.sin(a)*r);W.seeds.push(s)}
 W.bowlPos=new T.Vector3(w*.12,FY,d/2-.45);put(g,shade(bowl),W.bowlPos.x,FY,W.bowlPos.z);
 // bottle (fixed, hangs on back-right of the fence)
 const bt=W.bottle=new T.Group();W.water=put(bt,cyl(.135,.135,.7,glossy('#7cc4f0',{roughness:.05,transparent:true,opacity:.78,envMapIntensity:1.2})),0,.98,0);W.water.renderOrder=2;
 {const bm=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55});for(let i=0;i<6;i++)put(W.water,sph(bm,.012+Math.random()*.012),rnd(-.07,.07),rnd(-.3,.2),.1)}
 const gl=put(bt,cyl(.15,.15,.72,glass()),0,.98,0);gl.renderOrder=3;put(bt,cyl(.12,.12,.08,M.red),0,1.38,0);put(bt,cyl(.08,.16,.1,mat('#3a7fc4')),0,.58,0);
 const sp=put(bt,cyl(.022,.022,.34,mat('#b8c2cc',{metalness:.6,roughness:.3})),-.08,.42,.08);sp.rotation.set(.5,0,.5);
 W.bottlePos=new T.Vector3(w/2-.15,FY,-d/2-.18);put(g,shade(bt),W.bottlePos.x,FY-.05,W.bottlePos.z);
 W.drinkSpot=new T.Vector3(W.bottlePos.x-.55,FY,W.bottlePos.z+.62);W.eatSpot=new T.Vector3(W.bowlPos.x-.72,FY,W.bowlPos.z-.02);
 // coins on the floor (pool)
 W.coins=[];for(let i=0;i<10;i++){const c=put(g,cyl(.12,.12,.03,M.gold),0,FY+.02,0);c.rotation.set(rnd(-.3,.3),0,rnd(-.3,.3));c.castShadow=true;tag(c,'coin');W.coins.push(c)}
 // poops (pool)
 const pm=mat('#6b4a33',{roughness:.6});W.poops=[];for(let i=0;i<6;i++){const p=new T.Group();put(p,sph(pm,.065,.045,.04),0,.04,0);put(p,sph(pm,.055,.04,.035),.09,.035,.04);tag(shade(p),'poop',i);g.add(p);W.poops.push(p)}
 W.items={};fxCage(g);sc.add(g);
 // table decor follows the cage size
 W.sun3.position.set(-(w/2+1.15),0,1.6);W.lamp3.position.set(w/2+1.15,0,-.2);W.lampL.position.set(w/2+1.15,1.1,-.1);
 W.gift.position.set(w/2+.55,0,d/2+1.05);W.gift.rotation.y=-.4;
 W.parcels.forEach((p,i)=>{p.position.set(-(w/2+.8)+i*.35,i===2?.46:0,d/2+1.3-(i===1?.6:0));p.rotation.y=.3-i*.4});
 W.rug.scale.set((w+5)/13,(d+3.6)/6.6,1);
 fitCam(true);
}
/* ---------- items ---------- */
const BUILD={
 ball(){const t=ctex(128,64,(c,w,h)=>{c.fillStyle='#ebb66c';c.fillRect(0,0,w,h);c.strokeStyle='#a86c2c';c.lineWidth=4;for(let x=0;x<w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke()});const g=new T.Group();W.ballMesh=put(g,sph(mat('#fff',{map:t,roughness:.6}),.16),0,.16,0);return g},
 tunnel(){const g=new T.Group(),t=put(g,cyl(.25,.25,1.25,mat('#6cb8d8',{side:T.DoubleSide,roughness:.5}),true),0,.25,0);t.rotation.z=Math.PI/2;for(const x of[-.62,-.2,.2,.62]){const r=new T.Mesh(new T.TorusGeometry(.255,.03,8,28),mat('#4f97b8'));r.rotation.y=Math.PI/2;put(g,r,x,.25,0)}return g},
 sand(){const g=new T.Group();put(g,cyl(.52,.44,.14,M.white),0,.07,0);put(g,cyl(.47,.47,.02,mat('#ecd5a0',{roughness:1})),0,.13,0);return g},
 wheel(){const g=new T.Group();const a=put(g,box(.07,.85,.07,M.wood),-.22,.38,-.2);a.rotation.z=-.5;const b=put(g,box(.07,.85,.07,M.wood),.22,.38,-.2);b.rotation.z=.5;put(g,box(.8,.06,.12,M.wood),0,.03,-.2);
  const s=W.spin=put(g,new T.Group(),0,.76,0);for(const z of[-.15,.15]){const r=new T.Mesh(new T.TorusGeometry(.56,.035,10,48),M.red);r.position.z=z;s.add(r)}
  for(let i=0;i<20;i++){const q=i/20*Math.PI*2,r=put(s,cyl(.013,.013,.3,M.fence),Math.cos(q)*.56,Math.sin(q)*.56,0);r.rotation.x=Math.PI/2}
  for(let i=0;i<6;i++){const k=put(s,box(1.12,.025,.025,M.red),0,0,-.15);k.rotation.z=i*Math.PI/6}put(s,sph(M.wood,.06),0,0,-.16);return g},
 house(){const pl=ctex(128,128,(c,w,h)=>{for(let i=0;i<4;i++){c.fillStyle=i%2?'#c98a4b':'#d39556';c.fillRect(0,i*32,w,32);c.fillStyle='rgba(100,55,20,.3)';c.fillRect(0,i*32,w,2);c.strokeStyle='rgba(100,55,20,.14)';for(let k=0;k<4;k++){const y=i*32+5+k*7;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.3,y+3,w*.6,y-3,w,y+1);c.stroke()}}});const g=new T.Group();
  put(g,box(1.15,.72,.85,mat('#fff',{map:pl,roughness:.7})),0,.36,0);for(const s of[-1,1]){const r=put(g,box(.74,.07,1,M.red),s*.31,.86,0);r.rotation.z=-s*.62}
  put(g,box(.32,.34,.02,mat('#3e2716')),0,.17,.43);const a=put(g,cyl(.16,.16,.02,mat('#3e2716')),0,.34,.43);a.rotation.x=Math.PI/2;
  const wn=put(g,cyl(.09,.09,.02,mat('#ffe7a0',{emissive:'#ffcf6a',emissiveIntensity:.3})),.36,.48,.43);wn.rotation.x=Math.PI/2;return g},
 plant(){const g=new T.Group();put(g,cyl(.14,.1,.22,M.terra),0,.11,0);for(let i=0;i<7;i++){const l=put(g,sph(M.leaf,.05,.17,.035),Math.cos(i)*.06,.33,Math.sin(i)*.05);l.rotation.z=(i-3)*.3}return g},
 mush(){const g=new T.Group();put(g,cyl(.3,.32,.04,mat('#7cbf62')),0,.02,0);[[0,0,.2],[.15,.08,.14],[-.13,.1,.12]].forEach(([x,z,s])=>{put(g,cyl(s*.35,s*.45,s,mat('#fbecd0')),x,s/2,z);const c=put(g,new T.Mesh(new T.SphereGeometry(s*.75,24,12,0,Math.PI*2,0,Math.PI/2),M.red),x,s*.95,z);c.scale.y=.8;put(g,sph(M.white,s*.13,s*.13,s*.05),x+s*.25,s*1.3,z+s*.3)});return g},
 daisy(){const g=new T.Group();put(g,cyl(.3,.32,.04,mat('#7cbf62')),0,.02,0);for(let k=0;k<5;k++){const x=Math.cos(k*1.3)*.17,z=Math.sin(k*1.3)*.15,h=.18+(k%3)*.05;put(g,cyl(.01,.01,h,M.leaf),x,h/2,z);const f=put(g,new T.Group(),x,h,z);f.rotation.x=-.9;for(let i=0;i<8;i++){const a=i*Math.PI/4;put(f,sph(M.white,.022,.045,.01),Math.cos(a)*.045,Math.sin(a)*.045,0).rotation.z=a-Math.PI/2}put(f,sph(M.yellow,.025,.025,.015))}return g},
 pumpkin(){const g=new T.Group(),m=mat('#ec8a2e',{roughness:.6});for(let i=0;i<7;i++){const a=i/7*Math.PI*2;put(g,sph(m,.11,.17,.17),Math.cos(a)*.1,.16,Math.sin(a)*.1).rotation.y=-a}put(g,cyl(.02,.03,.1,mat('#5a7a3a')),0,.34,0);return g},
 duck(){const g=new T.Group(),y=mat('#ffd23f',{roughness:.35});put(g,sph(y,.17,.13,.2),0,.13,0);put(g,sph(y,.11),0,.3,.1);put(g,sph(mat('#f08a2a'),.06,.025,.07),0,.29,.22);for(const s of[-1,1])put(g,sph(mat('#1a100a',{roughness:.1}),.02),s*.06,.33,.19);put(g,sph(y,.06,.05,.08),0,.2,-.18).rotation.x=-.6;return g},
 cactus(){const g=new T.Group(),c=mat('#5f9a52');put(g,cyl(.14,.11,.2,mat('#e8a0b8')),0,.1,0);put(g,sph(c,.1,.22,.1),0,.38,0);put(g,sph(c,.05,.1,.05),.12,.42,0).rotation.z=-.5;put(g,sph(c,.05,.09,.05),-.11,.36,0).rotation.z=.5;put(g,sph(mat('#f28a9a'),.045),0,.61,0);return g},
 jar(){const g=new T.Group();put(g,cyl(.16,.16,.42,FX.env?glass({opacity:.3}):new T.MeshStandardMaterial({color:'#eef8ff',transparent:true,opacity:.35,roughness:.05})),0,.21,0);put(g,cyl(.12,.13,.08,mat('#c9a06a')),0,.46,0);
  W.flies=W.flies||[];const fm=mat('#fff7a0',{emissive:'#e8ff60',emissiveIntensity:.2});W.flyM=fm;for(let i=0;i<5;i++){const f=put(g,sph(fm,.025),rnd(-.08,.08),rnd(.1,.35),rnd(-.08,.08));f.userData.ph=Math.random()*6;W.flies.push(f)}return g},
 pinwheel(){const g=new T.Group();put(g,cyl(.012,.012,.6,M.wood),0,.3,0);const h=W.pin=put(g,new T.Group(),0,.6,.03);['#e8574a','#5aa0e8','#f5c330','#6ac27a'].forEach((c,i)=>{const b=put(h,new T.Mesh(new T.CircleGeometry(.12,3),mat(c,{side:T.DoubleSide})),0,0,0);b.rotation.z=i*Math.PI/2;b.position.set(Math.cos(i*Math.PI/2+.8)*.07,Math.sin(i*Math.PI/2+.8)*.07,0)});put(h,sph(M.white,.02));return g},
 lantern(){const g=new T.Group(),dk=mat('#3a4a42',{roughness:.4});put(g,cyl(.02,.03,.8,dk),0,.4,0);put(g,cyl(.1,.12,.03,dk),0,.02,0);W.lanM=mat('#fff4c0',{emissive:'#ffcf6a',emissiveIntensity:.1});put(g,cyl(.08,.06,.16,W.lanM),0,.88,0);put(g,new T.Mesh(new T.ConeGeometry(.12,.1,16),dk),0,1.01,0);
  W.lanL=new T.PointLight('#ffcf6a',0,3,2);put(g,W.lanL,0,.9,0);return g},
 sakura(){const g=new T.Group();put(g,cyl(.15,.12,.18,mat('#7a5a8a')),0,.09,0);put(g,cyl(.025,.04,.45,mat('#6b4a33')),0,.4,0);const p=mat('#f6b7cf',{roughness:.8});[[0,.7,0,.2],[.13,.62,.05,.13],[-.12,.64,-.03,.14],[.02,.82,.05,.12]].forEach(([x,y,z,s])=>put(g,sph(p,s),x,y,z));return g},
 rugBerry(){const t=ctex(256,256,(c,w,h)=>{c.fillStyle='#e8494f';c.beginPath();c.moveTo(128,250);c.bezierCurveTo(10,170,20,40,128,50);c.bezierCurveTo(236,40,246,170,128,250);c.fill();c.fillStyle='#6ac27a';c.beginPath();c.ellipse(128,48,70,22,0,0,7);c.fill();c.fillStyle='#ffe08a';for(let i=0;i<22;i++){c.beginPath();c.ellipse(60+(i*37)%140,90+(i*23)%130,4,6,0,0,7);c.fill()}});const m=new T.Mesh(new T.PlaneGeometry(1,1),mat('#fff',{map:t,transparent:true,roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=.006;m.receiveShadow=true;const g=new T.Group();g.add(m);g.userData.flat=true;return g},
 rugCloud(){const t=ctex(256,160,(c,w,h)=>{c.fillStyle='#ffffff';[[60,90,50],[120,70,62],[185,90,50],[95,110,40],[160,112,42]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()});c.fillStyle='#bfe2f6';c.globalAlpha=.6;c.fillRect(0,0,0,0)});const m=new T.Mesh(new T.PlaneGeometry(1.2,.75),mat('#fff',{map:t,transparent:true,roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=.006;m.receiveShadow=true;const g=new T.Group();g.add(m);g.userData.flat=true;return g},
 rainbow(){const g=new T.Group();['#e8574a','#f39a3a','#f5d03a','#6ac27a','#5aa0e8','#9a7ae0'].forEach((c,i)=>{const t=new T.Mesh(new T.TorusGeometry(.55-i*.055,.03,8,32,Math.PI),mat(c,{roughness:.6}));put(g,t,0,0,0)});for(const s of[-1,1])put(g,sph(M.white,.12,.09,.1),s*.4,.04,0);return g},
 flags(){const g=new T.Group(),{w,d}=dims,z=-(d+.75)/2,y=FY+.72;const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new T.Vector3(-w/2+.2+(w-.4)*t,y+.05-Math.sin(t*Math.PI)*.22,z))}
  g.add(tube(pts,.008,mat('#6b4a33'),false));const cols=['#e8574a','#f5c330','#5aa0e8','#6ac27a','#f6b7cf'];for(let i=1;i<16;i++){const f=new T.Mesh(new T.CircleGeometry(.09,3),mat(cols[i%5],{side:T.DoubleSide}));f.rotation.z=-Math.PI/2;put(g,f,pts[i].x,pts[i].y-.07,z)}g.userData.world=true;return g},
 stars(){const g=new T.Group(),{w,d}=dims,z=-(d+.75)/2+.02,y=FY+.72;const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new T.Vector3(-w/2+.2+(w-.4)*t,y+.02-Math.sin(t*Math.PI)*.3,z))}
  g.add(tube(pts,.008,mat('#6b4a33'),false));W.starM=mat('#fff3a0',{emissive:'#ffd84a',emissiveIntensity:.2});const sh=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?.03:.07;i?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
  const sg=new T.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false});for(let i=1;i<16;i+=2)put(g,new T.Mesh(sg,W.starM),pts[i].x,pts[i].y-.08,z);g.userData.world=true;return g}
};
function itemWorld(it){return new T.Vector3(it.u*(dims.w/2-.25),FY,it.v*(dims.d/2-.2))}
function syncCage(p){
 const key=p.id+'|'+p.cage.lvl+'|'+p.cage.bed;
 if(key!==cageKey){cageKey=key;buildCage(p.cage.lvl,p.cage.bed);if(W.ham)W.cage.add(W.ham.g)}
 const items=p.cage.items;
 for(const id in W.items)if(!items[id]||!items[id].on){W.cage.remove(W.items[id]);delete W.items[id]}
 for(const id in items){const it=items[id];if(!it.on||!BUILD[id])continue;
  let g=W.items[id];if(!g){g=W.items[id]=tag(shade(BUILD[id]()),'item',id);fxItem(g);if(g.userData.flat)g.traverse(m=>m.castShadow=false);W.cage.add(g)}
  if(!g.userData.world&&id!=='ball'){const v=itemWorld(it);g.position.set(v.x,FY,v.z);g.rotation.y=it.r||0}
 }
}
/* ---------- hamster ---------- */
/* ---------- quality ---------- */
function isPhone(){return Math.min(innerWidth,innerHeight)<700&&matchMedia('(pointer:coarse)').matches||Math.min(screen.width,screen.height)<560}
function quality(){const q=S&&S.quality;if(q==='high'||q==='normal'||q==='low')return q;return isPhone()?'low':(innerWidth<700||(navigator.hardwareConcurrency||4)<=4)?'normal':'high'}
const PR_CAP={high:2,normal:1.5,low:1.25};
function prCap(){return Math.min(devicePixelRatio||1,PR_CAP[quality()])}
/* ---------- hamster: round toy-style mochi ---------- */
const HB={rx:.44,ry:.44,rz:.41,cy:.29};
/* squishy mochi shape: wide soft bottom, flat base, plump cheeks */
let HGEO=null,HPROBE=null;
function hamGeo(){if(HGEO)return HGEO;const g=new T.SphereGeometry(1,56,36),p=g.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const wid=(1+.13*Math.exp(-(((y+.3)/.55)**2)))*(y>0?1-.07*y:1);
  const ch=.07*Math.exp(-(((Math.abs(x)-.55)/.26)**2+((y+.12)/.26)**2))*Math.max(0,z);
  x*=wid*(1+ch);z*=wid*(1+ch*.6);
  if(y<-.6)y=-.6+(y+.6)*.38;if(y>.72)y=.72+(y-.72)*.72;
  p.setXYZ(i,x,y,z)}
 g.computeVertexNormals();HGEO=g;
 HPROBE=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));HPROBE.scale.set(HB.rx,HB.ry,HB.rz);HPROBE.updateMatrixWorld(true);return g}
const hRay=T?new T.Raycaster():null;
function hHit(orig,dir){hamGeo();hRay.set(orig,dir);const h=hRay.intersectObject(HPROBE)[0];if(!h)return null;
 const n=h.face.normal.clone();n.set(n.x/HB.rx,n.y/HB.ry,n.z/HB.rz).normalize();return{p:h.point,n}}
function orient(o,n){o.rotation.order='YXZ';o.rotation.y=Math.atan2(n.x,n.z);o.rotation.x=-Math.atan2(n.y,Math.hypot(n.x,n.z));return o}
// point on the body front (relative to its centre) + rotation facing outward
function onBody(o,x,y,out){const h=hHit(new T.Vector3(x,y,2),new T.Vector3(0,0,-1));if(!h)return o;o.position.copy(h.p).addScaledVector(h.n,out||0);return orient(o,h.n)}
function onBodyDir(o,d,out){d=d.clone().normalize();const h=hHit(d.clone().multiplyScalar(2),d.clone().negate());if(!h)return o;o.position.copy(h.p).addScaledVector(h.n,out||0);return orient(o,h.n)}
function hamTex(pal){return ctex(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,pal.top);g.addColorStop(.3,pal.mid);g.addColorStop(.55,pal.mid);g.addColorStop(.78,pal.belly);g.addColorStop(1,pal.belly);c.fillStyle=g;c.fillRect(0,0,w,h);
 // light blaze between the eyes running up the forehead
 c.filter='blur(5px)';c.fillStyle=pal.belly;c.globalAlpha=.32;c.beginPath();c.ellipse(w*.25,h*.45,w*.012,h*.09,0,0,7);c.fill();c.globalAlpha=1;c.filter='none';
 // three thin stripes on top of the head
 c.strokeStyle=pal.stripe||new T.Color(pal.top).multiplyScalar(.8).getStyle();c.lineCap='round';c.globalAlpha=pal.stripe?.9:.75;[-1,0,1].forEach(k=>{c.lineWidth=k?5:7;c.beginPath();c.moveTo(w*(.25+k*.03),h*.02);c.quadraticCurveTo(w*(.25+k*.026),h*.12,w*(.25+k*.018),h*(k?.2:.24));c.stroke()});c.globalAlpha=1;
 c.globalAlpha=1;c.filter='blur(4px)';c.fillStyle=pal.belly;c.beginPath();c.ellipse(w*.25,h*.92,w*.19,h*.44,0,0,7);c.fill();c.filter='none';
 if(pal.patch){c.fillStyle=pal.top;c.beginPath();c.ellipse(w*.75,h*.32,w*.12,h*.2,0,0,7);c.fill();c.beginPath();c.ellipse(w*.02,h*.3,w*.06,h*.16,0,0,7);c.fill();c.beginPath();c.ellipse(w*1.02,h*.3,w*.06,h*.16,0,0,7);c.fill()}
 // soft speckle so it reads as velvet, not plastic
 for(let i=0;i<9000;i++){const x=Math.random()*w,y=Math.random()*h;c.strokeStyle=Math.random()<.5?'rgba(255,255,255,.06)':'rgba(90,45,15,.05)';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd(-1,1),y+rnd(3,6));c.stroke()}})}
function makeHam(sp,col){
 const S0=SPECIES[sp]||SPECIES.euro,pal=S0.cols[col]||Object.values(S0.cols)[0],{cy}=HB;
 const soft=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.58,emissive:c,emissiveIntensity:.07},o||{}));
 const g=new T.Group(),up=put(g,new T.Group(),0,cy,0),bd=put(up,new T.Group(),0,-cy,0),fc=put(bd,new T.Group(),0,cy,0);
 const lowQ=quality()==='low',bodyM=lowQ?new T.MeshStandardMaterial({color:'#fff',map:hamTex(pal),roughness:.72}):new T.MeshPhysicalMaterial({color:'#fff',map:hamTex(pal),roughness:.66,sheen:new T.Color('#ffe2cc')}),creamM=soft(pal.belly),faceM=soft(pal.face||pal.belly),pinkM=soft('#f6aaa2',{roughness:.45});
 const body=put(bd,new T.Mesh(hamGeo(),bodyM),0,cy,0);body.scale.set(HB.rx,HB.ry,HB.rz);
 const muz=onBody(put(fc,sph(faceM,.12,.085,.06)),0,-.055,-.025);           // little snout
 // big glossy eyes
 const eyeM=lowQ?new T.MeshStandardMaterial({color:'#1b120d',roughness:.12}):new T.MeshPhysicalMaterial({color:'#1b120d',roughness:.15,clearcoat:1,clearcoatRoughness:.05}),irisM=new T.MeshBasicMaterial({color:'#4a2c1a'}),wh=new T.MeshBasicMaterial({color:'#fff'});
 const eyeAt=s=>onBody(put(fc,new T.Group()),s*.155,.045,.0);
 const eyes=[-1,1].map(s=>{const e=eyeAt(s);put(e,sph(eyeM,.068,.078,.03));put(e,sph(irisM,.04,.03,.01),0,-.032,.018).visible=true;put(e,sph(wh,.026,.028,.01),s*.012+.016,.026,.027);put(e,sph(wh,.011),-s*.01-.018,-.024,.028);return e});
 const lineM=new T.MeshBasicMaterial({color:'#2a1a12'}),arcG=new T.TorusGeometry(.05,.011,6,18,Math.PI);
 const happy=[-1,1].map(s=>{const e=eyeAt(s);put(e,new T.Mesh(arcG,lineM),0,-.02,.012);return e});
 const sleepy=[-1,1].map(s=>{const e=eyeAt(s);put(e,new T.Mesh(arcG,lineM),0,.005,.012).rotation.z=Math.PI;return e});
 if(pal.brow)[-1,1].forEach(s=>{const b=onBody(put(fc,sph(wh,.045,.02,.01)),s*.15,.15,.004);b.rotation.z=-s*.15});
 // nose & mouths
 onBody(put(fc,sph(pinkM,.024,.017,.016)),0,-.03,.04);
 const mouthW=onBody(put(fc,new T.Group()),0,-.075,.03),mG=new T.TorusGeometry(.017,.0045,6,14,Math.PI);
 [-1,1].forEach(s=>{const m=put(mouthW,new T.Mesh(mG,lineM),s*.017,0,0);m.rotation.z=Math.PI});
 const mouthO=onBody(put(fc,new T.Group()),0,-.088,.026);put(mouthO,sph(soft('#8a2a28',{emissive:'#000'}),.032,.03,.012));put(mouthO,sph(soft('#f28a8a'),.022,.014,.012),0,-.012,.006);
 // blush & cheek pouches
 const blushM=new T.MeshBasicMaterial({color:'#ff8f8a',transparent:true,opacity:.5,depthWrite:false});
 [-1,1].forEach(s=>onBody(put(fc,sph(blushM,.055,.032,.01)),s*.245,-.035,.004));
 const chL=onBody(put(fc,sph(creamM,.09,.08,.08)),-.25,-.09,-.06),chR=onBody(put(fc,sph(creamM,.09,.08,.08)),.25,-.09,-.06);
 // ears
 const earM=soft(new T.Color(pal.ear).lerp(new T.Color('#f4b2a6'),.25).getStyle()),inM=soft('#f6a9a2',{roughness:.5});
 const ears=[-1,1].map(s=>{const e=put(fc,new T.Group());onBodyDir(e,new T.Vector3(s*.6,.8,-.05),-.03);e.rotation.set(0,0,-s*.42);put(e,sph(earM,.095,.1,.05));put(e,sph(inM,.06,.066,.022),0,-.006,.034);return e});
 // paws, feet, tail
 const pawM=soft('#f9c8bf',{roughness:.5});
 const paws=[-1,1].map(s=>put(bd,sph(pawM,.055,.045,.05),s*.12,.2,.34));
 const zt=[];for(let y=0;y<=.8;y+=.05){const r=hHit(new T.Vector3(.1,y-cy,2),new T.Vector3(0,0,-1));zt.push(r?r.p.z:.3)}
 const feet=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([sx,sz])=>{const f=put(g,new T.Group(),sx*.17,.03,sz*.28);put(f,sph(pinkM,.075,.038,.085));if(sz>0)[-.03,0,.03].forEach(x=>put(f,sph(pinkM,.018,.016,.02),x,.006,.08));return f});
 const tail=put(bd,sph(soft(pal.mid),.045),0,.12,-.44);
 const hd=put(fc,new T.Group(),0,.42,.05);   // speech-bubble anchor
 shade(g);[...happy,...sleepy,...eyes].forEach(e=>e.traverse(m=>m.castShadow=false));fc.traverse(m=>{if(m.material===blushM)m.castShadow=false});tag(g,'ham');
 return{g,up,bd,fc,hd,body,chL,chR,eyes,happy,sleepy,mouthW,mouthO,ears,paws,feet,tail,zt,size:S0.size,nb:null,ne:null,ei:0};
}
const PAW0=[[-.12,.2,.34],[.12,.2,.34]];
function pose(h,st,o){
 const t=o.t||0,gs=(o.scale||1)*h.size;h.g.scale.setScalar(gs);
 const walk=st==='walk'||st==='run',sp=st==='run'?22:12,stand=o.stand>0;
 let sx=1,sy=1,upY=0,tx=0,ty=0,tz=0,eyes='open',mouth='w',eyeY=1,earBack=0,mouthS=1,paw=PAW0.map(p=>p.slice()),br=Math.sin(t*2.6)*.018;
 const P=(i,x,y,z)=>{paw[i]=[x,y,z]};
 if(walk){const ph=Math.abs(Math.sin(t*sp/2));upY=ph*.07;sy=1-.07*(1-ph);sx=1+.04*(1-ph);tz=Math.sin(t*sp/2)*.07;tx=.08}
 else if(st==='sleep'){sy=.84;sx=1.07;eyes='sleep';br=Math.sin(t*1.4)*.035;tz=.08;earBack=.5;mouthS=.8}
 else if(st==='happy'){const ph=Math.abs(Math.sin(t*8));upY=ph*.14;sy=1+(ph-.5)*.12;sx=1-(ph-.5)*.06;eyes='happy';mouth='o';mouthS=1.35;P(0,-.12,.36,.34);P(1,.12,.36,.34)}
 else if(st==='wave'){sy=1.08;sx=.96;tx=-.08;mouth='o';P(0,-.11,.28,.35);P(1,.27,.5+Math.sin(t*12)*.06,.36);tz=-.05+Math.sin(t*12)*.03}
 else if(st==='beg'||stand){sy=1.1;sx=.95;tx=-.12;eyes=stand?'happy':'open';mouth='o';P(0,-.06,.38,.36);P(1,.06,.38,.36);upY=Math.abs(Math.sin(t*5))*.015}
 else if(st==='yawn'){const k=Math.min(1,Math.sin(Math.min(Math.PI,(t%3)/1.6*Math.PI)));sy=1+k*.12;sx=1-k*.05;tx=-.15*k;eyes=k>.3?'happy':'open';mouth=k>.2?'o':'w';mouthS=1+k*.9;P(0,-.2,.3+k*.25,.36);P(1,.2,.3+k*.25,.36)}
 else if(st==='roll'||st==='bathe'){const k=Math.sin(t*3);tz=.75*Math.sign(k)*Math.min(1,Math.abs(k)*1.6);eyes='happy';mouth='o';P(0,-.13,.32,.3);P(1,.13,.32,.3);upY=.02}
 else if(st==='eat'||st==='nibble'){const c=Math.sin(t*14);P(0,-.055,.3+c*.02,.37);P(1,.055,.3-c*.02,.37);mouth=c>0?'o':'w';mouthS=.7;eyes=st==='nibble'?'happy':'open';tx=.05}
 else if(st==='drink'){sy=1.08;tx=-.25;eyes='happy';P(0,-.08,.36,.33);P(1,.08,.36,.33)}
 else if(st==='groom'){const a=t*10;P(0,-.08+Math.cos(a)*.04,.34+Math.sin(a)*.04,.36);P(1,.08-Math.cos(a)*.04,.34+Math.sin(a)*.04,.36);eyes='happy';tx=.04}
 else if(st==='dig'){tx=.35;upY=-.02;const c=Math.sin(t*18);P(0,-.1,.08+c*.03,.36);P(1,.1,.08-c*.03,.36)}
 else if(st==='stretch'){sy=1.22;sx=.9;tx=-.18;eyes='happy';mouth='o';mouthS=1.6;P(0,-.2,.62,.36);P(1,.2,.62,.36)}
 else if(st==='look'){ty=Math.sin(t*1.5)*.4;tz=Math.sin(t*1.5)*.06;earBack=-.15}
 else if(st==='sulk'){eyeY=.5;mouth='frown';tz=.12;sx=1.05;earBack=.3}
 else if(st==='sick'){eyeY=.45;sy=.9;sx=1.05;tz=.15;earBack=.6;mouthS=.8}
 else{tz=Math.sin(t*1.1)*.03;upY=Math.max(0,Math.sin(t*.9))*0}
 h.up.position.y=HB.cy+upY;h.up.rotation.set(tx,ty,tz);h.bd.scale.set(sx*(1-br*.5),sy*(1+br),sx*(1-br*.5));
 // blinking
 if(h.nb==null||h.nb-t>10)h.nb=t+rnd(1,4);const blink=eyes==='open'&&t>h.nb&&t<h.nb+.13;if(t>h.nb+.13)h.nb=t+rnd(2,5.5)*(Math.random()<.2?.25:1);
 h.eyes.forEach(e=>{e.visible=eyes==='open'&&!blink;e.scale.y=eyeY});h.happy.forEach(e=>e.visible=eyes==='happy'||blink);h.sleepy.forEach(e=>e.visible=eyes==='sleep');
 h.mouthW.visible=mouth==='w'||mouth==='frown';h.mouthW.rotation.z=mouth==='frown'?Math.PI:0;h.mouthW.scale.setScalar(mouthS);h.mouthO.visible=mouth==='o';h.mouthO.scale.set(mouthS,mouthS*(mouthS>1.2?1.3:1),1);
 const pf=o.puff||0;[h.chL,h.chR].forEach(c=>{c.visible=pf>.05;c.scale.set(.05+pf*.05,.045+pf*.045,.045+pf*.045)});
 // ears twitch
 if(h.ne==null||h.ne-t>12){h.ne=t+rnd(2,6);h.ei=Math.random()<.5?0:1}const tw=t>h.ne&&t<h.ne+.25?Math.sin((t-h.ne)/.25*Math.PI):0;if(t>h.ne+.25)h.ne=t+rnd(3,8);
 h.ears.forEach((e,i)=>{const s=i?1:-1;e.rotation.x=-earBack;e.rotation.z=-s*.35+(i===h.ei?-s*tw*.35:0)});
 h.paws.forEach((p,i)=>{const q=paw[i];if(q[1]>.2)q[1]=.2+(q[1]-.2)*.28;const k=clamp(Math.round(q[1]/.05),0,h.zt.length-1),sz=h.zt[k]-Math.max(0,Math.abs(q[0])-.1)*.4;p.position.set(q[0],q[1],q[2]<.3?q[2]+(sz-.37):Math.max(q[2],sz+.015))});
 h.tail.rotation.y=walk?Math.sin(t*sp*.5)*.4:0;
 h.feet.forEach((f,i)=>{f.position.z=(i<2?.28:-.24)+(walk?Math.sin(t*sp+(i%2)*Math.PI+(i<2?0:Math.PI))*.05:0)});
}
let hamKey='';
function setHam(p){const k=p.id+p.sp+p.col+'|'+(typeof wearKey==='function'?wearKey(p):'');if(k===hamKey)return;hamKey=k;if(W.ham)W.ham.g.parent&&W.ham.g.parent.remove(W.ham.g);W.ham=makeHam(p.sp,p.col);if(typeof dress==='function')dress(W.ham,p);W.cage&&W.cage.add(W.ham.g)}
const portraitCache={};
function portraitURL(p,sleep){
 if(!PR)return'';const k=p.id+p.sp+p.col+(sleep?'z':'')+'|'+(typeof wearKey==='function'?wearKey(p):'');if(portraitCache[k])return portraitCache[k];
 const h=makeHam(p.sp,p.col);if(typeof dress==='function')dress(h,p);h.g.rotation.y=-.4;PS.add(h.g);pose(h,sleep?'sleep':'idle',{t:1,scale:1/h.size});PR.render(PS,PC);PS.remove(h.g);
 return portraitCache[k]=PR.domElement.toDataURL();
}
/* ---------- camera ---------- */
let lw=0,lh=0,needFit=true;
function fitCam(force){
 const w=innerWidth,h=innerHeight;if(!force&&w===lw&&h===lh&&!needFit)return;lw=w;lh=h;needFit=false;
 R.setSize(w,h,false);cam.aspect=w/h;
 const tn=Math.tan(cam.fov*Math.PI/360),mob=w<640,tall=cam.aspect<.8,halfW=tall?(dims.w+.55)/2:(dims.w+1.1)/2+(mob?.15:1.4),d=Math.max(tall?0:2.9/tn,halfW/(tn*cam.aspect))*CAM.zoom;
 const tg=new T.Vector3(0,CAM.ty,tall?-.45:mob?.55:.3),pt=Math.min(1.3,CAM.pitch+(tall?.32:0));
 cam.position.set(tg.x+Math.sin(CAM.yaw)*Math.cos(pt)*d,tg.y+Math.sin(pt)*d,tg.z+Math.cos(CAM.yaw)*Math.cos(pt)*d);
 cam.lookAt(tg);cam.updateProjectionMatrix();
}
function orbit(dx,dy){CAM.yaw=clamp(CAM.yaw-dx*.005,-1,1);CAM.pitch=clamp(CAM.pitch+dy*.004,.32,1.15);needFit=true}
function zoomBy(f){CAM.zoom=clamp(CAM.zoom*f,.55,1.35);needFit=true}
/* ---------- projection & picking ---------- */
const v3=T?new T.Vector3():null;
function proj(x,y,z){v3.set(x,y,z).project(cam);return{x:(v3.x+1)/2*innerWidth,y:(1-v3.y)/2*innerHeight,vis:v3.z<1}}
const ray=T?new T.Raycaster():null,m2=T?new T.Vector2():null,floorPl=T?new T.Plane(new T.Vector3(0,1,0),-FY):null;
function pickAt(cx,cy){
 m2.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(m2,cam);
 const hits=ray.intersectObjects(sc.children,true).filter(h=>h.object.visible&&isVisible(h.object));
 const top=hits.find(h=>h.object.userData.tap);
 const pt=new T.Vector3();ray.ray.intersectPlane(floorPl,pt);
 return{tap:top?top.object.userData.tap:null,id:top?top.object.userData.id:null,pt};
}
function isVisible(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function floorUV(pt){return{u:clamp(pt.x/(dims.w/2-.25),-1,1),v:clamp(pt.z/(dims.d/2-.2),-1,1)}}

/* ---------- new decor (designed for this game) ---------- */
Object.assign(BUILD,{
 fence(){const g=new T.Group(),w=mat('#eec993',{roughness:.6}),tip=new T.ConeGeometry(.045,.07,4);
  for(let i=0;i<6;i++){const x=-.45+i*.18;put(g,box(.08,.3,.03,w),x,.15,0);const c=put(g,new T.Mesh(tip,w),x,.335,0);c.rotation.y=Math.PI/4}
  for(const y of[.09,.22])put(g,box(1,.04,.025,w),0,y,-.025);put(g,sph(mat('#f6a7c0'),.035),-.27,.2,.02);put(g,sph(M.yellow,.03),.27,.12,.02);return g},
 bunny(){const g=new T.Group(),f=mat('#fbeff0',{roughness:.95}),pk=mat('#f6b7cf',{roughness:.9}),bk=mat('#2a1a12',{roughness:.15});
  put(g,sph(f,.17,.15,.16),0,.15,0);put(g,sph(f,.14,.13,.13),0,.36,.04);
  for(const s of[-1,1]){const e=put(g,sph(f,.045,.15,.03),s*.06,.55,.0);e.rotation.z=-s*.22;const n=put(g,sph(pk,.025,.11,.01),s*.062,.55,.025);n.rotation.z=-s*.22;
   put(g,sph(bk,.022),s*.055,.38,.155);put(g,sph(pk,.03,.018,.01),s*.085,.33,.15);put(g,sph(f,.06,.05,.07),s*.09,.04,.12);put(g,sph(f,.04),s*.15,.2,.08)}
  put(g,sph(pk,.02,.015,.015),0,.345,.17);put(g,sph(f,.05),0,.12,-.16);const b=put(g,new T.Mesh(new T.TorusGeometry(.04,.015,8,16),M.red),0,.25,.12);b.scale.set(1.4,1,1);return g},
 cake(){const g=new T.Group(),cr=mat('#fff3e2',{roughness:.6}),pk=mat('#f6b7cf',{roughness:.6}),st=mat('#e0384a',{roughness:.4});
  put(g,cyl(.26,.26,.02,M.white),0,.01,0);put(g,cyl(.2,.2,.14,cr),0,.09,0);put(g,cyl(.205,.205,.03,pk),0,.15,0);put(g,cyl(.13,.13,.1,pk),0,.21,0);put(g,cyl(.135,.135,.02,cr),0,.26,0);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;put(g,sph(cr,.03),Math.cos(a)*.17,.17,Math.sin(a)*.17)}
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;put(g,sph(st,.035,.04,.035),Math.cos(a)*.08,.3,Math.sin(a)*.08)}
  put(g,cyl(.012,.012,.1,mat('#7ab8e8')),0,.33,0);put(g,sph(mat('#ffd24a',{emissive:'#ffb020',emissiveIntensity:.8}),.018,.03,.018),0,.4,0);return g},
 sign(){const g=new T.Group(),nm=(typeof viewPet==='function'&&viewPet()&&viewPet().name)||'ลักกี้';
  const t=ctex(256,128,(c,w,h)=>{c.fillStyle='#d9a86a';c.fillRect(0,0,w,h);c.fillStyle='rgba(120,70,30,.25)';for(let y=10;y<h;y+=22)c.fillRect(0,y,w,3);
   c.fillStyle='#5a3418';c.textAlign='center';c.textBaseline='middle';let fs=64;c.font=`700 ${fs}px Mali, sans-serif`;while(c.measureText(nm).width>w-30&&fs>20){fs-=4;c.font=`700 ${fs}px Mali, sans-serif`}c.fillText(nm,w/2,h/2+4);
   c.fillStyle='#e8574a';c.beginPath();c.arc(22,22,8,0,7);c.arc(w-22,22,8,0,7);c.fill()});
  const wd=mat('#c9935a',{roughness:.7}),face=mat('#fff',{map:t,roughness:.7});
  put(g,box(.05,.45,.05,wd),0,.22,-.02);put(g,new T.Mesh(new T.BoxGeometry(.5,.25,.04),[wd,wd,wd,wd,face,wd]),0,.42,.01);
  put(g,sph(M.leaf,.09,.06,.08),-.06,.03,.04);put(g,sph(mat('#f6a7c0'),.035),.05,.07,.06);return g},
 bridge(){const g=new T.Group(),wd=mat('#c98a4b',{roughness:.7}),dk=mat('#8a5a2e');const pts=[];
  for(let i=0;i<11;i++){const t=i/10,x=-.6+1.2*t,y=.05+.22*Math.sin(t*Math.PI),sl=Math.cos(t*Math.PI)*.22*Math.PI/1.2;const p=put(g,box(.1,.03,.42,i%2?wd:mat('#d39a5a',{roughness:.7})),x,y,0);p.rotation.z=Math.atan(sl);pts.push([x,y])}
  for(const z of[-.21,.21]){g.add(tube(pts.map(([x,y])=>new T.Vector3(x,y+.17,z)),.015,dk,false));for(const i of[0,3,5,7,10]){const[x,y]=pts[i];put(g,cyl(.016,.016,.17,dk),x,y+.085,z)}}
  for(const s of[-1,1])put(g,box(.12,.06,.44,dk),s*.62,.03,0);g.scale.setScalar(1.45);return g},
 swing(){const g=new T.Group(),wd=mat('#b07a45',{roughness:.6}),rope=mat('#efe0c0',{roughness:1});
  for(const s of[-1,1])for(const z of[-1,1]){const l=put(g,box(.05,1.02,.05,wd),s*.42,.48,z*.13);l.rotation.x=z*.28}
  const bar=put(g,cyl(.03,.03,.95,wd),0,.97,0);bar.rotation.z=Math.PI/2;
  const sw=W.swing=put(g,new T.Group(),0,.95,0);for(const x of[-.18,.18])put(sw,cyl(.008,.008,.62,rope),x,-.31,0);
  W.swingSeat=put(sw,new T.Group(),0,-.62,0);put(W.swingSeat,box(.46,.04,.24,M.red),0,0,0);put(W.swingSeat,box(.48,.012,.26,mat('#ffd9cf')),0,.026,0);
  put(g,sph(M.leaf,.07,.05,.06),-.42,.03,.2);put(g,sph(mat('#f6a7c0'),.03),-.38,.08,.24);g.scale.setScalar(1.55);return g},
 teepee(){const t=ctex(256,256,(c,w,h)=>{c.fillStyle='#fff4e0';c.fillRect(0,0,w,h);const band=(y,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=32)c.lineTo(x,y+((x/32)%2?-12:12));c.lineTo(w,y+18);for(let x=w;x>=0;x-=32)c.lineTo(x,y+18+((x/32)%2?-12:12));c.fill()};
   band(150,'#e8574a');band(196,'#5aa0e8');c.fillStyle='#f5c330';for(let x=16;x<w;x+=32){c.beginPath();c.arc(x,100,6,0,7);c.fill()}});
  const g=new T.Group(),cone=put(g,new T.Mesh(new T.ConeGeometry(.5,1,7,1,true),mat('#fff',{map:t,side:T.DoubleSide,roughness:.9})),0,.5,0);cone.rotation.y=Math.PI/7;
  const door=put(g,new T.Mesh(new T.CircleGeometry(.2,3),mat('#4a2f1d',{roughness:1})),0,.18,.43);door.rotation.x=-.45;door.rotation.z=Math.PI/2;door.scale.set(1.1,1,1);
  for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4,s=put(g,cyl(.015,.015,.38,M.wood),Math.cos(a)*.06,1.08,Math.sin(a)*.06);s.rotation.set(Math.sin(a)*.35,0,-Math.cos(a)*.35)}
  const f=put(g,new T.Mesh(new T.CircleGeometry(.08,3),mat('#f5c330',{side:T.DoubleSide})),.06,1.22,0);g.scale.setScalar(1.3);return g},
 moonlamp(){const g=new T.Group(),dk=mat('#f1e6d6',{roughness:.4});put(g,cyl(.13,.16,.06,dk),0,.03,0);put(g,cyl(.012,.012,.42,mat('#c9a06a',{metalness:.4,roughness:.3})),0,.27,0);
  W.moonM=mat('#fff2a8',{emissive:'#ffd84a',emissiveIntensity:.25,roughness:.4});const m=put(g,new T.Mesh(new T.TorusGeometry(.17,.065,14,40,Math.PI*1.15),W.moonM),0,.66,0);m.rotation.z=Math.PI*.95;
  put(g,sph(mat('#3a2a20',{roughness:.2}),.015),-.13,.72,.06);const st=put(g,new T.Mesh(new T.OctahedronGeometry(.04),W.moonM),.05,.55,0);st.rotation.z=.4;put(g,cyl(.003,.003,.1,dk),.05,.62,0);
  W.moonL=new T.PointLight('#ffd98a',0,3.2,2);put(g,W.moonL,0,.66,.15);return g},
 mushHouse(){const g=new T.Group(),stem=mat('#fbecd0',{roughness:.7}),cap=mat('#e04a3c',{roughness:.45});
  put(g,cyl(.36,.42,.62,stem),0,.31,0);const c=put(g,new T.Mesh(new T.SphereGeometry(.62,36,18,0,Math.PI*2,0,Math.PI/2),cap),0,.58,0);c.scale.y=.72;
  put(g,cyl(.6,.62,.04,stem),0,.59,0);[[.0,.95,.2,.09],[.32,.8,.32,.08],[-.35,.78,.28,.07],[.15,.72,-.5,.08],[-.25,.85,-.3,.07],[.45,.7,-.15,.06],[-.48,.66,.1,.06]].forEach(([x,y,z,r])=>put(g,sph(M.white,r,r*.6,r),x,y,z));
  const dr=put(g,box(.22,.28,.02,mat('#7a4a22')),0,.14,.41);const dt=put(g,cyl(.11,.11,.02,mat('#7a4a22')),0,.28,.41);dt.rotation.x=Math.PI/2;put(g,sph(M.yellow,.018),.07,.16,.43);
  W.mhM=mat('#ffe7a0',{emissive:'#ffc85a',emissiveIntensity:.15});const wn=put(g,cyl(.08,.08,.02,W.mhM),.22,.4,.34);wn.rotation.x=Math.PI/2;wn.rotation.z=.5;wn.lookAt(.5,.4,1);
  const ch=put(g,cyl(.05,.05,.22,mat('#a86c4a')),-.22,.98,-.1);put(g,sph(M.leaf,.09,.05,.08),.25,.03,.45);put(g,sph(mat('#f6a7c0'),.035),.3,.07,.48);put(g,sph(M.leaf,.08,.05,.07),-.27,.03,.43);return g}
});
const ICON_KEYS=['ballMesh','spin','flies','flyM','pin','lanM','lanL','starM','moonM','moonL','mhM','swing','swingSeat'];
const iconCache={};let IC=null;
function snackObj(id){const g=new T.Group();
 if(id==='seed'){const t=ctex(64,128,(c,w,h)=>{c.fillStyle='#3b2a20';c.fillRect(0,0,w,h);c.fillStyle='#e9e1cf';for(const x of[12,32,52])c.fillRect(x-3,0,6,h)});const m=mat('#fff',{map:t,roughness:.6});[[-.12,0,.3],[.1,.05,-.4],[0,-.1,1.2]].forEach(([x,z,r])=>{const s=put(g,sph(m,.07,.04,.15),x,.04,z);s.rotation.y=r})}
 else if(id==='apple'){put(g,sph(mat('#e0384a',{roughness:.35}),.17,.15,.17),0,.15,0);put(g,cyl(.012,.015,.08,mat('#6a3d1d')),0,.32,0);const l=put(g,sph(M.leaf,.06,.015,.03),.05,.33,0);l.rotation.z=.4;put(g,sph(M.white,.03,.03,.01),-.07,.2,.15)}
 else if(id==='broc'){const gr=mat('#4f9a3a',{roughness:.8});put(g,cyl(.05,.07,.18,mat('#8cc06a')),0,.09,0);[[0,.24,0,.1],[.08,.2,.04,.08],[-.08,.2,.03,.08],[0,.2,-.08,.08],[.04,.28,.05,.07]].forEach(([x,y,z,r])=>put(g,sph(gr,r),x,y,z))}
 else{const m=mat('#e6a45a',{roughness:.8}),ch=mat('#5a3418');put(g,cyl(.18,.18,.05,m),0,.03,0);[[.05,.06],[-.08,.02],[.02,-.09],[.1,-.05],[-.04,.11]].forEach(([x,z])=>put(g,sph(ch,.025,.015,.025),x,.06,z))}
 return g}
function iconObj(id){
 if(typeof WEAR_BY!=='undefined'&&WEAR_BY[id])return wearObj(id);
 if(snackObj&&['seed','apple','broc','cookie'].includes(id))return snackObj(id);
 if(id==='sun'||id==='lamp'){const o=(id==='sun'?W.sun3:W.lamp3).clone();o.visible=true;o.position.set(0,0,0);return o}
 if(id==='bedPeach'||id==='bedMint'){const g=new T.Group(),m=bedMat(id);put(g,cyl(.5,.5,.05,mat(BED_COL[id][1])),0,.025,0);[[0,0,.28],[.2,.12,.18],[-.22,.08,.2],[.05,-.2,.18]].forEach(([x,z,r])=>put(g,sph(m,r,r*.45,r),x,.05,z));return g}
 if(id==='expand'){const g=new T.Group();put(g,slab(1.3,.75,.2,.12,M.coral,.03),0,0,0);put(g,slab(1.2,.65,.17,.03,bedMat('def'),.01),0,.14,0);
  g.add(tube(ring(1.24,.69,.18,.55,48),.018,M.fence));ring(1.24,.69,.18,0,16).forEach(p=>put(g,cyl(.012,.012,.45,M.fence),p.x,.36,p.z));return g}
 if(id==='flags'||id==='stars'){const d0=dims;dims={w:1.5,d:-.75};const o=BUILD[id]();dims=d0;o.position.y=-FY;return o}
 return BUILD[id]?BUILD[id]():null}
function iconURL(id){
 if(!PR)return'';if(iconCache[id])return iconCache[id];
 const snap={};ICON_KEYS.forEach(k=>snap[k]=W[k]);W.flies=[];let o=null;try{o=iconObj(id)}catch(e){console.warn('icon',id,e)}Object.assign(W,snap);if(!o)return'';
 const flat=o.userData&&o.userData.flat;if(!flat)o.rotation.y=-.45;PS.add(o);o.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(o),c=b.getCenter(new T.Vector3()),r=b.getSize(new T.Vector3()).length()/2;
 IC=IC||new T.PerspectiveCamera(28,1,.02,60);const dir=flat?new T.Vector3(0,1,.35).normalize():new T.Vector3(0,.5,1).normalize();
 IC.position.copy(c).addScaledVector(dir,r/Math.sin(14*Math.PI/180)*.92);IC.lookAt(c);PR.render(PS,IC);PS.remove(o);
 return iconCache[id]=PR.domElement.toDataURL()}
