import * as T from 'three';
import archive from './data.json';
type Project=typeof archive.projects[number];
const palettes=[['#264f47','#e2bd82'],['#703e36','#e9bf99'],['#32465d','#e2c08e'],['#775238','#f0d2a2'],['#465b48','#e4c7a0'],['#65516c','#eed3bd'],['#6d5936','#e6c68a'],['#35555a','#dfd3a9'],['#456147','#e9d4a9'],['#794952','#efd0b0']];
const genres=['COMMUNITY DOCUMENTARY','TECH THRILLER','SCIENCE FICTION','OFFICE DRAMA','MEDICAL DRAMA','CITY STORIES','DESIGN FEATURE','TECH MYSTERY','ART-HOUSE FEATURE','INDEPENDENT ANIMATION'];
function wrap(c:CanvasRenderingContext2D,s:string,w:number,max:number){const out:string[]=[];let line='';for(const word of s.split(/\s+/)){if(line&&c.measureText(line+' '+word).width>w){out.push(line);line=word}else line+=(line?' ':'')+word}if(line)out.push(line);if(out.length>max){out.length=max;out[max-1]=out[max-1].slice(0,-2)+'…'}return out}
function cover(p:Project,side:'front'|'back'|'spine'){
 const [bg,ink]=palettes[p.id-1];const canvas=document.createElement('canvas');canvas.width=side==='spine'?128:384;canvas.height=552;const c=canvas.getContext('2d')!;
 c.fillStyle=bg;c.fillRect(0,0,canvas.width,552);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(9,9,canvas.width-18,534);
 c.fillStyle=ink;c.textAlign='center';c.font='14px monospace';
 if(side==='spine'){c.save();c.translate(64,276);c.rotate(-Math.PI/2);c.font='bold 26px Georgia';c.fillText(p.title,0,-9,470);c.font='17px monospace';c.fillText('PS / '+String(p.id).padStart(2,'0')+' / VHS',0,24);c.restore()}
 else if(side==='front'){
  c.fillText('PORTFOLIO STORE ORIGINALS',192,36);
  c.fillStyle=ink;c.beginPath();c.arc(192,158,92,0,Math.PI*2);c.fill();c.fillStyle=bg;
  c.lineWidth=10;c.strokeStyle=bg;
  const id=p.id;
  if(id===9){c.beginPath();c.arc(222,128,73,0,Math.PI*2);c.fill();c.fillStyle=ink;c.beginPath();c.arc(236,114,3,0,7);c.fill()}
  else if(id===10){c.beginPath();c.moveTo(119,161);c.lineTo(126,91);c.lineTo(164,119);c.lineTo(218,119);c.lineTo(258,90);c.lineTo(266,162);c.quadraticCurveTo(273,229,192,233);c.quadraticCurveTo(110,229,119,161);c.fill();c.fillStyle=ink;for(const x of [163,220]){c.beginPath();c.arc(x,166,5,0,7);c.fill()}}
  else if(id===3||id===6){c.beginPath();c.moveTo(101,219);c.lineTo(165,126);c.lineTo(207,176);c.lineTo(236,138);c.lineTo(283,219);c.fill()}
  else if(id===5){c.fillRect(174,104,36,108);c.fillRect(138,140,108,36)}
  else if(id===1){c.beginPath();c.arc(192,158,53,.3,5.5);c.stroke();c.beginPath();c.moveTo(228,102);c.lineTo(263,107);c.lineTo(246,137);c.fill()}
  else{for(let j=0;j<3;j++){c.fillRect(126,106+j*43,132,27);c.fillStyle=ink;c.fillRect(138,114+j*43,75-(id+j)%5*7,7);c.fillStyle=bg}}
  c.fillStyle=ink;c.font='bold 37px Georgia';wrap(c,p.title,334,4).forEach((l,i)=>c.fillText(l,192,296+i*43));
  c.font='13px monospace';c.fillText(genres[id-1],192,486,340);c.font='bold 25px monospace';c.fillText('VHS  /  '+String(id).padStart(2,'0'),192,523);
 }else{
  c.fillText('THE STORY BEHIND THE RELEASE',192,36);c.textAlign='left';c.font='bold 28px Georgia';wrap(c,p.title,322,3).forEach((l,i)=>c.fillText(l,31,86+i*33));
  c.font='20px sans-serif';wrap(c,p.summary,322,10).forEach((l,i)=>c.fillText(l,31,198+i*24));
  c.font='13px monospace';c.fillText('TECHNOLOGY / PROJECT FILE',31,463);wrap(c,p.stack.join(' · '),322,3).forEach((l,i)=>c.fillText(l,31,488+i*17));
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
export function createTapeLibrary(){
 const geometry=new T.BoxGeometry(.33,.48,.13);const materials=new Map<number,T.Material[]>();
 function get(p:Project){let m=materials.get(p.id);if(!m){const [bg]=palettes[p.id-1];const solid=new T.MeshStandardMaterial({color:bg,roughness:.68});const side=new T.MeshBasicMaterial({map:cover(p,'spine')});m=[side,side,solid,solid,new T.MeshBasicMaterial({map:cover(p,'front')}),new T.MeshBasicMaterial({map:cover(p,'back')})];materials.set(p.id,m)}const o=new T.Mesh(geometry,m);o.userData.zone='tape:'+p.id;o.name='Project VHS '+p.id;o.castShadow=true;o.receiveShadow=true;return o}
 function dispose(){geometry.dispose();for(const mats of materials.values())for(const m of new Set(mats)){if(m instanceof T.MeshBasicMaterial)m.map?.dispose();m.dispose()}materials.clear()}
 return {get,dispose,projects:archive.projects};
}
