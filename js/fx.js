/* ---------- visual polish: env reflections, materials, bedding, contact shadows, post-processing ---------- */
const FX={on:false,q:'',env:null,blob:null,focus:.45};
const noRay=o=>{o.raycast=()=>{};return o};

function fxInit(){
 // wood grain on every wooden part
 M.wood.map=ctex(256,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);
  for(let i=0;i<60;i++){const y=Math.random()*h;c.strokeStyle=`rgba(95,55,22,${rnd(.06,.2)})`;c.lineWidth=rnd(.6,2.2);c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=12)c.lineTo(x,y+Math.sin(x*.025+i)*3);c.stroke()}
  for(let k=0;k<3;k++){const x=rnd(30,w-30),y=rnd(30,h-30);c.strokeStyle='rgba(95,55,22,.22)';for(let r=3;r<16;r+=3){c.beginPath();c.ellipse(x,y,r*1.8,r*.7,0,0,7);c.stroke()}}},[1,1]);
 M.wood.needsUpdate=true;
 // soft reflections for glossy things (ceramic, glass, coins)
 try{const eq=ctex(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff8ea');g.addColorStop(.5,'#f3dfb8');g.addColorStop(.55,'#b98a5a');g.addColorStop(1,'#7a5434');c.fillStyle=g;c.fillRect(0,0,w,h);
   c.fillStyle='#ffffff';c.fillRect(w*.42,h*.18,w*.16,h*.22);c.fillStyle='rgba(255,240,210,.8)';c.fillRect(w*.9,h*.12,w*.07,h*.18);c.fillRect(w*.02,h*.15,w*.05,h*.2)});
  eq.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(R);FX.env=pm.fromEquirectangular(eq).texture;pm.dispose()}catch(e){FX.env=null}
 M.gold.envMap=FX.env;M.gold.metalness=.65;M.gold.roughness=.22;M.gold.needsUpdate=true;
 // back light from the window: a warm rim that makes fur edges glow
 W.rim=new T.DirectionalLight('#ffe6c0',.3);W.rim.position.set(-1,4,-7);sc.add(W.rim);
 // radial blob for contact shadows
 FX.blob=ctex(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(70,40,18,.55)');g.addColorStop(.5,'rgba(70,40,18,.28)');g.addColorStop(1,'rgba(70,40,18,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
 FX.blobM=new T.MeshBasicMaterial({map:FX.blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 FX.blobG=new T.PlaneGeometry(1,1);FX.blobG.rotateX(-Math.PI/2);
}
function glossy(col,o){return new T.MeshPhysicalMaterial(Object.assign({color:col,roughness:.2,clearcoat:1,clearcoatRoughness:.08,envMap:FX.env,envMapIntensity:.9},o||{}))}
function glass(o){return new T.MeshPhysicalMaterial(Object.assign({color:'#f2f9ff',roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.28,envMap:FX.env,envMapIntensity:1.6,depthWrite:false},o||{}))}
function blob(parent,x,y,z,sx,sz,op){const m=noRay(new T.Mesh(FX.blobG,op==null?FX.blobM:FX.blobM.clone()));if(op!=null)m.material.opacity=op;m.scale.set(sx,1,sz);m.position.set(x,y,z);m.renderOrder=1;parent.add(m);return m}

/* wood shavings: thousands of tiny curls scattered over the floor */
function fxShavings(g,bed){
 const[a,b]=BED_COL[bed]||BED_COL.def,n={high:1600,normal:700,low:380}[quality()],{w,d}=dims;
 const geo=new T.CylinderGeometry(.024,.024,.06,6,1,true,0,2.7);
 const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:1,side:T.DoubleSide});
 const im=noRay(new T.InstancedMesh(geo,m,n)),o=new T.Object3D(),c=new T.Color(),ca=new T.Color(a),cb=new T.Color(b),cw=new T.Color('#fffaf0');
 const hw=w/2+.28,hd=d/2+.22;
 for(let i=0;i<n;i++){let x=rnd(-hw,hw),z=rnd(-hd,hd);
  // rounded corners of the floor
  const ex=Math.max(0,Math.abs(x)-(hw-.6)),ez=Math.max(0,Math.abs(z)-(hd-.6));if(ex*ex+ez*ez>.36){i--;continue}
  o.position.set(x,FY+.012,z);o.rotation.set(Math.PI/2+rnd(-.35,.35),rnd(0,6.3),rnd(-.4,.4));const s=rnd(.55,1.35);o.scale.set(s,s*rnd(.8,1.4),s*rnd(.5,1));o.updateMatrix();im.setMatrixAt(i,o.matrix);
  const r=Math.random();c.copy(r<.45?ca:r<.85?cb:cw).multiplyScalar(rnd(.9,1.06));im.setColorAt(i,c)}
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.receiveShadow=true;im.castShadow=false;g.add(im);return im;
}
function fxCage(g){
 if(!FX.blobM)return;
 fxShavings(g,dims.bed);
 blob(W.bowl,0,.006,0,1,1);
 W.hamBlob=blob(g,0,FY+.02,0,.9,.95,.75);
}
function fxItem(g){
 if(!FX.blobM||g.userData.flat||g.userData.world)return;
 g.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(g),sx=bx.max.x-bx.min.x,sz=bx.max.z-bx.min.z;
 if(!isFinite(sx)||sx<.05)return;blob(g,(bx.max.x+bx.min.x)/2,.01,(bx.max.z+bx.min.z)/2,sx*1.3,sz*1.3);
}
function fxTick(){
 if(!W.hamBlob||!W.ham)return;const p=W.ham.g.position,lift=Math.max(0,p.y-FY),s=W.ham.g.scale.x;
 W.hamBlob.visible=W.ham.g.visible&&isVisible(W.ham.g)&&lift<.6;W.hamBlob.position.set(p.x,FY+.02,p.z+.03);
 W.hamBlob.scale.set(.85*s*(1+lift),1,.95*s*(1+lift));W.hamBlob.material.opacity=.75*Math.max(0,1-lift*2);
}

/* ---------- post-processing: miniature tilt-shift, glow, gentle grade ---------- */
const FS_VERT='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const BLUR_FRAG='uniform sampler2D tex;uniform vec2 dir;varying vec2 vUv;void main(){vec4 c=texture2D(tex,vUv)*.227;c+=texture2D(tex,vUv+dir*1.385)*.316;c+=texture2D(tex,vUv-dir*1.385)*.316;c+=texture2D(tex,vUv+dir*3.231)*.07;c+=texture2D(tex,vUv-dir*3.231)*.07;gl_FragColor=c;}';
const FINAL_FRAG=`uniform sampler2D tSharp,tBlur,tGlow;uniform float focus,band,tilt,thresh,bloom,vig;varying vec2 vUv;
void main(){vec3 s=texture2D(tSharp,vUv).rgb,b=texture2D(tBlur,vUv).rgb,gl=texture2D(tGlow,vUv).rgb;
 float d=abs(vUv.y-focus);float t=smoothstep(band,band+.32,d)*tilt;vec3 c=mix(s,b,t);
 vec3 g=max(gl-thresh,0.)/(1.-thresh);c+=g*bloom;
 float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.07);c=(c-.5)*1.05+.5;c*=vec3(1.02,1.,.965);
 vec2 q=(vUv-.5)*vec2(1.,.9);c*=mix(1.,smoothstep(.85,.25,length(q)),vig);
 gl_FragColor=vec4(c,1.);}`;
function fxRT(w,h){return new T.WebGLRenderTarget(w,h,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false})}
function fxSetup(){
 FX.q=quality();FX.on=false;if(FX.q==='low'){if(FX.rt){[FX.rt,FX.a,FX.b,FX.c,FX.d].forEach(t=>t.dispose());FX.rt=null}return}
 if(FX.rt){[FX.rt,FX.a,FX.b,FX.c,FX.d].forEach(t=>t.dispose())}
 if(!R.capabilities.isWebGL2||!T.WebGLMultisampleRenderTarget)return;
 const v=R.getDrawingBufferSize(new T.Vector2());FX.w=v.x;FX.h=v.y;
 if(FX.q==='high'){FX.rt=new T.WebGLMultisampleRenderTarget(v.x,v.y,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});FX.rt.samples=4}
 else FX.rt=new T.WebGLRenderTarget(v.x,v.y,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const hw=Math.max(1,v.x>>1),hh=Math.max(1,v.y>>1);FX.a=fxRT(hw,hh);FX.b=fxRT(hw,hh);
 FX.c=fxRT(Math.max(1,v.x>>2),Math.max(1,v.y>>2));FX.d=fxRT(FX.c.width,FX.c.height);
 if(!FX.scene){FX.scene=new T.Scene();FX.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  FX.blurM=new T.ShaderMaterial({uniforms:{tex:{value:null},dir:{value:new T.Vector2()}},vertexShader:FS_VERT,fragmentShader:BLUR_FRAG,depthTest:false,depthWrite:false});
  FX.finM=new T.ShaderMaterial({uniforms:{tSharp:{value:null},tBlur:{value:null},tGlow:{value:null},focus:{value:.45},band:{value:.12},tilt:{value:1},thresh:{value:.9},bloom:{value:.3},vig:{value:.35}},vertexShader:FS_VERT,fragmentShader:FINAL_FRAG,depthTest:false,depthWrite:false});
  FX.quad=new T.Mesh(new T.PlaneGeometry(2,2),FX.blurM);FX.quad.frustumCulled=false;FX.scene.add(FX.quad)}
 FX.on=true;
}
function fxPass(m,target){FX.quad.material=m;R.setRenderTarget(target);R.render(FX.scene,FX.cam)}
function fxBlur(src,tmp,dst,w,h,step){const u=FX.blurM.uniforms;u.tex.value=src.texture||src;u.dir.value.set(step/w,0);fxPass(FX.blurM,tmp);u.tex.value=tmp.texture;u.dir.value.set(0,step/h);fxPass(FX.blurM,dst)}
const fxV=T?new T.Vector3():null,fxS=T?new T.Vector2():null;
function renderFrame(){
 fxTick();
 perfTick();
 if(!FX.blobM||S.fx===false||FX.q==='low'&&FX.q===quality()){R.render(sc,cam);return}
 if(FX.q!==quality()||(FX.on&&(R.getDrawingBufferSize(fxS),fxS.x!==FX.w||fxS.y!==FX.h)))fxSetup();
 if(!FX.on){R.render(sc,cam);return}
 R.setRenderTarget(FX.rt);R.render(sc,cam);
 const hw=FX.a.width,hh=FX.a.height;
 fxBlur(FX.rt,FX.a,FX.b,hw,hh,1.2);fxBlur(FX.b,FX.a,FX.b,hw,hh,2.4); // tilt-shift blur
 fxBlur(FX.b,FX.c,FX.d,FX.c.width,FX.c.height,1.6);                         // wide glow
 const tmp=FX.d;
 // keep the hamster in the sharp band
 let fy=.45;if(W.ham&&W.ham.g.visible){W.ham.g.getWorldPosition(fxV);fxV.y+=.3;fxV.project(cam);fy=clamp((fxV.y+1)/2,.15,.85)}
 FX.focus+=(fy-FX.focus)*.08;
 const night=phase==='night',dim=night||phase==='dusk',u=FX.finM.uniforms;
 u.tSharp.value=FX.rt.texture;u.tBlur.value=FX.b.texture;u.tGlow.value=tmp.texture;u.focus.value=FX.focus;
 u.band.value=.12+(1.35-CAM.zoom)*.1;u.tilt.value=quality()==='high'?1:.75;
 u.thresh.value=night?.7:dim?.84:.9;u.bloom.value=night?1:dim?.35:.28;u.vig.value=night?.45:.3;
 fxPass(FX.finM,null);
}

