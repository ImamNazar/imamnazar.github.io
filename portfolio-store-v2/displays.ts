import * as T from 'three';

// Original in-world phosphor displays. Content is mirrored in the accessible HTML panels.
export function makeDisplay(width:number,height:number){
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=480;
 const c=canvas.getContext('2d')!;
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=new T.MeshBasicMaterial({map,toneMapped:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(width,height),material);
 function wrap(s:string,max:number,limit:number){
  const lines:string[]=[];let line='';
  for(const word of s.split(/\s+/)){if(c.measureText(line+' '+word).width>max&&line){lines.push(line);line=word}else line+=(line?' ':'')+word}
  if(line)lines.push(line);if(lines.length>limit){lines.length=limit;lines[limit-1]=lines[limit-1].replace(/.{0,3}$/,'')+'…'}return lines
 }
 function show(label:string,title:string,body:string,footer:string){
  const grad=c.createRadialGradient(384,225,30,384,225,440);grad.addColorStop(0,'#294e3b');grad.addColorStop(1,'#0e2019');c.fillStyle=grad;c.fillRect(0,0,768,480);
  c.strokeStyle='#7a9971';c.lineWidth=3;c.strokeRect(19,19,730,442);c.fillStyle='#d5e4ad';c.font='24px monospace';c.fillText(label.toUpperCase().slice(0,43),38,62);
  c.font='bold 48px Georgia';const titles=wrap(title,692,2);titles.forEach((line,i)=>c.fillText(line,38,124+i*55));
  c.font='28px monospace';c.fillStyle='#c2d6a0';const y=124+titles.length*55+14;wrap(body,692,Math.max(1,Math.floor((407-y)/34)+1)).forEach((line,i)=>c.fillText(line,38,y+i*34));
  c.font='22px monospace';c.fillStyle='#afc290';c.fillText(footer.slice(0,49),38,442);
  c.fillStyle='rgba(5,18,12,.18)';for(let i=0;i<480;i+=5)c.fillRect(0,i,768,2);
  map.needsUpdate=true;
 }
 return {mesh,show,dispose(){map.dispose();material.dispose();mesh.geometry.dispose()}};
}
