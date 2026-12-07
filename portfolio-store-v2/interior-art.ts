import * as T from 'three';
// Original fictional film-poster illustrations. No external imagery or film artwork.
export function posterTexture(index:number){
 const canvas=document.createElement('canvas');canvas.width=384;canvas.height=544;const c=canvas.getContext('2d')!;
 const colors=[['#263b42','#dfa66f','#b9c3aa'],['#70463c','#edc98a','#3a493b'],['#354a38','#ddc9a1','#b17f64']][index];
 const [bg,ink,accent]=colors;
 c.fillStyle=bg;c.fillRect(0,0,384,544);c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(12,12,360,520);
 c.fillStyle=ink;c.textAlign='center';c.font='15px monospace';c.fillText('PORTFOLIO STORE PRESENTS',192,42);
 if(index===0){
  c.beginPath();c.arc(260,140,65,0,Math.PI*2);c.fill();
  c.fillStyle=accent;for(let i=0;i<7;i++){const h=65+(i*37)%100;c.fillRect(25+i*50,340-h,38,h)}
  c.fillStyle=bg;for(let i=0;i<7;i++)for(let j=0;j<3;j++)c.fillRect(33+i*50,260+j*22,7,9);
  c.fillStyle=ink;c.beginPath();c.moveTo(25,343);c.lineTo(359,343);c.lineTo(231,387);c.lineTo(153,387);c.closePath();c.fill();
 }else if(index===1){
  c.strokeStyle=ink;c.lineWidth=12;for(let i=0;i<5;i++){c.beginPath();c.arc(192,210,34+i*26,0,Math.PI*1.7);c.stroke()}
  c.fillStyle=accent;c.beginPath();c.moveTo(192,105);c.lineTo(258,230);c.lineTo(126,230);c.closePath();c.fill();
 }else{
  c.fillStyle=ink;c.beginPath();c.arc(192,196,112,0,Math.PI*2);c.fill();
  c.fillStyle=bg;c.beginPath();c.moveTo(100,188);c.lineTo(108,121);c.lineTo(157,150);c.lineTo(228,150);c.lineTo(275,121);c.lineTo(282,188);c.quadraticCurveTo(300,268,192,274);c.quadraticCurveTo(84,268,100,188);c.fill();
  c.fillStyle=ink;for(const x of [153,231]){c.beginPath();c.arc(x,199,7,0,Math.PI*2);c.fill()}c.fillStyle=accent;c.fillRect(185,220,14,8);
 }
 c.fillStyle=ink;c.font='bold 48px Georgia';const titles=[['LATE','NIGHT'],['REWIND','FOREVER'],['SMALL','STORIES']][index];titles.forEach((t,i)=>c.fillText(t,192,417+i*49,340));c.font='12px monospace';c.fillText('AN ORIGINAL FICTIONAL RELEASE',192,506);
 const image=c.getImageData(0,0,384,544);let seed=712+index;for(let i=0;i<image.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=(seed%15)-7;for(let j=0;j<3;j++)image.data[i+j]=Math.max(0,Math.min(255,image.data[i+j]+n))}c.putImageData(image,0,0);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
export function rugTexture(){
 const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d')!;g.fillStyle='#713f36';g.fillRect(0,0,256,512);g.strokeStyle='#c9a978';g.lineWidth=7;g.strokeRect(13,13,230,486);g.lineWidth=2;g.strokeRect(25,25,206,462);
 for(let y=72;y<480;y+=92){g.beginPath();g.moveTo(128,y-34);g.lineTo(194,y);g.lineTo(128,y+34);g.lineTo(62,y);g.closePath();g.stroke();g.fillStyle='#ba8d64';g.fillRect(122,y-6,12,12)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}
