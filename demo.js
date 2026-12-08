
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const host = document.getElementById('scene');

let W = host.clientWidth, H = host.clientHeight; const PX = 14.4;           // 14.4 px per foot on the plan image
const fx = x => (x - 400) / PX, fz = y => (y - 560) / PX;
const WALL_H = 9;

const renderer = new THREE.WebGLRenderer({antialias:true, preserveDrawingBuffer:true});
renderer.setSize(W, H); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
{ const c=document.createElement('canvas'); c.width=4; c.height=512; const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,512); gr.addColorStop(0,'#4f8fd0'); gr.addColorStop(0.45,'#9cc6ea'); gr.addColorStop(0.62,'#f6dcc0'); gr.addColorStop(1,'#f3c9a0');
  g.fillStyle=gr; g.fillRect(0,0,4,512); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; scene.background=t; }
scene.fog = new THREE.Fog(0xf2d9bf, 200, 480);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
const camera = new THREE.PerspectiveCamera(40, W/H, 0.5, 1000);

scene.add(new THREE.HemisphereLight(0xdde9ff, 0xb49a7c, 1.15));
const sun = new THREE.DirectionalLight(0xffd6a6, 3.3);
sun.position.set(-70, 58, 42); sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, {left:-60, right:60, top:60, bottom:-60, near:1, far:260});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
scene.add(sun);

// Ground
let seed=11; const rnd=()=>{seed=(seed*16807)%2147483647; return seed/2147483647;};
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=8; return t; }
function noise(g,w,h,n,cols,a=0.15,size=3){ for(let i=0;i<n;i++){ g.fillStyle=cols[(rnd()*cols.length)|0]; g.globalAlpha=a*rnd(); const s=1+rnd()*size; g.fillRect(rnd()*w,rnd()*h,s,s);} g.globalAlpha=1; }
const TX = {
  wood: canvasTex(1024,1024,(g,w,h)=>{ const rows=8, rh=h/rows;
    for(let r=0;r<rows;r++){ let x=-rnd()*500; while(x<w){ const len=320+rnd()*420;
      g.fillStyle=`hsl(${30+rnd()*5},${30+rnd()*10}%,${56+rnd()*12}%)`; g.fillRect(x,r*rh,len,rh);
      for(let k=0;k<18;k++){ g.strokeStyle=`rgba(95,55,22,${0.05+rnd()*0.1})`; g.lineWidth=1+rnd()*2.5; const yy=r*rh+rnd()*rh;
        g.beginPath(); g.moveTo(x,yy); g.bezierCurveTo(x+len*0.3,yy+(rnd()-0.5)*12,x+len*0.6,yy+(rnd()-0.5)*12,x+len,yy+(rnd()-0.5)*8); g.stroke(); }
      g.fillStyle='rgba(55,30,12,0.55)'; g.fillRect(x,r*rh,3,rh); x+=len; }
      g.fillStyle='rgba(55,30,12,0.5)'; g.fillRect(0,r*rh,w,3); } }),
  tile: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#cfcac2'; g.fillRect(0,0,w,h);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){ const l=90+rnd()*4; g.fillStyle=`hsl(35,12%,${l}%)`; g.fillRect(i*256+3,j*256+3,250,250);
      noise(g,0,0,0,[]); for(let k=0;k<6;k++){ g.strokeStyle='rgba(150,140,130,0.12)'; g.lineWidth=1+rnd()*3; g.beginPath(); g.moveTo(i*256+rnd()*256,j*256+rnd()*256); g.bezierCurveTo(i*256+rnd()*256,j*256+rnd()*256,i*256+rnd()*256,j*256+rnd()*256,i*256+rnd()*256,j*256+rnd()*256); g.stroke(); } } }),
  carpet: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#ece3d6'; g.fillRect(0,0,w,h); noise(g,w,h,40000,['#d8ccb9','#fff8ee','#c9bba6'],0.5,2); }),
  concrete: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#bdb8b0'; g.fillRect(0,0,w,h); noise(g,w,h,30000,['#a9a49c','#d0ccc5','#9c968e'],0.4,3);
    for(let k=0;k<6;k++){ g.fillStyle='rgba(120,110,100,0.06)'; g.beginPath(); g.arc(rnd()*w,rnd()*h,30+rnd()*80,0,7); g.fill(); } }),
  stone: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#9d9080'; g.fillRect(0,0,w,h);
    for(let r=0;r<4;r++){ const off=(r%2)*64; for(let c=-1;c<4;c++){ const l=70+rnd()*12; g.fillStyle=`hsl(${30+rnd()*10},${18+rnd()*10}%,${l}%)`; g.fillRect(c*128+off+3,r*128+3,122,122);} }
    noise(g,w,h,15000,['#8a7d6c','#d9cfc0'],0.35,2); }),
  grass: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#6f9a4a'; g.fillRect(0,0,w,h); noise(g,w,h,60000,['#5f8a3e','#86b25a','#4e7a33','#9cc06a'],0.6,3); }),
  rug: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#efe4d0'; g.fillRect(0,0,w,h); const cs=['#c8694f','#e0a43a','#2f6f73','#1f3b57'];
    g.lineWidth=14; for(let i=0;i<4;i++){ g.strokeStyle=cs[i]; g.strokeRect(30+i*26,30+i*26,w-60-i*52,h-60-i*52); }
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){ g.fillStyle=cs[(i+j)%4]; g.save(); g.translate(170+i*43,170+j*43); g.rotate(Math.PI/4); g.fillRect(-12,-12,24,24); g.restore(); } }),
  rug2: canvasTex(512,512,(g,w,h)=>{ g.fillStyle='#f3ece2'; g.fillRect(0,0,w,h); for(let i=0;i<16;i++){ g.fillStyle=i%2?'#d9a6a0':'#f3ece2'; g.fillRect(0,i*32,w,32);} noise(g,w,h,8000,['#fff','#c58c86'],0.3,2); }),
  backsplash: canvasTex(512,256,(g,w,h)=>{ g.fillStyle='#e8eef0'; g.fillRect(0,0,w,h); for(let r=0;r<8;r++)for(let c=0;c<8;c++){ g.fillStyle=`hsl(${178+rnd()*12},${35+rnd()*15}%,${48+rnd()*12}%)`; g.fillRect(c*64+(r%2)*32+2,r*32+2,60,28);} }),
};
TX.grass.repeat.set(70,70);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(600, 600),
  new THREE.MeshStandardMaterial({map:TX.grass, roughness:1}));
