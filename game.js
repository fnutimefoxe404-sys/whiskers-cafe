import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc8d9d1);
scene.fog = new THREE.Fog(0xc8d9d1, 9, 24);
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, .1, 60);
camera.position.set(0,1.65,6);
const renderer = new THREE.WebGLRenderer({antialias:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xfff1d9,0x77604d,2.1));
const sun = new THREE.DirectionalLight(0xffe2b5,2.2);
sun.position.set(-4,8,5); sun.castShadow=true; scene.add(sun);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
function box(name,x,y,z,sx,sy,sz,color,interactive=false){
 const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);if(interactive)targets.push(m);return m;
}
const targets=[];
const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),mat(0xb98f6b));floor.rotation.x=-Math.PI/2;floor.position.y=-.03;floor.receiveShadow=true;scene.add(floor);
// Warm café walls and timber trim
box('back wall',0,2,-5,12,4,.25,0xf0d9b8);
box('left wall',-6,2,0,.25,4,10,0xe8cba8);
box('counter',0,.62,-1.6,4.4,1.15,.9,0x8b5b42,true);
box('counter top',0,1.23,-1.6,4.55,.12,1.02,0xf0d9b8,true);
box('coffee machine',-1.05,1.68,-1.55,.85,.78,.62,0x667b7c,true);
box('coffee machine base',-1.05,1.28,-1.55,1,.12,.72,0x3d4d50);
box('pastry case',1.25,1.62,-1.55,1.05,.72,.65,0xb9d2ca,true);
box('shelf',-3,2.45,-4.55,3.8,.12,.45,0x8b5b42);
for(let i=0;i<5;i++) box('jar',-4.4+i*.7,2.72,-4.55,.35,.48,.35,[0xd69a72,0xe8cda1,0x8eaa91][i%3]);
box('window',3.7,2.25,-4.82,2.5,1.7,.08,0x9fc9c7);
box('table',3.5,.7,1.3,1.7,.12,1.4,0x8b5b42,true);
box('table leg',3.5,.35,1.3,.14,.7,.14,0x76503b);
box('plant pot',-4,.32,2,.6,.6,.6,0xc17e61,true);
const leaves=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),mat(0x6f956d));leaves.position.set(-4,.95,2);leaves.scale.set(.8,1.2,.8);scene.add(leaves);
// Cute cat on the café floor
const catMat=mat(0x55504a), cream=mat(0xe8d5b8);
const cat=new THREE.Group();cat.position.set(2,.32,-3.2);scene.add(cat);
const body=new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),catMat);body.scale.set(1.25,.8,.8);body.castShadow=true;cat.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),catMat);head.position.set(0,.35,.35);head.castShadow=true;cat.add(head);
for(const x of [-.22,.22]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.13,.3,4),catMat);ear.position.set(x,.65,.34);ear.rotation.z=x>0?-.25:.25;cat.add(ear);const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),cream);eye.position.set(x*.55,.38,.65);cat.add(eye)}
const tail=new THREE.Mesh(new THREE.TorusGeometry(.27,.07,6,10,Math.PI),catMat);tail.position.set(-.52,.15,-.15);tail.rotation.z=1.2;cat.add(tail);

const ray=new THREE.Raycaster();const center=new THREE.Vector2(0,0);
let cash=120,rep=0,rotation=0,move=0,active=null,task=0;
const $=id=>document.getElementById(id);
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1700)}
function interact(){
 ray.setFromCamera(center,camera);const hit=ray.intersectObjects(targets,false)[0];
 if(!hit){toast('Look at the counter or coffee machine first.');return}
 const n=hit.object.name;
 if(n==='coffee machine'||n==='counter'||n==='counter top'){
  if(task===0){cash+=25;rep++;task=1;$('task').textContent='Great first cup! Next: check the pastry case.';toast('Coffee served! +$25  +1 ⭐')}
  else {cash+=8;rep++;toast('Coffee served! +$8  +1 ⭐')}
 }else if(n==='pastry case'){cash+=15;rep++;toast('Pastry sold! +$15  +1 ⭐');}
 else if(n==='plant pot'||n==='table'){rep++;toast('The café feels cozier! +1 ⭐')}
 $('cash').textContent=cash;$('rep').textContent=rep;
}
$('action').addEventListener('pointerdown',e=>{e.preventDefault();interact()});
function hold(id,fn){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();fn(true)});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>fn(false)))}
hold('left',v=>{if(v)rotation=.035;else if(rotation>0)rotation=0});
hold('right',v=>{if(v)rotation=-.035;else if(rotation<0)rotation=0});
hold('forward',v=>move=v?1:0);
let dragging=false,lastX=0;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX});
renderer.domElement.addEventListener('pointermove',e=>{if(dragging){camera.rotation.y-=(e.clientX-lastX)*.004;lastX=e.clientX}});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
function animate(t){
 requestAnimationFrame(animate);
 camera.rotation.y+=rotation;
 if(move){camera.position.x-=Math.sin(camera.rotation.y)*.055;camera.position.z-=Math.cos(camera.rotation.y)*.055}
 camera.position.x=THREE.MathUtils.clamp(camera.position.x,-4.8,4.8);
 camera.position.z=THREE.MathUtils.clamp(camera.position.z,-4.2,5.5);
 cat.position.y=.32+Math.sin(t*.003)*.035;
 renderer.render(scene,camera);
}
$('loading').remove();animate(0);
