// Объёмные иероглифы (Дарья, 14.12): контур из данных черт Hanzi Writer → выдавливание с фаской,
// 3 источника света, медленное несинхронное покачивание, мягкая тень.
// Собирается: npx esbuild hz3d.src.js --bundle --minify --format=iife --outfile=hz3d.js
import {Scene,PerspectiveCamera,WebGLRenderer,AmbientLight,DirectionalLight,Group,Mesh,MeshStandardMaterial,ExtrudeGeometry,Box3,Vector3,SRGBColorSpace} from 'three';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
const L=new SVGLoader();
function glyph(c,mat){const D=(window.HZDATA||{})[c];if(!D)return null;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg">${D.strokes.map(d=>`<path d="${d}"/>`).join('')}</svg>`;
  const g=new Group();
  for(const p of L.parse(svg).paths)for(const sh of SVGLoader.createShapes(p)){
    const geo=new ExtrudeGeometry(sh,{depth:110,bevelEnabled:true,bevelThickness:26,bevelSize:14,bevelSegments:5,curveSegments:10});
    g.add(new Mesh(geo,mat));}
  return g;}
function mount(el){
  const text=[...(el.dataset.hz3d||'')],col=el.dataset.col||'#F6F2FF';
  let R;try{R=new WebGLRenderer({antialias:true,alpha:true});}catch(e){return;}
  const W=+el.dataset.w||el.clientWidth||300,H=+el.dataset.h||el.clientHeight||150;
  R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));R.setSize(W,H);R.outputColorSpace=SRGBColorSpace;
  const S=new Scene(),cam=new PerspectiveCamera(30,W/H,10,20000);
  S.add(new AmbientLight(0xffffff,.75));
  const key=new DirectionalLight(0xffffff,1.9);key.position.set(-600,900,1100);S.add(key);
  const fill=new DirectionalLight(0xC9B8FF,.6);fill.position.set(900,-200,600);S.add(fill);
  const rim=new DirectionalLight(0xB8D4FF,1.4);rim.position.set(300,400,-1200);S.add(rim);
  const mat=el.dataset.col?new MeshStandardMaterial({color:col,roughness:.38,metalness:.08})
    :new MeshStandardMaterial({color:'#FFFFFF',emissive:'#6E5AA8',emissiveIntensity:.45,roughness:.32,metalness:.05});
  const word=new Group();let x=0;
  for(const c of text){const g=glyph(c,mat);if(g){g.position.x=x;word.add(g);}x+=1000;}
  // данные черт: y вниз, база 900 → переворачиваем
  // данные черт Hanzi Writer уже «y вверх», как в three.js — не переворачиваем
  const box=new Box3().setFromObject(word),ctr=box.getCenter(new Vector3()),sz=box.getSize(new Vector3());
  word.position.sub(ctr);
  const pivot=new Group();pivot.add(word);S.add(pivot);
  const fit=Math.max(sz.x/(W/H),sz.y)*1.4;
  cam.position.set(0,0,fit/2/Math.tan(15*Math.PI/180));cam.lookAt(0,0,0);
  el.textContent='';el.appendChild(R.domElement);
  const sh=document.createElement('i');sh.className='hz3sh';el.appendChild(sh);
  el.classList.add('on3d');
  let cx=0,cy=0;const ph=Math.random()*6;
  const red=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tick=t=>{requestAnimationFrame(tick);
    if(!el.isConnected||!el.closest('.slide.live')&&el.closest('.slide'))return;
    const s=red?0:t/1000+ph;
    const ry=Math.sin(s*.9)*.12+Math.sin(s*.37)*.05;
    const rx=Math.sin(s*.63+1)*.07;
    cx+=(ry-cx)*.07;cy+=(rx-cy)*.07;
    pivot.rotation.y=cx;pivot.rotation.x=cy;pivot.rotation.z=red?0:Math.sin(s*.51+2)*.025;
    const f=red?0:Math.sin(s*1.1);pivot.position.y=f*sz.y*.025;
    sh.style.transform=`translateX(-50%) scale(${1-f*.06})`;sh.style.opacity=.55+f*.1;
    R.render(S,cam);};
  requestAnimationFrame(tick);}
window.hz3dMount=root=>(root||document).querySelectorAll('[data-hz3d]:not(.on3d)').forEach(mount);