ground.rotation.x = -Math.PI/2; ground.position.y = -0.05; ground.receiveShadow = true;
scene.add(ground);

const tmat = (map, r, tile) => { const m = new THREE.MeshStandardMaterial({map, roughness:r, transparent:true}); m.userData.tile = tile; return m; };
const mat = (c, r=0.85) => new THREE.MeshStandardMaterial({color:c, roughness:r, transparent:true});
const M = {
  wood: tmat(TX.wood,0.5,8), carpet: tmat(TX.carpet,1,5), tile: tmat(TX.tile,0.25,4),
  concrete: tmat(TX.concrete,0.95,12), stone: tmat(TX.stone,0.9,7),
  wall: new THREE.MeshStandardMaterial({color:0xf5efe6, roughness:0.92}),
  wallTop: new THREE.MeshStandardMaterial({color:0x3a3f47, roughness:0.9}),
  counter: mat(0x5d6670, 0.4), cabinet: mat(0xfbfaf7, 0.5), brick: mat(0xa65d44, 0.9),
  bed: mat(0xfbf8f2, 0.9), blanket: mat(0x4f7cac, 1), blanket2: mat(0xd77a61, 1), blanket3: mat(0x6c9a7f,1), blanket4: mat(0xe2b448,1),
  sofa: mat(0x3e6b73, 1), table: mat(0x9a6a42, 0.5), car: mat(0xb3262e, 0.25), car2: mat(0xf2f2f0, 0.25),
  marble: mat(0xf1eee9, 0.2), island: mat(0x24425e, 0.45), headboard: mat(0x8a5a3b, 0.7), pillow: mat(0xffffff, 0.9),
  carGlass: mat(0x1b2731, 0.1), tyre: mat(0x1a1a1a, 0.9), fire: new THREE.MeshStandardMaterial({color:0x331100, emissive:0xff7a1a, emissiveIntensity:2.2}),
  shade: new THREE.MeshStandardMaterial({color:0xfff3dd, emissive:0xffcf8a, emissiveIntensity:1.6}),
  mustard: mat(0xe0a83a,1), coral: mat(0xd9735c,1), navy: mat(0x1f3b57,0.8), black: mat(0x222222,0.5), terracotta: mat(0xc0673f,0.9),
  white: mat(0xffffff, 0.3), glass: new THREE.MeshStandardMaterial({color:0xaed4ee, roughness:0.05, transparent:true, opacity:0.45}),
  door: mat(0xe8e2d6, 0.8), rug: tmat(TX.rug,1,1), rug2: tmat(TX.rug2,1,1),
};

// Plan image underlay (used during the intro)
const planCanvas = document.createElement('canvas'); planCanvas.width = 800; planCanvas.height = 1100;
const planTex = new THREE.CanvasTexture(planCanvas);
const SEGS = [];
planTex.colorSpace = THREE.SRGBColorSpace; planTex.anisotropy = 8;
const planMat = new THREE.MeshBasicMaterial({map:planTex, transparent:true, opacity:1, depthWrite:false});
const plan = new THREE.Mesh(new THREE.PlaneGeometry(800/PX, 1100/PX), planMat);
plan.rotation.x = -Math.PI/2; plan.position.set(fx(400), 0.12, fz(550)); plan.renderOrder = 5;
scene.add(plan);

