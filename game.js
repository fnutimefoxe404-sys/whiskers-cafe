import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ---------- Renderer and world ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd7e3dc);
scene.fog = new THREE.Fog(0xd7e3dc, 16, 34);

const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 1.65, 7.6);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xfff0d9, 0x78604d, 1.65));
const sun = new THREE.DirectionalLight(0xffdfb2, 2.0);
sun.position.set(-5, 9, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
scene.add(sun);

const warm = new THREE.PointLight(0xffbd80, 1.0, 13);
warm.position.set(0, 3.2, -1);
scene.add(warm);

const mats = {};
function material(name, color, roughness=0.82, metalness=0) {
  if (!mats[name]) mats[name] = new THREE.MeshStandardMaterial({color, roughness, metalness});
  return mats[name];
}
const M = {
  cream: material('cream', 0xf3dfc4),
  wall: material('wall', 0xe8d4b7),
  rose: material('rose', 0xc98269),
  wood: material('wood', 0x80543d),
  woodLight: material('woodLight', 0xb9855d),
  dark: material('dark', 0x343b3a),
  metal: material('metal', 0x9ba9a6, 0.35, 0.65),
  sage: material('sage', 0x94aa91),
  green: material('green', 0x52785a),
  glass: new THREE.MeshStandardMaterial({color:0xc5e1df, roughness:0.18, metalness:0.12, transparent:true, opacity:0.48}),
  white: material('white', 0xfff8eb),
  gold: material('gold', 0xd39b51, 0.35, 0.5),
  pastry: material('pastry', 0xc98c50),
  pink: material('pink', 0xe8a9a0),
};

const interactables = [];
function addMesh(geo, mat, parent, x=0,y=0,z=0, opts={}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x,y,z);
  if (opts.rx) mesh.rotation.x=opts.rx;
  if (opts.ry) mesh.rotation.y=opts.ry;
  if (opts.rz) mesh.rotation.z=opts.rz;
  if (opts.sx || opts.sy || opts.sz) mesh.scale.set(opts.sx||1,opts.sy||1,opts.sz||1);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = opts.receiveShadow !== false;
  parent.add(mesh);
  if (opts.interactive) interactables.push(mesh);
  return mesh;
}
function box(parent, x,y,z, sx,sy,sz, mat, opts={}) {
  return addMesh(new THREE.BoxGeometry(sx,sy,sz),mat,parent,x,y,z,opts);
}
function cylinder(parent,x,y,z,rt,rb,h,mat,segments=16,opts={}) {
  return addMesh(new THREE.CylinderGeometry(rt,rb,h,segments),mat,parent,x,y,z,opts);
}
function sphere(parent,x,y,z,r,mat,opts={}) {
  return addMesh(new THREE.SphereGeometry(r,14,10),mat,parent,x,y,z,opts);
}
function group(parent,x=0,y=0,z=0) {
  const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
}

// ---------- Café architecture ----------
box(scene,0,-0.12,-1,22,.2,24, M.woodLight);
box(scene,0,2.5,-10,22,5,.25,M.wall);
box(scene,-10.9,2.5,0,.25,5,20,M.cream);
box(scene,10.9,2.5,0,.25,5,20,M.cream);
box(scene,0,5,-1,22,.18,20,M.cream);

// Back wall wainscoting and trim
box(scene,0,.52,-9.82,21.8,1.0,.08,M.rose);
box(scene,0,1.05,-9.74,21.8,.09,.12,M.wood);
for(let x=-9.6;x<=9.6;x+=1.2) box(scene,x,.52,-9.72,.045,.78,.05,M.woodLight);

// Main front counter, wood panels and marble top
const counter=group(scene,0,0,-2.15);
box(counter,0,.68,0,7.4,1.28,1.25,M.wood,{interactive:true});
box(counter,0,1.35,0,7.65,.16,1.42,M.cream,{interactive:true});
box(counter,0,.73,.64,6.9,.82,.035,M.woodLight);
for(let x=-3.1;x<=3.1;x+=.78) box(counter,x,.74,.67,.055,.68,.025,M.gold);
box(counter,0,.28,.68,7.05,.1,.035,M.gold);

