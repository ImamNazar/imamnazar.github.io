/* Portfolio Store: original procedural low-poly WebGL scene.
   No CDN, external assets or pointer lock. Ambient rendering is visibility- and motion-aware. */
(() => {
'use strict';
const canvas=document.getElementById('store3d'), toggle=document.getElementById('toggle3d'), group=document.getElementById('cameraViews'), scene=document.querySelector('.scene'), status=document.getElementById('worldStatus');
if(!canvas||!toggle||!group||!scene||!status)return;
let gl,program,buffer,locations,active=false,raf=0,view=0,observer,dead=false;
const motion=matchMedia('(prefers-reduced-motion: reduce)');const motionOff=()=>motion.matches||scene.classList.contains('motion-paused');
const views=[
 {eye:[0,2.18,3.65],target:[0,1.75,-5.6]},
 {eye:[-1.8,2.1,-1.75],target:[-3.3,1.7,-6.4]},
 {eye:[1.6,2.15,2.35],target:[3.35,1.35,-.25]},
 {eye:[.35,2.05,-2.6],target:[0,1.85,-6.2]}
];
const labels=['Entrance','New releases','Checkout','Screening'];
let pose=views[0], vertices=[],night=false, catStart=0,catCount=0,catTime=0,ambientFrame=0,visible=true;
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255);
const sub=(a,b)=>a.map((v,i)=>v-b[i]), dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
function tri(a,b,c,col,em=0){const n=norm(cross(sub(b,a),sub(c,a)));for(const p of [a,b,c])vertices.push(...p,...n,...col,em)}
function quad(a,b,c,d,col,em=0){tri(a,b,c,col,em);tri(a,c,d,col,em)}
function cube(x,y,z,w,h,d,color,em=0){const c=hex(color),a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,f=z-d/2,k=z+d/2;const p=[[a,l,f],[b,l,f],[b,t,f],[a,t,f],[a,l,k],[b,l,k],[b,t,k],[a,t,k]];for(const q of [[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]])quad(...q.map(i=>p[i]),c,em)}
function cyl(x,y,z,r,h,col,em=0,n=16){let c=hex(col);for(let i=0;i<n;i++){let a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2;let p=[x+r*Math.cos(a),y-h/2,z+r*Math.sin(a)],q=[x+r*Math.cos(b),y-h/2,z+r*Math.sin(b)],u=[p[0],y+h/2,p[2]],v=[q[0],y+h/2,q[2]];quad(p,u,v,q,c,em);tri([x,y+h/2,z],v,u,c,em);tri([x,y-h/2,z],p,q,c,em)}}
const colors=['#a45e4d','#d1a66f','#526c62','#a28c76','#7a5354','#d8c4a3','#4b5867','#c28f42','#637987'];
function shelf(x,z,seed){cube(x,1.65,z,2.6,3.1,.14,'#583a2b');for(const side of [-1,1])cube(x+side*1.27,1.65,z+.25,.12,3.1,.64,'#805638');for(let row=0;row<5;row++){let y=.28+row*.57;cube(x,y,z+.29,2.6,.09,.70,'#916441');cube(x,y+.025,z+.66,2.62,.035,.03,'#bd8c59');for(let i=0;i<18;i++){let ht=.32+((i*7+row*3+seed)%9)*.013;let xx=x-1.13+i*.132;cube(xx,y+.06+ht/2,z+.35,.115,ht,.30,colors[(i*3+row+seed)%colors.length]);cube(xx,y+.13+ht/2,z+.506,.073,.13,.012,'#e1cba4');cube(xx,y+.09,z+.515,.08,.035,.013,'#27251f')}}cube(x,3.16,z+.28,2.65,.15,.72,'#906343');cube(x,3.18,z+.65,1.8,.12,.016,seed===1?'#db9d75':'#c2b588',.1)}
function plant(x,z){cyl(x,.25,z,.24,.45,'#98654a');cyl(x,.49,z,.25,.065,'#604538');for(let i=0;i<9;i++){const a=i*2.399;const base=[x,.49,z],tip=[x+Math.cos(a)*.38,.76+(i%3)*.13,z+Math.sin(a)*.38],mid=[x+Math.cos(a)*.23,tip[1]-.09,z+Math.sin(a)*.23];const d=[-Math.sin(a)*.10,0,Math.cos(a)*.10];tri(base,mid.map((v,j)=>v+d[j]),tip,hex('#6b8652'));tri(base,tip,mid.map((v,j)=>v-d[j]),hex('#486b43'))}}
// Original five-by-seven geometric lettering, built into the world.
const glyphs={A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['111','010','010','010','010','010','111'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],N:['10001','11001','11001','10101','10011','10011','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],W:['10001','10001','10001','10101','10101','11011','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],' ':['000','000','000','000','000','000','000']};
function lettering(text,x,y,z,size,color,emit=0){const chars=[...text].map(c=>glyphs[c]||glyphs[' ']);let cursor=x-(chars.reduce((n,g)=>n+g[0].length+1,0)-1)*size/2;for(const g of chars){for(let r=0;r<7;r++)for(let c=0;c<g[r].length;c++)if(g[r][c]==='1')cube(cursor+c*size,y+(3-r)*size,z,size*.89,size*.89,.014,color,emit);cursor+=(g[0].length+1)*size}}
// Convex, rounded analogue glass with individually shaded surface patches.
function curvedGlass(x,y,z,w,h){const rings=6,segments=36;function point(r,a){const ca=Math.cos(a),sa=Math.sin(a),q=Math.pow(Math.pow(Math.abs(ca),4)+Math.pow(Math.abs(sa),4),-.25);return [x+ca*q*w*.5*r,y+sa*q*h*.5*r,z+.052*(1-r*r)]}for(let j=0;j<rings;j++){const a=j/rings,b=(j+1)/rings;for(let i=0;i<segments;i++){const t=i/segments*Math.PI*2,u=(i+1)/segments*Math.PI*2;const c=hex(j<3?'#4e7560':j<5?'#41634f':'#29483b');if(j===0)tri([x,y,z+.052],point(b,t),point(b,u),c,.36);else quad(point(a,t),point(b,t),point(b,u),point(a,u),c,.28)}}}
function build(){
 vertices=[];
 cube(0,-.10,-1.7,12,.2,12,'#41342a');
 for(let i=0;i<16;i++)for(let j=0;j<16;j++)cube(-5.625+i*.75,.012,-7.325+j*.75,.738,.022,.738,(i+j)%2?'#796650':'#453b32');
 cube(0,2,-7.8,12,4,.25,'#453329');cube(-6,2,-1.7,.22,4,12,'#4b3529');cube(6,2,-1.7,.22,4,12,'#493327');cube(0,4.12,-1.7,12,.18,12,'#362c24');
 for(let i=0;i<9;i++){cube(-5.4+i*1.35,3.96,-1.7,.10,.10,11.9,'#78583e');cube(-5.4+i*1.35,1.5,-7.63,.045,3,.04,'#61462f')}
 cube(0,.18,-7.61,11.8,.22,.10,'#97734e');
 shelf(-3.3,-6.8,1);shelf(3.3,-6.8,4);
 // Side aisles: lower freestanding racks with covers and aisle space.
 for(const x of [-4.25,4.25])for(let k=0;k<2;k++){let z=-3.2+k*2.1;cube(x,.76,z,1.1,1.5,1.7,'#563a2a');for(let r=0;r<3;r++){let y=.22+r*.45;cube(x,y,z,1.17,.07,1.8,'#94663e');for(let i=0;i<10;i++){let zz=z-.72+i*.155;cube(x+.32,y+.21,zz,.52,.34,.13,colors[(i+r+k)%colors.length]);cube(x+.59,y+.23,zz,.018,.15,.08,'#d6c29c')}}}
 // Checkout counter, monitor, keyboard, receipt stack.
 cube(3.4,.67,-.25,2.65,1.3,1.15,'#6d4a31');for(let i=0;i<15;i++)cube(2.2+i*.17,.66,.345,.045,1.17,.025,'#a4774e');
 cube(3.4,1.36,-.25,2.83,.13,1.32,'#b18a5b');cube(3.2,1.70,-.48,.67,.57,.50,'#a18d6d');cube(3.2,1.70,-.213,.51,.39,.045,'#314f42',.18);for(let i=0;i<4;i++)cube(3.18,1.58+i*.075,-.184,.34,.012,.008,'#b4c59b',.25);cube(3.2,1.44,-.02,.67,.07,.30,'#84775c');cube(4.21,1.47,-.12,.38,.10,.31,'#d9c8a6');
 // Screening centre with CRT, deck and cabinet.
 cube(0,.55,-6.6,2.2,1.1,1.05,'#68462e');cube(0,1.14,-6.6,2.28,.12,1.15,'#a57b50');cube(0,1.75,-6.6,1.6,1.07,.88,'#655646');cube(-.12,1.75,-6.14,1.23,.81,.055,'#182b24',.17);curvedGlass(-.12,1.76,-6.088,1.07,.65);for(let i=0;i<8;i++){const y=1.53+i*.064;const r=Math.abs(y-1.76)/.325;cube(-.12,y,-6.019+.012*r,.93*Math.sqrt(Math.max(.2,1-r*r)),.005,.005,'#344d40',.25)}for(let i=0;i<2;i++)cyl(.68,1.60+i*.28,-6.11,.07,.025,'#c4a98a');cube(0,1.20,-5.99,1.68,.17,.60,'#262924');cube(-.28,1.20,-5.68,.74,.043,.014,'#101510');cube(.50,1.20,-5.68,.23,.043,.016,'#a8c58a',.8);
 // Neon sign: emissive frame and bars, with the accessible HTML sign above.
 cube(0,3.13,-7.59,2.45,.77,.09,'#251d1d');for(const y of [2.78,3.48])cube(0,y,-7.51,2.4,.042,.046,'#f88c7c',1);for(const x of [-1.18,1.18])cube(x,3.13,-7.51,.042,.69,.046,'#f88c7c',1);lettering('PORTFOLIO',0,3.25,-7.47,.043,'#f4c994',.85);lettering('STORE',0,2.98,-7.47,.047,'#f4c994',.85);lettering('NEW RELEASES',-3.3,3.18,-6.13,.022,'#34271e',.15);lettering('CLASSICS',3.3,3.18,-6.13,.025,'#34271e',.15);lettering('CHECKOUT',3.4,.94,.39,.037,'#e8c18f',.12);
 // Rug, lamps, plants, framed graphic posters and window.
 cube(0,.038,-1.7,2.9,.028,5.1,'#783d34');for(const x of [-1.34,1.34])cube(x,.058,-1.7,.035,.012,4.85,'#d0a174');for(const z of [-4.08,.68])cube(0,.058,z,2.68,.012,.04,'#d0a174');
 for(const x of [-3.4,0,3.4]){cyl(x,3.76,-2.8,.025,.55,'#302922');cyl(x,3.43,-2.8,.30,.15,'#5d4934');cyl(x,3.35,-2.8,.27,.025,'#ffe0a2',.95)}
 plant(-5.05,2.8);plant(5.15,-5.3);plant(-1.65,-6.35);
 for(let i=0;i<3;i++){let x=-4.4+i*.76;cube(x,2.5,-7.57,.61,.85,.08,'#261f1b');cube(x,2.5,-7.52,.52,.76,.018,colors[(i+2)%colors.length]);cube(x,2.70,-7.50,.34,.16,.013,'#e2c79e');cube(x,2.27,-7.50,.35,.045,.014,'#cba67a')}
 cube(-5.86,2.30,1.95,.06,1.8,2.6,'#35564e',.18);for(const z of [.66,1.95,3.24])cube(-5.78,2.30,z,.09,1.84,.07,'#a17c55');for(const y of [1.42,2.30,3.18])cube(-5.78,y,1.95,.09,.08,2.68,'#a17c55');
 // Additional authored props and small tactile details.
 for(let i=0;i<6;i++){cube(3.2+(i%3-.9)*.16,1.50+Math.floor(i/3)*.009,-.02,.12,.018,.04,'#37362c')}
 for(let i=0;i<5;i++)cube(4.22,1.53+i*.023,-.12,.32,.014,.24,i%2?'#bfa17c':'#e0cdae');
 for(let i=0;i<3;i++){cube(-.8+i*.24,1.27,-5.78,.20,.045,.30,colors[i]);cube(-.8+i*.24,1.30,-5.61,.14,.022,.01,'#d9c8a6')}
 // Floor-level cat geometry is rendered as a separate animated draw range.
 // Side-wall display panels and a curated endcap make the entrance feel occupied.
 for(const side of [-1,1]){
  const x=side*5.78;
  for(let i=0;i<3;i++){const z=-5.65+i*1.2;cube(x,2.42,z,.09,1.04,.82,'#2c241e');cube(x-side*.055,2.42,z,.018,.94,.72,colors[(i+(side>0?4:0))%colors.length]);cube(x-side*.069,2.70,z,.014,.13,.52,'#dac59c');cube(x-side*.069,2.12,z,.014,.07,.52,'#dac59c');cube(x-side*.075,2.42,z,.018,.34,.29,'#413e35');}
  for(let i=0;i<4;i++){const z=-6.7+i*1.3;cube(side*5.72,.92,z,.13,1.72,.07,'#a27a50');}
 }
 // Back-wall brass rails and layered featured releases.
 for(const x of [-1.5,1.5]){cube(x,1.80,-7.52,.035,2.12,.06,'#a88a59');cube(x,2.88,-7.5,.12,.08,.06,'#c5a574');}
 for(let i=0;i<3;i++){const x=-.72+i*.72;cube(x,.23,-5.68,.55,.38,.52,'#76563d');cube(x,.45,-5.68,.60,.07,.56,'#b08a5d');}
 // Two illuminated display plinths at the end of the side racks.
 for(const side of [-1,1]){const x=side*3.95;cube(x,.59,-.70,.82,1.12,.34,'#6b4830');cube(x,1.20,-.70,.86,.12,.38,'#b18355');for(let i=0;i<3;i++){cube(x-.25+i*.25,1.46,-.69,.22,.40,.12,colors[(i+(side>0?5:1))%colors.length]);cube(x-.25+i*.25,1.47,-.62,.16,.20,.017,'#dbc69e');}}
 // Foreground endcap display, with a deliberately clear central aisle.
 cube(-3.65,.51,1.35,1.48,.98,.68,'#69462f');cube(-3.65,1.02,1.35,1.55,.10,.73,'#af8556');cube(-3.65,.46,1.708,1.32,.74,.035,'#513823');
 for(let i=0;i<5;i++){const x=-4.22+i*.285;cube(x,1.23,1.35,.24,.34,.16,colors[(i+2)%colors.length]);cube(x,1.24,1.435,.18,.23,.014,'#d2bb91');cube(x,1.23,1.449,.14,.09,.010,colors[(i+5)%colors.length]);}
 lettering('STAFF PICKS',-3.65,.49,1.74,.019,'#e5c598',.12);
 // Wicker return basket on the counter and a little brass counter lamp.
 cube(4.22,1.48,-.43,.46,.08,.34,'#76593c');for(const x of [4.02,4.42])cube(x,1.58,-.43,.035,.23,.34,'#99764b');for(const z of [-.59,-.27])cube(4.22,1.58,z,.46,.23,.027,'#a28051');for(let i=0;i<4;i++)cube(4.22,1.51+i*.048,-.249,.43,.018,.012,'#513c28');
 for(let i=0;i<3;i++)cube(4.10+i*.11,1.67,-.43,.09,.27,.21,colors[i+2]);
 cyl(2.42,1.46,-.51,.14,.035,'#ab8550');cyl(2.42,1.65,-.51,.025,.36,'#aa814f');cyl(2.42,1.84,-.51,.15,.12,'#436753');cyl(2.42,1.77,-.51,.135,.016,'#f1c58a',.8);
 // Small recurring rug motif and brass border details.
 for(let i=0;i<8;i++){let z=-3.85+i*.6;for(const x of [-1.12,1.12]){cube(x,.065,z,.10,.01,.10,'#bd8d68');cube(x,.066,z+.13,.035,.009,.055,'#d5ae7e')}}
 catStart=vertices.length/10;
 cube(-1.5,.19,-4.8,.48,.24,.28,'#332a24');cube(-1.24,.32,-4.8,.23,.25,.25,'#3b3027');
 cube(-1.24,.48,-4.89,.08,.13,.08,'#332a24');cube(-1.24,.48,-4.71,.08,.13,.08,'#332a24');
 for(const z of [-4.89,-4.71]){cube(-1.12,.35,z,.014,.037,.041,'#d6b86c',.2);cube(-1.111,.35,z,.012,.025,.014,'#171611')}
 for(const x of [-1.65,-1.35])for(const z of [-4.9,-4.7])cube(x,.07,z,.075,.13,.075,'#332a24');
 cube(-1.79,.27,-4.74,.26,.065,.065,'#332a24');cube(-1.93,.33,-4.74,.065,.16,.065,'#332a24');
 catCount=vertices.length/10-catStart;
}
const vs='attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;attribute float aEmit;uniform mat4 uVP;uniform vec3 uOffset;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vColor;varying float vEmit;void main(){vWorld=aPosition+uOffset;vNormal=aNormal;vColor=aColor;vEmit=aEmit;gl_Position=uVP*vec4(vWorld,1.0);}';
const fs='precision mediump float;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vColor;varying float vEmit;uniform vec3 uEye;uniform float uNight;float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float boxFalloff(vec2 p,vec2 c,vec2 r){vec2 d=max(abs(p-c)-r,vec2(0.));return exp(-dot(d,d)*9.);}void main(){vec3 n=normalize(vNormal);vec3 base=vColor;float grain=hash(floor(vWorld*86.));float across=abs(n.x)>.5?vWorld.z:vWorld.x;float grainBand=sin(across*116.+sin(vWorld.y*6.+vWorld.z*3.)*2.7);float wood=step(.055,base.r-base.g)*step(.025,base.g-base.b);base*=1.+(grain-.5)*.10+grainBand*.045*wood;vec3 eye=normalize(uEye-vWorld);vec3 rgb=base*mix(.39,.20,uNight);for(int i=0;i<3;i++){vec3 light=vec3(float(i-1)*3.4,3.37,-2.8)-vWorld;float dist=length(light);vec3 L=normalize(light);float diffuse=max(dot(n,L),0.);float atten=1./(1.+dist*dist*.16);float sheen=pow(max(dot(n,normalize(L+eye)),0.),20.)*.065*atten;rgb+=(base*diffuse*mix(1.3,.72,uNight)+vec3(sheen))*vec3(1.24,.97,.73)*atten;}vec3 red=vec3(0.,3.1,-7.4)-vWorld;float neon=max(dot(n,normalize(red)),0.)/(1.+dot(red,red)*.28);rgb+=base*vec3(.85,.20,.15)*neon*(.45+uNight);vec3 win=vec3(-5.6,2.3,1.95)-vWorld;rgb+=base*vec3(.28,.56,.66)*max(dot(n,normalize(win)),0.)/(1.+dot(win,win)*.12)*mix(.5,.85,uNight);vec3 desk=vec3(2.42,1.76,-.51)-vWorld;rgb+=base*vec3(.65,.40,.20)*max(dot(n,normalize(desk)),0.)/(1.+dot(desk,desk)*2.)*.5;float ground=1.-smoothstep(.04,.27,vWorld.y);float ao=boxFalloff(vWorld.xz,vec2(-3.3,-6.5),vec2(1.25,.36))+boxFalloff(vWorld.xz,vec2(3.3,-6.5),vec2(1.25,.36))+boxFalloff(vWorld.xz,vec2(3.4,-.25),vec2(1.25,.58))+boxFalloff(vWorld.xz,vec2(-3.65,1.35),vec2(.74,.35));rgb*=mix(.73,1.,smoothstep(0.,.5,vWorld.y))*(1.-ground*min(ao,.9)*.28);rgb=mix(rgb,vColor*1.18,vEmit);float fog=smoothstep(6.,18.,length(uEye-vWorld));rgb=mix(rgb,vec3(.12,.09,.07),fog*.30);gl_FragColor=vec4(clamp(pow(max(rgb,vec3(0.)),vec3(.85)),0.,1.),1.);}';
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||'shader compile failed');return s}
function setup(){gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'low-power'});if(!gl)throw Error('WebGL unavailable');program=gl.createProgram();let v=shader(gl.VERTEX_SHADER,vs),f=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||'link failed');build();buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);locations={vp:gl.getUniformLocation(program,'uVP'),eye:gl.getUniformLocation(program,'uEye'),night:gl.getUniformLocation(program,'uNight'),offset:gl.getUniformLocation(program,'uOffset')};gl.useProgram(program);for(const [name,n,offset] of [['aPosition',3,0],['aNormal',3,12],['aColor',3,24],['aEmit',1,36]]){const loc=gl.getAttribLocation(program,name);if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,40,offset)}}gl.enable(gl.DEPTH_TEST);gl.clearColor(.12,.09,.07,1);observer=new ResizeObserver(()=>{if(active)draw()});observer.observe(canvas)}
function multiply(a,b){let c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c}
function look(eye,target){const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
function perspective(aspect){const f=1/Math.tan(Math.PI/6),n=.1,z=45;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])}
function draw(){if(!active||dead||!gl)return;const rect=canvas.getBoundingClientRect();if(rect.width<1||rect.height<1)return;let ratio=Math.min(devicePixelRatio||1,1.5,1400/rect.width);const w=Math.max(1,Math.round(rect.width*ratio)),h=Math.max(1,Math.round(rect.height*ratio));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniformMatrix4fv(locations.vp,false,multiply(perspective(w/h),look(pose.eye,pose.target)));gl.uniform3fv(locations.eye,pose.eye);gl.uniform1f(locations.night,night?1:0);gl.uniform3f(locations.offset,0,0,0);gl.drawArrays(gl.TRIANGLES,0,catStart);const sway=motionOff()?0:Math.sin(catTime*.7)*.32;gl.uniform3f(locations.offset,sway,0,0);gl.drawArrays(gl.TRIANGLES,catStart,catCount)}
function stopAmbient(){cancelAnimationFrame(ambientFrame);ambientFrame=0}function startAmbient(){if(ambientFrame||!active||!visible||motionOff()||document.hidden)return;let prev=0;function tick(t){if(!active||!visible||motionOff()||document.hidden){ambientFrame=0;return}if(t-prev>65){catTime=t/1000;draw();prev=t}ambientFrame=requestAnimationFrame(tick)}ambientFrame=requestAnimationFrame(tick)}
function select(i){if(!active)return;cancelAnimationFrame(raf);view=i;const start=pose,end=views[i];group.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));status.textContent='3D view: '+labels[i];if(motionOff()){pose=end;draw();return}let begin=performance.now();function frame(t){if(!active)return;const raw=Math.min(1,(t-begin)/750),p=raw*raw*(3-2*raw),mix=(a,b)=>a.map((v,k)=>v+(b[k]-v)*p);pose={eye:mix(start.eye,end.eye),target:mix(start.target,end.target)};draw();if(raw<1)raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame)}
function fallback(message){active=false;cancelAnimationFrame(raf);stopAmbient();canvas.hidden=true;group.hidden=true;scene.classList.remove('mode3d');toggle.setAttribute('aria-pressed','false');toggle.textContent='3D view';status.textContent=message||'Illustrated view'}
toggle.addEventListener('click',()=>{if(active){fallback();return}try{if(dead)throw Error('context lost');if(!gl)setup();if(!program||!buffer)throw Error('renderer unavailable');active=true;canvas.hidden=false;group.hidden=false;scene.classList.add('mode3d');toggle.setAttribute('aria-pressed','true');toggle.textContent='Illustrated view';night=scene.classList.contains('after-hours');pose=views[view];select(view);draw();if(gl.getError()!==gl.NO_ERROR)throw Error('render error');startAmbient()}catch{dead=true;fallback('3D unavailable on this device. Illustrated view is still available.')}});
group.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>select(i)));
document.getElementById('night')?.addEventListener('click',()=>{night=scene.classList.contains('after-hours');draw()});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)startAmbient();else stopAmbient()}).observe(scene);
document.addEventListener('visibilitychange',()=>document.hidden?stopAmbient():startAmbient());function applyMotion(){if(motionOff()){stopAmbient();cancelAnimationFrame(raf);pose=views[view];catTime=0;draw()}else startAmbient()}motion.addEventListener?.('change',applyMotion);scene.addEventListener('store-motion-change',applyMotion);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;fallback('3D context lost. Illustrated view restored.')});
})();