// Floors (px rectangles)
const floors = [];
function floor(x1,y1,x2,y2,m,h=0.02){
  const w=(x2-x1)/PX, d=(y2-y1)/PX, mm = m.clone();
  if (m.map){ mm.map = m.map.clone(); mm.map.needsUpdate = true; mm.map.repeat.set(w/m.userData.tile, d/m.userData.tile); mm.map.offset.set(rnd(), rnd()); }
  const g = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mm);
  g.position.set(fx((x1+x2)/2), h, fz((y1+y2)/2)); g.receiveShadow = true;
  scene.add(g); floors.push(g);
}
floor(52,88,445,545,M.wood); floor(80,545,305,765,M.wood); floor(445,370,748,560,M.wood);
floor(345,495,550,600,M.wood); floor(150,160,192,210,M.wood);
floor(55,705,228,885,M.carpet,0.03); floor(445,30,748,370,M.carpet,0.03);
floor(515,370,748,528,M.carpet,0.03); floor(550,528,748,690,M.carpet,0.03); floor(305,600,463,825,M.carpet,0.03);
floor(510,265,748,370,M.tile,0.04); floor(345,415,515,495,M.tile,0.04); floor(463,560,550,690,M.tile,0.04);
floor(650,30,748,235,M.carpet,0.04);
floor(463,690,748,1030,M.concrete,0.03); floor(463,1030,748,1320,M.concrete,0.01); floor(238,915,288,1320,M.stone,0.01);
floor(52,88,190,205,M.stone,0.01); floor(210,825,463,915,M.stone,0.01); floor(228,765,305,825,M.stone,0.01);

// Walls
const walls = [];
function wall(x1,y1,x2,y2,t=5,h=WALL_H,m=M.wall,base=0){
  const dx=(x2-x1)/PX, dz=(y2-y1)/PX, len=Math.hypot(dx,dz)+t/PX;
  const geo = new THREE.BoxGeometry(len, 1, t/PX); geo.translate(0,0.5,0);
  if (m===M.wall && base===0) SEGS.push([x1,y1,x2,y2,t]);
  const w = new THREE.Mesh(geo, m===M.wall ? [m,m,M.wallTop,m,m,m] : m);
  w.position.set(fx((x1+x2)/2), base, fz((y1+y2)/2));
  w.rotation.y = -Math.atan2(dz, dx);
  w.castShadow = w.receiveShadow = true; w.userData.h = h; w.userData.base = base;
  scene.add(w); walls.push(w); return w;
}
const E = 9; // exterior thickness (px)
// exterior shell, gaps for doors / windows are filled with glass below
wall(190,88,212,88,E); wall(268,88,282,88,E); wall(338,88,350,88,E); wall(400,88,445,88,E);
wall(445,30,445,88,E); wall(445,30,500,30,E); wall(550,30,600,30,E); wall(645,30,748,30,E);
wall(748,30,748,300,E); wall(748,350,748,470,E); wall(748,515,748,535,E); wall(748,580,748,1030,E);
wall(463,1030,490,1030,E); wall(720,1030,748,1030,E);
wall(463,825,463,1030,E); wall(305,825,345,825,E); wall(395,825,463,825,E);
wall(305,600,305,825,E); wall(228,765,240,765,E); wall(285,765,305,765,E);
wall(228,765,228,885,E); wall(55,885,95,885,E); wall(140,885,228,885,E);
wall(55,705,55,885,E); wall(55,705,80,705,E); wall(80,545,80,585,E); wall(80,630,80,705,E);
wall(52,545,80,545,E); wall(52,205,52,230,E); wall(52,300,52,545,E);
wall(52,205,80,205,E); wall(140,205,150,205,E); wall(190,88,190,160,E);
// glazing in window gaps (low sill + glass)
const glass = [[212,88,268,88],[282,88,338,88],[350,88,400,88],[500,30,550,30],[600,30,645,30],
  [748,300,748,350],[748,470,748,515],[748,535,748,580],[345,825,395,825],[95,885,140,885],
  [80,585,80,630],[52,230,52,300],[80,205,140,205]];
for (const g of glass){ wall(...g, E, 2.5); const gl = wall(...g, 3, 4.5, M.glass, 2.5); gl.castShadow=false; }
// garage door
const gd = wall(490,1030,720,1030,6,7.5,M.door); wall(490,1030,720,1030,E,1.5,M.wall,7.5);
// interior
wall(445,88,445,200); wall(445,290,445,350);
wall(510,295,510,370); wall(510,295,545,265); wall(545,265,610,265); wall(610,265,620,235);
wall(620,235,640,235); wall(680,235,748,235); wall(650,30,650,200);
wall(510,370,560,370); wall(600,370,748,370);
wall(345,415,515,415); wall(345,415,345,495); wall(515,370,515,495);
wall(345,495,470,495); wall(505,495,545,495); wall(545,415,545,495);
wall(580,528,748,528); wall(550,560,550,600); wall(550,640,550,690);
wall(463,690,480,690,7); wall(520,690,748,690,7);
wall(465,560,480,560); wall(520,560,550,560); wall(463,560,463,600);
wall(345,560,410,560); wall(345,560,345,600); wall(410,560,410,600);
wall(305,600,412,600); wall(455,600,463,600); wall(463,600,463,690); wall(463,690,463,825);
wall(315,660,410,660,4,7); wall(578,690,578,735); wall(690,690,690,735); wall(578,735,690,735);
wall(52,480,85,480); wall(120,480,120,545);
wall(55,705,150,705); wall(210,705,228,705); wall(228,705,228,765);

