import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {gsap} from 'gsap';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {createSurfaces,contactShadow} from './surfaces';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {makeDisplay} from './displays';
import {createTapeLibrary} from './tapes';
import {posterTexture,rugTexture} from './interior-art';

export function createWorld(host:HTMLElement,onZone:(zone:string)=>void){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(max-width:650px)').matches?1.25:1.65));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;renderer.outputColorSpace=T.SRGBColorSpace;host.append(renderer.domElement);
 const compact=matchMedia('(max-width:650px), (max-height:500px)').matches;const scene=new T.Scene();scene.background=new T.Color(0x23332a);const surfaces=createSurfaces();const camera=new T.PerspectiveCamera(38,1,.1,100);const origin=new T.Vector3(15,14.5,11.5),look=new T.Vector3(0,1.55,0);camera.position.copy(origin);
 const controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(look);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=2.4;controls.maxDistance=32;controls.minPolarAngle=.45;controls.maxPolarAngle=1.40;controls.update();
 const root=new T.Group();scene.add(root);scene.add(camera);const tapes=createTapeLibrary();const physicalTapes:T.Mesh[]=[];let held:T.Mesh|undefined;let rotation=0;const replacementParts:T.Object3D[]=[];const reflections:Reflector[]=[];const artMaps:T.Texture[]=[];
 function backdrop(night:boolean){const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d')!;const light=g.createRadialGradient(256,238,18,256,238,350);light.addColorStop(0,night?'#314239':'#485c4d');light.addColorStop(.62,night?'#1b3027':'#263b30');light.addColorStop(1,night?'#0c1814':'#101f18');g.fillStyle=light;g.fillRect(0,0,512,512);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;artMaps.push(map);return map}
 const dayBackdrop=backdrop(false),nightBackdrop=backdrop(true);scene.background=dayBackdrop;
 // A small prefiltered environment provides soft highlights without a live reflection camera.
 const pmrem=new T.PMREMGenerator(renderer);const studio=new RoomEnvironment();const envTarget=pmrem.fromScene(studio,.06);studio.dispose();pmrem.dispose();scene.environment=envTarget.texture;scene.environmentIntensity=.48;
 let composer:EffectComposer|undefined;let bloom:UnrealBloomPass|undefined;
 if(!compact){try{composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new T.Vector2(1,1),.23,.5,1.15);composer.addPass(bloom);composer.addPass(new OutputPass());}catch{composer?.dispose();composer=undefined;bloom=undefined}}
 renderer.domElement.dataset.quality=composer?'cinematic':'efficient';
 const hemi=new T.HemisphereLight(0xdbe9cf,0x4b3226,1.35);scene.add(hemi);
 const key=new T.DirectionalLight(0xffd7a0,2.35);key.position.set(3,10,7);key.castShadow=true;key.shadow.mapSize.set(compact?512:1024,compact?512:1024);Object.assign(key.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:30});key.shadow.normalBias=.035;scene.add(key);
 const fill=new T.DirectionalLight(0x83b9be,1.25);fill.position.set(-8,5,-6);scene.add(fill);
 const mat=(c:number,rough=.83,metal=0)=>new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal});
 const wood=mat(0x81543a),edge=mat(0xb08b60),cream=mat(0xcbb58c),dark=mat(0x27362f),green=mat(0x416459),brick=mat(0x825a46),glass=mat(0x52786b,.21,.15),asphalt=mat(0x4a514a,.32,.15);
 surfaces.apply(wood,'walnut',.023);surfaces.apply(edge,'walnut',.017);surfaces.apply(cream,'ceramic',.012);surfaces.apply(green,'enamel',.014);surfaces.apply(brick,'plaster',.032);surfaces.apply(asphalt,'pavement',.018);const floorDark=surfaces.apply(mat(0x27362f,.55),'ceramic',.012);const tileLight=surfaces.apply(mat(0xcbb58c,.47),'ceramic',.012);const paving=surfaces.apply(mat(0x89765a,.72),'pavement',.026);
 const glow=new T.MeshStandardMaterial({color:0xffc48c,emissive:0xff9c5f,emissiveIntensity:2.3,roughness:.5});
 const tealGlow=new T.MeshStandardMaterial({color:0x95dbc0,emissive:0x56ad99,emissiveIntensity:1.15});
 const palette=[0x9f6759,0xd5b379,0x4d7465,0x7e657e,0x66829b,0xb7a381,0x9d7b46].map(c=>mat(c));
 const meshes:T.Mesh[]=[];const targets:T.Object3D[]=[];const staticBatches:T.InstancedMesh[]=[];const geometryCache=new Map<string,T.BoxGeometry>();
 function box(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,parent:T.Object3D=root){const k=[w,h,d].join(',');let geo=geometryCache.get(k);if(!geo){geo=new T.BoxGeometry(w,h,d);geometryCache.set(k,geo)}const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);meshes.push(o);return o}
 // Batch only explicitly static geometry. Keep physical project tapes, animated
 // props and replaceable fallback meshes separate so selection remains correct.
 function batchStatic(items:T.Mesh[]){const groups=new Map<T.Material,T.Mesh[]>();for(const m of items){if(Array.isArray(m.material)||m.parent!==root)continue;const g=groups.get(m.material)||[];g.push(m);groups.set(m.material,g)}
 const unit=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3(),quaternion=new T.Quaternion();
 let removed=0;for(const [material,group] of groups){if(group.length<3)continue;const inst=new T.InstancedMesh(unit,material,group.length);inst.castShadow=inst.receiveShadow=true;
 group.forEach((m,i)=>{const dims=(m.geometry as T.BoxGeometry).parameters;position.copy(m.position);quaternion.copy(m.quaternion);scale.set(dims.width*m.scale.x,dims.height*m.scale.y,dims.depth*m.scale.z);matrix.compose(position,quaternion,scale);inst.setMatrixAt(i,matrix);m.removeFromParent();removed++});inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();root.add(inst);staticBatches.push(inst)}
 renderer.domElement.dataset.batchedMeshes=String(Number(renderer.domElement.dataset.batchedMeshes||0)+removed);
 renderer.domElement.dataset.staticBatches=String(staticBatches.length);
 }
 function cylinder(x:number,y:number,z:number,r:number,h:number,m:T.Material,parent:T.Object3D=root){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,24),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function sphere(x:number,y:number,z:number,r:number,m:T.Material,parent:T.Object3D=root){const o=new T.Mesh(new T.SphereGeometry(r,16,12),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
 function target(x:number,y:number,z:number,w:number,h:number,d:number,zone:string){const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));o.position.set(x,y,z);o.userData.zone=zone;root.add(o);targets.push(o);return o}
 function textTexture(title:string,sub:string,bg:string,fg:string){const c=document.createElement('canvas');c.width=1024;c.height=256;const ctx=c.getContext('2d')!;ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256);ctx.strokeStyle=fg;ctx.lineWidth=8;ctx.strokeRect(14,14,996,228);ctx.textAlign='center';ctx.fillStyle=fg;ctx.font='bold 72px Georgia';ctx.fillText(title,512,120,950);ctx.font='28px monospace';ctx.fillText(sub,512,184,950);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx}
 function sign(title:string,sub:string,x:number,y:number,z:number,w:number,h:number,rot=0){const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:textTexture(title,sub,'#233b32','#f3d2a0'),emissive:0x64503a,emissiveIntensity:.25,side:T.DoubleSide}));o.position.set(x,y,z);o.rotation.y=rot;root.add(o);return o}
 // Architectural plinth, wet street and individually laid pavement.
 box(0,-.34,0,10.7,.65,8.8,dark);box(0,.02,0,10.7,.12,8.8,asphalt);
 const pavementStart=meshes.length;for(let i=0;i<14;i++)for(let j=0;j<3;j++)box(-4.87+i*.75,.10,2.6+j*.57,.735,.08,.55,(i+j)%2?paving:edge);batchStatic(meshes.slice(pavementStart));
 // Shallow planar reflective strips on the exposed wet pavement.
 // Desktop only: the direct mobile renderer keeps its existing material response.
 if(!compact){
  const puddle=new Reflector(new T.ShapeGeometry((()=>{const p=new T.Shape();p.moveTo(-1.65,-.04);p.bezierCurveTo(-1.2,-.21,-.42,-.16,0,-.11);p.bezierCurveTo(.65,-.16,1.25,-.22,1.58,-.03);p.bezierCurveTo(1.8,.12,.62,.19,0,.12);p.bezierCurveTo(-.8,.21,-1.5,.14,-1.65,-.04);return p})()),{textureWidth:384,textureHeight:192,color:0x4c594f,clipBias:.003,multisample:0});
  puddle.material.transparent=true;puddle.material.depthWrite=false;puddle.material.fragmentShader=puddle.material.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n gl_FragColor.a = 0.42;');puddle.material.needsUpdate=true;puddle.rotation.x=-Math.PI/2;puddle.position.set(.1,.144,3.73);root.add(puddle);reflections.push(puddle);
 }
 renderer.domElement.dataset.reflection=reflections.length?'planar':'environment';
 box(0,.13,-.64,8.3,.18,5.75,wood);
 const tilesStart=meshes.length;for(let i=0;i<14;i++)for(let j=0;j<10;j++)box(-3.88+i*.59,.235,-3.26+j*.55,.575,.035,.535,(i+j)%2?tileLight:floorDark);batchStatic(meshes.slice(tilesStart));
 // Two solid walls and an open cutaway roof perimeter.
 box(0,2.05,-3.53,8.5,3.68,.25,brick);box(-4.2,2.05,-.65,.25,3.68,5.75,brick);
 // Beaded dado and painted wall panels add a real architectural scale.
 box(0,.57,-3.365,8.35,.65,.08,green);box(-4.035,.57,-.65,.08,.65,5.65,green);
 box(0,.93,-3.315,8.35,.085,.12,edge);box(-3.985,.93,-.65,.12,.085,5.65,edge);
 for(let i=0;i<14;i++)box(-3.96+i*.61,.57,-3.308,.035,.58,.02,edge);
 for(let i=0;i<9;i++)box(-3.978,.57,-3.1+i*.61,.02,.58,.035,edge);
 for(let i=0;i<13;i++){box(-3.95+i*.65,3.8,-3.37,.59,.15,.12,edge);box(-4.04,3.78,-3.25+i*.43,.12,.14,.38,edge)}
 box(0,3.93,-3.4,8.65,.28,.55,green);box(-4.13,3.93,-.72,.55,.28,5.85,green);
 box(0,3.72,2.19,8.65,.45,.56,green);box(4.12,3.72,-.64,.52,.45,5.75,green);
 for(const x of [-4.08,4.08])for(const z of [-3.35,2.19])box(x,1.99,z,.24,3.65,.24,wood);
 // Front canopy: simple fallback kept until the authored GLB loads.
 const canopyStart=root.children.length;
 for(let i=0;i<16;i++)box(-3.94+i*.525,3.35,2.62,.51,.13,1.0,i%2?cream:green);
 box(0,3.27,3.08,8.48,.22,.09,green);
 sign('PORTFOLIO STORE','INDEPENDENT VIDEO CLUB',0,3.86,2.49,6.8,.92);
 replacementParts.push(...root.children.slice(canopyStart));
 for(const x of [-3.95,-2.35,2.35,3.95])box(x,1.69,2.12,.09,2.79,.11,wood);
 for(const x of [-3.15,3.15]){box(x,.47,2.12,1.58,.35,.15,wood);box(x,2.99,2.12,1.58,.12,.15,wood)}
 // Left side window with inset night-coloured glazing.
 box(-4.04,2.25,-.55,.06,1.68,2.3,glass);
 for(const z of [-1.68,-.55,.58])box(-3.99,2.25,z,.08,1.78,.065,edge);
 for(const y of [1.4,2.25,3.1])box(-3.99,y,-.55,.08,.065,2.38,edge);
 // Shelves of tapes, readable signs and featured cover faces.
 function shelf(x:number,z:number,w:number,seed:number){box(x,1.64,z,w,2.7,.16,wood);for(const side of [-1,1])box(x+side*(w/2-.06),1.64,z+.23,.12,2.7,.63,wood);for(let r=0;r<4;r++){let y=.51+r*.58;box(x,y,z+.25,w,.09,.68,edge);for(let i=0;i<Math.floor(w/.155)-1;i++){const xx=x-w/2+.15+i*.155,ht=.32+((i*7+r)%6)*.018;box(xx,y+.05+ht/2,z+.29,.135,ht,.3,palette[(i+r+seed)%palette.length]);box(xx,y+.11+ht/2,z+.447,.077,.13,.012,cream)}}box(x,3.03,z+.25,w,.12,.65,wood)}
 const shelfStart=meshes.length;shelf(-2.05,-2.96,3.15,0);shelf(2.0,-2.96,3.05,3);batchStatic(meshes.slice(shelfStart));
 sign('NEW RELEASES','PROJECT COLLECTION',-2.05,3.17,-2.58,2.65,.39);sign('THE CLASSICS','DIGITAL ARCHIVE',2,3.17,-2.58,2.65,.39);
 target(-2.0,1.7,-2.58,3.3,2.6,.8,'projects');
 // Freestanding staff picks table and original cover art.
 box(-2.2,.76,.44,2.15,1.03,.78,wood);box(-2.2,1.31,.44,2.28,.12,.92,edge);
 box(-2.2,1.49,.20,2.13,.24,.32,wood);
 for(const [i,p] of tapes.projects.entries()){
  const row=Math.floor(i/5),o=tapes.get(p);
  o.position.set(-3.02+(i%5)*.41,1.63+row*.24,row===0?.74:.22);root.add(o);physicalTapes.push(o);
 }
 renderer.domElement.dataset.physicalTapes=String(physicalTapes.length);
 sign('STAFF PICKS','FEATURED WORK',-2.2,.81,.846,1.72,.45);target(-2.2,.80,.58,2.3,1.05,1,'projects');
 // CRT, working-navigation hitbox, analogue deck and screening bench.
 box(.04,.65,-1.95,1.42,.85,.8,wood);box(.04,1.13,-1.95,1.52,.12,.9,edge);
 const crtStart=root.children.length;const tv=box(.04,1.63,-1.95,1.28,.82,.67,cream);box(-.10,1.65,-1.595,.86,.57,.05,dark);box(-.10,1.65,-1.56,.76,.48,.025,tealGlow);
 for(let i=0;i<6;i++)box(-.1,1.45+i*.077,-1.54,.72,.009,.008,dark);
 for(let i=0;i<2;i++){let knob=cylinder(.51,1.56+i*.23,-1.55,.067,.045,wood);knob.rotation.x=Math.PI/2}
 box(.04,1.18,-1.42,1.19,.13,.50,dark);box(-.12,1.18,-1.16,.65,.025,.008,wood);
 replacementParts.push(...root.children.slice(crtStart));sign('NOW PLAYING','PRESS PLAY',.04,2.22,-1.58,1.36,.38);target(.04,1.65,-1.45,1.5,1.5,.8,'screening');
 // Checkout counter with computer, receipt book, lamp and vintage sign.
 box(2.56,.78,.73,2.3,1.09,.9,wood);box(2.56,1.37,.73,2.46,.15,1.02,edge);
 for(let i=0;i<12;i++)box(1.54+i*.185,.76,1.20,.035,.97,.03,edge);
 box(2.42,1.72,.62,.63,.58,.45,cream);box(2.42,1.72,.855,.48,.39,.025,tealGlow);box(2.42,1.48,.98,.66,.06,.28,dark);
 box(3.22,1.48,.87,.42,.07,.31,cream);cylinder(1.67,1.49,.54,.14,.07,edge);cylinder(1.67,1.69,.54,.028,.35,edge);cylinder(1.67,1.91,.54,.19,.16,green);cylinder(1.67,1.82,.54,.15,.035,glow);
 sign('CHECKOUT','MEMBERSHIP DESK',2.56,.79,1.25,1.88,.46);target(2.6,1.09,1.28,2.5,1.8,.85,'checkout');
 target(2.42,1.75,.99,.73,.72,.48,'about');
 // Both displays are real world-space meshes, independent of the replaceable GLB.
 const television=makeDisplay(.70,.42);television.mesh.position.set(-.10,1.65,-1.473);root.add(television.mesh);
 television.show('PS ORIGINALS','Now playing','Select the screen to explore project chapters.','SP / VHS');
 const computer=makeDisplay(.445,.34);computer.mesh.position.set(2.42,1.72,.876);root.add(computer.mesh);
 computer.show('STAFF TERMINAL','Portfolio Store','10 releases • 8 skill groups','SELECT FOR STAFF FILE');
 renderer.domElement.dataset.display='ready';
 // Decorative original film posters, plants and roof projector.
 // Three framed original fictional movie posters, positioned beside the side window.
 const frameMat=mat(0x342c24,.65),brassTrim=mat(0x9f8055,.47,.35);
 for(let i=0;i<3;i++){const z=-2.65+i*.88;box(-3.985,2.34,z,.075,1.08,.77,frameMat);box(-3.938,2.34,z,.022,1.01,.70,brassTrim);const map=posterTexture(i);artMaps.push(map);const art=new T.Mesh(new T.PlaneGeometry(.64,.91),new T.MeshStandardMaterial({map,roughness:.84}));art.position.set(-3.918,2.34,z);art.rotation.y=Math.PI/2;root.add(art)}
 const runnerMap=rugTexture();artMaps.push(runnerMap);const runner=new T.Mesh(new T.PlaneGeometry(1.04,2.35),new T.MeshStandardMaterial({map:runnerMap,roughness:1}));runner.rotation.x=-Math.PI/2;runner.position.set(-.35,.259,.52);runner.receiveShadow=true;root.add(runner);
 // Brass door threshold and little exterior bench.
 box(0,.266,2.13,3.75,.035,.16,brassTrim);
 box(4.42,.40,-1.14,.75,.10,1.6,wood);for(const z of [-1.73,-.55]){box(4.42,.23,z,.63,.25,.095,frameMat)}for(let j=0;j<3;j++)box(4.76,.61+j*.12,-1.14,.065,.09,1.54,wood);
 // Two miniature stacked film magazines by the CRT and a small return tray.
 for(let j=0;j<3;j++){const magazine=box(.61,.30+j*.035,-1.27,.29,.035,.40,palette[(j+1)%palette.length]);magazine.rotation.y=(j-1)*.13}
 box(3.18,1.47,.93,.43,.055,.30,frameMat);for(const x of [3.0,3.36])box(x,1.52,.93,.035,.08,.30,edge);
 renderer.domElement.dataset.interiorArt='3 posters and runner';
 function plant(x:number,z:number){cylinder(x,.4,z,.2,.31,wood);for(let i=0;i<7;i++){const a=i*2.4;let leaf=sphere(x+Math.cos(a)*.16,.66+(i%3)*.09,z+Math.sin(a)*.16,.13,green);leaf.scale.set(.65,1.6,.8);leaf.rotation.z=Math.sin(a)*.45}}
 plant(-3.7,3.55);plant(3.8,3.56);plant(3.7,-2.43);
 box(-2.8,.47,3.46,.58,.7,.44,wood);sign('OPEN','LATE',-2.8,.64,3.7,.46,.43);box(3.18,.43,3.54,.52,.64,.43,dark);sign('RETURN','TAPES',3.18,.51,3.77,.45,.36);
 const reels:T.Group[]=[];const projector=new T.Group();projector.position.set(-2.55,4.17,-3.32);root.add(projector);replacementParts.push(projector);box(0,.22,0,.76,.43,.38,dark,projector);for(const x of [-.22,.22]){const pivot=new T.Group();pivot.position.set(x,.56,0);projector.add(pivot);reels.push(pivot);const reel=cylinder(0,0,0,.23,.07,edge,pivot);reel.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const hole=cylinder(Math.cos(a)*.13,Math.sin(a)*.13,.041,.044,.015,dark,pivot);hole.rotation.x=Math.PI/2}}const lens=cylinder(.45,.22,0,.15,.20,glow,projector);lens.rotation.z=Math.PI/2;
 const cat=new T.Group();cat.position.set(-.55,.26,1.65);root.add(cat);const fur=mat(0x332b27);let body=sphere(0,.17,0,.19,fur,cat);body.scale.set(1.45,.8,.75);sphere(.22,.27,0,.13,fur,cat);for(const z of [-.075,.075]){const ear=new T.Mesh(new T.ConeGeometry(.07,.16,4),fur);ear.position.set(.22,.41,z);cat.add(ear)}const paws:T.Mesh[]=[];for(const x of [-.12,.13])for(const z of [-.08,.08])paws.push(box(x,.065,z,.07,.13,.07,fur,cat));const tail=cylinder(-.31,.24,0,.035,.28,fur,cat);tail.rotation.z=.9;
 target(-2.55,4.62,-3.32,1.05,.9,.8,'discovery:projector');
 const catHit=target(-.55,.52,1.65,.65,.6,.48,'discovery:cat');
 // Authored soft contact-shadow decals complement the dynamic directional shadow map.
 const fallbackShadows:T.Mesh[]=[];const shade=contactShadow();const shadeMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 for(const [x,z,w,d] of [[-2.05,-2.62,3.8,1.3],[2,-2.62,3.7,1.3],[-2.2,.44,2.7,1.5],[2.56,.73,2.9,1.5],[.04,-1.95,1.9,1.25]]){const o=new T.Mesh(new T.PlaneGeometry(w,d),shadeMat);o.rotation.x=-Math.PI/2;o.position.set(x,.255,z);root.add(o);fallbackShadows.push(o)}
 renderer.domElement.dataset.floorLighting='contact-fallback';
 const aoURL=new URL(import.meta.env.BASE_URL+'models/floor-ao.png',document.baseURI).href;
 new T.TextureLoader().load(aoURL,map=>{if(disposed){map.dispose();return}map.colorSpace=T.NoColorSpace;artMaps.push(map);const overlay=new T.Mesh(new T.PlaneGeometry(8.36,5.78),new T.MeshBasicMaterial({map,transparent:true,blending:T.MultiplyBlending,depthWrite:false,toneMapped:false}));overlay.rotation.x=-Math.PI/2;overlay.position.set(0,.257,-.65);root.add(overlay);fallbackShadows.forEach(o=>o.visible=false);renderer.domElement.dataset.floorLighting='baked-ao';dirty=true},undefined,()=>{renderer.domElement.dataset.floorLighting='contact-fallback'});
 const lamps:T.PointLight[]=[];for(const x of [-2.4,0,2.4]){cylinder(x,3.32,-.85,.18,.13,wood);cylinder(x,3.24,-.85,.14,.04,glow);const l=new T.PointLight(0xffbc7a,14,6,2);l.position.set(x,3.16,-.85);scene.add(l);lamps.push(l)}
 // Marker sprites are in world space, not just overlaid HTML.
 const navigationMarkers:T.Sprite[]=[];
 const badge=(label:string,zone:string,x:number,y:number,z:number)=>{const tex=textTexture(label,'SELECT','#233b32','#f3d2a0');const o=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));o.position.set(x,y,z);o.scale.set(1.13,.28,1);o.userData.zone=zone;root.add(o);targets.push(o);navigationMarkers.push(o)};
 badge('PROJECTS','projects',-2.4,2.10,.95);badge('SCREENING','screening',.1,2.72,-1.25);badge('CHECKOUT','checkout',3.32,1.95,1.55);badge('ABOUT','about',2.15,2.42,.84);
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,after=false,disposed=false,raf=0,dirty=true;const ray=new T.Raycaster(),pointer=new T.Vector2();let start=[0,0];
 const views:Record<string,[number[],number[]]>={projects:[[2.1,5.3,8.2],[-2,1.25,-1]],screening:[[.8,2.65,1.95],[-.1,1.65,-1.48]],checkout:[[8,5.1,5.8],[2.4,1.2,.6]],about:[[3.65,2.85,3.1],[2.42,1.72,.88]]};
 function select(zone:string){const v=views[zone];if(!v)return;gsap.killTweensOf(camera.position);gsap.killTweensOf(controls.target);if(paused){camera.position.fromArray(v[0]);controls.target.fromArray(v[1]);controls.update();dirty=true}else{gsap.to(camera.position,{x:v[0][0],y:v[0][1],z:v[0][2],duration:1.15,ease:'power3.inOut',onUpdate:()=>{dirty=true}});gsap.to(controls.target,{x:v[1][0],y:v[1][1],z:v[1][2],duration:1.15,ease:'power3.inOut',onUpdate:()=>{dirty=true}})}}
 function reset(){closeTape();gsap.killTweensOf(camera.position);gsap.killTweensOf(controls.target);camera.position.copy(origin);controls.target.copy(look);controls.update();dirty=true}
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w<1||h<1)return;renderer.setSize(w,h,false);composer?.setSize(w,h);camera.aspect=w/h;camera.fov=w/h<.9?Math.min(72,52+Math.max(0,.66-w/h)*75):38;camera.updateProjectionMatrix();dirty=true}
 const obs=new ResizeObserver(resize);obs.observe(host);resize();
 controls.addEventListener('change',()=>{dirty=true});
 renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});
 function pick(e:PointerEvent){if(held)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);
 const hits=ray.intersectObjects([...physicalTapes,...targets],false);const first=hits[0];if(!first)return;
 // A tape should not be selectable through opaque architecture. Markers and general
 // destinations keep their broad navigation hitboxes for convenience.
 if(String(first.object.userData.zone).startsWith('tape:')){
  const obstacles=ray.intersectObjects([...meshes.filter(m=>m.parent&&m.visible&&!physicalTapes.includes(m)),...staticBatches],false);
  if(obstacles.some(h=>h.distance<first.distance-.02))return hits.find(h=>!String(h.object.userData.zone).startsWith('tape:'))?.object.userData.zone as string|undefined;
 }
 return first.object.userData.zone as string|undefined}
 let lastDragX=0;
 renderer.domElement.addEventListener('pointerdown',e=>{lastDragX=e.clientX;if(held)renderer.domElement.setPointerCapture(e.pointerId)});
 function rotateTape(delta:number){if(!held)return;rotation+=delta;held.rotation.y=rotation;renderer.domElement.dataset.tapeAngle=String(Math.round(rotation*180/Math.PI));dirty=true}
 function inspectTape(id:number){const p=tapes.projects.find(x=>x.id===id);if(!p)return;closeTape();gsap.killTweensOf(camera.position);gsap.killTweensOf(controls.target);held=tapes.get(p);held.castShadow=false;held.receiveShadow=false;held.position.set(0,.13,-2.7);held.scale.setScalar(2.4);camera.add(held);navigationMarkers.forEach(m=>m.visible=false);renderer.domElement.dataset.markers='hidden';controls.enabled=false;rotation=0;renderer.domElement.dataset.heldTape=String(id);renderer.domElement.dataset.tapeAngle='0';dirty=true}
 function closeTape(){if(held){held.removeFromParent();held=undefined}navigationMarkers.forEach(m=>m.visible=true);renderer.domElement.dataset.markers='visible';controls.enabled=true;delete renderer.domElement.dataset.heldTape;delete renderer.domElement.dataset.tapeAngle;dirty=true}
 const loaded=new T.Group();loaded.position.set(-.12,1.18,-1.095);root.add(loaded);let cartridge:T.Mesh|undefined;
 function loadTape(id:number){const p=tapes.projects.find(x=>x.id===id);if(!p)return;if(cartridge){gsap.killTweensOf(cartridge.position);cartridge.removeFromParent()}cartridge=tapes.get(p);cartridge.rotation.x=-Math.PI/2;cartridge.scale.set(.94,.38,.44);cartridge.position.set(0,0,paused?.08:.33);loaded.add(cartridge);if(!paused)gsap.to(cartridge.position,{z:.08,duration:.4,ease:'power2.out',onUpdate:()=>{dirty=true}});renderer.domElement.dataset.loadedTape=String(id);dirty=true}
 function ejectTape(){if(cartridge){gsap.killTweensOf(cartridge.position);cartridge.removeFromParent()}cartridge=undefined;delete renderer.domElement.dataset.loadedTape;dirty=true}
 renderer.domElement.addEventListener('pointermove',e=>{if(held){if(e.buttons&1){rotateTape((e.clientX-lastDragX)*.012);lastDragX=e.clientX}renderer.domElement.style.cursor='grab';return}renderer.domElement.style.cursor=pick(e)?'pointer':'grab'});
 renderer.domElement.addEventListener('pointerup',e=>{if(held)return;if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return;const zone=pick(e);if(zone)onZone(zone)});
 let lastAmbient=0,ambientTime=0;function tick(time:number){if(disposed)return;raf=requestAnimationFrame(tick);if(document.hidden)return;controls.update();if(!paused&&time-lastAmbient>=(compact?83:50)){const dt=lastAmbient?Math.min(.1,(time-lastAmbient)/1000):0;lastAmbient=time;ambientTime+=dt;const t=ambientTime;const step=Math.sin(t*8);cat.position.x=-.55+Math.sin(t*.36)*.60;cat.rotation.y=Math.cos(t*.36)>=0?0:Math.PI;catHit.position.x=cat.position.x;tail.rotation.z=.9+Math.sin(t*2.2)*.20;paws.forEach((p,i)=>{p.position.y=.065+Math.max(0,Math.sin(t*8+(i===0||i===3?0:Math.PI)))*.035});body.position.y=.17+.009*Math.abs(step);reels.forEach((r,i)=>r.rotation.z=t*(i===0?.65:-.48));renderer.domElement.dataset.ambientFrame=String(Math.floor(t*20));dirty=true}if(dirty){if(composer){renderer.info.autoReset=false;renderer.info.reset();composer.render();renderer.domElement.dataset.triangles=String(renderer.info.render.triangles);renderer.domElement.dataset.drawCalls=String(renderer.info.render.calls);renderer.info.autoReset=true}else{renderer.render(scene,camera);renderer.domElement.dataset.triangles=String(renderer.info.render.triangles);renderer.domElement.dataset.drawCalls=String(renderer.info.render.calls)}dirty=false}}
 renderer.domElement.dataset.assetState='fallback';
 const modelURL=new URL(import.meta.env.BASE_URL+'models/storefront.glb',document.baseURI).href;
 new GLTFLoader().load(modelURL,gltf=>{if(disposed)return;gltf.scene.traverse(o=>{if(o instanceof T.Mesh){o.castShadow=true;o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(m instanceof T.MeshStandardMaterial){m.envMapIntensity=.6;const n=m.name.toLowerCase();if(n.includes('canvas'))surfaces.apply(m,'canvas',.018);else if(n.includes('enamel'))surfaces.apply(m,'enamel',.009)}}}});root.add(gltf.scene);root.updateMatrixWorld(true);
 // Re-parent exported reel parts around their respective physical axles.
 const reelParts:T.Object3D[]=[];gltf.scene.traverse(o=>{if(o instanceof T.Mesh&&/^(Reel|Wound.film.spool)/i.test(o.name))reelParts.push(o)});
 if(reelParts.length>=2){reels.length=0;const centers=[-2.79,-2.31];for(const x of centers){const pivot=new T.Group();pivot.position.set(x,4.75,-3.295);root.add(pivot);reels.push(pivot)}root.updateMatrixWorld(true);for(const o of reelParts){const p=o.getWorldPosition(new T.Vector3());reels[p.x< -2.55?0:1].attach(o)}renderer.domElement.dataset.projectorReels='authored'}else{renderer.domElement.dataset.projectorReels='static'}
 for(const part of replacementParts)part.removeFromParent();renderer.domElement.dataset.assetState='authored';dirty=true},undefined,()=>{renderer.domElement.dataset.assetState='fallback';dirty=true});
 raf=requestAnimationFrame(tick);renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();disposed=true;cancelAnimationFrame(raf);obs.disconnect();controls.dispose();composer?.dispose();envTarget.dispose();surfaces.dispose();shade.dispose();television.dispose();computer.dispose();tapes.dispose();for(const mesh of staticBatches)mesh.dispose();for(const geo of new Set(staticBatches.map(m=>m.geometry)))geo.dispose();for(const map of artMaps)map.dispose();for(const r of reflections)r.dispose();gsap.killTweensOf(camera.position);gsap.killTweensOf(controls.target);renderer.domElement.remove();host.dispatchEvent(new Event('worldlost'))});
 return {select,reset,inspectTape,rotateTape,closeTape,loadTape,ejectTape,showScreen(label:string,title:string,body:string,footer:string){television.show(label,title,body,footer);renderer.domElement.dataset.screenTitle=title;dirty=true},showComputer(label:string,title:string,body:string,footer:string){computer.show(label,title,body,footer);renderer.domElement.dataset.computerTitle=title;dirty=true},setPaused(v:boolean){paused=v;lastAmbient=0;controls.enableDamping=!v;if(v){if(cartridge){gsap.killTweensOf(cartridge.position);cartridge.position.z=.08}gsap.killTweensOf(camera.position);gsap.killTweensOf(controls.target)}dirty=true},setNight(v:boolean){after=v;scene.background=after?nightBackdrop:dayBackdrop;scene.environmentIntensity=after?.35:.48;hemi.intensity=after?.58:1.35;key.intensity=after?.86:2.35;fill.intensity=after?1.55:1.25;lamps.forEach(l=>l.intensity=after?24:14);if(bloom)bloom.strength=after?.42:.23;dirty=true}};
}