// Espresso machine — body, top, display, group heads, drip tray and cups
const machine=group(scene,-1.55,1.45,-2.05);
box(machine,0,.42,0,1.55,.92,.78,M.metal,{interactive:true});
box(machine,0,.92,-.02,1.58,.13,.82,M.dark);
box(machine,0,.44,.405,.9,.42,.035,M.dark);
box(machine,0,.47,.43,.48,.19,.025,M.sage);
box(machine,-.42,.17,.46,.12,.28,.13,M.gold);
box(machine,.42,.17,.46,.12,.28,.13,M.gold);
box(machine,0,-.12,.43,1.12,.08,.72,M.dark);
for(let x of [-.42,.42]) {
  cylinder(machine,x,-.02,.58,.045,.045,.32,M.metal,12,{rx:Math.PI/2});
  cylinder(machine,x,-.19,.54,.09,.09,.08,M.dark,12,{rx:Math.PI/2});
}
for(let x of [-.48,0,.48]) {
  const cup=group(machine,x,1.12,.05);
  cylinder(cup,0,.06,0,.105,.13,.17,M.white,16);
  cylinder(cup,0,.15,0,.105,.105,.025,M.rose,16);
}

// Grinder beside espresso machine
const grinder=group(scene,-3.0,1.43,-2.15);
cylinder(grinder,0,.12,0,.31,.34,.26,M.dark,20);
cylinder(grinder,0,.48,0,.22,.29,.48,M.glass,20);
cylinder(grinder,0,.77,0,.25,.25,.12,M.dark,20);
box(grinder,0,.12,.31,.25,.13,.16,M.metal);

// Pastry display case with glass panels, shelves and pastries
const caseG=group(scene,1.65,1.42,-2.18);
box(caseG,0,.05,0,1.8,.12,1.0,M.woodLight,{interactive:true});
box(caseG,0,.52,-.42,1.75,.86,.055,M.glass,{interactive:true});
box(caseG,0,.52,.42,1.75,.86,.055,M.glass,{interactive:true});
box(caseG,-.85,.52,0,.055,.86,.84,M.glass);
box(caseG,.85,.52,0,.055,.86,.84,M.glass);
box(caseG,0,.5,0,1.65,.06,.84,M.white);
box(caseG,0,.83,0,1.65,.05,.84,M.white);
for(let i=0;i<3;i++){
  const x=-.52+i*.52;
  cylinder(caseG,x,.61,-.05,.15,.15,.11,M.pastry,16);
  sphere(caseG,x,.68,-.05,.105,M.pink);
  cylinder(caseG,x,.94,.08,.14,.14,.10,M.pastry,16);
}

// Wall menu board with text texture
function textTexture(title, lines) {
  const c=document.createElement('canvas');c.width=512;c.height=320;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#293a35';ctx.fillRect(0,0,512,320);
  ctx.strokeStyle='#d3ad78';ctx.lineWidth=9;ctx.strokeRect(12,12,488,296);
  ctx.fillStyle='#fff1d8';ctx.textAlign='center';ctx.font='bold 42px Georgia';ctx.fillText(title,256,72);
  ctx.font='26px Georgia';lines.forEach((l,i)=>ctx.fillText(l,256,128+i*48));
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:tex});
}
box(scene,0,3.35,-9.72,4.1,1.9,.16,M.wood);
addMesh(new THREE.PlaneGeometry(3.85,1.65),textTexture('TODAY AT WHISKERS',['Latte  $4.50  •  Cappuccino  $4.00','Tea  $3.00  •  Cake  $5.00']),scene,0,3.35,-9.62);

// Shelves and jars
box(scene,-5.1,2.85,-9.55,3.5,.14,.55,M.wood);
box(scene,-5.1,3.65,-9.55,3.5,.14,.55,M.wood);
for(let i=0;i<5;i++){
  const jar=group(scene,-6.45+i*.66,3.12,-9.5);
  cylinder(jar,0,.17,0,.16,.16,.34,[M.sage,M.rose,M.gold,M.glass,M.pink][i],14);
  cylinder(jar,0,.37,0,.17,.17,.06,M.gold,14);
  cylinder(jar,0,-.04,0,.17,.17,.04,M.white,14);
}

// Big side windows with frames and flower boxes
for(const x of [-8.9,8.9]){
  box(scene,x,2.8,-9.77,2.3,2.25,.08,M.wood);
  box(scene,x,2.8,-9.70,2.08,2.02,.05,M.glass);
  box(scene,x,2.8,-9.64,.07,2.05,.08,M.white);
  box(scene,x,2.8,-9.63,2.12,.07,.08,M.white);
  box(scene,x,1.65,-9.48,2.5,.16,.42,M.woodLight);
}