// Fireplace
function box(x1,y1,x2,y2,h,m,base=0){
  const b = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x2-x1)/PX, h, Math.abs(y2-y1)/PX), m);
  b.position.set(fx((x1+x2)/2), base+h/2, fz((y1+y2)/2)); b.castShadow=b.receiveShadow=true;
  scene.add(b); return b;
}
const furniture = [];
const F = (...a) => { const b = box(...a); furniture.push(b); return b; };
F(418,200,445,290,WALL_H,M.brick); F(395,215,418,275,0.6,M.brick); F(414,224,419,266,2.3,M.black,0.6); F(413,230,418,260,1.3,M.fire,0.75); F(410,195,421,295,0.3,M.table,4.2);
// kitchen counters + island
function counter(x1,y1,x2,y2,t=24,body=M.cabinet){ for (const w of [wall(x1,y1,x2,y2,t,2.85,body), wall(x1,y1,x2,y2,t+2,0.16,M.marble,2.85)]){ furniture.push(w); walls.splice(walls.indexOf(w),1);} }
counter(140,345,205,345,24,M.island); counter(205,345,262,392,24,M.island); counter(262,392,262,440,24,M.island); counter(230,440,262,440,24,M.island);
counter(120,520,240,520); counter(240,520,268,505); counter(68,320,68,440);
for (const w of [wall(63,318,63,432,13,2.6,M.cabinet,5.7), wall(57.4,318,57.4,432,1.2,2.85,tmat(TX.backsplash,0.3,1),3.0)]){ furniture.push(w); walls.splice(walls.indexOf(w),1); }
F(60,432,90,470,6.5,M.white);
// living room
F(230,300,380,330,1.5,M.sofa); F(230,322,385,332,2.9,M.sofa); F(355,180,385,300,1.5,M.sofa); F(377,180,387,330,2.9,M.sofa);
F(240,190,345,285,0.05,M.rug); F(265,215,315,255,1.4,M.table);
F(245,310,265,321,0.9,M.mustard,1.5); F(300,310,320,321,0.9,M.coral,1.5); F(366,200,376,220,0.9,M.coral,1.5); F(366,265,376,285,0.9,M.mustard,1.5);
// nook + dining tables
function table(x1,y1,x2,y2){ F(x1,y1,x2,y2,0.15,M.table,2.35); const cx=(x1+x2)/2, cy=(y1+y2)/2; F(cx-4,cy-4,cx+4,cy+4,2.35,M.table); }
table(85,250,145,300); table(110,590,200,660);
// beds
function bedOld(x1,y1,x2,y2,bl){ F(x1,y1,x2,y2,1.8,M.bed); F(x1,y1+(y2-y1)*0.3,x2,y2,0.4,bl,1.8); F(x1+4,y1+4,x1+(x2-x1)*0.45,y1+16,0.45,M.bed,1.8); F(x1+(x2-x1)*0.55,y1+4,x2-4,y1+16,0.45,M.bed,1.8); F(x1-2,y1-5,x2+2,y1,3.6,M.table); }
function lampAt(x,y,base=1.9){ const c=new THREE.Mesh(new THREE.CylinderGeometry(0.35,0.5,0.8,16), M.shade); c.position.set(fx(x),base+1.0,fz(y)); scene.add(c); decor.push(c);
  const s=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,0.6,8), M.black); s.position.set(fx(x),base+0.3,fz(y)); scene.add(s); decor.push(s); }
