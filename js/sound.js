'use strict';
/* Effekte und Musik werden live mit WebAudio erzeugt, es gibt keine Audiodateien. */
const Sound = (()=>{
  let ac=null, musicGain=null, timer=null, nextTime=0, step=0;
  const on = {sfx:true, music:true};
  function unlock(){
    try{
      if(!ac){ ac=new AudioContext(); musicGain=ac.createGain(); musicGain.gain.value=.55; musicGain.connect(ac.destination) }
      if(ac.state==='suspended') ac.resume();
    }catch(e){ ac=null }
  }
  function tone(f,d,{type='triangle',vol=.09,at=ac.currentTime,out=ac.destination}={}){
    const o=ac.createOscillator(), g=ac.createGain();
    o.type=type; o.frequency.value=f;
    g.gain.setValueAtTime(.0001,at); g.gain.linearRampToValueAtTime(vol,at+.012); g.gain.exponentialRampToValueAtTime(.001,at+d);
    o.connect(g).connect(out); o.start(at); o.stop(at+d+.02);
  }
  const sfx=(f,d,delay=0)=>{ if(on.sfx&&ac) tone(f,d,{at:ac.currentTime+delay}) };
  const jingle=notes=>notes.forEach((f,i)=>sfx(f,.16,i*.09));

  // Eigener kleiner Walzer in a-Moll: je Takt [Basston, Akkordtöne, drei Melodietöne] als MIDI-Noten
  const BARS=[
    [45,[60,64],[76,72,69]],[45,[60,64],[71,72,74]],[50,[62,65],[77,74,69]],[45,[60,64],[76,0,72]],
    [40,[59,62],[71,68,71]],[40,[59,62],[76,74,71]],[45,[60,64],[72,76,81]],[45,[60,64],[69,0,0]],
    [48,[64,67],[79,76,72]],[43,[59,62],[74,71,67]],[50,[62,65],[77,81,77]],[48,[64,67],[76,0,79]],
    [50,[62,65],[77,74,71]],[45,[60,64],[76,72,69]],[40,[59,62],[71,74,68]],[45,[60,64],[69,0,0]]
  ];
  const hz=m=>440*Math.pow(2,(m-69)/12), BEAT=.36;
  function schedule(){
    while(nextTime<ac.currentTime+.4){
      const bar=BARS[Math.floor(step/3)%BARS.length], beat=step%3, at=nextTime;
      if(beat===0) tone(hz(bar[0]),BEAT*1.6,{at,out:musicGain,vol:.11,type:'sine'});
      else bar[1].forEach(n=>tone(hz(n),BEAT*.6,{at,out:musicGain,vol:.025}));
      if(bar[2][beat]) tone(hz(bar[2][beat]),BEAT*1.3,{at,out:musicGain,vol:.05});
      nextTime+=BEAT; step++;
    }
  }
  function music(playing){
    if(playing&&on.music&&ac){
      if(!timer){ nextTime=ac.currentTime+.05; musicGain.gain.value=.55; timer=setInterval(schedule,100); schedule() }
    }else if(timer){ clearInterval(timer); timer=null; musicGain.gain.value=0;
      // schon geplante Töne verstummen mit dem alten Ausgang
      musicGain.disconnect(); musicGain=ac.createGain(); musicGain.connect(ac.destination) }
  }
  return {on, unlock, sfx, jingle, music, playing:()=>!!timer};
})();