// Door and sign
box(scene,10.55,1.45,-5.2,.12,2.9,2.05,M.wood);
box(scene,10.47,1.48,-5.2,.1,2.62,1.78,M.glass);
sphere(scene,10.35,1.35,-4.55,.08,M.gold);
box(scene,9.95,3.35,-5.2,1.7,.48,.16,M.rose);
box(scene,9.95,3.35,-5.1,1.45,.26,.035,M.cream);

// Pendant lamps
for(const x of [-4.2,0,4.2]){
  cylinder(scene,x,4.2,-2.0,.025,.025,1.3,M.dark,10);
  const shade=addMesh(new THREE.ConeGeometry(.48,.35,20),M.gold,scene,x,3.48,-2.0,{rx:Math.PI});
  sphere(scene,x,3.38,-2,.12,M.white);
  const lamp=new THREE.PointLight(0xffc98f,.55,7);lamp.position.set(x,3.35,-2);scene.add(lamp);
}

// Customer tables, chairs, mugs and vases
function makeChair(x,z,rot=0){
  const c=group(scene,x,0,z);c.rotation.y=rot;
  box(c,0,.48,0,.72,.12,.72,M.wood);
  box(c,0,.91,-.31,.72,.85,.12,M.rose);
  for(const dx of [-.27,.27])for(const dz of [-.27,.27])box(c,dx,.23,dz,.09,.48,.09,M.wood);
}
function makeTable(x,z){
  const t=group(scene,x,0,z);
  cylinder(t,0,.82,0,.78,.78,.13,M.woodLight,24);
  cylinder(t,0,.39,0,.13,.18,.75,M.wood,16);
  cylinder(t,0,.08,0,.48,.48,.12,M.wood,20);
  const cup=group(t,.25,.9,-.15);cylinder(cup,0,.12,0,.13,.16,.24,M.white,16);
  cylinder(cup,0,.25,0,.13,.13,.025,M.rose,16);
  const handle=addMesh(new THREE.TorusGeometry(.09,.025,8,14),M.white,cup,.13,.13,0,{rz:Math.PI/2});
  const vase=group(t,-.3,.9,.18);cylinder(vase,0,.12,0,.09,.12,.24,M.sage,12);
  for(let i=0;i<3;i++){const stem=cylinder(vase,(i-1)*.05,.35,0,.018,.018,.27,M.green,6,{rz:(i-1)*.28});sphere(vase,(i-1)*.08,.49,0,.09,[M.pink,M.rose,M.gold][i]);}
}
makeTable(-5.2,2.6);makeChair(-6.3,2.6,Math.PI/2);makeChair(-4.1,2.6,-Math.PI/2);
makeTable(5.4,2.4);makeChair(4.2,2.4,Math.PI/2);makeChair(6.6,2.4,-Math.PI/2);
makeTable(5.2,-1.1);makeChair(4.0,-1.1,Math.PI/2);

// Plants, pots, leaves
function makePlant(x,z,scale=1){
 const p=group(scene,x,0,z);p.scale.setScalar(scale);
 cylinder(p,0,.32,0,.34,.42,.62,M.rose,16);
 cylinder(p,0,.64,0,.29,.29,.07,M.woodLight,16);
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7;
  const leaf=sphere(p,Math.cos(a)*.28,.99+Math.sin(i*2)*.16,Math.sin(a)*.25,.27,M.green,{sx:.65,sy:1.5,sz:.7,rz:-Math.cos(a)*.45});
 }
 cylinder(p,0,1.02,0,.055,.055,.65,M.green,8);
}
makePlant(-8,4.4,1.25);makePlant(8,4.2,1.15);makePlant(-7.6,-2.2,.85);