function bed(x1,y1,x2,y2,bl,dir='N'){
  F(x1,y1,x2,y2,1.8,M.bed);
  const L={N:[x1,y1+(y2-y1)*0.32,x2,y2],S:[x1,y1,x2,y2-(y2-y1)*0.32],W:[x1+(x2-x1)*0.32,y1,x2,y2],E:[x1,y1,x2-(x2-x1)*0.32,y2]}[dir];
  F(L[0]-1,L[1]-1,L[2]+1,L[3]+1,0.4,bl,1.75);
  if(dir==='N'){ F(x1+4,y1+4,x1+(x2-x1)*0.46,y1+16,0.5,M.pillow,1.8); F(x1+(x2-x1)*0.54,y1+4,x2-4,y1+16,0.5,M.pillow,1.8); F(x1-2,y1-5,x2+2,y1,4,M.headboard);
    F(x1-22,y1,x1-5,y1+15,1.9,M.table); F(x2+5,y1,x2+22,y1+15,1.9,M.table); lampAt(x1-13.5,y1+7.5); lampAt(x2+13.5,y1+7.5); }
  if(dir==='W'){ F(x1+4,y1+4,x1+16,y1+(y2-y1)*0.46,0.5,M.pillow,1.8); F(x1+4,y1+(y2-y1)*0.54,x1+16,y2-4,0.5,M.pillow,1.8); F(x1-5,y1-2,x1,y2+2,4,M.headboard);
    F(x1,y1-22,x1+15,y1-5,1.9,M.table); F(x1,y2+5,x1+15,y2+22,1.9,M.table); lampAt(x1+7.5,y1-13.5); lampAt(x1+7.5,y2+13.5); }
}
const decor = [];
function panel(x1,y1,x2,y2,col){ const w=wall(x1,y1,x2,y2,1.2,WALL_H-0.06,mat(col,0.95)); w.castShadow=false; return w; }
// feature walls
panel(448.3,38,448.3,286,0x8fae8c);          // master – sage
panel(546,373.3,744,373.3,0xc97d66);          // bedroom 3 – terracotta
panel(584,531.3,744,531.3,0x3d5d84);          // bedroom 2 – navy
panel(310.3,664,310.3,821,0xd9a441);          // bedroom 4 – mustard
panel(60.2,712,60.2,881,0x2f5d50);            // study – forest green
// beds + rugs
F(470,85,575,225,0.05,M.rug2); bed(453,112,540,198,M.blanket,'W');
F(615,420,725,505,0.05,M.rug); bed(633,378,708,455,M.blanket2,'N');
F(625,575,735,650,0.05,M.rug2); bed(645,536,720,612,M.blanket3,'N');
F(320,690,410,785,0.05,M.rug); bed(315,705,390,770,M.blanket4,'W');
table(110,720,200,750); F(62,740,74,860,6.8,M.table);
for(let lv=0;lv<4;lv++){ let y=744; while(y<854){ const t=3+rnd()*4; F(63,y,73,y+t,1.1+rnd()*0.4,[M.coral,M.mustard,M.navy,M.blanket,M.blanket3,M.white][(rnd()*6)|0],0.5+lv*1.6); y+=t+0.6; } }
// baths
F(355,425,385,485,1.8,M.white); F(420,418,505,438,3,M.cabinet); F(420,418,505,438,0.12,M.counter,3); F(395,420,412,440,1.4,M.white); F(670,280,740,350,1.8,M.white); F(570,300,610,345,0.3,M.white);
// cars
function car(cx,cy,m){ F(cx-36,cy-78,cx+36,cy+78,2.1,m,0.9); F(cx-32,cy-28,cx+32,cy+38,1.45,M.carGlass,3.0); F(cx-30,cy-24,cx+30,cy+34,0.15,m,4.45);
  for(const [dx,dy] of [[-33,-50],[33,-50],[-33,52],[33,52]]){ const wh=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.7,20),M.tyre); wh.rotation.z=Math.PI/2; wh.position.set(fx(cx+dx),1.05,fz(cy+dy)); wh.castShadow=true; scene.add(wh); decor.push(wh); } }
car(540,880,M.car); car(665,880,M.car2);
// utility
F(520,610,545,640,3,M.white); F(520,650,545,680,3,M.white);

// ---- decor: plants, art, pendants, trees ----
const leafMats=[0x4f8a3c,0x3e7a3a,0x6aa04c,0x2f6b3a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:0.8,flatShading:true}));
function plant(x,y,s=1,potMat=M.terracotta){ const g=new THREE.Group();
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.75*s,0.55*s,1.4*s,18),potMat); pot.position.y=0.7*s; g.add(pot);
  for(let i=0;i<5;i++){ const l=new THREE.Mesh(new THREE.IcosahedronGeometry((0.7+rnd()*0.5)*s,1),leafMats[i%4]); l.position.set((rnd()-0.5)*1.2*s,(1.9+rnd()*2.4)*s,(rnd()-0.5)*1.2*s); g.add(l); }
  g.position.set(fx(x),0,fz(y)); g.traverse(o=>{o.castShadow=true;}); scene.add(g); decor.push(g); }
function tree(x,y,s=1){ const g=new THREE.Group(); const tr=new THREE.Mesh(new THREE.CylinderGeometry(0.5*s,0.8*s,8*s,10),M.headboard); tr.position.y=4*s; g.add(tr);
  for(let i=0;i<6;i++){ const l=new THREE.Mesh(new THREE.IcosahedronGeometry((3+rnd()*2.2)*s,1),leafMats[i%4]); l.position.set((rnd()-0.5)*5*s,(9+rnd()*5)*s,(rnd()-0.5)*5*s); g.add(l); }
  g.position.set(fx(x),0,fz(y)); g.traverse(o=>{o.castShadow=true;}); scene.add(g); decor.push(g); }
