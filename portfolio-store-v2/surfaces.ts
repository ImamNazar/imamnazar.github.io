import * as T from 'three';

// Small, deterministic authored surface maps. No remote textures or runtime downloads.
type Surface='walnut'|'enamel'|'plaster'|'pavement'|'ceramic'|'canvas';
const N=256;
function rng(seed:number){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function smooth(a:number,b:number,x:number){let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function build(kind:Surface,seed:number){
 const rand=rng(seed),c=document.createElement('canvas'),b=document.createElement('canvas');c.width=b.width=N;c.height=b.height=N;
 const ctx=c.getContext('2d')!,bx=b.getContext('2d')!,data=ctx.createImageData(N,N),height=bx.createImageData(N,N);
 const phases=Array.from({length:8},()=>rand()*Math.PI*2);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,noise=rand()-.5;let tone=0,h=.5;
  if(kind==='walnut'){
   const warp=Math.sin(u*6.28+phases[0])*.85+Math.sin(u*18.85+phases[1])*.27;
   const line=Math.sin(v*6.28*27+warp*3),thin=Math.sin(v*6.28*73+warp*4);
   const broad=Math.sin(v*6.28*4+warp);
   tone=12*line+5*thin+12*broad+noise*8;h=.5+line*.08+thin*.035;
  }else if(kind==='canvas'){
   const weave=Math.sin(u*6.28*64)*Math.sin(v*6.28*64);tone=weave*9+noise*5;h=.5+weave*.10;
  }else if(kind==='plaster'){
   tone=7*Math.sin(u*6.28*3+phases[2])*Math.sin(v*6.28*4)+noise*19;h=.5+noise*.13;
  }else if(kind==='pavement'){
   tone=9*Math.sin(u*6.28*4+phases[3])*Math.sin(v*6.28*5)+noise*27;
   h=.5+noise*.18;
  }else if(kind==='ceramic'){
   const edge=Math.min(u,v,1-u,1-v);tone=-13*(1-smooth(0,.035,edge))+noise*5;h=.5+.06*smooth(0,.04,edge);
  }else{tone=6*Math.sin(u*6.28*2+phases[4])*Math.sin(v*6.28*3)+noise*9;h=.5+noise*.04}
  const p=(y*N+x)*4,shade=Math.max(0,Math.min(255,226+tone)),z=Math.round(h*255);
  data.data[p]=data.data[p+1]=data.data[p+2]=shade;data.data[p+3]=255;
  height.data[p]=height.data[p+1]=height.data[p+2]=z;height.data[p+3]=255;
 }
 ctx.putImageData(data,0,0);bx.putImageData(height,0,0);
 const map=new T.CanvasTexture(c),bump=new T.CanvasTexture(b);map.colorSpace=T.SRGBColorSpace;
 for(const t of [map,bump]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
 return {map,bump};
}
export function createSurfaces(){
 const maps=new Map<Surface,ReturnType<typeof build>>();
 function apply(m:T.MeshStandardMaterial,kind:Surface,scale=.025){let item=maps.get(kind);if(!item){item=build(kind,12431+kind.charCodeAt(0));maps.set(kind,item)}
 m.map=item.map;m.bumpMap=item.bump;m.bumpScale=scale;m.needsUpdate=true;return m}
 function dispose(){for(const item of maps.values()){item.map.dispose();item.bump.dispose()}maps.clear()}
 return {apply,dispose};
}
export function contactShadow(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d')!;
 const grad=ctx.createRadialGradient(64,64,4,64,64,62);grad.addColorStop(0,'rgba(15,12,9,.58)');grad.addColorStop(.55,'rgba(15,12,9,.25)');grad.addColorStop(1,'rgba(15,12,9,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 return new T.CanvasTexture(canvas);
}