// Cat with body, head, ears, eyes, tail, paws and collar
const cat=group(scene,3.6,0,-4.5);
const fur=material('catFur',0x5a514b), furLight=material('catLight',0xe5d2b5), eyeMat=material('catEye',0x303a2c,.3);
sphere(cat,0,.42,0,.48,fur,{sx:1.35,sy:.85,sz:.9});
sphere(cat,0,.78,.34,.35,fur);
for(const x of [-.23,.23]){
  addMesh(new THREE.ConeGeometry(.14,.32,4),fur,cat,x,1.05,.31,{rz:x<0?.25:-.25});
  sphere(cat,x*.72,.82,.63,.045,eyeMat);
  sphere(cat,x*.72-.07,.55,.68,.11,furLight);
}
sphere(cat,0,.7,.68,.055,M.pink);
for(const x of [-.28,.28])for(const z of [-.22,.28])sphere(cat,x,.14,z,.13,fur);
const tail=addMesh(new THREE.TorusGeometry(.38,.085,8,18,Math.PI*1.25),fur,cat,-.55,.52,-.18,{ry:Math.PI/2,rz:-.5});
cylinder(cat,0,.47,.37,.28,.28,.07,M.gold,16,{rx:Math.PI/2});

// Entrance mat and decorative floor tiles
box(scene,0,.005,5.8,4.5,.025,2.1,M.rose);
for(let x=-2;x<=2;x+=.5)box(scene,x,.022,5.8,.025,.008,1.92,M.cream);

// ---------- Movement and interaction ----------
let cash=120,rep=0,task=0,yaw=0,pitch=0;
const $=id=>document.getElementById(id);
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),1800)}
const raycaster=new THREE.Raycaster(),center=new THREE.Vector2(0,0);
function interact(){
  raycaster.setFromCamera(center,camera);
  const hit=raycaster.intersectObjects(interactables,true)[0];
  if(!hit){toast('Look at the coffee machine or pastry case, then tap again.');return}
  let obj=hit.object;
  if(obj.parent && obj.parent===machine){cash+=12;rep++;toast('Espresso made! +$12  +1 ⭐')}
  else if(obj.parent && obj.parent===caseG){cash+=15;rep++;toast('Pastry served! +$15  +1 ⭐')}
  else {cash+=5;rep++;toast('Nice café touch! +$5  +1 ⭐')}
  $('cash').textContent=cash;$('rep').textContent=rep;
  if(task===0){task=1;$('task').textContent='Great start! Serve coffee and pastries to earn more.'}
}
$('action').addEventListener('pointerdown',e=>{e.preventDefault();interact()});

// Free-look: drag on the right half of the screen for full horizontal/vertical camera movement.
let lookPointer=null,lastX=0,lastY=0;
renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.clientX>innerWidth*.38){lookPointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)}
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(lookPointer!==e.pointerId)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
  yaw-=dx*.004;pitch-=dy*.0035;pitch=THREE.MathUtils.clamp(pitch,-1.15,1.15);
});
function endLook(e){if(lookPointer===e.pointerId)lookPointer=null}
renderer.domElement.addEventListener('pointerup',endLook);
renderer.domElement.addEventListener('pointercancel',endLook);

// Virtual joystick: left/right strafe, up/down walk.
const joy=$('joystick'),stick=$('stick');let joyPointer=null,jx=0,jy=0;
function moveStick(e){
  const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=39,len=Math.hypot(dx,dy);
  if(len>max){dx=dx/len*max;dy=dy/len*max}
  jx=dx/max;jy=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;
}
joy.addEventListener('pointerdown',e=>{e.preventDefault();joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);moveStick(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveStick(e)});
function releaseStick(e){if(e.pointerId===joyPointer){joyPointer=null;jx=0;jy=0;stick.style.transform='translate(0,0)'}}
joy.addEventListener('pointerup',releaseStick);joy.addEventListener('pointercancel',releaseStick);

// Keyboard support on desktop
const keys={};window.addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
window.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();interact()}});

window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
function animate(t){
  requestAnimationFrame(animate);
  camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;
  const forward=Math.abs(jy)>.08?-jy:((keys.w||keys.arrowup)?1:((keys.s||keys.arrowdown)?-1:0));
  const side=Math.abs(jx)>.08?jx:((keys.d||keys.arrowright)?1:((keys.a||keys.arrowleft)?-1:0));
  const speed=.075,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  camera.position.x+=(fx*forward+rx*side)*speed;
  camera.position.z+=(fz*forward+rz*side)*speed;
  camera.position.x=THREE.MathUtils.clamp(camera.position.x,-9.5,9.5);
  camera.position.z=THREE.MathUtils.clamp(camera.position.z,-8.7,8.8);
  cat.position.y=Math.sin(t*.003)*.025;
  renderer.render(scene,camera);
}
$('loading').remove();
animate(0);