function bush(x,y,s=1){ const l=new THREE.Mesh(new THREE.IcosahedronGeometry(1.4*s,1),leafMats[(rnd()*4)|0]); l.position.set(fx(x),0.9*s,fz(y)); l.scale.y=0.75; l.castShadow=true; scene.add(l); decor.push(l); }
const PAL=['#c8694f','#e0a43a','#2f6f73','#1f3b57','#e7b9a8','#8fae8c','#f2e3c6'];
function art(x,y,face,w,h,cy=5.4){ const tex=canvasTex(512,Math.round(512*h/w),(g,W,H)=>{ g.fillStyle=PAL[6]; g.fillRect(0,0,W,H);
    const n=3+((rnd()*3)|0); for(let i=0;i<n;i++){ g.fillStyle=PAL[(rnd()*6)|0]; const k=rnd();
      if(k<0.4){ g.beginPath(); g.arc(rnd()*W,rnd()*H,40+rnd()*W*0.35,0,7); g.fill(); }
      else if(k<0.7){ g.beginPath(); const cx=rnd()*W,r=60+rnd()*W*0.3; g.arc(cx,H,r,Math.PI,0); g.fill(); }
      else { g.fillRect(rnd()*W*0.6,rnd()*H*0.6,W*(0.2+rnd()*0.4),H*(0.15+rnd()*0.3)); } } });
  const grp=new THREE.Group();
  const fr=new THREE.Mesh(new THREE.BoxGeometry(w+0.25,h+0.25,0.14),M.black); grp.add(fr);
  const cv=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:0.8})); cv.position.z=0.08; grp.add(cv);
  const rot={S:0,N:Math.PI,E:Math.PI/2,W:-Math.PI/2}[face]; grp.rotation.y=rot;
  const off={S:[0,0.1],N:[0,-0.1],E:[0.1,0],W:[-0.1,0]}[face];
  grp.position.set(fx(x)+off[0],cy,fz(y)+off[1]); scene.add(grp); decor.push(grp); }
function pendant(x,y,col=0xffcf8a){ const cord=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.8,6),M.black); cord.position.set(fx(x),8.1,fz(y)); scene.add(cord); decor.push(cord);
  const gl=new THREE.Mesh(new THREE.SphereGeometry(0.55,20,14),new THREE.MeshStandardMaterial({color:0xfff6e6,emissive:col,emissiveIntensity:1.8})); gl.position.set(fx(x),6.9,fz(y)); scene.add(gl); decor.push(gl); }
// art
art(300.6,690,'W',3,4); art(417.6,245,'W',4.2,3,6.6); art(442.4,320,'W',2,2.6);
art(115,702.4,'N',3.2,2.2); art(400,497.6,'S',3.2,2.1); art(449,155,'E',4.6,2.6,6.6);
art(670,374,'S',3.6,2.3,6.4); art(682,532,'S',3.6,2.3,6.4); art(311,737,'E',3,2,6.3); art(61,800,'E',2.4,1.8,7.6);
// plants
plant(210,108,1.1,M.white); plant(428,112,1.2); plant(292,748,1); plant(93,560,0.9,M.white); plant(632,48,1);
plant(733,512,0.9,M.white); plant(733,672,0.9); plant(448,808,0.9,M.white); plant(212,868,0.8); plant(62,218,0.9); plant(320,612,0.8,M.white);
// pendants
pendant(190,382); pendant(225,410); pendant(155,615); pendant(155,640); pendant(115,275);
// garden
for (const [x,y,s] of [[-90,260,1.2],[-120,720,1.4],[880,180,1.3],[900,640,1.1],[140,1180,1.2],[900,1150,1.3],[-40,1020,1],[380,-110,1.4],[720,-120,1.2],[60,-40,1]]) tree(x,y,s);
for (let x=300;x<=450;x+=22) bush(x,935,0.8+rnd()*0.3); for (let y=720;y<=880;y+=24) bush(35,y,0.8); for (let x=70;x<=220;x+=25) bush(x,905,0.8);
// warm interior lights
for (const [x,y,i] of [[320,250,14],[200,430,10],[500,160,12],[470,540,9],[640,600,9]]){ const p=new THREE.PointLight(0xffc68a,i,32,1.5); p.position.set(fx(x),8.2,fz(y)); scene.add(p); }

// Room labels
const labels = [];
function label(text, sub, x, y, scale=1){
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.font = '700 92px Helvetica, Arial, sans-serif'; g.textAlign='center'; g.fillStyle='#1f2a37';
  g.fillText(text, 512, 120);
  g.font = '500 60px Helvetica, Arial, sans-serif'; g.fillStyle='#4b5563'; g.fillText(sub, 512, 205);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshBasicMaterial({map:t, transparent:true, opacity:0, depthWrite:false});
  const p = new THREE.Mesh(new THREE.PlaneGeometry(12*scale, 3*scale), m);
  p.rotation.x = -Math.PI/2; p.position.set(fx(x), WALL_H+0.4, fz(y)); p.renderOrder = 10;
  scene.add(p); labels.push(p);
}
label('LIVING ROOM', "17'-5\" × 23'-0\"", 300, 140);
label('MASTER BEDROOM', "13'-7\" × 16'-4\"", 548, 205, 0.8);
label('KITCHEN', "15'-0\" × 13'-10\"", 190, 475, 0.75);
label('NOOK', "9'-10\" × 9'-4\"", 120, 225, 0.6);
label('DINING', "10'-8\" × 12'-0\"", 160, 690, 0.7);
label('STUDY', "11'-3\" × 11'-3\"", 140, 830, 0.7);
label('BEDROOM 2', "13'-0\" × 11'-1\"", 640, 660, 0.75);
label('BEDROOM 3', "13'-5\" × 11'-1\"", 610, 500, 0.75);
label('BEDROOM 4', "10'-7\" × 10'-9\"", 385, 810, 0.65);
label('2 CAR GARAGE', "19'-3\" × 20'-3\"", 605, 990, 0.9);
label('BATH', '', 440, 470, 0.5);
label('HALL', '', 420, 535, 0.5);