/* ---------- phone smoothness: adaptive resolution and shadow throttling ---------- */
const PERF={acc:0,n:0,t:0,scale:1,lastT:0,good:0,shF:0};
function perfTick(){
 const now=performance.now(),dt=now-(PERF.lastT||now);PERF.lastT=now;
 // shadows: the room is static, only the hamster moves; on low quality refresh them every other frame
 if(R.shadowMap){const low=quality()==='low';R.shadowMap.autoUpdate=!low;if(low&&(PERF.shF++&1)===0)R.shadowMap.needsUpdate=true}
 if(document.hidden||dt<=0||dt>250)return;
 PERF.acc+=dt;PERF.n++;PERF.t+=dt;if(PERF.t<1500)return;
 const avg=PERF.acc/PERF.n;PERF.acc=PERF.n=PERF.t=0;
 const cap=prCap(),min=Math.min(cap,.8);
 if(avg>24&&PERF.scale*cap>min){PERF.scale=Math.max(min/cap,PERF.scale-.15);PERF.good=0;perfApply()}       // under ~40 fps: render fewer pixels
 else if(avg<15){if(++PERF.good>=4&&PERF.scale<1){PERF.scale=Math.min(1,PERF.scale+.1);PERF.good=0;perfApply()}} // steady 60 fps for a while: sharpen again
 else PERF.good=0}
function perfApply(){const r=prCap()*PERF.scale;if(Math.abs(R.getPixelRatio()-r)>.01){R.setPixelRatio(r);if(typeof needFit!=='undefined')needFit=true}}
function perfReset(){PERF.scale=1;PERF.good=0;PERF.acc=PERF.n=PERF.t=0}
