// Original synthesized room tone and small mechanical cues. No samples, music or autoplay.
export function createAudio(){
 let ctx:AudioContext|undefined, master:GainNode|undefined, room:GainNode|undefined, noise:AudioBufferSourceNode|undefined, hum:OscillatorNode|undefined, active=false, night=false;
 async function enable(){
  if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.0;master.connect(ctx.destination);
   room=ctx.createGain();room.gain.value=.11;room.connect(master);
   const length=ctx.sampleRate*3,buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);let seed=12345,last=0;
   for(let i=0;i<length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;last=.96*last+.04*(seed/2147483648-1);data[i]=last}
   noise=ctx.createBufferSource();noise.buffer=buffer;noise.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;noise.connect(filter);filter.connect(room);noise.start();
   hum=ctx.createOscillator();hum.type='sine';hum.frequency.value=57;const h=ctx.createGain();h.gain.value=.035;hum.connect(h);h.connect(room);hum.start();
  }
  await ctx.resume();if(ctx.state!=='running')throw Error('Audio unavailable');active=true;master!.gain.setTargetAtTime(.24,ctx.currentTime,.06);setNight(night);
 }
 function disable(){active=false;if(ctx&&master)master.gain.setTargetAtTime(0,ctx.currentTime,.025)}
 function setNight(v:boolean){night=v;if(ctx&&room)room.gain.setTargetAtTime(v?.16:.11,ctx.currentTime,.1)}
 function cue(kind:'select'|'insert'|'eject'|'discover'){
  if(!active||!ctx||!master||document.hidden)return;const t=ctx.currentTime;
  const frequencies=kind==='discover'?[392,523.25]:kind==='insert'?[115,76]:kind==='eject'?[85,140]:[190];
  frequencies.forEach((frequency,i)=>{const osc=ctx!.createOscillator(),gain=ctx!.createGain();osc.type=kind==='discover'?'sine':'triangle';osc.frequency.value=frequency;const start=t+i*.075;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.09,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.12);osc.connect(gain);gain.connect(master!);osc.start(start);osc.stop(start+.13)})
 }
 function visibility(){if(ctx&&master)master.gain.setTargetAtTime(active&&!document.hidden?.24:0,ctx.currentTime,.04)}
 document.addEventListener('visibilitychange',visibility);
 return {enable,disable,setNight,cue,isActive:()=>active};
}