// ---------- animation ----------
const ease = t => t<0?0:t>1?1:t*t*(3-2*t);
const lerp = (a,b,t)=>a+(b-a)*t;
const C = new THREE.Vector3(fx(400), 0, fz(530));   // house centre
const SEG = [
  // [t0, t1]  camera keyed via function
];
function camAt(t){
  const pos = new THREE.Vector3(), look = C.clone();
  if (t < 7){                         // top-down → tilt
    const k = ease((t-2.5)/4.5);
    const r = lerp(0.01, 85, k), h = lerp(92, 62, k), a = lerp(-Math.PI/2, -Math.PI/2+0.5, k);
    pos.set(C.x + Math.cos(a)*r*0.0 + Math.sin(a+Math.PI/2)*0, h, C.z + r);
    pos.x = C.x + Math.cos(a)*r; pos.z = C.z - Math.sin(a)*r;
  } else if (t < 17){                 // orbit
    const k = (t-7)/10, kk = ease(k)*0.8 + k*0.2;
    const a = -Math.PI/2+0.5 + kk*Math.PI*1.65;
    const r = lerp(85, 72, Math.sin(k*Math.PI)), h = lerp(62, 48, Math.sin(k*Math.PI));
    pos.set(C.x + Math.cos(a)*r, h, C.z - Math.sin(a)*r);
  } else if (t < 22.5){               // low glide through the house (front → back)
    const k = ease((t-17)/5.5);
    const a0 = -Math.PI/2+0.5 + Math.PI*1.65;
    const p0 = new THREE.Vector3(C.x + Math.cos(a0)*85, 48, C.z - Math.sin(a0)*85);
    const path = [new THREE.Vector3(fx(250), 40, fz(1050)), new THREE.Vector3(fx(330), 34, fz(760)),
                  new THREE.Vector3(fx(380), 33, fz(500)), new THREE.Vector3(fx(470), 36, fz(330))];
    const curve = new THREE.CatmullRomCurve3([p0, ...path]);
    const lookCurve = new THREE.CatmullRomCurve3([C.clone(), new THREE.Vector3(fx(330),0,fz(560)),
      new THREE.Vector3(fx(330),0,fz(380)), new THREE.Vector3(fx(380),0,fz(200)), new THREE.Vector3(fx(560),0,fz(120))]);
    pos.copy(curve.getPoint(k)); look.copy(lookCurve.getPoint(k));
  } else {                            // rise to final overview
    const k = ease((t-22.5)/3.5);
    const s = new THREE.Vector3(fx(470), 36, fz(330)), e = new THREE.Vector3(C.x+0.01, 108, C.z+18);
    pos.lerpVectors(s, e, k);
    look.lerpVectors(new THREE.Vector3(fx(560),0,fz(120)), C, k);
  }
  return {pos, look};
}

{ const g = planCanvas.getContext('2d'); g.fillStyle='#ffffff'; g.fillRect(0,0,800,1100);
  g.strokeStyle='#1f2933'; g.lineCap='square';
  for (const [x1,y1,x2,y2,t] of SEGS){ g.lineWidth=t; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); }
  g.fillStyle='#1f2933'; g.textAlign='center';
  for (const [n,x,y] of [['LIVING',300,180],['MASTER',548,170],['KITCHEN',190,470],['NOOK',115,240],['DINING',160,640],['STUDY',140,800],
      ['BED 2',650,610],['BED 3',630,450],['BED 4',385,720],['GARAGE',605,880],['BATH',430,460],['UTILITY',505,630]]){ g.font='bold 15px sans-serif'; g.fillText(n,x,y); }
  planTex.needsUpdate = true; }
let FP = false;
const ceil = new THREE.Mesh(new THREE.BoxGeometry(700/PX, 0.15, 1000/PX), new THREE.MeshStandardMaterial({color:0xfbfaf7, roughness:1, emissive:0xcfcac2, emissiveIntensity:0.75}));
ceil.position.set(fx(400), WALL_H+0.08, fz(530)); ceil.receiveShadow = true; ceil.visible = false; scene.add(ceil);
const lamp = new THREE.PointLight(0xffe6c4, 25, 40, 1.6); scene.add(lamp);
lamp.visible = false;
const KF = [[0,262,985,262,700],[3,262,805,262,600],[6,265,705,150,650],[8.5,275,620,300,400],
 [11,295,500,170,420],[13.5,330,440,230,200],[16,395,405,300,140],[19,428,385,430,240],
 [21.5,478,372,478,250],[24,478,300,540,200],[27,560,250,470,150],
 [29.5,520,270,478,380],[32,478,330,380,470],[34,440,398,250,450],[36,335,402,250,520],[38,322,470,330,620],
 [39.5,345,530,600,530],[42,470,528,560,505],[44.5,555,535,620,450],[47,585,480,670,400],
 [49.5,620,460,560,540],[52,565,540,640,620],[54.5,600,590,680,560],[57,610,610,560,545],
 [59.5,540,540,460,540],[62,488,530,488,450],[64.5,445,545,430,700],[67,433,620,380,740],
 [69.5,435,705,340,735],[72,425,690,470,580],[74.5,440,580,500,600],[77,500,600,500,700],
 [79.5,500,670,520,780],[82,540,740,600,900],[85,600,762,610,1000]];
const v = (x,y,h)=>new THREE.Vector3(fx(x),h,fz(y));
const posC = new THREE.CatmullRomCurve3(KF.map(k=>v(k[1],k[2],5.4)), false, 'centripetal');
const lookC = new THREE.CatmullRomCurve3(KF.map(k=>v(k[3],k[4],4.9)), false, 'centripetal');
function fpAt(t){
  const T = KF.map(k=>k[0]); let i = 0; while (i < T.length-2 && t > T[i+1]) i++;
  const f = Math.min(1, Math.max(0, (t-T[i])/(T[i+1]-T[i])));
  const u = (i + f)/(T.length-1);
  return {pos: posC.getPoint(u), look: lookC.getPoint(u)};
}
window.renderAt = function(t){
  if (FP){
    for (const w of walls){ w.scale.y = w.userData.h; w.position.y = w.userData.base; w.visible = true; }
    for (const f of furniture){ f.visible = true; f.scale.y = 1; }
    for (const f of floors) f.material.opacity = 1;
    plan.visible = false; for (const l of labels) l.visible = false;
    ceil.visible = true; lamp.visible = true; for (const d of decor) d.visible = true;
    camera.fov = 68; camera.near = 0.2; camera.updateProjectionMatrix();
    const {pos, look} = fpAt(t);
    pos.y += Math.sin(t*Math.PI*3.6)*0.04;        // subtle walking bob
    camera.position.copy(pos); camera.lookAt(look);
    lamp.position.set(pos.x, 8.3, pos.z);
    renderer.render(scene, camera); return;
  }
  ceil.visible = false; lamp.visible = false; camera.fov = 40; camera.near = 0.5; camera.updateProjectionMatrix();
  const grow = ease((t-2.5)/3.2);
  for (const w of walls){ w.scale.y = Math.max(0.001, w.userData.h*grow); w.position.y = w.userData.base*grow; w.visible = grow>0.002; }
  const fur = ease((t-5)/1.5);
  for (const f of furniture){ f.visible = fur>0.01; f.material.opacity = 1; f.scale.y = Math.max(0.001,fur); }
  for (const d of decor) d.visible = fur>0.5;
  planMat.opacity = 1 - ease((t-3)/2.5); plan.visible = planMat.opacity > 0.01;
  const fl = ease((t-2.5)/2.5); for (const f of floors) f.material.opacity = fl;
  const lab = Math.max(ease((t-5.5)/1.2) * (1-ease((t-15.5)/1.5)), ease((t-23)/2));
  for (const l of labels){ l.material.opacity = lab; l.visible = lab>0.01; }
  if (!window.__orbit){ const {pos, look} = camAt(t); camera.position.copy(pos); camera.lookAt(look); }
  renderer.render(scene, camera);
};
// ---------- interactive player ----------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enabled = false; controls.enableDamping = true; controls.autoRotate = true; controls.autoRotateSpeed = 0.6;
controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 25; controls.maxDistance = 140;
let mode = 'intro', t0 = performance.now();
const ui = window.TV3D = {
  status: () => mode,
  replay(){ mode='intro'; FP=false; window.__orbit=false; controls.enabled=false; t0=performance.now(); },
  walk(){ mode='walk'; FP=true; window.__orbit=false; controls.enabled=false; t0=performance.now(); document.dispatchEvent(new CustomEvent('tv3d', {detail:'walk'})); },
  orbit(){ mode='orbit'; FP=false; window.__orbit=true; window.renderAt(17); controls.target.set(fx(400),0,fz(560)); camera.position.set(fx(400)-42, 58, fz(560)+52); camera.lookAt(controls.target); controls.enabled=true; controls.update(); document.dispatchEvent(new CustomEvent('tv3d', {detail:'orbit'})); }
};
function frame(now){
  const t = (now - t0) / 1000;
  if (mode === 'intro'){ if (t > 17) ui.orbit(); else window.renderAt(t); }
  else if (mode === 'walk'){ if (t > 85) ui.orbit(); else window.renderAt(t); }
  else { controls.update(); window.renderAt(30); }
  requestAnimationFrame(frame);
}
const io = new IntersectionObserver(([e]) => { host.dataset.visible = e.isIntersecting ? '1' : '0'; });
io.observe(host);
requestAnimationFrame(frame);
addEventListener('resize', () => { W = host.clientWidth; H = host.clientHeight; renderer.setSize(W, H); camera.aspect = W/H; camera.updateProjectionMatrix(); });
document.dispatchEvent(new CustomEvent('tv3d', {detail:'ready'}));
